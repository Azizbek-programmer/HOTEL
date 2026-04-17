import type { ReactNode, FC } from 'react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/axios';

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const token = localStorage.getItem('access_token');
  const navigate = useNavigate();
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    if (!token) {
      setIsValidating(false);
      return;
    }

    // Backenddagi AtStrategy orqali user haqiqatda DBda bormi yoki yo'qmi tekshirish
    // Buning uchun oddiy public lekin authenticated bo'lgan "my" ruterini chaqiramiz
    const verifyUser = async () => {
      try {
        await api.get('/bookings/my');
        // Agar xato bermasa, demak DB dagi user tirik!
        setIsValidating(false);
      } catch (err: any) {
        // Axios interceptor 401 yoki 403 ni tutib logout qilib yuboradi yoki biz bu yerda double-check qilamiz
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login', { replace: true });
      }
    };

    verifyUser();
  }, [token, navigate]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isValidating) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Tekshirilmoqda...</div>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
