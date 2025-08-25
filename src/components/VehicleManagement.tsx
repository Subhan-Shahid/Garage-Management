import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Edit, Car, Calendar, User, AlertTriangle, Trash2, X } from 'lucide-react';
import { VehicleForm } from './VehicleForm';
import { JobCardForm } from './JobCardForm';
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
import { useAppContext, Vehicle } from '@/context/AppContext';

export const VehicleManagement: React.FC = () => {
  const { vehicles, setVehicles, jobCards } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [showHistoryFor, setShowHistoryFor] = useState<Vehicle | null>(null);
  const [showJobFormFor, setShowJobFormFor] = useState<Vehicle | null>(null);
  
  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vehicle.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vehicle.status.toLowerCase().replace(' ', '') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-white text-blue-600 border-blue-200';
      case 'In Service': return 'bg-blue-600 text-white';
      case 'Inactive': return 'bg-black text-white';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `VEH${String(vehicles.length + 1).padStart(3, '0')}`
    };
    setVehicles([...vehicles, newVehicle]);
    setShowForm(false);
  };

  const handleEditVehicle = (vehicleData: Vehicle) => {
    setVehicles(vehicles.map(v => v.id === vehicleData.id ? vehicleData : v));
    setEditingVehicle(null);
    setShowForm(false);
  };

  return (
    <div className="p-6 min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="p-6 space-y-6">
        {/* Header with Search, Filter and Add Button */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
              <Input
                placeholder="Search vehicles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-2 border-blue-100 focus:border-blue-500 bg-white"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 border-2 border-blue-100 bg-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-white border-2 border-blue-100">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inservice">In Service</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </Button>
        </div>

        {/* Vehicle Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => (
            <Card key={vehicle.id} className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700 hover:border-blue-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">
                    {vehicle.licensePlate}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(vehicle.status)}`}>
                      {vehicle.status}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingVehicle(vehicle); setShowForm(true); }}>
                      <Edit className="w-4 h-4 text-blue-600" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4 text-blue-600" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Vehicle?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete vehicle <span className="font-semibold">{vehicle.licensePlate}</span>? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => setVehicles(vehicles.filter(v => v.id !== vehicle.id))} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                <p className="text-sm text-blue-600 font-medium">{vehicle.id}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <h4 className="font-medium text-black dark:text-slate-200">Info</h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <Car className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-black">{vehicle.year} {vehicle.make} {vehicle.model}</span>
                    </div>
                    <div className="text-sm text-black">
                      <p>Color: {vehicle.color}</p>
                      <p>VIN: {vehicle.vin}</p>
                      <p>Mileage: {vehicle.mileage.toLocaleString()} km</p>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <User className="w-4 h-4 text-blue-600" />
                      <span className="text-black">{vehicle.customerName}</span>
                    </div>
                  </div>
                </div>
                
                <div className="pt-3 border-t border-blue-100 space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-600">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Last: {vehicle.lastService}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Next: {vehicle.nextService}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => setShowHistoryFor(vehicle)}>
                    Service History
                  </Button>
                  <Button size="sm" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white" onClick={() => setShowJobFormFor(vehicle)}>
                    Schedule Service
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredVehicles.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-medium text-black mb-2">No vehicles found</h3>
            <p className="text-blue-600 mb-4">Try adjusting your search terms or add a new vehicle.</p>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          </div>
        )}

        {/* Vehicle Form Modal */}
        {showForm && (
          <VehicleForm
            vehicle={editingVehicle}
            onSave={editingVehicle ? handleEditVehicle : handleAddVehicle}
            onCancel={() => {
              setShowForm(false);
              setEditingVehicle(null);
            }}
          />
        )}
        {/* Service History Modal */}
        {showHistoryFor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg flex justify-between items-center">
                <CardTitle>Service History for {showHistoryFor.licensePlate}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowHistoryFor(null)} className="text-white hover:bg-blue-700"><X className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {jobCards.filter(j => j.vehicle.includes(showHistoryFor.licensePlate)).length === 0 ? (
                  <div className="text-center text-blue-600">No service history found for this vehicle.</div>
                ) : (
                  jobCards.filter(j => j.vehicle.includes(showHistoryFor.licensePlate)).map(job => (
                    <div key={job.id} className="border-b border-blue-100 py-2">
                      <div className="font-semibold text-black dark:text-white">{job.dateCreated}: {job.service}</div>
                      <div className="text-sm text-blue-600">Technician: {job.technician} | Status: {job.status}</div>
                      <div className="text-xs text-slate-500">Priority: {job.priority}</div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
        {/* Schedule Service Modal */}
        {showJobFormFor && (
          <JobCardForm
            job={null}
            onSave={() => setShowJobFormFor(null)}
            onCancel={() => setShowJobFormFor(null)}
            customerName={showJobFormFor.customerName}
            customerVehicles={[{
              id: showJobFormFor.id,
              year: showJobFormFor.year,
              make: showJobFormFor.make,
              model: showJobFormFor.model,
              licensePlate: showJobFormFor.licensePlate
            }]}
          />
        )}
      </div>
    </div>
  );
};
