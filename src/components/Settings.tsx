import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings as SettingsIcon, User, Shield, Database, Bell, Palette, Clock, Globe, Save } from 'lucide-react';
import { useSettings, UserProfile, SystemSettings, NotificationsSettings } from '@/context/SettingsContext';

// Interfaces are now imported from SettingsContext

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { userProfile, setUserProfile, systemSettings, setSystemSettings, notifications, setNotifications } = useSettings();
  const [showCrop, setShowCrop] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [startDrag, setStartDrag] = useState<{ x: number; y: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [twoFA, setTwoFA] = useState(() => localStorage.getItem('twoFA') === 'enabled');

  const tabs = [
    { id: 'profile', label: 'User Profile', icon: User },
    { id: 'system', label: 'System Settings', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'backup', label: 'Data & Backup', icon: Database },
  ];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCropSrc(reader.result as string);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setShowCrop(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropSave = () => {
    if (!imgRef.current) return;
    const canvas = document.createElement('canvas');
    const size = 200;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = imgRef.current;
    const scale = zoom;
    // Calculate the cropping area based on offset and zoom
    const imgDisplaySize = 160 * scale;
    const cropX = (img.naturalWidth / imgDisplaySize) * (imgDisplaySize / 2 - 100 + offset.x);
    const cropY = (img.naturalHeight / imgDisplaySize) * (imgDisplaySize / 2 - 100 + offset.y);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      img,
      cropX,
      cropY,
      img.naturalWidth / scale,
      img.naturalHeight / scale,
      0,
      0,
      size,
      size
    );
    ctx.restore();
    setUserProfile({ ...userProfile, avatar: canvas.toDataURL() });
    setShowCrop(false);
    setCropSrc(null);
  };

  // Drag logic for cropping
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setDragging(true);
    if ('touches' in e) {
      setStartDrag({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else {
      setStartDrag({ x: e.clientX, y: e.clientY });
    }
  };
  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging || !startDrag) return;
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    setOffset(prev => ({
      x: prev.x + (clientX - startDrag.x),
      y: prev.y + (clientY - startDrag.y),
    }));
    setStartDrag({ x: clientX, y: clientY });
  };
  const handleDragEnd = () => {
    setDragging(false);
    setStartDrag(null);
  };

  const handleSave = () => {
    console.log('Settings saved:', { userProfile, systemSettings, notifications });
    alert('Settings saved successfully!');
  };

  // Helper for password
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
  // Change password handler
  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    const credentials = getStoredCredentials();
    if (currentPassword !== credentials.password) {
      setPasswordMsg('Current password is incorrect.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg('New password and confirm password do not match.');
      return;
    }
    setStoredCredentials(credentials.email, newPassword);
    setPasswordMsg('Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };
  // 2FA handler
  const handleToggle2FA = () => {
    const newState = !twoFA;
    setTwoFA(newState);
    localStorage.setItem('twoFA', newState ? 'enabled' : 'disabled');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Full Name</label>
                  <Input
                    value={userProfile.name}
                    onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Email Address</label>
                  <Input
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Phone Number</label>
                  <Input
                    value={userProfile.phone}
                    onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Role</label>
                  <Select value={userProfile.role} onValueChange={(value) => setUserProfile({ ...userProfile, role: value })}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="Administrator">Administrator</SelectItem>
                      <SelectItem value="Service Advisor">Service Advisor</SelectItem>
                      <SelectItem value="Technician">Technician</SelectItem>
                      <SelectItem value="Accountant">Accountant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <h4 className="font-medium text-black dark:text-slate-200">Profile Picture</h4>
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mb-3 overflow-hidden">
                    {userProfile.avatar ? (
                      <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <User className="w-10 h-10 text-white" />
                    )}
                  </div>
                  <label htmlFor="avatar-upload" className="block">
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <Button asChild variant="outline" size="sm" className="border-blue-200 text-blue-600 hover:bg-blue-50 cursor-pointer">
                      <span>Upload Photo</span>
                    </Button>
                  </label>
                </div>
                {showCrop && cropSrc && (
                  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl p-6 max-w-xs w-full flex flex-col items-center">
                      <h4 className="font-bold text-blue-700 dark:text-blue-300 mb-4">Adjust Picture</h4>
                      <div
                        ref={containerRef}
                        className="w-40 h-40 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex items-center justify-center mb-4 relative cursor-move"
                        style={{ touchAction: 'none' }}
                        onMouseDown={handleDragStart}
                        onMouseMove={handleDragMove}
                        onMouseUp={handleDragEnd}
                        onMouseLeave={handleDragEnd}
                        onTouchStart={handleDragStart}
                        onTouchMove={handleDragMove}
                        onTouchEnd={handleDragEnd}
                      >
                        <img
                          ref={imgRef}
                          src={cropSrc}
                          alt="Crop Preview"
                          style={{
                            width: `${160 * zoom}px`,
                            height: `${160 * zoom}px`,
                            objectFit: 'cover',
                            borderRadius: '9999px',
                            transform: `translate(${offset.x}px, ${offset.y}px)`
                          }}
                          draggable={false}
                        />
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2}
                        step={0.01}
                        value={zoom}
                        onChange={e => setZoom(Number(e.target.value))}
                        className="w-full mb-4"
                      />
                      <div className="flex space-x-2">
                        <Button variant="outline" onClick={() => { setShowCrop(false); setCropSrc(null); }}>Cancel</Button>
                        <Button onClick={handleCropSave} className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">Save</Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'system':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Garage Name</label>
                  <Input
                    value={systemSettings.garageName}
                    onChange={(e) => setSystemSettings({ ...systemSettings, garageName: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Address</label>
                  <Input
                    value={systemSettings.address}
                    onChange={(e) => setSystemSettings({ ...systemSettings, address: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Phone</label>
                  <Input
                    value={systemSettings.phone}
                    onChange={(e) => setSystemSettings({ ...systemSettings, phone: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Email</label>
                  <Input
                    type="email"
                    value={systemSettings.email}
                    onChange={(e) => setSystemSettings({ ...systemSettings, email: e.target.value })}
                    className="border-2 border-blue-100 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Currency</label>
                  <Select value={systemSettings.currency} onValueChange={(value) => setSystemSettings({ ...systemSettings, currency: value })}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="PKR">Pak RS</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Timezone</label>
                  <Select value={systemSettings.timezone} onValueChange={(value) => setSystemSettings({ ...systemSettings, timezone: value })}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Date Format</label>
                  <Select value={systemSettings.dateFormat} onValueChange={(value) => setSystemSettings({ ...systemSettings, dateFormat: value })}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Language</label>
                  <Select value={systemSettings.language} onValueChange={(value) => setSystemSettings({ ...systemSettings, language: value })}>
                    <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-2 border-blue-100">
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div>
                    <h4 className="font-medium text-black dark:text-slate-200 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </h4>
                    <p className="text-sm text-blue-600 dark:text-blue-300">
                      {key === 'emailNotifications' && 'Receive notifications via email'}
                      {key === 'smsNotifications' && 'Receive notifications via SMS'}
                      {key === 'lowStockAlerts' && 'Get alerts when inventory is running low'}
                      {key === 'appointmentReminders' && 'Reminders for upcoming appointments'}
                      {key === 'jobCompletionAlerts' && 'Alerts when jobs are completed'}
                      {key === 'paymentReminders' && 'Reminders for pending payments'}
                    </p>
                  </div>
                  <Button
                    variant={value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setNotifications({ ...notifications, [key]: !value })}
                  >
                    {value ? 'Enabled' : 'Disabled'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700">
                <CardHeader>
                  <CardTitle className="text-lg text-black dark:text-slate-200">Change Password</CardTitle>
                </CardHeader>
                <CardContent className="p-4 bg-white dark:bg-slate-800 space-y-4">
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">Current Password</label>
                      <Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="border-2 border-blue-100 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">New Password</label>
                      <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="border-2 border-blue-100 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">Confirm New Password</label>
                      <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="border-2 border-blue-100 focus:border-blue-500" />
                    </div>
                    {passwordMsg && <div className={`text-sm text-center ${passwordMsg.includes('success') ? 'text-green-600' : 'text-red-500'}`}>{passwordMsg}</div>}
                    <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">Update Password</Button>
                  </form>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700">
                <CardHeader>
                  <CardTitle className="text-lg text-black dark:text-slate-200">Two-Factor Authentication</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-black dark:text-slate-200">Enable 2FA</p>
                      <p className="text-sm text-blue-600 dark:text-blue-300">Add an extra layer of security to your account</p>
                      {twoFA && <span className="text-green-600 text-xs font-semibold">2FA is enabled</span>}
                      {!twoFA && <span className="text-slate-400 text-xs font-semibold">2FA is disabled</span>}
                    </div>
                    <Button onClick={handleToggle2FA} className={`ml-4 ${twoFA ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'}`}>{twoFA ? 'Disable 2FA' : 'Enable 2FA'}</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700">
                <CardHeader>
                  <CardTitle className="text-lg text-black dark:text-slate-200">Theme Settings</CardTitle>
                </CardHeader>
                <CardContent className="p-4 bg-white dark:bg-slate-800 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Color Scheme</label>
                    <Select value={systemSettings.theme} onValueChange={(value) => setSystemSettings({ ...systemSettings, theme: value as 'light' | 'dark' | 'auto' })}>
                      <SelectTrigger className="border-2 border-blue-100 focus:border-blue-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-2 border-blue-100">
                        <SelectItem value="light">Light Mode</SelectItem>
                        <SelectItem value="dark">Dark Mode</SelectItem>
                        <SelectItem value="auto">Auto (System)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'backup':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Card className="bg-white dark:bg-slate-800 border-2 border-blue-100 dark:border-blue-700">
                <CardHeader>
                  <CardTitle className="text-lg text-black dark:text-slate-200">Database Backup</CardTitle>
                </CardHeader>
                <CardContent className="p-4 bg-white dark:bg-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-black dark:text-slate-200">Automatic Backup</p>
                      <p className="text-sm text-blue-600 dark:text-blue-300">Automatically backup your data daily</p>
                    </div>
                    <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">Configure</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-black dark:text-slate-200">Manual Backup</p>
                      <p className="text-sm text-blue-600 dark:text-blue-300">Create a backup of your data now</p>
                    </div>
                    <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">Create Backup</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-black dark:text-slate-200">Restore Data</p>
                      <p className="text-sm text-blue-600 dark:text-blue-300">Restore from a previous backup</p>
                    </div>
                    <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">Restore</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-blue-600">Settings</h2>
            <p className="text-blue-600">Manage your garage system preferences</p>
          </div>
          <Button onClick={handleSave} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Tabs */}
          <div className="lg:col-span-1">
            <Card className="bg-white border-2 border-blue-100">
              <CardContent className="p-4 bg-white dark:bg-slate-800">
                <nav className="space-y-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                          activeTab === tab.id
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-blue-50 text-blue-600 hover:text-blue-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <Card className="bg-white border-2 border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                <CardTitle className="flex items-center space-x-2">
                  {React.createElement(tabs.find(tab => tab.id === activeTab)?.icon || SettingsIcon, { className: "w-5 h-5" })}
                  <span>{tabs.find(tab => tab.id === activeTab)?.label}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 bg-white dark:bg-slate-800">
                {renderTabContent()}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
