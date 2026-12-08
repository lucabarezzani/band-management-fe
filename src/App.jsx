import { useEffect } from 'react';
import { Routes, Route } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import LoginForm from './pages/auth/LoginForm.jsx';
import RegisterForm from './pages/auth/RegisterForm.jsx';
import Layout from './layout/Layout.jsx';
import Home from './pages/Home.jsx';
import { fetchMe } from './store/authSlice.js';

function App() {

  const dispatch = useDispatch();
  const {token, user, status} = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user && status === 'idle')
      dispatch(fetchMe())
  }, [dispatch,token,user,status]);
  
  return (
    <>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path='/login' element={<LoginForm />} />
        <Route path ='/register' element={<RegisterForm />}/>
      </Route>
    </Routes>
    </>
  )
}

export default App
