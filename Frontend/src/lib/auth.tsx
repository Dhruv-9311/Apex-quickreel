import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

// Auth state management
interface AuthState {
  isAuthenticated: boolean;
  user: any;
}

let authState: AuthState = {
  isAuthenticated: !!localStorage.getItem('apex_token'),
  user: null
};

const authListeners = new Set<() => void>();

const notifyAuthChange = () => {
  authListeners.forEach(listener => listener());
};

export const isAuthenticated = (): boolean => {
  return authState.isAuthenticated;
};

export const getUser = () => {
  const user = localStorage.getItem('apex_user');
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};

export const getUserRole = (): 'creator' | 'customer' | null => {
  const user = getUser();
  return user?.role || null;
};

export const login = (token: string, user: any): void => {
  localStorage.setItem('apex_token', token);
  localStorage.setItem('apex_user', JSON.stringify(user));
  authState = {
    isAuthenticated: true,
    user
  };
  notifyAuthChange();
};

export const logout = (): void => {
  localStorage.removeItem('apex_token');
  localStorage.removeItem('apex_user');
  authState = {
    isAuthenticated: false,
    user: null
  };
  notifyAuthChange();
};

export const useAuth = (): AuthState => {
  const [auth, setAuth] = useState<AuthState>(authState);

  useEffect(() => {
    const handleAuthChange = () => {
      setAuth({
        isAuthenticated: isAuthenticated(),
        user: getUser()
      });
    };

    // Add listener
    authListeners.add(handleAuthChange);
    
    // Initial check
    handleAuthChange();

    return () => {
      authListeners.delete(handleAuthChange);
    };
  }, []);

  return auth;
};

export const isCreator = (): boolean => {
  return getUserRole() === 'creator';
};

export const isCustomer = (): boolean => {
  return getUserRole() === 'customer';
};

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'creator' | 'customer';
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps): JSX.Element => {
  const location = useLocation();
  const isAuth = isAuthenticated();
  const userRole = getUserRole();

  if (!isAuth) {
    return <Navigate to="/signin" state={{ from: location }} replace={true} />;
  }

  if (requiredRole && userRole !== requiredRole) {
    toast.error("You don't have permission to access this page");
    return <Navigate to="/" replace={true} />;
  }

  return <>{children}</>;
};

interface PublicOnlyRouteProps {
  children: ReactNode;
}

export const PublicOnlyRoute = ({ children }: PublicOnlyRouteProps): JSX.Element => {
  const isAuth = isAuthenticated();

  if (isAuth) {
    return <Navigate to="/" replace={true} />;
  }

  return <>{children}</>;
};
