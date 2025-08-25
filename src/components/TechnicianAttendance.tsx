import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/context/AppContext';
import { useNotifications } from '@/context/NotificationContext';
import { Clock, Calendar as CalendarIcon, User, CheckCircle, XCircle, AlertCircle, TrendingUp, BarChart3, Download } from 'lucide-react';
import { format, isToday, isYesterday, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';

interface AttendanceRecord {
  id: string;
  technicianId: string;
  technicianName: string;
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'Leave';
  notes: string;
  overtime: number; // in minutes
  breaks: Array<{
    start: string;
    end: string;
    duration: number; // in minutes
  }>;
}

const TechnicianAttendance: React.FC = () => {
  const { technicians, attendanceRecords, addAttendanceRecord, updateAttendanceRecord, deleteAttendanceRecord } = useAppContext();
  const { addNotification } = useNotifications();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTechnician, setSelectedTechnician] = useState<string>('all');
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);

  const filteredRecords = useMemo(() => {
    return attendanceRecords.filter(record => {
      const matchesDate = isSameDay(new Date(record.date), selectedDate);
      const matchesTechnician = selectedTechnician === 'all' || record.technicianId === selectedTechnician;
      return matchesDate && matchesTechnician;
    });
  }, [attendanceRecords, selectedDate, selectedTechnician]);

  const weekDates = useMemo(() => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const end = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [selectedDate]);

  const attendanceStats = useMemo(() => {
    const todayRecords = attendanceRecords.filter(record => 
      isSameDay(new Date(record.date), selectedDate)
    );
    
    const total = todayRecords.length;
    const present = todayRecords.filter(r => r.status === 'Present').length;
    const absent = todayRecords.filter(r => r.status === 'Absent').length;
    const late = todayRecords.filter(r => r.status === 'Late').length;
    const onLeave = todayRecords.filter(r => r.status === 'Leave').length;
    
    return { total, present, absent, late, onLeave };
  }, [attendanceRecords, selectedDate]);

  const handleAddRecord = (record: Omit<AttendanceRecord, 'id'>) => {
    addAttendanceRecord(record);
    setShowAddRecord(false);
    addNotification({
      title: 'Success',
      message: 'Attendance record added successfully',
      type: 'success'
    });
  };

  const handleUpdateRecord = (record: AttendanceRecord) => {
    updateAttendanceRecord(record.id, record);
    setEditingRecord(null);
    addNotification({
      title: 'Success',
      message: 'Attendance record updated successfully',
      type: 'success'
    });
  };

  const handleDeleteRecord = (id: string) => {
    deleteAttendanceRecord(id);
    addNotification({
      title: 'Success',
      message: 'Attendance record deleted successfully',
      type: 'success'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Present': return 'bg-green-100 text-green-800';
      case 'Absent': return 'bg-red-100 text-red-800';
      case 'Late': return 'bg-blue-100 text-blue-800';
      case 'Half Day': return 'bg-orange-100 text-orange-800';
      case 'Leave': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateWorkHours = (clockIn: string, clockOut: string) => {
    if (!clockIn || !clockOut) return 0;
    const start = new Date(`2000-01-01T${clockIn}`);
    const end = new Date(`2000-01-01T${clockOut}`);
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  };

  const formatTime = (time: string) => {
    return time ? format(new Date(`2000-01-01T${time}`), 'h:mm a') : 'Not set';
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-white dark:bg-slate-900 min-h-screen">
      <Card className="bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-900 shadow-medium">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-blue-700 dark:text-blue-300">Technician Attendance</CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
          </div>
          <Dialog open={showAddRecord} onOpenChange={setShowAddRecord}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Clock className="h-4 w-4 mr-2" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Attendance Record</DialogTitle>
              </DialogHeader>
              <AttendanceForm 
                date={format(selectedDate, 'yyyy-MM-dd')}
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
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{attendanceStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Present</p>
                <p className="text-2xl font-bold text-green-600">{attendanceStats.present}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Absent</p>
                <p className="text-2xl font-bold text-red-600">{attendanceStats.absent}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Late</p>
                <p className="text-2xl font-bold text-blue-600">{attendanceStats.late}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">On Leave</p>
                <p className="text-2xl font-bold text-purple-600">{attendanceStats.onLeave}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                value={format(selectedDate, 'yyyy-MM-dd')}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedDate(new Date());
                setSelectedTechnician('all');
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg">Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Weekly View */}
      <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg">Weekly Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {weekDates.map((date) => {
              const dayRecords = attendanceRecords.filter(record => 
                isSameDay(new Date(record.date), date)
              );
              const presentCount = dayRecords.filter(r => r.status === 'Present').length;
              const totalCount = dayRecords.length;
              
              return (
                <div
                  key={date.toISOString()}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    isSameDay(date, selectedDate)
                      ? 'bg-blue-100 border-blue-300 dark:bg-blue-900 dark:border-blue-700'
                      : 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                  }`}
                  onClick={() => setSelectedDate(date)}
                >
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {format(date, 'EEE')}
                    </p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {format(date, 'd')}
                    </p>
                    <div className="mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {presentCount}/{totalCount}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records */}
      <Card className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg">Attendance Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRecords.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{record.technicianName}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatTime(record.clockIn)} - {formatTime(record.clockOut)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <Badge className={getStatusColor(record.status)}>
                    {record.status}
                  </Badge>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {record.clockIn && record.clockOut 
                        ? `${calculateWorkHours(record.clockIn, record.clockOut).toFixed(1)}h`
                        : 'N/A'
                      }
                    </p>
                    {record.overtime > 0 && (
                      <p className="text-xs text-orange-600">+{record.overtime}m OT</p>
                    )}
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingRecord(record)}
                      >
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Attendance Record</DialogTitle>
                      </DialogHeader>
                      <AttendanceForm 
                        record={editingRecord}
                        technicians={technicians}
                        onSubmit={handleUpdateRecord}
                        onCancel={() => setEditingRecord(null)}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            ))}
            
            {filteredRecords.length === 0 && (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No attendance records</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No attendance records found for the selected date and technician.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Attendance Form Component
interface AttendanceFormProps {
  record?: AttendanceRecord | null;
  date?: string;
  technicians: any[];
  onSubmit: (record: AttendanceRecord | Omit<AttendanceRecord, 'id'>) => void;
  onCancel?: () => void;
}

const AttendanceForm: React.FC<AttendanceFormProps> = ({ record, date, technicians, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    technicianId: record?.technicianId || '',
    technicianName: record?.technicianName || '',
    date: record?.date || date || format(new Date(), 'yyyy-MM-dd'),
    clockIn: record?.clockIn || '',
    clockOut: record?.clockOut || '',
    status: record?.status || 'Present',
    notes: record?.notes || '',
    overtime: record?.overtime || 0,
    breaks: record?.breaks || []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // If editing existing record, include its id
    if (record && 'id' in record) {
      onSubmit({ ...formData, id: record.id } as any);
    } else {
      onSubmit(formData as any);
    }
  };

  const handleTechnicianChange = (technicianId: string) => {
    const technician = technicians.find((t: any) => t.id === technicianId);
    setFormData(prev => ({
      ...prev,
      technicianId,
      technicianName: technician ? technician.name : ''
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="clockIn">Clock In</Label>
          <Input
            id="clockIn"
            type="time"
            value={formData.clockIn || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, clockIn: e.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="clockOut">Clock Out</Label>
          <Input
            id="clockOut"
            type="time"
            value={formData.clockOut || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, clockOut: e.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Present">Present</SelectItem>
              <SelectItem value="Absent">Absent</SelectItem>
              <SelectItem value="Late">Late</SelectItem>
              <SelectItem value="Half Day">Half Day</SelectItem>
              <SelectItem value="Leave">Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="overtime">Overtime (minutes)</Label>
          <Input
            id="overtime"
            type="number"
            value={formData.overtime}
            onChange={(e) => setFormData(prev => ({ ...prev, overtime: parseInt(e.target.value) || 0 }))}
          />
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

export default TechnicianAttendance; 