import React, { useState, useEffect } from 'react';
import { format, addDays, isBefore, isAfter, isToday, parseISO, isSameDay } from 'date-fns';
import { Calendar, Clock, User, Wrench, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

// Types
type ServiceType = 'maintenance' | 'repair' | 'inspection' | 'emergency';

interface ServiceRequest {
  id: string;
  customerName: string;
  vehicle: string;
  serviceType: ServiceType;
  description: string;
  preferredDate: string;
  preferredTime: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

// Mock data for technicians
const TECHNICIANS = [
  { id: 'tech1', name: 'John Doe', specialty: ['maintenance', 'inspection'] },
  { id: 'tech2', name: 'Jane Smith', specialty: ['repair', 'emergency'] },
  { id: 'tech3', name: 'Mike Johnson', specialty: ['maintenance', 'repair'] },
];

// Mock data for time slots
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'
];

const ServiceScheduling = () => {
  const { toast } = useToast();
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [formData, setFormData] = useState({
    customerName: '',
    vehicle: '',
    serviceType: 'maintenance' as ServiceType,
    description: '',
    assignedTo: '',
  });
  const [activeTab, setActiveTab] = useState('schedule');
  const [isLoading, setIsLoading] = useState(false);

  // Generate dates for the next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  // Filter available technicians based on service type
  const availableTechnicians = TECHNICIANS.filter(tech => 
    formData.serviceType === 'emergency' ? 
    tech.specialty.some(s => ['repair', 'emergency'].includes(s)) : 
    tech.specialty.includes(formData.serviceType)
  );

  // Load service requests from localStorage on component mount
  useEffect(() => {
    const savedRequests = localStorage.getItem('serviceRequests');
    if (savedRequests) {
      setServiceRequests(JSON.parse(savedRequests));
    }
  }, []);

  // Save service requests to localStorage whenever they change
  useEffect(() => {
    if (serviceRequests.length > 0) {
      localStorage.setItem('serviceRequests', JSON.stringify(serviceRequests));
    }
  }, [serviceRequests]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleServiceTypeChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      serviceType: value as ServiceType,
      assignedTo: '' // Reset assigned technician when service type changes
    }));
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const isTimeSlotBooked = (time: string) => {
    return serviceRequests.some(request => {
      const requestDate = new Date(request.preferredDate);
      return (
        isSameDay(requestDate, selectedDate) && 
        request.preferredTime === time &&
        request.status !== 'cancelled'
      );
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTime) {
      toast({
        title: 'Please select a time slot',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.assignedTo && formData.serviceType !== 'emergency') {
      toast({
        title: 'Please assign a technician',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const newRequest: ServiceRequest = {
        id: `sr-${Date.now()}`,
        ...formData,
        preferredDate: selectedDate.toISOString(),
        preferredTime: selectedTime,
        status: 'pending',
        assignedTo: formData.assignedTo || 'Unassigned',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setServiceRequests(prev => [newRequest, ...prev]);
      
      // Reset form
      setFormData({
        customerName: '',
        vehicle: '',
        serviceType: 'maintenance',
        description: '',
        assignedTo: '',
      });
      setSelectedTime('');
      
      toast({
        title: 'Service scheduled successfully!',
        description: `Your ${formData.serviceType} service has been scheduled.`,
      });
      
      setIsLoading(false);
      setActiveTab('upcoming');
    }, 1000);
  };

  const updateServiceStatus = (id: string, status: ServiceRequest['status']) => {
    setServiceRequests(prev =>
      prev.map(request =>
        request.id === id 
          ? { ...request, status, updatedAt: new Date().toISOString() }
          : request
      )
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-blue-500 hover:bg-blue-600">Confirmed</Badge>;
      case 'in-progress':
        return <Badge className="bg-blue-500 hover:bg-blue-600">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-green-500 hover:bg-green-600">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="outline">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const getServiceIcon = (type: ServiceType) => {
    switch (type) {
      case 'maintenance':
        return <Wrench className="w-4 h-4 mr-2" />;
      case 'repair':
        return <Wrench className="w-4 h-4 mr-2" />;
      case 'inspection':
        return <CheckCircle className="w-4 h-4 mr-2" />;
      case 'emergency':
        return <AlertCircle className="w-4 h-4 mr-2 text-red-500" />;
      default:
        return <Wrench className="w-4 h-4 mr-2" />;
    }
  };

  const filteredRequests = serviceRequests.filter(request => {
    if (activeTab === 'upcoming') {
      return ['pending', 'confirmed', 'in-progress'].includes(request.status);
    } else if (activeTab === 'history') {
      return ['completed', 'cancelled'].includes(request.status);
    }
    return true;
  });

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Service Scheduling</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Schedule and manage service appointments
          </p>
        </div>
        <Button 
          onClick={() => setActiveTab('schedule')}
          className="mt-4 md:mt-0"
        >
          + New Service Request
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6">
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Schedule New Service</CardTitle>
              <CardDescription>
                Fill in the details to schedule a new service appointment.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="customerName">
                      Customer Name
                    </label>
                    <Input
                      id="customerName"
                      name="customerName"
                      placeholder="John Doe"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="vehicle">
                      Vehicle
                    </label>
                    <Input
                      id="vehicle"
                      name="vehicle"
                      placeholder="e.g., Toyota Camry 2020"
                      value={formData.vehicle}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none" htmlFor="serviceType">
                      Service Type
                    </label>
                    <Select 
                      value={formData.serviceType}
                      onValueChange={handleServiceTypeChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="repair">Repair</SelectItem>
                        <SelectItem value="inspection">Inspection</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {formData.serviceType !== 'emergency' && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium leading-none" htmlFor="assignedTo">
                        Assign to Technician
                      </label>
                      <Select 
                        value={formData.assignedTo}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value }))}
                        required={formData.serviceType as string !== 'emergency'}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select technician" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTechnicians.map(tech => (
                            <SelectItem key={tech.id} value={tech.id}>
                              {tech.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none" htmlFor="description">
                    Service Description
                  </label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Describe the service needed..."
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Select Date</h3>
                    <div className="flex space-x-2 overflow-x-auto pb-2">
                      {dates.map((date) => (
                        <button
                          key={date.toString()}
                          type="button"
                          onClick={() => handleDateSelect(date)}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg border min-w-[80px] transition-colors ${
                            isSameDay(date, selectedDate)
                              ? 'bg-blue-500 text-white border-blue-500'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          <span className="text-xs">
                            {format(date, 'EEE')}
                          </span>
                          <span className="text-lg font-medium">
                            {format(date, 'd')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-2">
                      Available Time Slots for {format(selectedDate, 'MMMM d, yyyy')}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {TIME_SLOTS.map((time) => {
                        const isBooked = isTimeSlotBooked(time);
                        const isSelected = selectedTime === time;
                        
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            disabled={isBooked}
                            className={`p-3 rounded-md border text-sm font-medium transition-colors ${
                              isSelected
                                ? 'bg-blue-500 text-white border-blue-500'
                                : isBooked
                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed border-gray-200 dark:border-gray-700'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end border-t px-6 py-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Scheduling...' : 'Schedule Service'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Services</CardTitle>
              <CardDescription>
                View and manage your upcoming service appointments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredRequests.length > 0 ? (
                <div className="space-y-4">
                  {filteredRequests.map((request) => (
                    <div 
                      key={request.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            {getServiceIcon(request.serviceType)}
                            <h3 className="font-medium capitalize">
                              {request.serviceType}
                            </h3>
                            {getStatusBadge(request.status)}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {request.customerName} • {request.vehicle}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5" />
                            {format(parseISO(request.preferredDate), 'MMM d, yyyy')} • {request.preferredTime}
                          </p>
                          {request.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                              {request.description}
                            </p>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          {request.status === 'pending' && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => updateServiceStatus(request.id, 'confirmed')}
                              >
                                Confirm
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => updateServiceStatus(request.id, 'cancelled')}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          {request.status === 'confirmed' && (
                            <Button 
                              size="sm"
                              onClick={() => updateServiceStatus(request.id, 'in-progress')}
                            >
                              Start Service
                            </Button>
                          )}
                          {request.status === 'in-progress' && (
                            <Button 
                              variant="default"
                              className="bg-green-600 hover:bg-green-700 text-white"
                              size="sm"
                              onClick={() => updateServiceStatus(request.id, 'completed')}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">
                    No upcoming services found.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Service History</CardTitle>
              <CardDescription>
                View your past service appointments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredRequests.length > 0 ? (
                <div className="space-y-4">
                  {filteredRequests.map((request) => (
                    <div 
                      key={request.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            {getServiceIcon(request.serviceType)}
                            <h3 className="font-medium capitalize">
                              {request.serviceType}
                            </h3>
                            {getStatusBadge(request.status)}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {request.customerName} • {request.vehicle}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5" />
                            {format(parseISO(request.preferredDate), 'MMM d, yyyy')} • {request.preferredTime}
                          </p>
                          {request.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                              {request.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400">
                    No service history found.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceScheduling;
