import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

const getStoredCredentials = () => {
  const stored = localStorage.getItem('loginCredentials');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return { email: 'subhan@gmail.com', password: 'subhan123' };
    }
  }
  return { email: 'subhan@gmail.com', password: 'subhan123' };
};

const setStoredCredentials = (email: string, password: string) => {
  localStorage.setItem('loginCredentials', JSON.stringify({ email, password }));
};

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showChange, setShowChange] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const navigate = useNavigate();

  const credentials = getStoredCredentials();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === credentials.email && password === credentials.password) {
      setError('');
      setLoginSuccess(true);
      navigate('/');
    } else {
      setError('Invalid email or password.');
    }
  };

  const handleChangeCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newPassword) {
      setError('Please enter both new email and new password.');
      return;
    }
    setStoredCredentials(newEmail, newPassword);
    setShowChange(false);
    setError('Credentials updated! Use your new email and password to log in.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-900 transition-colors duration-300">
      <Card className="w-full max-w-md shadow-xl border-2 border-blue-100 dark:border-blue-700 bg-white dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-blue-700 dark:text-blue-300">Sign In</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Email</label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-700 focus:border-blue-500 dark:focus:border-blue-400"
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Password</label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-700 focus:border-blue-500 dark:focus:border-blue-400"
                autoComplete="current-password"
              />
            </div>
            {error && <div className="text-red-500 text-sm text-center">{error}</div>}
            <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md hover:shadow-lg">Sign In</Button>
          </form>
          <div className="mt-6 flex flex-col items-center">
            <Button type="button" variant="outline" className="w-full" onClick={() => setShowChange(true)}>
              Change Credentials
            </Button>
          </div>
          {showChange && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
              <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-2 border-blue-100 dark:border-blue-700 shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-blue-700 dark:text-blue-300 text-center">Change Credentials</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangeCredentials} className="space-y-4">
                    <div>
                      <label htmlFor="newEmail" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">New Email</label>
                      <Input
                        id="newEmail"
                        type="email"
                        value={newEmail}
                        onChange={e => setNewEmail(e.target.value)}
                        placeholder="newuser@example.com"
                        className="bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-700 focus:border-blue-500 dark:focus:border-blue-400"
                        autoComplete="email"
                      />
                    </div>
                    <div>
                      <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">New Password</label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-white dark:bg-slate-800 border-blue-100 dark:border-blue-700 focus:border-blue-500 dark:focus:border-blue-400"
                        autoComplete="new-password"
                      />
                    </div>
                    <div className="flex justify-end space-x-2 pt-2">
                      <Button type="button" variant="outline" onClick={() => setShowChange(false)}>Cancel</Button>
                      <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md hover:shadow-lg">Save</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Login; 