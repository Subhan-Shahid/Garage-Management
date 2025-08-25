
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Save, User } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  vehicleCount: number;
  lastService: string;
}

interface CustomerFormProps {
  customer?: Customer | null;
  onSave: (customer: any) => void;
  onCancel: () => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    vehicleCount: 0,
    lastService: ''
  });

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        vehicleCount: customer.vehicleCount,
        lastService: customer.lastService
      });
    }
  }, [customer]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customer) {
      onSave({ ...customer, ...formData });
    } else {
      onSave({ ...formData, lastService: new Date().toISOString().split('T')[0] });
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md bg-white dark:bg-slate-800 border-2 border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5" />
              <span>{customer ? 'Edit Customer' : 'Add New Customer'}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel} className="text-white hover:bg-blue-700">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Full Name</label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Full Name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Phone</label>
              <Input
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Phone"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Address</label>
              <Input
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Address"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Vehicle Count</label>
              <Input
                type="number"
                value={formData.vehicleCount}
                onChange={(e) => handleChange('vehicleCount', parseInt(e.target.value) || 0)}
                className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Vehicle Count"
                min="0"
              />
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
                {customer ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
