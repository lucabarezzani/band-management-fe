import { useState } from 'react';
import { Navigate, useNavigate, Link, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Form, Button, Spinner, Row, Col, Card, ToastContainer, Toast } from 'react-bootstrap';
import { login, clearError } from '../../store/authSlice';

function validate(values) {
  const errors = {};
  if (!values.username.trim()) errors.username = 'Lo username è obbligatorio';
  if (!values.password) errors.password = 'La password è obbligatoria';
  return errors;
}

function LoginForm() {

  const location = useLocation();

  const dispatch = useDispatch();
  const { user, status, error, token } = useSelector((state) => state.auth);

  const navigate = useNavigate();

  const [values, setValues] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showSuccessReg, setShowSuccessReg] = useState(location.state?.registered ?? false);

  const loading = status === 'loading';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // l'errore del campo sparisce mentre l'utente lo corregge
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const closeToast = () => {
    dispatch(clearError());
  }

  const closeSuccessToast = () => {
    setShowSuccessReg(false);
    navigate(location.pathname, { replace: true });
  }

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
    <Row className="justify-content-center mt-5">
      {status === 'failed' && error && 
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" delay={5000} show onClose={closeToast} autohide>
          <Toast.Body className="text-white">{error.message}</Toast.Body>
        </Toast>
      </ToastContainer>
      }
      {showSuccessReg && 
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="success" delay={5000} show onClose={closeSuccessToast} autohide>
          <Toast.Body className="text-white">Utente registrato con successo. Benvenuto!</Toast.Body>
        </Toast>
      </ToastContainer>}
      <Col md={6} lg={4}>
        <Card className="shadow-sm">
          <Card.Body>
            <Card.Title>Bentornato</Card.Title>
            <Form noValidate onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="username">
                <Form.Label>Username</Form.Label>
                <Form.Control type="text" placeholder="Username" name = "username" value={values.username} onChange={handleChange} isInvalid={Boolean(errors.username)} />
                <Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="password">
                <Form.Label>Password</Form.Label>
                <Form.Control type="password" placeholder="Password" name="password" value={values.password} onChange={handleChange} isInvalid={Boolean(errors.password)}/>
                <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
              </Form.Group>
              <Button variant="primary" type="submit" disabled={loading} className="w-100">
                {loading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Accesso in corso...
                  </>
                ) : (
                  'Accedi'
                )}
              </Button>
              <p>Non hai un account? <Link to="/register">Registrati</Link></p>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}

export default LoginForm