
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Calendar } from 'lucide-react';

interface Appointment {
  id: string;
  customerName: string;
  vehicle: string;
  service: string;
  technician: string;
  date: string;
  time: string;
  duration: number;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  priority: 'Low' | 'Medium' | 'High';
  notes?: string;
}

interface ScheduleFormProps {
  appointment?: Appointment | null;
  onSave: (appointment: any) => void;
  onCancel: () => void;
}

export const ScheduleForm: React.FC<ScheduleFormProps> = ({ appointment, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    vehicle: '',
    service: '',
    technician: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    duration: 60,
    status: 'Scheduled' as 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled',
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    notes: ''
  });

  useEffect(() => {
    if (appointment) {
      setFormData({
        customerName: appointment.customerName,
        vehicle: appointment.vehicle,
        service: appointment.service,
        technician: appointment.technician,
        date: appointment.date,
        time: appointment.time,
        duration: appointment.duration,
        status: appointment.status,
        priority: appointment.priority,
        notes: appointment.notes || ''
      });
    }
  }, [appointment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (appointment) {
      onSave({ ...appointment, ...formData });
    } else {
      onSave(formData);
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>{appointment ? 'Edit Appointment' : 'Schedule New Appointment'}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel} className="text-white hover:bg-blue-700">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black mb-1">Customer Name</label>
                <Input
                  value={formData.customerName}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Customer Name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Vehicle</label>
                <Input
                  value={formData.vehicle}
                  onChange={(e) => handleChange('vehicle', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Year Make Model - License"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black mb-1">Service</label>
                <Input
                  value={formData.service}
                  onChange={(e) => handleChange('service', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Service Description"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Technician</label>
                <Select value={formData.technician} onValueChange={(value) => handleChange('technician', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500">
                    <SelectValue placeholder="Select technician" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100 dark:bg-slate-800">
                    <SelectItem value="Mike Johnson">Mike Johnson</SelectItem>
                    <SelectItem value="David Wilson">David Wilson</SelectItem>
                    <SelectItem value="Sarah Connor">Sarah Connor</SelectItem>
                    <SelectItem value="Tom Anderson">Tom Anderson</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Date</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Time</label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => handleChange('time', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Duration (minutes)</label>
                <Select value={formData.duration.toString()} onValueChange={(value) => handleChange('duration', parseInt(value))}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100 dark:bg-slate-800">
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="180">3 hours</SelectItem>
                    <SelectItem value="240">4 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Priority</label>
                <Select value={formData.priority} onValueChange={(value) => handleChange('priority', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100 dark:bg-slate-800">
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Status</label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100 dark:bg-slate-800">
                    <SelectItem value="Scheduled">Scheduled</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black mb-1">Notes</label>
                <Input
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Additional notes..."
                />
              </div>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {appointment ? 'Update' : 'Schedule'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
