import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Form, Button, Alert, Spinner } from 'react-bootstrap';
import { login } from '../../store/authSlice';

function validate(values) {
  const errors = {};
  if (!values.username.trim()) errors.username = 'Lo username è obbligatorio';
  if (!values.password) errors.password = 'La password è obbligatoria';
  return errors;
}

function LoginForm() {

  const dispatch = useDispatch();
  const { user, status, error, token } = useSelector((state) => state.auth);

  const navigate = useNavigate();

  const [values, setValues] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});

  const loading = status === 'loading';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // l'errore del campo sparisce mentre l'utente lo corregge
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    try {
      await dispatch(login(values)).unwrap();
      navigate("/");
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
    }
  };

  if (user) return <Navigate to="/" replace/>;
  if (token && status !== 'failed') return (
    <div className="d-flex justify-content-center py-5">
      <Spinner animation="border" role="status">
        <span className="visually-hidden">Caricamento...</span>
      </Spinner>
    </div>
  );

  return (
    <Form noValidate onSubmit={handleSubmit}>
      {status === 'failed' && error && <Alert variant="danger">{error.message}</Alert>}
      <Form.Group className="mb-3" controlId="username">
        <Form.Label>Username</Form.Label>
        <Form.Control type="text" placeholder="Enter username" name = "username" value={values.username} onChange={handleChange} isInvalid={Boolean(errors.username)} />
        <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3" controlId="password">
        <Form.Label>Password</Form.Label>
        <Form.Control type="password" placeholder="Password" name="password" value={values.password} onChange={handleChange} isInvalid={Boolean(errors.password)}/>
        <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
      </Form.Group>
      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? (
          <>
            <Spinner as="span" animation="border" size="sm" className="me-2" />
            Accesso in corso...
          </>
        ) : (
          'Accedi'
        )}
      </Button>
    </Form>
  )
}

export default LoginForm