import { useEffect } from 'react';
import type { ReactNode, FC } from 'react';
import { useNavigate } from 'react-router-dom';

interface PublicRouteProps {
  children: ReactNode;
}

const PublicRoute: FC<PublicRouteProps> = ({ children }) => {
  const token = localStorage.getItem('access_token');
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate('/', { replace: true });
    }
  }, [token, navigate]);

  if (token) {
    return null; // Redirecting...
  }

  return <>{children}</>;
};

export default PublicRoute;
