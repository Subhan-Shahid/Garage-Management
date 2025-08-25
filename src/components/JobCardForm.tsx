
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Wrench } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

interface JobCard {
  id: string;
  customerName: string;
  vehicle: string;
  service: string;
  technician: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  dateCreated: string;
  estimatedCompletion: string;
  priority: 'Low' | 'Medium' | 'High';
}

interface JobCardFormProps {
  job?: JobCard | null;
  onSave: (job: any) => void;
  onCancel: () => void;
  customerName?: string;
  customerVehicles?: Array<{ id: string; year: number; make: string; model: string; licensePlate: string; }>; // minimal vehicle info
}

export const JobCardForm: React.FC<JobCardFormProps> = ({ job, onSave, onCancel, customerName, customerVehicles }) => {
  const { technicians } = useAppContext();

  const [formData, setFormData] = useState({
    customerName: customerName || '',
    vehicle: '',
    service: '',
    technician: '',
    status: 'Pending' as 'Pending' | 'In Progress' | 'Completed' | 'Cancelled',
    dateCreated: new Date().toISOString().split('T')[0],
    estimatedCompletion: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High'
  });

  useEffect(() => {
    if (job) {
      setFormData({
        customerName: job.customerName,
        vehicle: job.vehicle,
        service: job.service,
        technician: job.technician,
        status: job.status,
        dateCreated: job.dateCreated,
        estimatedCompletion: job.estimatedCompletion,
        priority: job.priority
      });
    } else if (customerName) {
      setFormData(prev => ({ ...prev, customerName }));
    }
  }, [job, customerName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (job) {
      onSave({ ...job, ...formData });
    } else {
      onSave(formData);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Wrench className="w-5 h-5" />
              <span>{job ? 'Edit Job Card' : 'Create New Job Card'}</span>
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
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white"
                  required
                  disabled={!!customerName}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Vehicle</label>
                {customerVehicles && customerVehicles.length > 0 ? (
                  <Select value={formData.vehicle} onValueChange={(value) => handleChange('vehicle', value)}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                      <SelectValue placeholder="Select vehicle" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      {customerVehicles.map(v => (
                        <SelectItem key={v.id} value={`${v.year} ${v.make} ${v.model} - ${v.licensePlate}`}>{v.year} {v.make} {v.model} - {v.licensePlate}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                <Input
                  value={formData.vehicle}
                  onChange={(e) => handleChange('vehicle', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Year Make Model - License"
                  required
                />
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black mb-1">Service Description</label>
                <Input
                  value={formData.service}
                  onChange={(e) => handleChange('service', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Technician</label>
                <Select value={formData.technician} onValueChange={(value) => handleChange('technician', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                    <SelectValue placeholder="Select technician" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100">
                    {technicians.map((tech) => (
                      <SelectItem key={tech.id} value={tech.name}>{tech.name}</SelectItem>
                    ))}
                    <SelectItem value="Not Assigned">Not Assigned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Status</label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                    <SelectValue placeholder="Pending" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100">
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Priority</label>
                <Select value={formData.priority} onValueChange={(value) => handleChange('priority', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                    <SelectValue placeholder="Medium" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100">
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Date Created</label>
                <Input
                  type="date"
                  value={formData.dateCreated}
                  onChange={(e) => handleChange('dateCreated', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Estimated Completion</label>
                <Input
                  type="date"
                  value={formData.estimatedCompletion}
                  onChange={(e) => handleChange('estimatedCompletion', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {job ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
