import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Trash2, Bell, BellOff, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { useAppContext } from '@/context/AppContext';
import { formatDistanceToNow } from 'date-fns';

const Notifications: React.FC = () => {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
  } = useNotifications();
  const { inventory, jobCards } = useAppContext();
  const [dismissedSystemIds, setDismissedSystemIds] = useState<string[]>([]);

  // Dynamic system alerts
  const lowStockAlerts = useMemo(() =>
    inventory.filter(item => item.status === 'Low Stock' || item.status === 'Out of Stock').map(item => ({
      id: `lowstock-${item.id}`,
      title: item.status === 'Out of Stock' ? 'Out of Stock' : 'Low Stock Alert',
      message: `${item.name} (${item.sku}) is ${item.status.toLowerCase()}.`,
      type: item.status === 'Out of Stock' ? 'error' : 'warning',
      timestamp: new Date(item.lastUpdated),
      read: false,
      system: true,
    })),
    [inventory]
  );

  const highPriorityJobs = useMemo(() =>
    jobCards.filter(job => job.priority === 'High' && job.status !== 'Completed').map(job => ({
      id: `highpriority-${job.id}`,
      title: 'High Priority Job',
      message: `${job.customerName}'s ${job.vehicle} - ${job.service}`,
      type: 'warning',
      timestamp: new Date(job.dateCreated),
      read: false,
      system: true,
    })),
    [jobCards]
  );

  const overdueJobs = useMemo(() => {
    const now = new Date();
    return jobCards.filter(job => job.status !== 'Completed' && new Date(job.estimatedCompletion) < now).map(job => {
      const daysOverdue = Math.ceil((now.getTime() - new Date(job.estimatedCompletion).getTime()) / (1000 * 60 * 60 * 24));
      return {
        id: `overdue-${job.id}`,
        title: 'Overdue Job',
        message: `${job.customerName}'s ${job.vehicle} is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue`,
        type: 'error',
        timestamp: new Date(job.estimatedCompletion),
        read: false,
        system: true,
      };
    });
  }, [jobCards]);

  // Combine all notifications, filter out dismissed system alerts
  const allNotifications = useMemo(() => {
    // System alerts first, then user notifications
    return [
      ...lowStockAlerts,
      ...highPriorityJobs,
      ...overdueJobs,
      ...notifications.map(n => ({ ...n, system: false })),
    ]
      .filter(n => !n.system || !dismissedSystemIds.includes(n.id))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [lowStockAlerts, highPriorityJobs, overdueJobs, notifications, dismissedSystemIds]);

  // Group notifications by date
  const notificationsByDate = useMemo(() => {
    const groups: { [key: string]: any[] } = {};
    allNotifications.forEach(notification => {
      const date = new Date(notification.timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      let dateKey: string;
      if (date.toDateString() === today.toDateString()) {
        dateKey = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateKey = 'Yesterday';
      } else {
        dateKey = date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      }
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(notification);
    });
    return groups;
  }, [allNotifications]);
  
  const notificationTypeIcons = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <X className="h-5 w-5 text-red-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
    info: <Bell className="h-5 w-5 text-blue-500" />,
  };
  
  const notificationTypeBgColors = {
    success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
  };

  if (allNotifications.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-slate-900 p-6">
        <Card className="text-center p-8 max-w-md w-full bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-900 shadow-medium">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 mb-4">
            <BellOff className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-xl font-bold text-blue-700 dark:text-blue-300 mb-2">No Notifications</CardTitle>
          <p className="text-slate-600 dark:text-slate-300 mb-6">You're all caught up! No new notifications at the moment.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-white dark:bg-slate-900 min-h-screen">
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-blue-700 dark:text-blue-300">Notifications</CardTitle>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {allNotifications.filter(n => !n.read).length} unread • {allNotifications.length} total
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline"
                size="sm" 
                onClick={markAllAsRead}
                disabled={!notifications.some(n => !n.read)}
                className="text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
              >
                <CheckCircle className="h-4 w-4 mr-1.5" />
                Mark all as read
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  clearAllNotifications();
                  setDismissedSystemIds([
                    ...lowStockAlerts.map(n => n.id),
                    ...highPriorityJobs.map(n => n.id),
                    ...overdueJobs.map(n => n.id),
                  ]);
                }}
                className="text-slate-600 hover:text-red-500 dark:text-slate-300 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Clear all
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <CardContent className="p-0">
            {Object.entries(notificationsByDate).map(([date, dateNotifications]) => (
              <div key={date} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50">
                  <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{date}</h3>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  {dateNotifications.map((notification) => (
                    <div 
                      key={notification.id}
                      className={`flex items-start p-4 transition-colors ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'bg-white dark:bg-slate-900'}`}
                    >
                      <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center mt-1 mr-3 ${notificationTypeBgColors[notification.type]}`}>
                        {notificationTypeIcons[notification.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className={`text-sm font-medium ${!notification.read ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-300'}`}>
                            {notification.title}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-slate-400">
                              {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                            </span>
                            {!notification.system && (
                            <button 
                              onClick={() => removeNotification(notification.id)}
                              className="text-slate-400 hover:text-red-500 transition-colors p-1 -mr-2"
                              aria-label="Dismiss notification"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {notification.message}
                        </p>
                        {!notification.read && !notification.system && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="mt-2 inline-flex items-center text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                          >
                            <CheckCircle className="h-3.5 w-3.5 mr-1" />
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </CardContent>
      </Card>
    </div>
  );
};

export default Notifications;