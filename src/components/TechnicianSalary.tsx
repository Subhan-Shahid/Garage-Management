import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/context/AppContext';
import { useNotifications } from '@/context/NotificationContext';
import { DollarSign, TrendingUp, Calendar, User, Calculator, Download, Plus, Edit, Trash2, Award, AlertCircle, Clock } from 'lucide-react';
import { useCurrencyFormatter } from '@/utils/format';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

interface SalaryRecord {
  id: string;
  technicianId: string;
  technicianName: string;
  month: string; // YYYY-MM format
  baseSalary: number;
  overtimePay: number;
  bonuses: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
  }>;
  deductions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
  }>;
  totalSalary: number;
  netSalary: number;
  status: 'Pending' | 'Paid' | 'Processing';
  paymentDate?: string;
  notes: string;
}

const TechnicianSalary: React.FC = () => {
  const formatCurrency = useCurrencyFormatter();
  const { technicians, salaryRecords, addSalaryRecord, updateSalaryRecord, deleteSalaryRecord } = useAppContext();
  const { addNotification } = useNotifications();
  const [selectedMonth, setSelectedMonth] = useState<string>(format(new Date(), 'yyyy-MM'));
  const [selectedTechnician, setSelectedTechnician] = useState<string>('all');
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SalaryRecord | null>(null);
  
  const filteredRecords = useMemo(() => {
    return salaryRecords.filter(record => {
      const matchesMonth = record.month === selectedMonth;
      const matchesTechnician = selectedTechnician === 'all' || record.technicianId === selectedTechnician;
      return matchesMonth && matchesTechnician;
    });
  }, [salaryRecords, selectedMonth, selectedTechnician]);

  const salaryStats = useMemo(() => {
    const monthRecords = salaryRecords.filter(record => record.month === selectedMonth);
    
    const totalBaseSalary = monthRecords.reduce((sum, record) => sum + record.baseSalary, 0);
    const totalOvertime = monthRecords.reduce((sum, record) => sum + record.overtimePay, 0);
    const totalBonuses = monthRecords.reduce((sum, record) => 
      sum + record.bonuses.reduce((bonusSum, bonus) => bonusSum + bonus.amount, 0), 0
    );
    const totalDeductions = monthRecords.reduce((sum, record) => 
      sum + record.deductions.reduce((deductionSum, deduction) => deductionSum + deduction.amount, 0), 0
    );
    const totalNetSalary = monthRecords.reduce((sum, record) => sum + record.netSalary, 0);
    
    return {
      totalBaseSalary,
      totalOvertime,
      totalBonuses,
      totalDeductions,
      totalNetSalary,
      recordCount: monthRecords.length
    };
  }, [salaryRecords, selectedMonth]);

  const availableMonths = useMemo(() => {
    const months = eachMonthOfInterval({
      start: subMonths(new Date(), 11),
      end: new Date()
    });
    return months.map(month => format(month, 'yyyy-MM'));
  }, []);

  const handleAddRecord = (record: Omit<SalaryRecord, 'id'>) => {
    addSalaryRecord(record);
    setShowAddRecord(false);
    addNotification({
      title: 'Success',
      message: 'Salary record added successfully',
      type: 'success'
    });
  };

  const handleUpdateRecord = (record: SalaryRecord) => {
    updateSalaryRecord(record.id, record);
    setEditingRecord(null);
    addNotification({
      title: 'Success',
      message: 'Salary record updated successfully',
      type: 'success'
    });
  };

  const handleDeleteRecord = (id: string) => {
    deleteSalaryRecord(id);
    addNotification({
      title: 'Success',
      message: 'Salary record deleted successfully',
      type: 'success'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-blue-100 text-blue-800';
      case 'Processing': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-white dark:bg-slate-900 min-h-screen">
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
              <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-blue-700 dark:text-blue-300">Salary Management</CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {format(new Date(selectedMonth + '-01'), 'MMMM yyyy')} • {filteredRecords.length} records
              </p>
            </div>
          </div>
          <Dialog open={showAddRecord} onOpenChange={setShowAddRecord}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Salary Record
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[90vw] sm:w-auto sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Salary Record</DialogTitle>
              </DialogHeader>
              <SalaryForm 
                month={selectedMonth}
                technicians={technicians}
                onSubmit={handleAddRecord}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Base Salary</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {formatCurrency(salaryStats.totalBaseSalary)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Overtime</p>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(salaryStats.totalOvertime)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Award className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bonuses</p>
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(salaryStats.totalBonuses)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Deductions</p>
                <p className="text-lg font-bold text-red-600">
                  {formatCurrency(salaryStats.totalDeductions)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Net Pay</p>
                <p className="text-lg font-bold text-purple-600">
                  {formatCurrency(salaryStats.totalNetSalary)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Month</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableMonths.map((month) => (
                    <SelectItem key={month} value={month}>
                      {format(new Date(month + '-01'), 'MMMM yyyy')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Technician</Label>
              <Select value={selectedTechnician} onValueChange={setSelectedTechnician}>
                <SelectTrigger>
                  <SelectValue placeholder="All Technicians" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Technicians</SelectItem>
                  {technicians.map((tech: any) => (
                    <SelectItem key={tech.id} value={tech.id}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedMonth(format(new Date(), 'yyyy-MM'));
                  setSelectedTechnician('all');
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Salary Records */}
      <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg">Salary Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRecords.map((record) => (
              <div key={record.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                        {record.technicianName}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {format(new Date(record.month + '-01'), 'MMMM yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(record.status)}>
                      {record.status}
                    </Badge>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingRecord(record)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="w-[90vw] sm:w-auto sm:max-w-lg md:max-w-xl lg:max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Edit Salary Record</DialogTitle>
                        </DialogHeader>
                        <SalaryForm 
                          record={editingRecord}
                          technicians={technicians}
                          onSubmit={handleUpdateRecord}
                          onCancel={() => setEditingRecord(null)}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Base Salary</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(record.baseSalary)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Overtime</p>
                    <p className="text-lg font-semibold text-orange-600">
                      {formatCurrency(record.overtimePay)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Bonuses</p>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(record.bonuses.reduce((sum, bonus) => sum + bonus.amount, 0))}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Deductions</p>
                    <p className="text-lg font-semibold text-red-600">
                      {formatCurrency(record.deductions.reduce((sum, deduction) => sum + deduction.amount, 0))}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Bonuses</h4>
                    <div className="space-y-2">
                      {record.bonuses.map((bonus) => (
                        <div key={bonus.id} className="flex justify-between items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{bonus.type}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">{bonus.description}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-green-600">
                              {formatCurrency(bonus.amount)}
                            </span>
                            
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Deductions</h4>
                    <div className="space-y-2">
                      {record.deductions.map((deduction) => (
                        <div key={deduction.id} className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{deduction.type}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">{deduction.description}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-red-600">
                              {formatCurrency(deduction.amount)}
                            </span>
                            
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Net Salary</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {formatCurrency(record.netSalary)}
                      </p>
                    </div>
                    {record.paymentDate && (
                      <div className="text-right">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Paid on</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {format(new Date(record.paymentDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {filteredRecords.length === 0 && (
              <div className="text-center py-8">
                <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No salary records</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No salary records found for the selected month and technician.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Salary Form Component
interface SalaryFormProps {
  record?: SalaryRecord | null;
  month?: string;
  technicians: any[];
  onSubmit: (record: Omit<SalaryRecord, 'id'>) => void;
  onCancel?: () => void;
}

const SalaryForm: React.FC<SalaryFormProps> = ({ record, month, technicians, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    technicianId: record?.technicianId || '',
    technicianName: record?.technicianName || '',
    month: record?.month || month || format(new Date(), 'yyyy-MM'),
    baseSalary: record?.baseSalary || 0,
    overtimePay: record?.overtimePay || 0,
    bonuses: record?.bonuses || [],
    deductions: record?.deductions || [],
    status: record?.status || 'Pending',
    paymentDate: record?.paymentDate || '',
    notes: record?.notes || ''
  });

  const [bonusType, setBonusType] = useState('');
  const [bonusAmount, setBonusAmount] = useState('');
  const [bonusDescription, setBonusDescription] = useState('');
  const [deductionType, setDeductionType] = useState('');
  const [deductionAmount, setDeductionAmount] = useState('');
  const [deductionDescription, setDeductionDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate totals
    const totalBonuses = formData.bonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
    const totalDeductions = formData.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
    const totalSalary = formData.baseSalary + formData.overtimePay + totalBonuses;
    const netSalary = totalSalary - totalDeductions;

    const recordData: any = {
      ...formData,
      totalSalary,
      netSalary,
    };
    if (record?.id) {
      recordData.id = record.id;
    }
    onSubmit(recordData);
  };

  const handleTechnicianChange = (technicianId: string) => {
    const technician = technicians.find((t: any) => t.id === technicianId);
    setFormData(prev => ({
      ...prev,
      technicianId,
      technicianName: technician ? technician.name : ''
    }));
  };

  const addBonus = () => {
    if (bonusType && bonusAmount) {
      const newBonus = {
        id: Date.now().toString(),
        type: bonusType,
        amount: parseFloat(bonusAmount),
        description: bonusDescription
      };
      setFormData(prev => ({
        ...prev,
        bonuses: [...prev.bonuses, newBonus]
      }));
      setBonusType('');
      setBonusAmount('');
      setBonusDescription('');
    }
  };

  const removeBonus = (bonusId: string) => {
    setFormData(prev => ({
      ...prev,
      bonuses: prev.bonuses.filter(b => b.id !== bonusId)
    }));
  };

  const addDeduction = () => {
    if (deductionType && deductionAmount) {
      const newDeduction = {
        id: Date.now().toString(),
        type: deductionType,
        amount: parseFloat(deductionAmount),
        description: deductionDescription
      };
      setFormData(prev => ({
        ...prev,
        deductions: [...prev.deductions, newDeduction]
      }));
      setDeductionType('');
      setDeductionAmount('');
      setDeductionDescription('');
    }
  };

  const removeDeduction = (deductionId: string) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.filter(d => d.id !== deductionId)
    }));
  };

  const formatCurrency = useCurrencyFormatter();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="technician">Technician</Label>
          <Select value={formData.technicianId} onValueChange={handleTechnicianChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select technician" />
            </SelectTrigger>
            <SelectContent>
              {technicians.map((tech: any) => (
                <SelectItem key={tech.id} value={tech.id}>
                  {tech.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="month">Month</Label>
          <Input
            id="month"
            type="month"
            value={formData.month}
            onChange={(e) => setFormData(prev => ({ ...prev, month: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="baseSalary">Base Salary</Label>
          <Input
            id="baseSalary"
            type="number"
            value={formData.baseSalary}
            onChange={(e) => setFormData(prev => ({ ...prev, baseSalary: parseFloat(e.target.value) || 0 }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="overtimePay">Overtime Pay</Label>
          <Input
            id="overtimePay"
            type="number"
            value={formData.overtimePay}
            onChange={(e) => setFormData(prev => ({ ...prev, overtimePay: parseFloat(e.target.value) || 0 }))}
          />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Processing">Processing</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="paymentDate">Payment Date</Label>
          <Input
            id="paymentDate"
            type="date"
            value={formData.paymentDate}
            onChange={(e) => setFormData(prev => ({ ...prev, paymentDate: e.target.value }))}
          />
        </div>
      </div>

      {/* Bonuses */}
      <div>
        <Label>Bonuses</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
          <Input
            placeholder="Bonus type"
            value={bonusType}
            onChange={(e) => setBonusType(e.target.value)}
          />
          <Input
            placeholder="Amount"
            type="number"
            value={bonusAmount}
            onChange={(e) => setBonusAmount(e.target.value)}
          />
          <Button type="button" onClick={addBonus}>Add Bonus</Button>
        </div>
        <Input
          placeholder="Description (optional)"
          value={bonusDescription}
          onChange={(e) => setBonusDescription(e.target.value)}
          className="mb-2"
        />
        <div className="space-y-2">
          {formData.bonuses.map((bonus) => (
            <div key={bonus.id} className="flex justify-between items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
              <div>
                <p className="text-sm font-medium">{bonus.type}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{bonus.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold text-green-600">
                  {formatCurrency(bonus.amount)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeBonus(bonus.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deductions */}
      <div>
        <Label>Deductions</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
          <Input
            placeholder="Deduction type"
            value={deductionType}
            onChange={(e) => setDeductionType(e.target.value)}
          />
          <Input
            placeholder="Amount"
            type="number"
            value={deductionAmount}
            onChange={(e) => setDeductionAmount(e.target.value)}
          />
          <Button type="button" onClick={addDeduction}>Add Deduction</Button>
        </div>
        <Input
          placeholder="Description (optional)"
          value={deductionDescription}
          onChange={(e) => setDeductionDescription(e.target.value)}
          className="mb-2"
        />
        <div className="space-y-2">
          {formData.deductions.map((deduction) => (
            <div key={deduction.id} className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
              <div>
                <p className="text-sm font-medium">{deduction.type}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{deduction.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold text-red-600">
                  {formatCurrency(deduction.amount)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDeduction(deduction.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
          placeholder="Additional notes..."
        />
      </div>

      <div className="flex justify-end space-x-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">
          {record ? 'Update Record' : 'Add Record'}
        </Button>
      </div>
    </form>
  );
};

export default TechnicianSalary; 