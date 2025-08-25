export type Status = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Appointment {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  vehicle: string;
  service: string;
  technician: string;
  date: string;
  time: string;
  duration: number;
  status: Status;
  priority: Priority;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentFormData extends Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'> {}

export interface Stats {
  totalAppointments: number;
  todaysAppointments: number;
  activeJobs: number;
  vehiclesServiced: number;
  completedThisWeek: number;
  weekTrend: 'up' | 'down' | 'neutral';
  weekTrendValue: string;
  lastWeekCompleted: number;
}
