import { Toaster } from "@/components/ui/toaster";
import { SettingsProvider } from "@/context/SettingsContext";
import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationContainer } from "@/components/ui/NotificationContainer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/Notifications";
import SearchResults from "./pages/SearchResults";
import { Settings as SettingsPage } from "./components/Settings";
import { Account } from "./pages/Account";
import Login from './pages/Login';
import { useState } from 'react';


const queryClient = new QueryClient();

// Removed ProtectedRoute component

const App = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  return (
  <SettingsProvider>
    <AppProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NotificationProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
                <NotificationContainer onNavigate={setActiveSection} />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/account" element={<Account />} />
                  <Route path="/search" element={<SearchResults />} />
                  <Route path="/login" element={<Login />} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </NotificationProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppProvider>
  </SettingsProvider>
);
};

export default App;
