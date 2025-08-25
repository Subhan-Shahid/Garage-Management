
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Edit, Car, Phone, Mail, Trash2, X } from 'lucide-react';
import { CustomerForm } from './CustomerForm';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { JobCardForm } from './JobCardForm';
import { useAppContext, Vehicle } from '@/context/AppContext';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  vehicleCount: number;
  lastService: string;
}

export const CustomerManagement: React.FC = () => {
  const { customers, setCustomers, vehicles } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showVehiclesFor, setShowVehiclesFor] = useState<Customer | null>(null);
  const [showJobFormFor, setShowJobFormFor] = useState<Customer | null>(null);

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const handleAddCustomer = (customerData: Omit<Customer, 'id'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `CUST${String(customers.length + 1).padStart(3, '0')}`
    };
    setCustomers([...customers, newCustomer]);
    setShowForm(false);
  };

  const handleEditCustomer = (customerData: Customer) => {
    setCustomers(customers.map(c => c.id === customerData.id ? customerData : c));
    setEditingCustomer(null);
    setShowForm(false);
  };

  const handleDeleteCustomer = (id: string) => {
    setDeleteId(id);
  };
  const confirmDeleteCustomer = () => {
    if (deleteId) {
      setCustomers(customers.filter(c => c.id !== deleteId));
      setDeleteId(null);
    }
  };

  const openEditForm = (customer: Customer) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const openAddForm = () => {
    setEditingCustomer(null);
    setShowForm(true);
  };

  return (
    <div className="p-6 min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="p-6 space-y-6">
        {/* Header with Search and Add Button */}
        <div className="flex justify-between items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-2 border-blue-100 focus:border-blue-500 bg-white"
            />
          </div>
          <Button 
            onClick={openAddForm}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </div>

        {/* Customer Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">
                    {customer.name}
                  </CardTitle>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => openEditForm(customer)}>
                      <Edit className="w-4 h-4 text-blue-600" />
                    </Button>
                    <AlertDialog open={!!deleteId && deleteId === customer.id} onOpenChange={open => { if (!open) setDeleteId(null); }}>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteCustomer(customer.id)}>
                          <Trash2 className="w-4 h-4 text-blue-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-semibold">{customer.name}</span>? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={confirmDeleteCustomer} className="bg-red-600 hover:bg-red-700 text-white">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                <p className="text-sm text-blue-600 font-medium">ID: {customer.id}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="w-4 h-4 text-blue-400" />
                  <span className="text-black">{customer.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Phone className="w-4 h-4 text-blue-400" />
                  <span className="text-black">{customer.phone}</span>
                </div>
                <div className="text-sm text-black">
                  {customer.address}
                </div>
                
                <div className="pt-3 border-t border-blue-100">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1">
                      <Car className="w-4 h-4 text-blue-600" />
                      <span className="text-black">{customer.vehicleCount} Vehicle(s)</span>
                    </div>
                    <span className="text-blue-600">Last: {customer.lastService}</span>
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => setShowVehiclesFor(customer)}>
                    View Vehicles
                  </Button>
                  <Button size="sm" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white" onClick={() => setShowJobFormFor(customer)}>
                    New Job
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-medium text-black mb-2">No customers found</h3>
            <p className="text-blue-600 mb-4">Try adjusting your search terms or add a new customer.</p>
            <Button 
              onClick={openAddForm}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </div>
        )}

        {/* Customer Form Modal */}
        {showForm && (
          <CustomerForm
            customer={editingCustomer}
            onSave={editingCustomer ? handleEditCustomer : handleAddCustomer}
            onCancel={() => {
              setShowForm(false);
              setEditingCustomer(null);
            }}
          />
        )}
        {/* Vehicles Modal */}
        {showVehiclesFor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg flex justify-between items-center">
                <CardTitle>Vehicles for {showVehiclesFor.name}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowVehiclesFor(null)} className="text-white hover:bg-blue-700"><X className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {vehicles.filter(v => v.customerId === showVehiclesFor.id).length === 0 ? (
                  <div className="text-center text-blue-600">No vehicles found for this customer.</div>
                ) : (
                  vehicles.filter(v => v.customerId === showVehiclesFor.id).map(vehicle => (
                    <div key={vehicle.id} className="border-b border-blue-100 py-2">
                      <div className="font-semibold text-black dark:text-white">{vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.licensePlate})</div>
                      <div className="text-sm text-blue-600">VIN: {vehicle.vin} | Color: {vehicle.color} | Mileage: {vehicle.mileage.toLocaleString()} km</div>
                      <div className="text-xs text-slate-500">Status: {vehicle.status}</div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
        {/* Job Card Form Modal */}
        {showJobFormFor && (
          <JobCardForm
            job={null}
            onSave={() => setShowJobFormFor(null)}
            onCancel={() => setShowJobFormFor(null)}
            customerName={showJobFormFor.name}
            customerVehicles={vehicles.filter(v => v.customerId === showJobFormFor.id)}
          />
        )}
      </div>
    </div>
  );
};
