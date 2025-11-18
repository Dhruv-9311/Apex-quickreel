import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { logout } from '@/lib/auth';

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Clear auth state using our auth system
    logout();
    
    // Show success message
    toast.success('Successfully logged out');
    
    // Redirect to home after a short delay
    const timer = setTimeout(() => {
      navigate('/');
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="text-center p-8 max-w-md mx-auto">
        <div className="text-4xl font-bold text-yellow-400 mb-4">Goodbye!</div>
        <div className="w-16 h-1 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full mx-auto mb-6"></div>
        <p className="text-gray-300 text-lg">
          You have been successfully logged out.
        </p>
        <p className="text-gray-400 mt-2">
          Redirecting you to the home page...
        </p>
      </div>
    </div>
  );
};

export default Logout;
