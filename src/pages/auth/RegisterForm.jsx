import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {useNavigate, Link} from 'react-router';
import { Form, Button, Alert, Spinner, Row, Col, Card, Toast, ToastContainer } from 'react-bootstrap';
import { register } from '../../api/auth';
import { getAllInstruments, clearError } from '../../store/instrumentsSlice';

function validate(values) {
  const errors = {};
  if (!values.username.trim()) errors.username = 'Lo username è obbligatorio';
  if (!values.password) errors.password = 'La password è obbligatoria';
  if (values.password && values.password.length < 8) errors.password = 'La password deve contenere almeno 8 caratteri';
  if (!values.confirmPassword) errors.confirmPassword = 'Conferma la password per procedere';
  if (values.password && values.confirmPassword && values.password !== values.confirmPassword) {
    errors.password = 'Le password inserite non coincidono';
    errors.confirmPassword = 'Le password inserite non coincidono';
  }
  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Formato email non valido';

  if (!values.firstName) errors.firstName = 'Il nome è obbligatorio';
  if (!values.lastName) errors.lastName = 'il cognome è obbligatorio';

  if (values.phone && !/^\+?[0-9]{6,15}$/.test(values.phone.replace(/\s/g, ''))) errors.phone = 'Numero non valido';
  
  if (!values.instrumentId) errors.instrumentId = 'Seleziona uno strumento';
  return errors;
}

function RegisterForm() {

  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { list, status: instrumentsNetworkStatus, error: instrumentsNetworkError } = useSelector((state) => state.instruments);

  useEffect(() => {
    if (instrumentsNetworkStatus === 'idle')
      dispatch(getAllInstruments());
  }, [dispatch, instrumentsNetworkStatus]);

  const [values, setValues] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    instrumentId: ''
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const closeToast = () => {
    dispatch(clearError());
  }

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

    setSubmitError(null);
    setSubmitting(true);
    const valuesToSend = !values.phone ? {...values, phone: null} : {...values} // la validazione sul telefono l'ho già fatta
    try {
      await register(valuesToSend);
     { navigate('/login', {state: {registered: true}});}
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
    {instrumentsNetworkStatus === 'failed' && instrumentsNetworkError &&  
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" delay={5000} show onClose={closeToast} autohide>
          <Toast.Body className="text-white">{instrumentsNetworkError.message}</Toast.Body>
        </Toast>
      </ToastContainer> }
    <Row className="justify-content-center mt-5">
      <Col md={6} lg={8}>
        <Card className="shadow-sm">
          <Card.Body>
            <Card.Title>Registrazione Musicista</Card.Title>
            <Form noValidate onSubmit={handleSubmit}>
              {submitError && <Alert variant="danger">{submitError}</Alert>}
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

               <Form.Group className="mb-3" controlId="confirmPassword">
                <Form.Label>Conferma Password</Form.Label>
                <Form.Control type="password" placeholder="Conferma Password" name="confirmPassword" value={values.confirmPassword} onChange={handleChange} isInvalid={Boolean(errors.confirmPassword)}/>
                <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="email">
                <Form.Label>Email</Form.Label>
                <Form.Control type="email" placeholder="Email" name="email" value={values.email} onChange={handleChange} isInvalid={Boolean(errors.email)}/>
                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="firstName">
                <Form.Label>Nome</Form.Label>
                <Form.Control type="text" placeholder="Nome" name="firstName" value={values.firstName} onChange={handleChange} isInvalid={Boolean(errors.firstName)}/>
                <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="lastName">
                <Form.Label>Cognome</Form.Label>
                <Form.Control type="text" placeholder="Cognome" name="lastName" value={values.lastName} onChange={handleChange} isInvalid={Boolean(errors.lastName)}/>
                <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="phone">
                <Form.Label>Cellulare</Form.Label>
                <Form.Control type="text" placeholder="Cellulare" name="phone" value={values.phone} onChange={handleChange} isInvalid={Boolean(errors.phone)}/>
                <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
              </Form.Group>
              
              <Form.Group className="mb-3" controlId="instrument">
                <Form.Label>Strumento</Form.Label>
                <Form.Select aria-label="Strumento" name="instrumentId" value={values.instrumentId} onChange={handleChange} isInvalid={Boolean(errors.instrumentId)}>
                  <option value="">Seleziona uno strumento</option>
                  {
                    list.map((el) => (
                      <option key={el.id} value={el.id}>{el.name}</option>
                    ))
                  }
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.instrumentId}</Form.Control.Feedback>
              </Form.Group>

              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Registrazione in corso...
                  </>
                ) : (
                  'Registrati'
                )}
              </Button>
            </Form>
            <p>Sei già registrato? <Link to="/login">Accedi</Link></p>
          </Card.Body>
        </Card>
      </Col>
    </Row>
    </>
  )
}

export default RegisterForm