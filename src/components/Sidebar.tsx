
import React, { useState } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Car, Users, Wrench, Calendar, Archive, Settings, BarChart3, ChevronLeft, ChevronRight, Moon, Sun, FileText, ShoppingCart, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  userRole?: string;
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, roles: ['admin', 'advisor', 'technician', 'accountant'] },
  { id: 'customers', label: 'Customers', icon: Users, roles: ['admin', 'advisor'] },
  { id: 'vehicles', label: 'Vehicles', icon: Car, roles: ['admin', 'advisor', 'technician'] },
  { id: 'jobs', label: 'Job Cards', icon: Wrench, roles: ['admin', 'advisor', 'technician'] },
  { id: 'inventory', label: 'Inventory', icon: Archive, roles: ['admin', 'advisor'] },
  { id: 'pos', label: 'POS System', icon: ShoppingCart, roles: ['admin', 'advisor'] },
  { id: 'schedule', label: 'Schedule', icon: Calendar, roles: ['admin', 'advisor'] },
  { id: 'technicians', label: 'Technicians', icon: User, roles: ['admin'], hasSubItems: true },

  { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
];

const technicianSubItems = [
  { id: 'technicians-manage', label: 'Manage Technicians', parent: 'technicians' },
  { id: 'technicians-attendance', label: 'Attendance', parent: 'technicians' },
  { id: 'technicians-salary', label: 'Salary Management', parent: 'technicians' },
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeSection, 
  onSectionChange, 
  userRole = 'admin' 
}) => {
  const { userProfile, systemSettings } = useSettings();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [expandedTechnicians, setExpandedTechnicians] = useState(false);

  const filteredItems = navigationItems.filter(item => 
    item.roles.includes(userRole)
  );

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleTechnicianClick = () => {
    if (activeSection.startsWith('technicians')) {
      setExpandedTechnicians(!expandedTechnicians);
    } else {
      setExpandedTechnicians(true);
      onSectionChange('technicians-manage');
    }
  };

  return (
    <div className={cn(
      "bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-soft transition-all duration-300 relative",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 z-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-medium rounded-full w-6 h-6 hover:shadow-strong transition-all duration-200"
      >
        {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </Button>

      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-glow">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          {!isCollapsed && (
            <div className="animate-fade-in">
              <h1 className="text-xl font-bold gradient-text">{systemSettings.garageName}</h1>
              <p className="text-sm text-automotive-warm-gray">Garage Management</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="p-4 space-y-2 flex-1">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id || (item.hasSubItems && activeSection.startsWith(item.id));
          const isTechnicians = item.id === 'technicians';
          const showSubItems = isTechnicians && expandedTechnicians && !isCollapsed;
          
          return (
            <div key={item.id} className="space-y-1">
              <button
                onClick={isTechnicians ? handleTechnicianClick : () => onSectionChange(item.id)}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all duration-200 group relative overflow-hidden",
                  isCollapsed ? "px-3 py-3 justify-center" : "px-4 py-3 space-x-3",
                  isActive 
                    ? "bg-gradient-primary text-white shadow-glow transform scale-105" 
                    : "text-automotive-steel hover:bg-automotive-light-gray/10 hover:text-automotive-ocean-blue hover:transform hover:scale-102"
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={cn(
                  "transition-all duration-200",
                  isCollapsed ? "w-5 h-5" : "w-5 h-5",
                  isActive ? "text-white" : "group-hover:scale-110"
                )} />
                {!isCollapsed && (
                  <span className="font-medium animate-fade-in">{item.label}</span>
                )}
                
                {/* Hover effect background */}
                <div className="absolute inset-0 bg-gradient-to-r from-automotive-sky-blue/0 to-automotive-sky-blue/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl" />
              </button>
              
              {/* Sub-items for technicians */}
              {showSubItems && (
                <div className="ml-4 space-y-1">
                  {technicianSubItems.map((subItem) => {
                    const isSubActive = activeSection === subItem.id;
                    return (
                      <button
                        key={subItem.id}
                        onClick={() => onSectionChange(subItem.id)}
                        className={cn(
                          "w-full flex items-center rounded-lg transition-all duration-200 group relative overflow-hidden text-sm",
                          "px-3 py-2 space-x-2",
                          isSubActive 
                            ? "bg-automotive-sky-blue/20 text-automotive-ocean-blue border-l-2 border-automotive-ocean-blue" 
                            : "text-automotive-steel hover:bg-automotive-light-gray/10 hover:text-automotive-ocean-blue"
                        )}
                      >
                        <div className="w-1 h-1 bg-current rounded-full" />
                        <span className="font-medium">{subItem.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
        {/* Dark Mode Toggle */}
        <Button
          variant="ghost"
          size={isCollapsed ? "icon" : "sm"}
          onClick={toggleDarkMode}
          className={cn(
            "w-full justify-start hover:bg-automotive-light-gray/10 transition-all duration-200",
            isCollapsed && "justify-center"
          )}
          title={isCollapsed ? (isDarkMode ? "Light Mode" : "Dark Mode") : undefined}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {!isCollapsed && (
            <span className="ml-2 text-sm">
              {isDarkMode ? "Light Mode" : "Dark Mode"}
            </span>
          )}
        </Button>

        {/* User Profile */}
        <div className={cn(
          "flex items-center p-3 bg-gradient-to-r from-automotive-light-gray/10 to-automotive-warm-gray/10 rounded-xl transition-all duration-200 hover:shadow-soft",
          isCollapsed && "justify-center"
        )}>
          {userProfile.avatar ? (
            <img src={userProfile.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 bg-gradient-secondary rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          )}
          {!isCollapsed && (
            <div className="ml-3 animate-fade-in">
              <p className="text-sm font-medium text-automotive-steel">{userProfile.name}</p>
              <p className="text-xs text-automotive-warm-gray capitalize">{userRole}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
