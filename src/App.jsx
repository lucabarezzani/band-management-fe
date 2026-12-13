import { useEffect } from 'react';
import { Routes, Route } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import LoginForm from './pages/auth/LoginForm.jsx';
import RegisterForm from './pages/auth/RegisterForm.jsx';
import Layout from './layout/Layout.jsx';
import Home from './pages/Home.jsx';
import { fetchMe } from './store/authSlice.js';
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import RoleRoute from './routes/RoleRoute.jsx';
import Unauthorized from './pages/errors/Unauthorized.jsx';
import NotFound from './pages/errors/NotFound.jsx';
import MyProfile from './pages/MyProfile.jsx';
import PiecesList from './pages/pieces/PiecesList.jsx'
import PieceDetails from './pages/pieces/PieceDetails.jsx';
import EventsList from './pages/events/EventsList.jsx';
import EventEdit from './pages/events/EventEdit.jsx';
import EventDetails from './pages/events/EventDetails.jsx';
import EditSetlist from './pages/events/EditSetlist.jsx';
import ConcertAssignments from './pages/events/ConcertAssignments.jsx';
import InstrumentManagement from './pages/admin/InstrumentManagement.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';



function App() {

  const dispatch = useDispatch();
  const {token, user, status} = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user && status === 'idle')
      dispatch(fetchMe())
  }, [dispatch,token,user,status]);
  
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path='login' element={<LoginForm />} />
        <Route path ='register' element={<RegisterForm />}/>
        <Route path='unauthorized' element={<Unauthorized />} />
        <Route path ='*' element={<NotFound />} />
        <Route element={<ProtectedRoute />}>
          <Route path='me' element={<MyProfile />} />
          <Route path='events' element={<EventsList />} />
          <Route path='events/:id' element={<EventDetails />} />
          <Route element={<RoleRoute requiredRole='DIRECTOR'/>}>
            <Route path='pieces' element={<PiecesList />} />
            <Route path='pieces/new' element={<PieceDetails />} />
            <Route path='pieces/:id' element={<PieceDetails />} />
            <Route path='events/new' element={<EventEdit />} />
            <Route path='events/:id/edit' element={<EventEdit />} />
            <Route path='events/:id/editSetlist' element={<EditSetlist />} />
            <Route path='events/:id/assignments' element={<ConcertAssignments />} />
          </Route>
          <Route element={<RoleRoute requiredRole='ADMIN'/>}>
            <Route path='admin/users' element={<UserManagement />} />
            <Route path='admin/instruments' element={<InstrumentManagement />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}

export default App
