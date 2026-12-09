import { useState } from 'react';
import { Form, Alert, Toast, ToastContainer, Button, Spinner } from 'react-bootstrap';
import { changeMyPassword, changeUserPassword } from '../api/users';

function validate(values, requireOldPassword) {
  const errors = {};
  if (!values.password) errors.password = 'Inserisci la nuova password';
  if (values.password && values.password.length < 8) errors.password = 'La lunghezza deve essere minimo 8 caratteri';
  if (requireOldPassword && !values.oldPassword) errors.oldPassword = 'Inserisci la vecchia password';
  if (!values.confirmPassword) errors.confirmPassword = 'Conferma la nuova password per procedere!';
  if (values.password && values.confirmPassword && values.password !== values.confirmPassword) {
    errors.password = 'Le password inserite non coincidono';
    errors.confirmPassword = 'Le password inserite non coincidono';
  }

  return errors;
}

function ChangePasswordForm({userId = null}) {
  
  const [values, setValues] = useState({
    password: '',
    confirmPassword: '',
    oldPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const closeSuccessToast = () => {
    setSuccess(false);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // l'errore del campo sparisce mentre l'utente lo corregge
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clientErrors = validate(values, userId === null);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    try {
      if (!userId) // sono l'utente
        await changeMyPassword(values.oldPassword, values.password);
      else
        await changeUserPassword(userId, values.password);
      setSuccess(true);
      setValues({
        password: '',
        oldPassword: '',
        confirmPassword: ''
      })
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {success &&  
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="success" delay={5000} show onClose={closeSuccessToast} autohide>
          <Toast.Body className="text-white">Aggiornamento eseguito con successo!</Toast.Body>
        </Toast>
      </ToastContainer> }
      <Form noValidate onSubmit={handleSubmit}>
        {submitError && <Alert variant="danger">{submitError}</Alert>}

        { !userId &&
        <Form.Group className="mb-3" controlId="oldPassword">
          <Form.Label>Password Attuale</Form.Label>
          <Form.Control type="password" placeholder="Password Attuale" name="oldPassword" value={values.oldPassword} onChange={handleChange} isInvalid={Boolean(errors.oldPassword)}/>
          <Form.Control.Feedback type="invalid">{errors.oldPassword}</Form.Control.Feedback>
        </Form.Group>
        }

        <Form.Group className="mb-3" controlId="password">
          <Form.Label>Nuova Password</Form.Label>
          <Form.Control type="password" placeholder="Nuova Password" name="password" value={values.password} onChange={handleChange} isInvalid={Boolean(errors.password)}/>
          <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="confirmPassword">
          <Form.Label>Conferma Nuova Password</Form.Label>
          <Form.Control type="password" placeholder="Conferma Nuova Password" name="confirmPassword" value={values.confirmPassword} onChange={handleChange} isInvalid={Boolean(errors.confirmPassword)}/>
          <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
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
    
  );
}

export default ChangePasswordForm;