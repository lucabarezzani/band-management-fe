import { useState, useEffect } from 'react';
import { Form, Alert, Toast, ToastContainer, Button, Spinner } from 'react-bootstrap';
import { roles } from '../utils/roles';
import { useDispatch, useSelector } from 'react-redux';
import { getAllInstruments, clearError } from '../store/instrumentsSlice';

function validate(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Formato email non valido';

  if (!values.firstName) errors.firstName = 'Il nome è obbligatorio';
  if (!values.lastName) errors.lastName = 'Il cognome è obbligatorio';

  if (values.phone && !/^\+?[0-9]{6,15}$/.test(values.phone.replace(/\s/g, ''))) errors.phone = 'Numero non valido';

  if (!roles.includes(values.role)) errors.role = 'Ruolo non valido';
  
  if (values.role === "MUSICIAN" && !values.instrumentId) errors.instrumentId = 'Seleziona uno strumento';
  return errors;
}

function UpdateUserDataForm({user, showAdminFields = false, onSave}) {

  const [values, setValues] = useState({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      role: user.role,
      instrumentId: user.instrumentId ?? ''
    });
  
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    const valuesToSend = showAdminFields ? (
      {
        ...values,
        phone: !values.phone ? null : values.phone,
        instrumentId: !values.instrumentId ? null : values.instrumentId
      }
    ) : (
      {
        email: values.email,
        firstName: values.firstName,
        lastName: values.lastName,
        phone: !values.phone ? null : values.phone 
      }
    )
    try {
      await onSave(valuesToSend);
      setSuccess(true);
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // l'errore del campo sparisce mentre l'utente lo corregge
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const dispatch = useDispatch();

  const { list, status: instrumentsNetworkStatus, error: instrumentsNetworkError } = useSelector((state) => state.instruments);

  useEffect(() => {
    if (instrumentsNetworkStatus === 'idle')
      dispatch(getAllInstruments());
  }, [dispatch, instrumentsNetworkStatus]);

  const closeErrorToast = () => {
    dispatch(clearError());
  }

  const closeSuccessToast = () => {
    setSuccess(false);
  }

  return (
    <>
      {instrumentsNetworkStatus === 'failed' && instrumentsNetworkError &&  
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" delay={5000} show onClose={closeErrorToast} autohide>
          <Toast.Body className="text-white">{instrumentsNetworkError.message}</Toast.Body>
        </Toast>
      </ToastContainer> }
      {success &&  
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="success" delay={5000} show onClose={closeSuccessToast} autohide>
          <Toast.Body className="text-white">Aggiornamento eseguito con successo!</Toast.Body>
        </Toast>
      </ToastContainer> }

      <Form noValidate onSubmit={handleSubmit}>
        {submitError && <Alert variant="danger">{submitError}</Alert>}
        <Form.Group className="mb-3" controlId="username">
          <Form.Label>Username</Form.Label>
          <Form.Control readOnly type="text" value={user.username}/>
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

        { values.role === "MUSICIAN" &&
        <Form.Group className="mb-3" controlId="instrument">
          <Form.Label>Strumento</Form.Label>
          <Form.Select disabled={!showAdminFields} aria-label="Strumento" name="instrumentId" value={values.instrumentId} onChange={handleChange} isInvalid={Boolean(errors.instrumentId)}>
            <option value="">Seleziona uno strumento</option>
            {
              list.map((el) => (
                <option key={el.id} value={el.id}>{el.name}</option>
              ))
            }
          </Form.Select>
          <Form.Control.Feedback type="invalid">{errors.instrumentId}</Form.Control.Feedback>
        </Form.Group>
        }

        <Form.Group className="mb-3" controlId="role">
          <Form.Label>Ruolo</Form.Label>
          <Form.Select disabled={!showAdminFields} aria-label="Ruolo" name="role" value={values.role} onChange={handleChange} isInvalid={Boolean(errors.role)}>
            <option value="">Seleziona ruolo</option>
            {
              roles.map((el) => (
                <option key={el} value={el}>{el}</option>
              ))
            }
          </Form.Select>
          <Form.Control.Feedback type="invalid">{errors.role}</Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner as="span" animation="border" size="sm" className="me-2" />
              Aggiornamento in corso...
            </>
          ) : (
            'Aggiorna'
          )}
        </Button>
      </Form>
    </>
  )
}

export default UpdateUserDataForm;