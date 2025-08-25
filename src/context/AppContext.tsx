import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Types
export type Status = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  vehicleCount: number;
  lastService: string;
}

export interface JobCard {
  id: string;
  customerName: string;
  vehicle: string;
  service: string;
  technician: string;
  status: Status;
  dateCreated: string;
  estimatedCompletion: string;
  priority: Priority;
}

export interface Vehicle {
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

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  supplier: string;
  location: string;
  lastUpdated: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Reorder';
}

export interface Technician {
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

export interface AttendanceRecord {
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

export interface SalaryRecord {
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

interface AppContextType {
  customers: Customer[];
  jobCards: JobCard[];
  vehicles: Vehicle[];
  inventory: InventoryItem[];
  categories: string[];
  services: string[];
  setServices: (services: string[]) => void;
  addService: (service: string) => void;
  removeService: (service: string) => void;
  setCategories: (categories: string[]) => void;
  addCategory: (category: string) => void;
  technicians: Technician[];
  attendanceRecords: AttendanceRecord[];
  salaryRecords: SalaryRecord[];
  setCustomers: (customers: Customer[]) => void;
  setJobCards: (jobCards: JobCard[]) => void;
  setVehicles: (vehicles: Vehicle[]) => void;
  setInventory: (inventory: InventoryItem[]) => void;
  setTechnicians: (technicians: Technician[]) => void;
  setAttendanceRecords: (records: AttendanceRecord[]) => void;
  setSalaryRecords: (records: SalaryRecord[]) => void;
  addJobCard: (jobCard: Omit<JobCard, 'id'>) => void;
  updateJobCard: (id: string, updates: Partial<JobCard>) => void;
  deleteJobCard: (id: string) => void;
  addTechnician: (technician: Omit<Technician, 'id'>) => void;
  updateTechnician: (id: string, updates: Partial<Technician>) => void;
  deleteTechnician: (id: string) => void;
  addAttendanceRecord: (record: Omit<AttendanceRecord, 'id'>) => void;
  updateAttendanceRecord: (id: string, updates: Partial<AttendanceRecord>) => void;
  deleteAttendanceRecord: (id: string) => void;
  addSalaryRecord: (record: Omit<SalaryRecord, 'id'>) => void;
  updateSalaryRecord: (id: string, updates: Partial<SalaryRecord>) => void;
  deleteSalaryRecord: (id: string) => void;

}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load from localStorage or use defaults
  // Remove any old hard-coded sample data that might still be sitting in localStorage
  useEffect(() => {
    ['technicians', 'salaryRecords', 'attendanceRecords'].forEach(key => {
      localStorage.removeItem(key);
    });
  }, []);

  const getInitial = <T,>(key: string, fallback: T): T => {
    if (typeof window === 'undefined') return fallback;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  };

  const [customers, setCustomers] = useState<Customer[]>(
    getInitial('customers', [
      { id: 'CUST001', name: 'John Smith', email: 'john.smith@email.com', phone: '+1 (555) 123-4567', address: '123 Main St, Anytown, AT 12345', vehicleCount: 2, lastService: '2024-01-15' },
      { id: 'CUST002', name: 'Sarah Davis', email: 'sarah.davis@email.com', phone: '+1 (555) 987-6543', address: '456 Oak Ave, Somewhere, SW 67890', vehicleCount: 1, lastService: '2024-01-20' },
      { id: 'CUST003', name: 'Robert Brown', email: 'robert.brown@email.com', phone: '+1 (555) 456-7890', address: '789 Pine Rd, Elsewhere, EW 34567', vehicleCount: 3, lastService: '2024-01-10' }
    ])
  );

  const [jobCards, setJobCards] = useState<JobCard[]>(
    getInitial('jobCards', [
      { id: 'JC001', customerName: 'John Smith', vehicle: '2020 Honda Civic - ABC123', service: 'Oil Change & Filter Replacement', technician: 'Mike Johnson', status: 'In Progress', dateCreated: '2024-01-22', estimatedCompletion: '2024-01-22', priority: 'Medium' },
      { id: 'JC002', customerName: 'Sarah Davis', vehicle: '2019 Toyota Camry - XYZ789', service: 'Brake Pad Replacement', technician: 'David Wilson', status: 'Completed', dateCreated: '2024-01-21', estimatedCompletion: '2024-01-21', priority: 'High' },
      { id: 'JC003', customerName: 'Robert Brown', vehicle: '2021 Ford F-150 - DEF456', service: 'Full Service & Inspection', technician: 'Not Assigned', status: 'Pending', dateCreated: '2024-01-23', estimatedCompletion: '2024-01-24', priority: 'Low' }
    ])
  );

  const [vehicles, setVehicles] = useState<Vehicle[]>(
    getInitial('vehicles', [
      { id: 'V001', licensePlate: 'ABC123', make: 'Honda', model: 'Civic', year: 2020, color: 'Blue', vin: '1HGBH41JXMN109186', customerName: 'John Smith', customerId: 'CUST001', lastService: '2024-01-15', nextService: '2024-04-15', mileage: 45000, status: 'Active' },
      { id: 'V002', licensePlate: 'XYZ789', make: 'Toyota', model: 'Camry', year: 2019, color: 'Silver', vin: '4T1B11HK5JU123456', customerName: 'Sarah Davis', customerId: 'CUST002', lastService: '2024-01-20', nextService: '2024-04-20', mileage: 38000, status: 'Active' },
      { id: 'V003', licensePlate: 'DEF456', make: 'Ford', model: 'F-150', year: 2021, color: 'Black', vin: '1FTEW1EG0JFA12345', customerName: 'Robert Brown', customerId: 'CUST003', lastService: '2024-01-10', nextService: '2024-04-10', mileage: 52000, status: 'Active' }
    ])
  );

  const [inventory, setInventory] = useState<InventoryItem[]>(
    getInitial('inventory', [
      { id: 'INV001', name: 'Oil Filter', category: 'Filters', sku: 'OF-001', currentStock: 50, minStock: 10, maxStock: 100, unitPrice: 8.99, supplier: 'AutoParts Inc', location: 'Shelf A1', lastUpdated: '2024-01-20', status: 'In Stock' },
      { id: 'INV002', name: 'Brake Pads', category: 'Brakes', sku: 'BP-002', currentStock: 25, minStock: 15, maxStock: 50, unitPrice: 45.99, supplier: 'BrakeTech', location: 'Shelf B2', lastUpdated: '2024-01-19', status: 'In Stock' },
      { id: 'INV003', name: 'Air Filter', category: 'Filters', sku: 'AF-003', currentStock: 8, minStock: 10, maxStock: 30, unitPrice: 12.99, supplier: 'FilterPro', location: 'Shelf A2', lastUpdated: '2024-01-18', status: 'Low Stock' },
      { id: 'INV004', name: 'Spark Plugs', category: 'Ignition', sku: 'SP-004', currentStock: 0, minStock: 20, maxStock: 100, unitPrice: 6.99, supplier: 'SparkTech', location: 'Shelf C1', lastUpdated: '2024-01-17', status: 'Out of Stock' }
    ])
  );

  // Dynamic categories list for inventory items
  const [categories, setCategories] = useState<string[]>(
    getInitial('categories', ['Filters', 'Brakes', 'Ignition', 'Tools'])
  );

  // Dynamic services list for job appointments
  const [services, setServices] = useState<string[]>(
    getInitial('services', [
      'Oil Change',
      'Tire Rotation',
      'Brake Service',
      'Engine Diagnostics',
      'Battery Replacement',
      'AC Service',
      'Transmission Service',
      'Full Inspection',
    ])
  );

  const [technicians, setTechnicians] = useState<Technician[]>(
    getInitial('technicians', [])
  );

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(
    getInitial('attendanceRecords', [])
  );

  const [salaryRecords, setSalaryRecords] = useState<SalaryRecord[]>(
    getInitial('salaryRecords', [])
  );

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('jobCards', JSON.stringify(jobCards));
  }, [jobCards]);

  useEffect(() => {
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('technicians', JSON.stringify(technicians));
  }, [technicians]);

  useEffect(() => {
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('salaryRecords', JSON.stringify(salaryRecords));
  }, [salaryRecords]);

  // Whenever technicians list changes, remove attendance/salary records with no matching technician
  useEffect(() => {
    setAttendanceRecords(prev => prev.filter(record => technicians.some(t => t.id === record.technicianId)));
    setSalaryRecords(prev => prev.filter(record => technicians.some(t => t.id === record.technicianId)));
  }, [technicians]);

  const addJobCard = (jobCard: Omit<JobCard, 'id'>) => {
    const newJobCard: JobCard = {
      ...jobCard,
      id: `JC${Date.now()}`,
    };
    setJobCards(prev => [...prev, newJobCard]);
  };

  const updateJobCard = (id: string, updates: Partial<JobCard>) => {
    setJobCards(prev => prev.map(job => job.id === id ? { ...job, ...updates } : job));
  };

  const deleteJobCard = (id: string) => {
    setJobCards(prev => prev.filter(job => job.id !== id));
  };

  const addTechnician = (technician: Omit<Technician, 'id'>) => {
    const newTechnician: Technician = {
      ...technician,
      id: Date.now().toString(),
    };
    setTechnicians(prev => [...prev, newTechnician]);
  };

  const updateTechnician = (id: string, updates: Partial<Technician>) => {
    setTechnicians(prev => prev.map(tech => tech.id === id ? { ...tech, ...updates } : tech));
  };

  const deleteTechnician = (id: string) => {
    // Remove technician
    setTechnicians(prev => prev.filter(tech => tech.id !== id));
    // Cascade delete: remove any attendance and salary records linked to this technician
    setAttendanceRecords(prev => prev.filter(record => record.technicianId !== id));
    setSalaryRecords(prev => prev.filter(record => record.technicianId !== id));
  };

  const addAttendanceRecord = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: Date.now().toString(),
    };
    setAttendanceRecords(prev => [...prev, newRecord]);
  };

  const updateAttendanceRecord = (id: string, updates: Partial<AttendanceRecord>) => {
    setAttendanceRecords(prev => prev.map(record => record.id === id ? { ...record, ...updates } : record));
  };

  const deleteAttendanceRecord = (id: string) => {
    setAttendanceRecords(prev => prev.filter(record => record.id !== id));
  };

  const addSalaryRecord = (record: Omit<SalaryRecord, 'id'>) => {
    const newRecord: SalaryRecord = {
      ...record,
      id: Date.now().toString(),
    };
    setSalaryRecords(prev => [...prev, newRecord]);
  };

  const updateSalaryRecord = (id: string, updates: Partial<SalaryRecord>) => {
    setSalaryRecords(prev => prev.map(record => record.id === id ? { ...record, ...updates } : record));
  };

  const deleteSalaryRecord = (id: string) => {
    setSalaryRecords(prev => prev.filter(record => record.id !== id));
  };

  // Category helpers
  const addCategory = (category: string) => {
    setCategories(prev => (prev.includes(category) ? prev : [...prev, category]));
  };

  const addService = (service: string) => {
    setServices(prev => (prev.includes(service) ? prev : [...prev, service]));
  };

  const removeService = (service: string) => {
    setServices(prev => prev.filter(s => s !== service));
  };

  const value: AppContextType = {
    // state
    customers,
    jobCards,
    vehicles,
    inventory,
    categories,
    services,
    technicians,
    attendanceRecords,
    salaryRecords,
    // setters
    setCustomers,
    setJobCards,
    setVehicles,
    setInventory,
    setCategories,
    setServices,
    setTechnicians,
    setAttendanceRecords,
    setSalaryRecords,
    // category/service helpers
    addCategory,
    addService,
    removeService,
    // job card helpers
    addJobCard,
    updateJobCard,
    deleteJobCard,
    // technician helpers
    addTechnician,
    updateTechnician,
    deleteTechnician,
    // attendance helpers
    addAttendanceRecord,
    updateAttendanceRecord,
    deleteAttendanceRecord,
    // salary helpers
    addSalaryRecord,
    updateSalaryRecord,
    deleteSalaryRecord,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
