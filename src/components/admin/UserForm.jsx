import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Badge, Button, Card, Col, Form, InputGroup, Row, Spinner, Stack } from 'react-bootstrap';
import { createUser, setUserActive, setUserPassword, updateUser } from '../../api/users';
import { ROLES } from '../../utils/roles';
import AlertToast from '../common/AlertToast';

const EMPTY = { username: '', email: '', password: '', firstName: '', lastName: '', phone: '', role: 'MUSICIAN', instrumentId: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{6,15}$/;

function UserForm({ user, onSaved }) {
  const isNew = !user;
  const instruments = useSelector((state) => state.instruments.list);
  const [values, setValues] = useState(isNew ? EMPTY : {
    ...EMPTY, ...user, phone: user.phone ?? '', instrumentId: user.instrumentId ?? '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [toast, setToast] = useState(null);   // { bg, text }

  const isMusician = values.role === 'MUSICIAN';

  const change = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (isNew && !values.username.trim()) e.username = 'Obbligatorio';
    if (isNew && values.password.length < 8) e.password = 'Almeno 8 caratteri';
    if (!EMAIL_RE.test(values.email)) e.email = 'Email non valida';
    if (!values.firstName.trim()) e.firstName = 'Obbligatorio';
    if (!values.lastName.trim()) e.lastName = 'Obbligatorio';
    if (values.phone && !PHONE_RE.test(values.phone)) e.phone = 'Numero non valido';
    if (isMusician && !values.instrumentId) e.instrumentId = 'Un musicista deve avere uno strumento';
    return e;
  };

  // esegue un'azione con busy e toast d'errore
  const run = async (action) => {
    setBusy(true);
    try { await action(); }
    catch (err) { setErrors(err.fieldErrors ?? {}); setToast({ bg: 'danger', text: err.message }); }
    finally { setBusy(false); }
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length) { setErrors(found); return; }

    const common = {
      email: values.email.trim(), firstName: values.firstName.trim(), lastName: values.lastName.trim(),
      phone: values.phone || null, role: values.role, instrumentId: values.instrumentId || null,
    };
    run(async () => {
      const saved = isNew
        ? await createUser({ ...common, username: values.username.trim(), password: values.password })
        : await updateUser(user.id, common);
      onSaved(saved);
    });
  };

  const toggleActive = () => run(async () => onSaved(await setUserActive(user.id, !user.active)));

  const resetPassword = () => run(async () => {
    await setUserPassword(user.id, newPassword);
    setNewPassword('');
    setToast({ bg: 'success', text: 'Password aggiornata' });
  });

  const field = (name, label, props = {}) => (
    <Form.Group as={Col} md={6} className="mb-3" controlId={`user-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={change} isInvalid={!!errors[name]} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <>
      {toast && <AlertToast bg={toast.bg} message={toast.text} closeToast={() => setToast(null)} />}

      <Card className="mb-3">
        <Card.Header className="d-flex align-items-center">
          <span className="me-auto">{isNew ? 'Nuovo utente' : `${user.firstName} ${user.lastName}`}</span>
          {!isNew && <Badge bg={user.active ? 'success' : 'secondary'}>{user.active ? 'Attivo' : 'Disattivato'}</Badge>}
        </Card.Header>
        <Card.Body>
          <Form noValidate onSubmit={submit}>
            <Row>
              {isNew
                ? field('username', 'Username')
                : <Form.Group as={Col} md={6} className="mb-3"><Form.Label>Username</Form.Label>
                    <Form.Control value={user.username} disabled /></Form.Group>}
              {isNew && field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
              {field('firstName', 'Nome')}
              {field('lastName', 'Cognome')}
              {field('email', 'Email', { type: 'email' })}
              {field('phone', 'Telefono', { type: 'tel' })}

              <Form.Group as={Col} md={6} className="mb-3" controlId="user-role">
                <Form.Label>Ruolo</Form.Label>
                <Form.Select name="role" value={values.role} onChange={change}>
                  {Object.entries(ROLES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                </Form.Select>
              </Form.Group>

              <Form.Group as={Col} md={6} className="mb-3" controlId="user-instrument">
                <Form.Label>Strumento {!isMusician && <small className="text-muted">(facoltativo)</small>}</Form.Label>
                <Form.Select name="instrumentId" value={values.instrumentId} onChange={change} isInvalid={!!errors.instrumentId}>
                  <option value="">Nessuno</option>
                  {instruments.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.instrumentId}</Form.Control.Feedback>
              </Form.Group>
            </Row>

            <Stack direction="horizontal" gap={2}>
              {!isNew && (
                <Button variant={user.active ? 'outline-danger' : 'outline-success'} onClick={toggleActive} disabled={busy}>
                  {user.active ? 'Disattiva' : 'Riattiva'}
                </Button>
              )}
              <Button type="submit" className="ms-auto" disabled={busy}>
                {busy && <Spinner size="sm" className="me-1" />}{isNew ? 'Crea' : 'Salva'}
              </Button>
            </Stack>
          </Form>
        </Card.Body>
      </Card>

      {!isNew && (
        <Card body>
          <Form.Label htmlFor="user-new-password">Reimposta password</Form.Label>
          <InputGroup>
            <Form.Control id="user-new-password" type="password" autoComplete="new-password"
              value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <Button variant="outline-secondary" onClick={resetPassword} disabled={busy || newPassword.length < 8}>
              Imposta
            </Button>
          </InputGroup>
        </Card>
      )}
    </>
  );
}

export default UserForm;