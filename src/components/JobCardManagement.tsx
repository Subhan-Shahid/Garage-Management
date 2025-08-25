import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Edit, User, Car, Calendar, Clock, Trash2, X } from 'lucide-react';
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
import { useAppContext, JobCard } from '@/context/AppContext';

export const JobCardManagement: React.FC = () => {
  const { jobCards, setJobCards } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<JobCard | null>(null);
  const [viewDetailsJob, setViewDetailsJob] = useState<JobCard | null>(null);
  const [updateStatusJob, setUpdateStatusJob] = useState<JobCard | null>(null);
  
  const filteredJobCards = jobCards.filter(job => {
    const matchesSearch = job.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-blue-600 text-white';
      case 'Medium': return 'bg-white text-blue-600 border-blue-200';
      case 'Low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-white text-blue-600 border-blue-200';
      case 'In Progress': return 'bg-blue-600 text-white';
      case 'Cancelled': return 'bg-black text-white';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const handleAddJob = (jobData: Omit<JobCard, 'id'>) => {
    const newJob: JobCard = {
      ...jobData,
      id: `JC${String(jobCards.length + 1).padStart(3, '0')}`
    };
    setJobCards([...jobCards, newJob]);
    setShowForm(false);
  };

  const handleEditJob = (jobData: JobCard) => {
    setJobCards(jobCards.map(j => j.id === jobData.id ? jobData : j));
    setEditingJob(null);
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
                placeholder="Search job cards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 border-2 border-blue-100 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-800 border-2 border-blue-100 text-black dark:text-slate-200">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Job Card
          </Button>
        </div>

        {/* Job Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredJobCards.map((job) => (
            <Card key={job.id} className="bg-white dark:bg-slate-800 border-2 border-blue-100 hover:border-blue-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-blue-600 dark:text-blue-300">
                    {job.id}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(job.status)}`}>{job.status}</span>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingJob(job); setShowForm(true); }}>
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
                          <AlertDialogTitle className="dark:text-white">Delete Job Card?</AlertDialogTitle>
                          <AlertDialogDescription className="dark:text-slate-200">
                            Are you sure you want to delete job card <span className="font-semibold">{job.id}</span>? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => setJobCards(jobCards.filter(j => j.id !== job.id))} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium border ${getPriorityColor(job.priority)}`}>{job.priority} Priority</span>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-sm">
                    <User className="w-4 h-4 text-blue-400" />
                    <span className="font-medium text-black dark:text-slate-200">{job.customerName}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Car className="w-4 h-4 text-blue-400" />
                    <span className="text-black dark:text-slate-200">{job.vehicle}</span>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-black dark:text-slate-200">Service:</p>
                    <p className="text-black dark:text-slate-200">{job.service}</p>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <User className="w-4 h-4 text-blue-400" />
                    <span className="text-black dark:text-slate-200">Technician: {job.technician}</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-blue-100 space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-600 dark:text-blue-300">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Created: {job.dateCreated}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>Est: {job.estimatedCompletion}</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1 border-blue-200 text-blue-600 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700" onClick={() => setViewDetailsJob(job)}>
                    View Details
                  </Button>
                  <Button size="sm" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white" onClick={() => setUpdateStatusJob(job)}>
                    Update Status
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {/* Empty State */}
        {filteredJobCards.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-medium text-black dark:text-white mb-2">No job cards found</h3>
            <p className="text-blue-600 dark:text-blue-300 mb-4">Try adjusting your search terms or create a new job card.</p>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Job Card
            </Button>
          </div>
        )}
        {/* Job Card Form Modal */}
        {showForm && (
          <JobCardForm
            job={editingJob}
            onSave={editingJob ? handleEditJob : handleAddJob}
            onCancel={() => {
              setShowForm(false);
              setEditingJob(null);
            }}
          />
        )}
        {/* View Details Modal */}
        {viewDetailsJob && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg flex justify-between items-center">
                <CardTitle>Job Card Details: {viewDetailsJob.id}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setViewDetailsJob(null)} className="text-white hover:bg-blue-700"><X className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div><b>Customer:</b> {viewDetailsJob.customerName}</div>
                <div><b>Vehicle:</b> {viewDetailsJob.vehicle}</div>
                <div><b>Service:</b> {viewDetailsJob.service}</div>
                <div><b>Technician:</b> {viewDetailsJob.technician}</div>
                <div><b>Status:</b> {viewDetailsJob.status}</div>
                <div><b>Priority:</b> {viewDetailsJob.priority}</div>
                <div><b>Date Created:</b> {viewDetailsJob.dateCreated}</div>
                <div><b>Estimated Completion:</b> {viewDetailsJob.estimatedCompletion}</div>
              </CardContent>
            </Card>
          </div>
        )}
        {/* Update Status Modal */}
        {updateStatusJob && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md bg-white dark:bg-slate-800 border-2 border-blue-100 max-h-[90vh] overflow-y-auto">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg flex justify-between items-center">
                <CardTitle>Update Status: {updateStatusJob.id}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setUpdateStatusJob(null)} className="text-white hover:bg-blue-700"><X className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-black mb-1">Status</label>
                  <Select value={updateStatusJob.status} onValueChange={(value) => setJobCards(jobCards.map(j => j.id === updateStatusJob.id ? { ...j, status: value as JobCard['status'] } : j))}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500 bg-white dark:bg-slate-800 text-black dark:text-slate-200">
                      <SelectValue placeholder="Select status" className="placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setUpdateStatusJob(null)}
                    className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                    onClick={() => setUpdateStatusJob(null)}
                  >
                    Done
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
