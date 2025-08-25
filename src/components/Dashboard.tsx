
import React, { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Car, Wrench, Archive, TrendingUp, Calendar, Clock, DollarSign, Edit, AlertTriangle } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { format, differenceInDays, parseISO, isValid } from 'date-fns';
import { useSettings } from '@/context/SettingsContext';
import { useNotifications } from '@/context/NotificationContext';

// Add a callback prop to Dashboard for editing/viewing a schedule
interface DashboardProps {
  setActiveSection?: (section: string) => void;
  onEditSchedule?: (id: string) => void;
}

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon, trend = 'neutral', onClick }) => {
  const trendIcon = {
    up: <TrendingUp className="w-4 h-4 mr-1" />,
    down: <TrendingUp className="w-4 h-4 mr-1 transform rotate-180" />,
    neutral: <TrendingUp className="w-4 h-4 mr-1 opacity-50" />
  };

  const trendColor = {
    up: 'text-blue-600 dark:text-blue-400',
    down: 'text-red-600 dark:text-red-400',
    neutral: 'text-slate-600 dark:text-slate-400'
  };

  return (
    <Card 
      className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-strong transition-all duration-300 hover:-translate-y-2 hover:scale-105 card-hover"
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">{title}</CardTitle>
        <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg text-blue-600 dark:text-blue-400">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-black dark:text-white mb-2">{value}</div>
        {change && (
          <p className={`text-sm flex items-center font-medium ${trendColor[trend]}`}>
            {trendIcon[trend]}
            {change}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

interface NotificationType {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'error' | 'info' | 'success';
  autoClose?: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveSection, onEditSchedule }) => {
  const { jobCards, inventory, customers, vehicles } = useAppContext();
  const { systemSettings } = useSettings();
  const { addNotification } = useNotifications();
  const [notifiedJobIds, setNotifiedJobIds] = useState<Set<string>>(new Set());
  
  // Helper function to safely parse date strings
  const safeParseISO = (dateString: string | undefined | null): Date | null => {
    if (!dateString) return null;
    try {
      const date = parseISO(dateString);
      return isValid(date) ? date : null;
    } catch (e) {
      return null;
    }
  };

  // Check for notifications to display
  useEffect(() => {
    const now = new Date();
    const newNotifications: NotificationType[] = [];
    const newNotifiedJobIds = new Set(notifiedJobIds);
    
    // Check for upcoming appointments (next 30 minutes)
    const upcomingThreshold = new Date(now.getTime() + 30 * 60000); // 30 minutes from now
    
    // Check job cards for high-priority, overdue jobs, and upcoming appointments
    jobCards.forEach(job => {
      // Only notify once per job card
      if (newNotifiedJobIds.has(job.id)) return;
      
      // Check for high priority jobs
      if (job.priority === 'High' && job.status !== 'Completed') {
        addNotification({
          title: 'High Priority Job',
          message: `${job.customerName}'s ${job.vehicle} - ${job.service}`,
          type: 'warning',
          autoClose: 10000
        });
        newNotifiedJobIds.add(job.id);
      }
      
      // Check for overdue jobs
      const dueDate = safeParseISO(job.estimatedCompletion);
      if (dueDate && job.status !== 'Completed' && dueDate < now) {
        const daysOverdue = differenceInDays(now, dueDate);
        if (daysOverdue > 0) {
          addNotification({
            title: 'Overdue Job',
            message: `${job.customerName}'s ${job.vehicle} is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue`,
            type: 'error',
            autoClose: 10000
          });
        }
      }
    });

    // Check for schedule items (appointments, high-priority, and due-dated)
    jobCards.forEach(job => {
      const notificationId = `job-${job.id}`;
      if (newNotifiedJobIds.has(notificationId)) return;
      
      const dueDate = safeParseISO(job.estimatedCompletion);
      if (!dueDate) return;
      
      const now = new Date();
      const timeUntilDue = dueDate.getTime() - now.getTime();
      const daysUntilDue = Math.ceil(timeUntilDue / (1000 * 60 * 60 * 24));
      
      // High priority notifications (show immediately for any high priority job)
      if (job.priority === 'High' && job.status !== 'Completed') {
        const priorityNotificationId = `${notificationId}-priority`;
        if (!newNotifiedJobIds.has(priorityNotificationId)) {
          addNotification({
            title: 'High Priority Job',
            message: `${job.customerName}'s ${job.vehicle} - ${job.service} (Due: ${format(dueDate, 'MMM d, yyyy')})`,
            type: 'error',
            autoClose: 10000
          });
          newNotifiedJobIds.add(priorityNotificationId);
        }
      }
      
      // Due date notifications (show when due date is today or in the past)
      if (job.status !== 'Completed' && timeUntilDue <= 0) {
        const dueNotificationId = `${notificationId}-due`;
        if (!newNotifiedJobIds.has(dueNotificationId)) {
          const daysOverdue = Math.abs(daysUntilDue);
          addNotification({
            title: 'Job Due',
            message: `${job.customerName}'s ${job.vehicle} - ${job.service} is ${daysOverdue === 0 ? 'due today' : `${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue`}`,
            type: daysOverdue > 1 ? 'error' : 'warning',
            autoClose: 10000
          });
          newNotifiedJobIds.add(dueNotificationId);
        }
      }
      
      // Upcoming appointments (within next 30 minutes)
      if (job.status !== 'Completed' && timeUntilDue > 0 && timeUntilDue <= 30 * 60000) {
        const appointmentNotificationId = `${notificationId}-appt`;
        if (!newNotifiedJobIds.has(appointmentNotificationId)) {
          const minutesUntilAppointment = Math.floor(timeUntilDue / 60000);
          const timeStr = format(dueDate, 'h:mm a');
          const notificationType = minutesUntilAppointment <= 15 ? 'warning' : 'info';
          
          addNotification({
            title: minutesUntilAppointment <= 15 ? 'Appointment Starting Soon' : 'Upcoming Appointment',
            message: `${job.customerName}'s ${job.vehicle} at ${timeStr} - ${job.service}`,
            type: notificationType,
            autoClose: minutesUntilAppointment <= 15 ? 15000 : 10000
          });
          newNotifiedJobIds.add(appointmentNotificationId);
        }
      }
    });

    // Check inventory for low stock and out of stock items
    inventory.forEach(item => {
      const itemId = `inventory-${item.id}`;
      
      // Skip if already notified in this session
      if (newNotifiedJobIds.has(itemId)) return;
      
      if (item.status === 'Out of Stock') {
        addNotification({
          title: 'Out of Stock',
          message: `${item.name} (${item.sku}) is out of stock`,
          type: 'error',
          autoClose: 8000
        });
        newNotifiedJobIds.add(itemId);
      } else if (item.status === 'Low Stock') {
        addNotification({
          title: 'Low Stock Alert',
          message: `${item.name} (${item.sku}) is low on stock (${item.currentStock} left, min: ${item.minStock})`,
          type: 'warning',
          autoClose: 8000
        });
        newNotifiedJobIds.add(itemId);
      } else if (item.status === 'Reorder') {
        addNotification({
          title: 'Reorder Suggested',
          message: `Time to reorder ${item.name} (${item.sku}) - Current: ${item.currentStock}, Min: ${item.minStock}`,
          type: 'info',
          autoClose: 8000
        });
        newNotifiedJobIds.add(itemId);
      }
    });
    
    setNotifiedJobIds(prev => new Set([...prev, ...newNotifiedJobIds]));
  }, [jobCards, inventory]);
  

  
  // Define the stats type
  interface DashboardStats {
    activeJobs: number;
    completedThisMonth: number;
    vehiclesServiced: number;
    totalCustomers: number;
    totalVehicles: number;
    lowStockItems: number;
    revenue: number;
    monthChange: number;
    monthTrend: 'up' | 'down' | 'neutral';
  }

  // Calculate stats
  const stats = useMemo<DashboardStats>(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    
    const activeJobs = jobCards.filter(j => j.status === 'In Progress').length;
    const completedThisMonth = jobCards.filter(j => 
      j.status === 'Completed' && 
      new Date(j.dateCreated) > thirtyDaysAgo
    ).length;
    
    const vehiclesServiced = jobCards.filter(j => j.status === 'Completed').length;
    const totalCustomers = customers.length;
    const totalVehicles = vehicles.length;
    const lowStockItems = inventory.filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock');
    
    // Calculate revenue (placeholder calculation - replace with actual revenue logic)
    const revenue = jobCards
      .filter(j => j.status === 'Completed')
      .reduce((sum, job) => {
        // This is a placeholder - you should use actual job pricing from your data
        return sum + (job.service === 'Oil Change' ? 50 : job.service === 'Brake Service' ? 200 : 100);
      }, 0);
    
    // Calculate month-over-month change in completed jobs
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const completedLastMonth = jobCards.filter(j => 
      j.status === 'Completed' && 
      new Date(j.dateCreated) >= lastMonthStart && 
      new Date(j.dateCreated) <= lastMonthEnd
    ).length;
    
    const monthChange = completedLastMonth > 0 
      ? Math.round(((completedThisMonth - completedLastMonth) / completedLastMonth) * 100) 
      : completedThisMonth > 0 ? 100 : 0;
    
    return {
      activeJobs,
      completedThisMonth,
      vehiclesServiced,
      totalCustomers,
      totalVehicles,
      lowStockItems: lowStockItems.length,
      revenue,
      monthChange,
      monthTrend: monthChange > 0 ? 'up' : monthChange < 0 ? 'down' : 'neutral',
    };
  }, [jobCards, inventory, customers, vehicles]);
  
  // Recent jobs: show the latest 4 jobs
  const recentJobs = useMemo(() => 
    [...jobCards]
      .sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime())
      .slice(0, 4),
    [jobCards]
  );
  
  // Low stock items
  const lowStockItems = useMemo(() => 
    inventory
      .filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock')
      .sort((a, b) => a.currentStock - b.currentStock)
      .slice(0, 4),
    [inventory]
  );

  // Today's appointments
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todaysAppointments = useMemo(() => jobCards.filter(j => j.dateCreated === todayStr), [jobCards, todayStr]);

  return (
    <div className="p-6 space-y-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 min-h-full animate-fade-in relative">

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          change={`${stats.monthChange}% from last month`}
          icon={<Users className="w-6 h-6" />}
          trend={stats.monthTrend}
          onClick={() => setActiveSection?.('customers')}
        />
        
        <StatCard
          title="Active Jobs"
          value={stats.activeJobs}
          change={stats.activeJobs > 0 ? `${stats.activeJobs} in progress` : 'No active jobs'}
          icon={<Wrench className="w-6 h-6" />}
          trend={stats.activeJobs > 0 ? 'up' : 'neutral'}
          onClick={() => setActiveSection?.('jobs')}
        />
        
        <StatCard
          title="Vehicles Serviced"
          value={vehicles.filter(v => v.status === 'Active' || v.status === 'In Service').length}
          change={`Total: ${vehicles.length}`}
          icon={<Car className="w-6 h-6" />}
          trend={vehicles.filter(v => v.status === 'Active' || v.status === 'In Service').length > 0 ? 'up' : 'neutral'}
          onClick={() => setActiveSection?.('vehicles')}
        />
        
        <StatCard
          title="Monthly Revenue"
          value={
            systemSettings.currency === 'PKR'
              ? `Rs ${stats.revenue.toLocaleString()}`
              : `$${stats.revenue.toLocaleString()}`
          }
          change={`${stats.monthChange}% from last month`}
          icon={<DollarSign className="w-6 h-6" />}
          trend={stats.monthTrend}
          onClick={() => setActiveSection?.('jobs')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Job Cards (click to open Jobs) */}
        <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium hover:shadow-strong transition-all duration-300 hover:-translate-y-1">
          <CardHeader 
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg cursor-pointer"
            onClick={() => setActiveSection?.('jobs')}
          >
            <CardTitle className="flex items-center justify-between text-xl font-bold">
              <div className="flex items-center space-x-3">
                <Clock className="w-6 h-6" />
                <span>Recent Job Cards</span>
              </div>
              <span className="text-sm font-normal opacity-90">View All</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {recentJobs.length > 0 ? (
                recentJobs.map((job) => (
                  <div 
                    key={job.id} 
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border-l-4 border-blue-500 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                    onClick={() => setActiveSection?.('jobs')}
                  >
                    <div>
                      <p className="font-bold text-lg text-black dark:text-white">{job.id}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{job.customerName} - {job.vehicle}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {job.technician || 'Unassigned'} • {new Date(job.dateCreated).toLocaleDateString()}
                      </p>
                    </div>
                    <span 
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        job.status === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                        job.status === 'In Progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 
                        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No recent job cards found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert (click to open Inventory) */}
        <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium hover:shadow-strong transition-all duration-300 hover:-translate-y-1">
          <CardHeader 
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg cursor-pointer"
            onClick={() => setActiveSection?.('inventory')}
          >
            <CardTitle className="flex items-center justify-between text-xl font-bold">
              <div className="flex items-center space-x-3">
                <Archive className="w-6 h-6" />
                <span>Low Stock Alerts</span>
              </div>
              <span className="text-sm font-normal opacity-90">View All</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {lowStockItems.length > 0 ? (
                lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 bg-blue-50 dark:bg-slate-800 rounded-xl border-2 border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-105"
                  >
                    <div>
                      <p className="font-bold text-lg text-black dark:text-white">{item.name}</p>
                      <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">
                        Current: {item.currentStock} | Min: {item.minStock}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {item.category} • {item.sku}
                      </p>
                    </div>
                    <button
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 hover:scale-105 shadow-md hover:shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle reorder logic here
                      }}
                    >
                      Reorder
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">No low stock items</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule (dynamic) */}
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium hover:shadow-strong transition-all duration-300 cursor-pointer" onClick={() => setActiveSection?.('schedule')}>
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <CardTitle className="flex items-center space-x-3 text-xl font-bold">
            <Calendar className="w-6 h-6" />
            <span>Today's Schedule</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {todaysAppointments.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No appointments scheduled for today.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {todaysAppointments.map(appt => (
                <div key={appt.id} className="p-6 bg-blue-50 dark:bg-slate-800 rounded-xl border-2 border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-105">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm text-blue-700 dark:text-blue-400 font-bold">{appt.service}</p>
                    <button
                      className="ml-2 p-1 rounded hover:bg-blue-200 dark:hover:bg-blue-900"
                      onClick={e => {
                        e.stopPropagation();
                        setActiveSection?.('schedule');
                        if (onEditSchedule) onEditSchedule(appt.id);
                      }}
                      title="Edit/View"
                    >
                      <Edit className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                    </button>
                  </div>
                  <div className="text-black dark:text-white font-semibold text-lg">{appt.customerName}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Vehicle: {appt.vehicle}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Technician: {appt.technician}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Status: {appt.status}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Priority: {appt.priority}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
