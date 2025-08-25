
import React, { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Dashboard } from '@/components/Dashboard';
import { CustomerManagement } from '@/components/CustomerManagement';
import { VehicleManagement } from '@/components/VehicleManagement';
import { JobCardManagement } from '@/components/JobCardManagement';
import { InventoryManagement } from '@/components/InventoryManagement';
import { ScheduleManagement } from '@/components/ScheduleManagement';
import { Settings } from '@/components/Settings';

import { POSSystem } from '@/components/POSSystem';
import TechnicianManagement from '@/components/TechnicianManagement';
import TechnicianAttendance from '@/components/TechnicianAttendance';
import TechnicianSalary from '@/components/TechnicianSalary';
import { useAppContext } from '@/context/AppContext';

const Index = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [userRole] = useState('admin');
  const { customers } = useAppContext();

  const getSectionTitle = (section: string) => {
    switch (section) {
      case 'dashboard': return 'Dashboard';
      case 'customers': return 'Customer Management';
      case 'vehicles': return 'Vehicle Management';
      case 'jobs': return 'Job Card Management';
      case 'inventory': return 'Inventory Management';
      case 'pos': return 'POS System';
      case 'schedule': return 'Service Scheduling';
      case 'technicians-manage': return 'Manage Technicians';
      case 'technicians-add': return 'Add Technician';
      case 'technicians-attendance': return 'Technician Attendance';
      case 'technicians-salary': return 'Salary Management';
      case 'settings': return 'Settings';
      default: return 'Dashboard';
    }
  };

  const getSectionSubtitle = (section: string) => {
    switch (section) {
      case 'dashboard': return 'Overview of your garage operations';
      case 'customers': return 'Manage customer profiles and vehicle records';
      case 'vehicles': return 'Track and manage vehicle information';
      case 'jobs': return 'Create and track job cards';
      case 'inventory': return 'Monitor spare parts and stock levels';
      case 'pos': return 'Process sales and manage transactions';
      case 'schedule': return 'Manage service appointments and technician assignments';
      case 'technicians-manage': return 'Manage technician profiles and information';
      case 'technicians-add': return 'Add new technicians to the system';
      case 'technicians-attendance': return 'Track technician attendance and time';
      case 'technicians-salary': return 'Manage technician salaries and payroll';
      case 'settings': return 'System configuration and user management';
      default: return '';
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard setActiveSection={setActiveSection} />;
      case 'customers':
        return <CustomerManagement />;
      case 'vehicles':
        return <VehicleManagement />;
      case 'jobs':
        return <JobCardManagement />;
      case 'schedule':
        return <ScheduleManagement />;
      case 'settings':
        return <Settings />;
      case 'inventory':
        return <InventoryManagement />;
      case 'pos':
        return <POSSystem />;
      case 'technicians-manage':
        return <TechnicianManagement />;
      case 'technicians-add':
        return <TechnicianManagement />;
      case 'technicians-attendance':
        return <TechnicianAttendance />;
      case 'technicians-salary':
        return <TechnicianSalary />;
      default:
        return <Dashboard setActiveSection={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex w-full">
      <Sidebar 
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        userRole={userRole}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title={getSectionTitle(activeSection)}
          subtitle={getSectionSubtitle(activeSection)}
        />
        
        <main className="flex-1 overflow-y-auto bg-gray-50/50 dark:bg-gray-900/50">
          {renderActiveSection()}
        </main>
      </div>
    </div>
  );
};

export default Index;
