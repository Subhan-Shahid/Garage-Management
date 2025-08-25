import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAppContext } from '@/context/AppContext';
import { useNotifications } from '@/context/NotificationContext';
import { Search, Plus, Edit, Trash2, User, Phone, Mail, MapPin, Calendar, Clock, Star, Award, AlertCircle } from 'lucide-react';

interface Technician {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  position: string;
  department: string;
  hireDate: string;
  salary: number;
  status: 'Active' | 'Inactive' | 'On Leave';
  skills: string[];
  experience: number;
  rating: number;
  specializations: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  certifications: string[];
  notes: string;
}

const TechnicianManagement: React.FC = () => {
  const { technicians, setTechnicians, addTechnician, updateTechnician, deleteTechnician } = useAppContext();
  const { addNotification } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTechnician, setEditingTechnician] = useState<Technician | null>(null);

  const filteredTechnicians = useMemo(() => {
    return technicians.filter(technician => {
      const matchesSearch = technician.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           technician.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           technician.phone.includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || technician.status === statusFilter;
      const matchesDepartment = departmentFilter === 'all' || technician.department === departmentFilter;
      
      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [technicians, searchTerm, statusFilter, departmentFilter]);

  const handleAddTechnician = (technician: Omit<Technician, 'id'>) => {
    addTechnician(technician);
    setShowAddForm(false);
    addNotification({
      title: 'Success',
      message: 'Technician added successfully',
      type: 'success'
    });
  };

  const handleUpdateTechnician = (technician: Technician) => {
    updateTechnician(technician.id, technician);
    setEditingTechnician(null);
    addNotification({
      title: 'Success',
      message: 'Technician updated successfully',
      type: 'success'
    });
  };

  const handleDeleteTechnician = (id: string) => {
    deleteTechnician(id);
    addNotification({
      title: 'Success',
      message: 'Technician deleted successfully',
      type: 'success'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      case 'On Leave': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4.0) return 'text-blue-600';
    return 'text-red-600';
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in bg-white dark:bg-slate-900 min-h-screen">
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
              <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300">Technician Management</CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {filteredTechnicians.length} technicians • {technicians.filter(t => t.status === 'Active').length} active
              </p>
            </div>
          </div>
          <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Technician
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[90vw] sm:w-auto sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[80vh] overflow-y-auto bg-white dark:bg-slate-900">
              <DialogHeader>
                <DialogTitle>Add New Technician</DialogTitle>
              </DialogHeader>
              <TechnicianForm onSubmit={handleAddTechnician} />
            </DialogContent>
          </Dialog>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search technicians..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="On Leave">On Leave</SelectItem>
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="Service">Service</SelectItem>
                <SelectItem value="Body Shop">Body Shop</SelectItem>
                <SelectItem value="Parts">Parts</SelectItem>
                <SelectItem value="Sales">Sales</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDepartmentFilter('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Technicians Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTechnicians.map((technician) => (
          <Card key={technician.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{technician.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{technician.position}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingTechnician(technician)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[90vw] sm:w-auto sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[80vh] overflow-y-auto bg-white dark:bg-slate-900">
                      <DialogHeader>
                        <DialogTitle>Edit Technician</DialogTitle>
                      </DialogHeader>
                      <TechnicianForm 
                        technician={editingTechnician} 
                        onSubmit={handleUpdateTechnician}
                        onCancel={() => setEditingTechnician(null)}
                      />
                    </DialogContent>
                  </Dialog>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Technician</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {technician.name}? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteTechnician(technician.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor(technician.status)}>
                  {technician.status}
                </Badge>
                <div className="flex items-center space-x-1">
                  <Star className={`h-4 w-4 ${getRatingColor(technician.rating)}`} />
                  <span className={`text-sm font-medium ${getRatingColor(technician.rating)}`}>
                    {technician.rating}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">{technician.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">{technician.phone}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">{technician.department}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Hired: {new Date(technician.hireDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {technician.experience} years experience
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 mb-2">Skills</h4>
                <div className="flex flex-wrap gap-1">
                  {technician.skills.slice(0, 3).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {technician.skills.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{technician.skills.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100 mb-2">Specializations</h4>
                <div className="flex flex-wrap gap-1">
                  {technician.specializations.slice(0, 2).map((spec, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                  {technician.specializations.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{technician.specializations.length - 2} more
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTechnicians.length === 0 && (
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-8 text-center">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No technicians found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {searchTerm || statusFilter !== 'all' || departmentFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Get started by adding your first technician'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && departmentFilter === 'all' && (
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Technician
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Technician Form Component
interface TechnicianFormProps {
  technician?: Technician | null;
  // When adding, id is omitted; when editing, id is included
  onSubmit: (technician: Technician | Omit<Technician, 'id'>) => void;
  onCancel?: () => void;
}

const TechnicianForm: React.FC<TechnicianFormProps> = ({ technician, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: technician?.name || '',
    age: '',
    experience: technician?.experience || '',
    qualification: '',
    salary: technician?.salary || '',
    email: technician?.email || '',
    phone: technician?.phone || '',
    address: technician?.address || '',
    position: technician?.position || '',
    department: technician?.department || 'Service',
    hireDate: technician?.hireDate || new Date().toISOString().split('T')[0],
    status: technician?.status || 'Active',
    skills: technician?.skills || [],
    rating: technician?.rating || 0,
    specializations: technician?.specializations || [],
    emergencyContact: technician?.emergencyContact || {
      name: '',
      phone: '',
      relationship: ''
    },
    certifications: technician?.certifications || [],
    notes: technician?.notes || ''
  });

  const [skillInput, setSkillInput] = useState('');
  const [specializationInput, setSpecializationInput] = useState('');
  const [certificationInput, setCertificationInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Build technician object matching the Technician interface
    const technicianData: Omit<Technician, 'id'> = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      position: formData.position.trim(),
      department: formData.department,
      hireDate: formData.hireDate,
      salary: Number(formData.salary) || 0,
      status: formData.status as Technician['status'],
      skills: formData.skills,
      experience: Number(formData.experience) || 0,
      rating: formData.rating ?? 0,
      specializations: formData.specializations,
      emergencyContact: {
        name: formData.emergencyContact.name.trim(),
        phone: formData.emergencyContact.phone.trim(),
        relationship: formData.emergencyContact.relationship.trim()
      },
      certifications: formData.certifications,
      notes: formData.notes.trim()
    };

    if (technician) {
      // editing – ensure we keep the original id
      onSubmit({ ...technicianData, id: technician.id });
    } else {
      // adding new
      onSubmit(technicianData);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const addSpecialization = () => {
    if (specializationInput.trim() && !formData.specializations.includes(specializationInput.trim())) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, specializationInput.trim()]
      }));
      setSpecializationInput('');
    }
  };

  const removeSpecialization = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.filter(s => s !== spec)
    }));
  };

  const addCertification = () => {
    if (certificationInput.trim() && !formData.certifications.includes(certificationInput.trim())) {
      setFormData(prev => ({
        ...prev,
        certifications: [...prev.certifications, certificationInput.trim()]
      }));
      setCertificationInput('');
    }
  };

  const removeCertification = (cert: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c !== cert)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-900 p-4 rounded-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="age">Age</Label>
          <Input
            id="age"
            type="number"
            value={formData.age}
            onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="experience">Experience (years)</Label>
          <Input
            id="experience"
            type="number"
            value={formData.experience}
            onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="qualification">Qualification</Label>
          <Input
            id="qualification"
            value={formData.qualification}
            onChange={(e) => setFormData(prev => ({ ...prev, qualification: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="salary">Salary ($)</Label>
          <Input
            id="salary"
            type="number"
            value={formData.salary}
            onChange={(e) => setFormData(prev => ({ ...prev, salary: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="phone">Contact Number</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
            placeholder="e.g. +1 555-123-4567"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          value={formData.address}
          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
          required
        />
      </div>

      {/* Skills */}
      <div>
        <Label>Skills</Label>
        <div className="flex space-x-2 mb-2">
          <Input
            placeholder="Add a skill"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
          />
          <Button type="button" onClick={addSkill}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill, index) => (
            <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
              {skill} ×
            </Badge>
          ))}
        </div>
      </div>

      {/* Specializations */}
      <div>
        <Label>Specializations</Label>
        <div className="flex space-x-2 mb-2">
          <Input
            placeholder="Add a specialization"
            value={specializationInput}
            onChange={(e) => setSpecializationInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
          />
          <Button type="button" onClick={addSpecialization}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.specializations.map((spec, index) => (
            <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeSpecialization(spec)}>
              {spec} ×
            </Badge>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div>
        <Label>Certifications</Label>
        <div className="flex space-x-2 mb-2">
          <Input
            placeholder="Add a certification"
            value={certificationInput}
            onChange={(e) => setCertificationInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCertification())}
          />
          <Button type="button" onClick={addCertification}>Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.certifications.map((cert, index) => (
            <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeCertification(cert)}>
              {cert} ×
            </Badge>
          ))}
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="emergencyName">Emergency Contact Name</Label>
          <Input
            id="emergencyName"
            value={formData.emergencyContact.name}
            onChange={(e) => setFormData(prev => ({ 
              ...prev, 
              emergencyContact: { ...prev.emergencyContact, name: e.target.value }
            }))}
          />
        </div>
        <div>
          <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
          <Input
            id="emergencyPhone"
            value={formData.emergencyContact.phone}
            onChange={(e) => setFormData(prev => ({ 
              ...prev, 
              emergencyContact: { ...prev.emergencyContact, phone: e.target.value }
            }))}
          />
        </div>
        <div>
          <Label htmlFor="emergencyRelationship">Relationship</Label>
          <Input
            id="emergencyRelationship"
            value={formData.emergencyContact.relationship}
            onChange={(e) => setFormData(prev => ({ 
              ...prev, 
              emergencyContact: { ...prev.emergencyContact, relationship: e.target.value }
            }))}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          placeholder="Additional notes about the technician..."
        />
      </div>

      <div className="flex justify-end space-x-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
          Save
        </Button>
      </div>
    </form>
  );
};

export default TechnicianManagement; 