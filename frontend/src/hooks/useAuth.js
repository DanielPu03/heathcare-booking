import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, setCredentials, setLoading } from '../features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('userInfo');
    
    if (token && storedUser && !user) {
      try {
        const parsedUser = JSON.parse(storedUser);
        dispatch(setCredentials({
          accessToken: token,
          refreshToken: localStorage.getItem('refreshToken'),
          user: parsedUser,
        }));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        dispatch(logout());
      }
    }
        if (loading) {
      dispatch(setLoading(false));
    }
  }, [dispatch, user]); 

  return {
    user,
    isAuthenticated,
    loading,
    isAdmin: user?.roleId === 'R1',
    isDoctor: user?.roleId === 'R2',
    isPatient: user?.roleId === 'R3',
    logout: () => dispatch(logout()),
  };
};
