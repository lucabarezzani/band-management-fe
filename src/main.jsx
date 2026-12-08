import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import './index.css'
import App from './App.jsx'
import store  from './store/store.js';
import { logout } from './store/authSlice.js';
import { setUnauthorizedHandler } from './api/client.js';
import { Routes, Route } from 'react-router';
import LoginForm from './pages/auth/LoginForm.jsx';
import RegisterForm from './pages/auth/RegisterForm.jsx';

setUnauthorizedHandler(() => store.dispatch(logout()));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store ={store}>
      <BrowserRouter>
        <Routes>
          <Route index element={<App />} />
          <Route path='/login' element={<LoginForm />} />
          <Route path ='/register' element={<RegisterForm />}/>
        </Routes>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)

