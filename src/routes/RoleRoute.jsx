import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';
import { hasRole } from '../utils/roles';

function RoleRoute({ requiredRole }) {
  const { user } = useSelector((state) => state.auth);

  if (!hasRole(user, requiredRole)) return <Navigate to="/unauthorized" replace/>;
  return <Outlet />
}

export default RoleRoute;