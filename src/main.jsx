import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import App from './App.jsx'
import store  from './store/store.js';
import { logout } from './store/authSlice.js';
import { setUnauthorizedHandler } from './api/client.js';
import 'bootstrap/dist/css/bootstrap.min.css';

setUnauthorizedHandler(() => store.dispatch(logout()));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store ={store}>
      <BrowserRouter>
      <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>
)

