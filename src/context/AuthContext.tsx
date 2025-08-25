import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<string>; // Returns the path to navigate to after logout
  updateProfile: (updates: { displayName?: string; phoneNumber?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // Simulate user authentication state
  useEffect(() => {
    // In a real app, you would check the authentication state here
    // For now, we'll simulate a logged-in user
    const timer = setTimeout(() => {
      setUser({
        uid: '123',
        email: 'user@example.com',
        displayName: 'John Doe',
        phoneNumber: '+1234567890',
        photoURL: null,
      });
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const login = async (email: string, password: string) => {
    // In a real app, you would call your authentication service here
    // For now, we'll just simulate a successful login
    setUser({
      uid: '123',
      email,
      displayName: 'John Doe',
      phoneNumber: '+1234567890',
      photoURL: null,
    });
  };

  const signup = async (email: string, password: string, displayName: string) => {
    // In a real app, you would call your authentication service here
    // For now, we'll just simulate a successful signup
    setUser({
      uid: '123',
      email,
      displayName,
      phoneNumber: null,
      photoURL: null,
    });
  };

  const logout = async () => {
    // In a real app, you would call your authentication service here
    setUser(null);
    // Return the path to navigate to after logout
    return '/login';
  };

  const updateProfile = async (updates: { displayName?: string; phoneNumber?: string }) => {
    if (!user) return;
    
    // In a real app, you would update the user's profile in your authentication service
    setUser({
      ...user,
      displayName: updates.displayName !== undefined ? updates.displayName : user.displayName,
      phoneNumber: updates.phoneNumber !== undefined ? updates.phoneNumber : user.phoneNumber,
    });
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
