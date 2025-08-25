import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { useState, useEffect } from "react";
import { useRemoveAutofillBackground } from "@/hooks/useRemoveAutofillBackground";

// Import CSS modules
import './Account.css';

export const Account = () => {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  
  // Remove autofill background
  useRemoveAutofillBackground();
  
  // Add a style tag to the document head
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus,
      input:-webkit-autofill:active,
      select:-webkit-autofill,
      select:-webkit-autofill:hover,
      select:-webkit-autofill:focus,
      select:-webkit-autofill:active,
      textarea:-webkit-autofill,
      textarea:-webkit-autofill:hover,
      textarea:-webkit-autofill:focus,
      textarea:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px white inset !important;
        -webkit-text-fill-color: #000 !important;
        transition: background-color 5000s ease-in-out 0s !important;
        background-color: white !important;
        background-image: none !important;
        color: #000 !important;
      }
      
      .dark input:-webkit-autofill,
      .dark input:-webkit-autofill:hover,
      .dark input:-webkit-autofill:focus,
      .dark input:-webkit-autofill:active,
      .dark select:-webkit-autofill,
      .dark select:-webkit-autofill:hover,
      .dark select:-webkit-autofill:focus,
      .dark select:-webkit-autofill:active,
      .dark textarea:-webkit-autofill,
      .dark textarea:-webkit-autofill:hover,
      .dark textarea:-webkit-autofill:focus,
      .dark textarea:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px #1e293b inset !important;
        -webkit-text-fill-color: #e2e8f0 !important;
        transition: background-color 5000s ease-in-out 0s !important;
        background-color: #1e293b !important;
        background-image: none !important;
        color: #e2e8f0 !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  const [formData, setFormData] = useState({
    displayName: user?.displayName || "",
    email: user?.email || "",
    phone: user?.phoneNumber || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        displayName: formData.displayName,
        phoneNumber: formData.phone,
      });
      
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl bg-white dark:bg-slate-50">
      <div className="flex items-center justify-between mb-8 bg-white dark:bg-slate-50">
        <div className="bg-white dark:bg-slate-50">
          <h1 className="text-3xl font-bold tracking-tight">My Account</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>
      </div>

      <div className="grid gap-6 bg-white dark:bg-slate-50">
        <Card className="bg-white dark:bg-slate-50">
          <CardHeader className="bg-white dark:bg-slate-50">
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="bg-white dark:bg-slate-50">
            <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-slate-50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 bg-white dark:bg-slate-50">
                  <Label htmlFor="displayName">Full Name</Label>
                  <Input
                    key="displayName-input"
                    id="displayName"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="[&:-webkit-autofill]:!bg-white [&:-webkit-autofill]:!text-foreground dark:[&:-webkit-autofill]:!bg-slate-900 dark:[&:-webkit-autofill]:!text-slate-200"
                    style={{
                      WebkitBoxShadow: '0 0 0 1000px white inset',
                      WebkitTextFillColor: '#000',
                      boxShadow: '0 0 0 1000px white inset',
                      transition: 'background-color 5000s ease-in-out 0s',
                      backgroundColor: 'white',
                      color: '#000',
                    }}
                  />
                </div>
                <div className="space-y-2 bg-white dark:bg-slate-50">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    key="email-input"
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={true}
                    className="[&:-webkit-autofill]:!bg-white [&:-webkit-autofill]:!text-foreground dark:[&:-webkit-autofill]:!bg-slate-900 dark:[&:-webkit-autofill]:!text-slate-200"
                    style={{
                      WebkitBoxShadow: '0 0 0 1000px white inset',
                      WebkitTextFillColor: '#000',
                      boxShadow: '0 0 0 1000px white inset',
                      transition: 'background-color 5000s ease-in-out 0s',
                      backgroundColor: 'white',
                      color: '#000',
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 bg-white dark:bg-slate-50">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    key="phone-input"
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="[&:-webkit-autofill]:!bg-white [&:-webkit-autofill]:!text-foreground dark:[&:-webkit-autofill]:!bg-slate-900 dark:[&:-webkit-autofill]:!text-slate-200"
                    style={{
                      WebkitBoxShadow: '0 0 0 1000px white inset',
                      WebkitTextFillColor: '#000',
                      boxShadow: '0 0 0 1000px white inset',
                      transition: 'background-color 5000s ease-in-out 0s',
                      backgroundColor: 'white',
                      color: '#000',
                    }}
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                {isEditing ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                      onClick={() => {
                        setIsEditing(false);
                        // Reset form
                        setFormData({
                          displayName: user?.displayName || "",
                          email: user?.email || "",
                          phone: user?.phoneNumber || "",
                        });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-50">
          <CardHeader className="bg-white dark:bg-slate-50">
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent className="bg-white dark:bg-slate-50">
            <div className="space-y-4 bg-white dark:bg-slate-50">
              <div className="space-y-2 bg-white dark:bg-slate-50">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  disabled
                />
              </div>
              <div className="space-y-2 bg-white dark:bg-slate-50">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  disabled
                />
              </div>
              <div className="flex justify-end">
                <Button 
                  disabled 
                  className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                >
                  Change Password
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Account;
