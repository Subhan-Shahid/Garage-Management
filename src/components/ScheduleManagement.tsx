import React, { useState, useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { X, Calendar, Clock, User, Wrench, Plus, Edit, Trash2 } from 'lucide-react';
import type { Status, Priority } from '@/context/AppContext';

interface AppointmentFormData {
  id?: string;
  customerName: string;
  phone: string;
  email: string;
  vehicle: string;
  service: string;
  technician: string;
  date: string;
  time: string;
  duration: number;
  status: string;
  priority: string;
  notes?: string;
}





export const ScheduleManagement: React.FC = () => {
  const { jobCards, setJobCards, services, addService, removeService, technicians, addTechnician } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AppointmentFormData | null>(null);
  const [formData, setFormData] = useState<AppointmentFormData>({
    customerName: '',
    phone: '',
    email: '',
    vehicle: '',
    service: '',
    technician: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    duration: 60,
    status: 'Scheduled',
    priority: 'Medium',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<AppointmentFormData>>({});
  const [searchTerm, setSearchTerm] = useState('');

    // Handle service change with add option
  const handleServiceChange = (value: string) => {
    if (value === '__add__') {
      const newSrv = prompt('Enter new service');
      if (newSrv && newSrv.trim()) {
        addService(newSrv.trim());
        handleSelectChange('service', newSrv.trim());
      }
    } else if (value === '__remove__') {
      if (formData.service) {
        const confirmDel = confirm(`Remove service "${formData.service}"?`);
        if (confirmDel) {
          removeService(formData.service);
          handleSelectChange('service', '');
        }
      }
    } else {
      handleSelectChange('service', value);
    }
  };

  // Handle technician change with add option
  const handleTechnicianChange = (value: string) => {
    if (value === '__addTech__') {
      const name = prompt('Enter technician name');
      if (name && name.trim()) {
        const phone = prompt('Enter contact number (optional)') || '';
        addTechnician({
          name: name.trim(),
          phone: phone.trim(),
          email: '',
          address: '',
          position: '',
          department: '',
          hireDate: format(new Date(), 'yyyy-MM-dd'),
          salary: 0,
          status: 'Active',
          skills: [],
          experience: 0,
          rating: 0,
          specializations: [],
          emergencyContact: { name: '', phone: '', relationship: '' },
          certifications: [],
          notes: '',
        });
        handleSelectChange('technician', name.trim());
      }
    } else {
      handleSelectChange('technician', value);
    }
  };

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    return jobCards.filter(appt =>
      appt.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appt.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appt.service.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [jobCards, searchTerm]);

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof AppointmentFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (name: keyof AppointmentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Minimal validation
    if (!formData.customerName) {
      setFormErrors({ customerName: 'Customer name is required' });
      return;
    }
    const jobCard = {
      id: editing?.id || `JC${String(jobCards.length + 1).padStart(3, '0')}`,
      customerName: formData.customerName,
      vehicle: formData.vehicle,
      service: formData.service,
      technician: formData.technician,
      status: formData.status as Status,
      dateCreated: formData.date,
      estimatedCompletion: formData.date, // or add a separate field if needed
      priority: formData.priority as Priority,
    };
    if (editing) {
      setJobCards(jobCards.map(appt => appt.id === editing.id ? jobCard : appt));
    } else {
      setJobCards([jobCard, ...jobCards]);
    }
    setShowForm(false);
    setEditing(null);
    setFormData({
      customerName: '',
      phone: '',
      email: '',
      vehicle: '',
      service: '',
      technician: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '09:00',
      duration: 60,
      status: 'Scheduled',
      priority: 'Medium',
      notes: '',
    });
    setFormErrors({});
  };

  const handleEdit = (appt: any) => {
    setEditing(appt);
    setFormData({ ...appt });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setJobCards(jobCards.filter(appt => appt.id !== id));
  };

  // Render appointment form
  const renderAppointmentForm = () => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-700 max-h-[90vh] overflow-y-auto shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>{editing ? 'Edit Appointment' : 'New Appointment'}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => { setShowForm(false); setEditing(null); }} className="text-white hover:bg-blue-700">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name *</Label>
                <Input id="customerName" name="customerName" value={formData.customerName} onChange={handleInputChange} placeholder="John Doe" className={formErrors.customerName ? 'border-red-500' : ''} />
                {formErrors.customerName && <p className="text-sm text-red-500">{formErrors.customerName}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="(555) 123-4567" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="user@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle</Label>
                <Input id="vehicle" name="vehicle" value={formData.vehicle} onChange={handleInputChange} placeholder="2020 Honda Civic - ABC123" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service">Service</Label>
                <Select value={formData.service} onValueChange={handleServiceChange}>
                  <SelectTrigger><SelectValue placeholder="Select a service" /></SelectTrigger>
                  <SelectContent>
                    {services.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                    <SelectItem value="__add__" className="text-blue-600">Add Service...</SelectItem>
                    {formData.service && (
                      <SelectItem value="__remove__" className="text-red-600">Remove Selected Service</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="technician">Technician</Label>
                <Select value={formData.technician} onValueChange={handleTechnicianChange}>
                  <SelectTrigger><SelectValue placeholder="Select a technician" /></SelectTrigger>
                  <SelectContent>
                    {technicians.map(tech => (
                        <SelectItem key={tech.id} value={tech.name}>{tech.name}</SelectItem>
                      ))}
                      <SelectItem value="__addTech__" className="text-blue-600">Add Technician...</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input id="time" name="time" type="time" value={formData.time} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" name="duration" type="number" min={15} step={15} value={formData.duration} onChange={handleInputChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={v => handleSelectChange('priority', v)}>
                  <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={v => handleSelectChange('status', v)}>
                  <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Scheduled">Scheduled</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} placeholder="Additional notes..." rows={3} />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
              <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md hover:shadow-lg">{editing ? 'Update' : 'Create'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );

  // Main render
  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold gradient-text">Schedule Management</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); }} className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md hover:shadow-lg">
          <Plus className="w-4 h-4 mr-2" /> New Appointment
        </Button>
      </div>
      <Input
        type="text"
        placeholder="Search by customer, vehicle, or service..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        className="mb-6 max-w-md"
      />
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-4 overflow-x-auto">
        <table className="min-w-full divide-y divide-blue-100 dark:divide-blue-900">
          <thead>
            <tr>
              <th className="text-left py-2 px-3 dark:text-white">Customer</th>
              <th className="text-left py-2 px-3 dark:text-white">Vehicle</th>
              <th className="text-left py-2 px-3 dark:text-white">Service</th>
              <th className="text-left py-2 px-3 dark:text-white">Technician</th>
              <th className="text-left py-2 px-3 dark:text-white">Date</th>
              <th className="text-left py-2 px-3 dark:text-white">Status</th>
              <th className="text-left py-2 px-3 dark:text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400">No appointments found.</td>
              </tr>
            ) : (
              filteredAppointments.map(appt => (
                <tr key={appt.id} className="hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors">
                  <td className="py-2 px-3 font-medium dark:text-white">{appt.customerName}</td>
                  <td className="py-2 px-3 dark:text-white">{appt.vehicle}</td>
                  <td className="py-2 px-3 dark:text-white">{appt.service}</td>
                  <td className="py-2 px-3 dark:text-white">{appt.technician}</td>
                  <td className="py-2 px-3 dark:text-white">{appt.dateCreated}</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                      appt.status === 'Completed' ? 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400' :
                      appt.status === 'In Progress' ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400' :
                      appt.status === 'Cancelled' ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 flex space-x-2">
                    {/* Edit Button: Blue background in light, white in dark, blue icon in dark */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(appt)}
                      className="!p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 dark:bg-white dark:text-blue-600 dark:hover:bg-blue-100 dark:focus:ring-blue-400"
                      aria-label="Edit Appointment"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    {/* Delete Button: Red background in light, white in dark, red icon in dark */}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(appt.id)}
                      className="!p-2 rounded-full bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-red-400 dark:bg-white dark:text-red-600 dark:hover:bg-red-100 dark:focus:ring-red-400"
                      aria-label="Delete Appointment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {showForm && renderAppointmentForm()}
    </div>
  );
};
