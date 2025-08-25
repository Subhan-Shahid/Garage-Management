
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Car } from 'lucide-react';

interface Vehicle {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  year: number;
  color: string;
  vin: string;
  customerName: string;
  customerId: string;
  lastService: string;
  nextService: string;
  mileage: number;
  status: 'Active' | 'In Service' | 'Inactive';
}

interface VehicleFormProps {
  vehicle?: Vehicle | null;
  onSave: (vehicle: any) => void;
  onCancel: () => void;
}

export const VehicleForm: React.FC<VehicleFormProps> = ({ vehicle, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    licensePlate: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    color: '',
    vin: '',
    customerName: '',
    customerId: '',
    lastService: '',
    nextService: '',
    mileage: 0,
    status: 'Active' as 'Active' | 'In Service' | 'Inactive'
  });

  useEffect(() => {
    if (vehicle) {
      setFormData({
        licensePlate: vehicle.licensePlate,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        color: vehicle.color,
        vin: vehicle.vin,
        customerName: vehicle.customerName,
        customerId: vehicle.customerId,
        lastService: vehicle.lastService,
        nextService: vehicle.nextService,
        mileage: vehicle.mileage,
        status: vehicle.status
      });
    }
  }, [vehicle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicle) {
      onSave({ ...vehicle, ...formData });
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
              <Car className="w-5 h-5" />
              <span>{vehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</span>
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
                <label className="block text-sm font-medium text-black mb-1">License Plate</label>
                <Input
                  value={formData.licensePlate}
                  onChange={(e) => handleChange('licensePlate', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="License Plate"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Make</label>
                <Input
                  value={formData.make}
                  onChange={(e) => handleChange('make', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Make"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Model</label>
                <Input
                  value={formData.model}
                  onChange={(e) => handleChange('model', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Model"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Year</label>
                <Input
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleChange('year', parseInt(e.target.value) || new Date().getFullYear())}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Year"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Color</label>
                <Input
                  value={formData.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Color"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">VIN</label>
                <Input
                  value={formData.vin}
                  onChange={(e) => handleChange('vin', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="VIN"
                  required
                />
              </div>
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
                <label className="block text-sm font-medium text-black mb-1">Customer ID</label>
                <Input
                  value={formData.customerId}
                  onChange={(e) => handleChange('customerId', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Customer ID"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Mileage</label>
                <Input
                  type="number"
                  value={formData.mileage}
                  onChange={(e) => handleChange('mileage', parseInt(e.target.value) || 0)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Mileage"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Status</label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-2 border-blue-100">
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="In Service">In Service</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Last Service</label>
                <Input
                  type="date"
                  value={formData.lastService}
                  onChange={(e) => handleChange('lastService', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Last Service"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-1">Next Service</label>
                <Input
                  type="date"
                  value={formData.nextService}
                  onChange={(e) => handleChange('nextService', e.target.value)}
                  className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="Next Service"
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
                {vehicle ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
