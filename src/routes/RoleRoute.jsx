import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';

function RoleRoute({ allowedRoles }) {
  const { user } = useSelector((state) => state.auth);

  if (!allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace/>;
  else return <Outlet />
}

export default RoleRoute;