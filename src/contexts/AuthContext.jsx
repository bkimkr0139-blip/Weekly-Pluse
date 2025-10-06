import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../api/entities.js';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadCurrentUser();
    loadAllUsers();
  }, []);

  const loadCurrentUser = async () => {
    try {
      setLoading(true);
      const currentUser = await User.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading current user:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const loadAllUsers = async () => {
    try {
      const allUsers = await User.find();
      setUsers(allUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const login = async (credentials) => {
    try {
      const result = await User.login(credentials);
      setUser(result.user);
      return result;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await User.logout();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const switchUser = (userId) => {
    try {
      const newUser = User.switchUser(userId);
      if (newUser) {
        setUser(newUser);
        return newUser;
      }
    } catch (error) {
      console.error('Error switching user:', error);
    }
    return null;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isTeamLeader = () => {
    return user?.role === 'team_leader';
  };

  const isMember = () => {
    return user?.role === 'member';
  };

  const hasAdminAccess = () => {
    return isAdmin();
  };

  const hasTeamLeaderAccess = () => {
    return isAdmin() || isTeamLeader();
  };

  const value = {
    user,
    users,
    loading,
    login,
    logout,
    switchUser,
    isAdmin,
    isTeamLeader,
    isMember,
    hasAdminAccess,
    hasTeamLeaderAccess,
    loadCurrentUser,
    loadAllUsers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
