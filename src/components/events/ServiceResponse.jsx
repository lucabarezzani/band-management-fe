import { useEffect, useState } from 'react';
import { Badge, Button, ButtonGroup, Card, Form, Spinner } from 'react-bootstrap';
import { getMyResponse, sendMyResponse } from '../../api/events';

function ServiceResponse({ eventId, deadline }) {
  const [current, setCurrent] = useState(null);     // risposta salvata
  const [response, setResponse] = useState('');     // 'SI' | 'NO'
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const closed = new Date(deadline) <= new Date();

  useEffect(() => {
    const controller = new AbortController();
    getMyResponse(eventId, controller.signal)
      .then((r) => { setCurrent(r); setResponse(r.response); setReason(r.reason ?? ''); })
      .catch(() => {})                                // 404 = non ha ancora risposto
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [eventId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!response) errs.response = 'Scegli Sì o No';
    if (response === 'NO' && !reason.trim()) errs.reason = 'Indica il motivo';
    if (reason.length > 500) errs.reason = 'Massimo 500 caratteri';
    if (Object.keys(errs).length > 0) return setErrors(errs);

    setSending(true);
    try {
      const saved = await sendMyResponse(eventId, { response, reason: reason.trim() || null });
      setCurrent(saved);
      setErrors({});
    } catch (err) {
      setErrors({ ...(err.fieldErrors ?? {}), general: err.message });
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Spinner animation="border" size="sm" />;

  return (
    <Card className="mb-3">
      <Card.Header className="d-flex align-items-center">
        <span className="me-auto">La tua presenza</span>
        {current
          ? <Badge bg={current.response === 'SI' ? 'success' : 'danger'}>{current.response === 'SI' ? 'Presente' : 'Assente'}</Badge>
          : <Badge bg="warning" text="dark">Da rispondere</Badge>}
      </Card.Header>
      <Card.Body>
        <p className="small text-muted">
          {closed ? 'Le risposte sono chiuse dal' : 'Puoi rispondere o cambiare risposta fino al'}{' '}
          {new Date(deadline).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}
        </p>
        {!closed && (
          <Form noValidate onSubmit={handleSubmit}>
            <ButtonGroup className="mb-2">
              <Button variant={response === 'SI' ? 'success' : 'outline-success'}
                onClick={() => { setResponse('SI'); setErrors({}); }}>Ci sarò</Button>
              <Button variant={response === 'NO' ? 'danger' : 'outline-danger'}
                onClick={() => { setResponse('NO'); setErrors({}); }}>Non ci sarò</Button>
            </ButtonGroup>
            {errors.response && <div className="text-danger small mb-2">{errors.response}</div>}

            {response === 'NO' && (
              <Form.Group className="mb-2" controlId="reason">
                <Form.Control as="textarea" rows={2} placeholder="Motivo" value={reason}
                  onChange={(e) => { setReason(e.target.value); setErrors((p) => ({ ...p, reason: undefined })); }}
                  isInvalid={Boolean(errors.reason)} />
                <Form.Control.Feedback type="invalid">{errors.reason}</Form.Control.Feedback>
              </Form.Group>
            )}
            {errors.general && <div className="text-danger small mb-2">{errors.general}</div>}

            <Button type="submit" size="sm" disabled={sending}>
              {sending && <Spinner as="span" animation="border" size="sm" className="me-2" />}
              {current ? 'Aggiorna risposta' : 'Invia risposta'}
            </Button>
          </Form>
        )}
      </Card.Body>
    </Card>
  );
}

export default ServiceResponse;