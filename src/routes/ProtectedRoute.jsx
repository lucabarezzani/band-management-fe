import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';
import LoadingSpinner from '../components/common/LoadingSpinner';

function ProtectedRoute() {
  const { user, status, token } = useSelector((state) => state.auth);

  if (token && !user && status !== 'failed') return <LoadingSpinner />;

  if (!user) return <Navigate to="/login" replace/>;

  return <Outlet />

}

export default ProtectedRoute;