
import React, { useState, useEffect } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Search, Bell, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { UserDropdown } from './UserDropdown';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { userProfile, systemSettings, notifications } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [highlightIndex, setHighlightIndex] = useState(0);

  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) { setSuggestions([]); return; }

    const safeParse = (key: string) => {
      try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
    };

    const customers = safeParse('customers');
    const vehicles = safeParse('vehicles');
    const jobCards = safeParse('jobCards');
    const inventory = safeParse('inventory');

    const pool: string[] = [
      ...customers.map((c: any) => c.name),
      ...vehicles.map((v: any) => v.licensePlate),
      ...jobCards.map((j: any) => j.id),
      ...inventory.map((i: any) => i.name),
    ];
    const unique = Array.from(new Set(pool));
    setSuggestions(unique.filter(s => s.toLowerCase().includes(q)).slice(0, 6));
    setHighlightIndex(0);
  }, [searchQuery]);
  // Determine how many notification types are enabled
  const enabledNotifCount = Object.values(notifications).filter(Boolean).length;
  const navigate = useNavigate();

  return (
    <header className="bg-white dark:bg-slate-900 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 px-6 py-4 shadow-soft">
      <div className="flex items-center justify-between">
        {/* Title Section */}
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-2xl font-bold gradient-text animate-fade-in">{title}</h2>
            {subtitle && (
              <p className="text-slate-600 dark:text-slate-400 mt-1 animate-fade-in">{subtitle}</p>
            )}
            <p className="text-xs text-blue-500">{systemSettings.garageName}</p>
          </div>
        </div>
        
        {/* Actions Section */}
        <div className="flex items-center space-x-4">
          {/* Search Bar */}
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 transition-colors group-focus-within:text-blue-600" />
            <Input 
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && suggestions.length) {
                  e.preventDefault();
                  setHighlightIndex((prev) => (prev + 1) % suggestions.length);
                } else if (e.key === 'ArrowUp' && suggestions.length) {
                  e.preventDefault();
                  setHighlightIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
                } else if (e.key === 'Enter') {
                  const term = suggestions.length ? suggestions[highlightIndex] : searchQuery.trim();
                  if (term) {
                    navigate(`/search?q=${encodeURIComponent(term)}`);
                    setSearchQuery(term);
                    setSuggestions([]);
                  }
                }
              }}
              className="pl-10 w-80 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-blue-600 focus:ring-blue-600/20 transition-all duration-200 hover:shadow-soft placeholder:text-black dark:placeholder:text-slate-400"
            />
            {suggestions.length > 0 && (
              <ul className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg max-h-60 overflow-auto">
                {suggestions.map((s, idx) => (
                  <li
                    key={s}
                    className={`px-3 py-2 cursor-pointer text-sm ${idx === highlightIndex ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    onMouseEnter={() => setHighlightIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      navigate(`/search?q=${encodeURIComponent(s)}`);
                      setSearchQuery(s);
                      setSuggestions([]);
                    }}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className={`relative transition-all duration-200 group ${enabledNotifCount === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-110'}`}
              onClick={() => enabledNotifCount > 0 && navigate('/notifications')}
              disabled={enabledNotifCount === 0}
            >
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 transition-colors" />
              {enabledNotifCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 w-5 h-5 text-xs flex items-center justify-center p-0 bg-blue-600 hover:bg-blue-700 text-white animate-scale-up"
                >
                  {enabledNotifCount}
                </Badge>
              )}
            </Button>
            
            {/* Settings (opens settings page) */}
            <Button 
              onClick={() => navigate('/settings')} 
              variant="ghost" 
              size="icon"
              className="hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-110 transition-all duration-200 group"
            >
              <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 transition-colors" />
            </Button>
            
            {/* User Dropdown */}
            <UserDropdown />
          </div>
        </div>
      </div>
    </header>
  );
};
