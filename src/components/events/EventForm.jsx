import { useState } from 'react';
import { Button, Col, Form, Row, Spinner, Stack } from 'react-bootstrap';
import { EVENT_TYPES } from '../../utils/eventOptions';
import {
  SECTIONS, SERVICE_STATUSES, SERVICE_TYPES, SIAE_STATUSES, UNIFORMS, toInstant, toLocalInput,
} from '../../utils/eventOptions';
import LocationPicker from './LocationPicker';

const EMPTY = {
  type: '', title: '', startsAt: '', meetingTime: '', location: '',
  latitude: '', longitude: '', outdoor: false, notes: '',
  section: '',                                   // prova
  uniform: '', siaeStatus: 'DA_RICHIEDERE',      // concerto (+ uniform servizio)
  serviceType: '', quorum: '', responseDeadline: '', status: 'IN_ATTESA', // servizio
};

function fromEvent(ev) {
  if (!ev) return EMPTY;
  const c = ev.concert ?? {}, r = ev.rehearsal ?? {}, s = ev.service ?? {};
  return {
    ...EMPTY,
    type: ev.type, title: ev.title, location: ev.location, notes: ev.notes ?? '',
    startsAt: toLocalInput(ev.startsAt), meetingTime: toLocalInput(ev.meetingTime),
    latitude: ev.latitude ?? '', longitude: ev.longitude ?? '', outdoor: Boolean(ev.outdoor),
    section: r.section ?? '',
    uniform: c.uniform ?? s.uniform ?? '', siaeStatus: c.siaeStatus ?? 'DA_RICHIEDERE',
    serviceType: s.serviceType ?? '', quorum: s.quorum ?? '',
    responseDeadline: toLocalInput(s.responseDeadline), status: s.status ?? 'IN_ATTESA',
  };
}

function toPayload(v) {
  const common = {
    title: v.title.trim(), location: v.location.trim(), notes: v.notes.trim() || null,
    startsAt: toInstant(v.startsAt), meetingTime: toInstant(v.meetingTime),
    latitude: v.latitude === '' ? null : Number(v.latitude),
    longitude: v.longitude === '' ? null : Number(v.longitude),
    outdoor: v.outdoor,
  };
  switch (v.type) {
    case 'REHEARSAL': return { ...common, section: v.section || null };
    case 'CONCERT': return { ...common, uniform: v.uniform, siaeStatus: v.siaeStatus };
    case 'SERVICE': return {
      ...common, serviceType: v.serviceType, quorum: Number(v.quorum),
      responseDeadline: toInstant(v.responseDeadline), uniform: v.uniform || null, status: v.status,
    };
    default: return common;
  }
}

function validate(v) {
  const e = {};
  if (!v.type) e.type = 'Scegli il tipo di evento';
  if (!v.title.trim()) e.title = 'Il titolo è obbligatorio';
  else if (v.title.length > 100) e.title = 'Massimo 100 caratteri';
  if (!v.location.trim()) e.location = 'Il luogo è obbligatorio';
  if (!v.startsAt) e.startsAt = "L'inizio è obbligatorio";
  if (!v.meetingTime) e.meetingTime = "Il ritrovo è obbligatorio";
  if (v.meetingTime && v.startsAt && v.meetingTime >= v.startsAt) e.meetingTime = "Il ritrovo deve essere prima dell'inizio";

  const hasLat = v.latitude !== '', hasLon = v.longitude !== '';
  if (!hasLat || !hasLon) {
    e['longitude'] = 'Inserisci entrambe le coordinate';
    e['latitude'] = 'Inserisci entrambe le coordinate'
  }
  if (hasLat && Math.abs(Number(v.latitude)) > 90) e.latitude = 'Tra -90 e 90';
  if (hasLon && Math.abs(Number(v.longitude)) > 180) e.longitude = 'Tra -180 e 180';

  if (v.type === 'CONCERT' && !v.uniform) e.uniform = 'Scegli la divisa';
  if (v.type === 'SERVICE') {
    if (!v.serviceType) e.serviceType = 'Scegli il tipo di servizio';
    if (!(Number(v.quorum) >= 1)) e.quorum = 'Almeno 1';
    if (!v.responseDeadline) e.responseDeadline = 'La scadenza è obbligatoria';
    else if (v.startsAt && v.responseDeadline >= v.startsAt) e.responseDeadline = "La scadenza deve essere prima dell'inizio";
  }
  return e;
}

function EnumSelect({ name, label, options, value, onChange, error, emptyLabel, disabled }) {
  return (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Select name={name} value={value} onChange={onChange} isInvalid={Boolean(error)} disabled={disabled}>
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {Object.entries(options).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </Form.Select>
      <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
    </Form.Group>
  );
}

function EventForm({ initialEvent, onSubmit, onDelete }) {
  const isNew = !initialEvent;
  const [values, setValues] = useState(() => fromEvent(initialEvent));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) return setErrors(clientErrors);
    setSubmitting(true);
    try {
      await onSubmit(values.type, toPayload(values));
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
    } finally {
      setSubmitting(false);
    }
  };

  // campo di testo/numero/data riutilizzabile
  const field = (name, label, props = {}) => (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={handleChange}
        isInvalid={Boolean(errors[name])} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  const select = (name, label, options, emptyLabel) => (
    <EnumSelect name={name} label={label} options={options} value={values[name]}
      onChange={handleChange} error={errors[name]} emptyLabel={emptyLabel} />
  );

  return (
    <Form noValidate onSubmit={handleSubmit}>
      <EnumSelect name="type" label="Tipo di evento" value={values.type} onChange={handleChange}
        error={errors.type} emptyLabel={isNew ? 'Scegli...' : undefined} disabled={!isNew}
        options={Object.fromEntries(Object.entries(EVENT_TYPES).map(([k, t]) => [k, t.label]))} />

      {values.type && (
        <>
          {field('title', 'Titolo')}
          <Row>
            <Col md>{field('startsAt', 'Inizio', { type: 'datetime-local' })}</Col>
            <Col md>{field('meetingTime', 'Ritrovo', { type: 'datetime-local' })}</Col>
          </Row>
          {field('location', 'Luogo')}
          <Row>
            <Form.Group className="mb-3">
              <Form.Label>Posizione</Form.Label>
              <LocationPicker
                latitude={values.latitude}
                longitude={values.longitude}
                onChange={(coords) => setValues((v) => ({ ...v, ...coords }))}
              />
              {errors.latitude && <div className="text-danger small">{errors.latitude}</div>}
            </Form.Group>
          </Row>
          <Form.Check className="mb-3" type="switch" id="outdoor" name="outdoor" label="All'aperto"
            checked={values.outdoor} onChange={handleChange} />

          {values.type === 'REHEARSAL' && select('section', 'Sezione', SECTIONS, "Tutta la banda (prova d'insieme)")}

          {values.type === 'CONCERT' && (
            <Row>
              <Col md>{select('uniform', 'Divisa', UNIFORMS, 'Scegli...')}</Col>
              <Col md>{select('siaeStatus', 'Stato SIAE', SIAE_STATUSES)}</Col>
            </Row>
          )}

          {values.type === 'SERVICE' && (
            <>
              <Row>
                <Col md>{select('serviceType', 'Tipo di servizio', SERVICE_TYPES, 'Scegli...')}</Col>
                <Col md>{select('uniform', 'Divisa (facoltativa)', UNIFORMS, 'Nessuna indicazione')}</Col>
              </Row>
              <Row>
                <Col md>{field('quorum', 'Quorum (musicisti minimi)', { type: 'number', min: 1 })}</Col>
                <Col md>{field('responseDeadline', 'Scadenza risposte', { type: 'datetime-local' })}</Col>
              </Row>
              {!isNew && select('status', 'Stato', SERVICE_STATUSES)}
            </>
          )}

          {field('notes', 'Note', { as: 'textarea', rows: 3 })}

          <Stack direction="horizontal" gap={2}>
            <Button type="submit" disabled={submitting}>
              {submitting && <Spinner as="span" animation="border" size="sm" className="me-2" />}
              {isNew ? 'Crea' : 'Aggiorna'}
            </Button>
            {onDelete && (
              <Button variant="outline-danger" type="button" className="ms-auto" onClick={onDelete} disabled={submitting}>
                Elimina evento
              </Button>
            )}
          </Stack>
        </>
      )}
    </Form>
  );
}

export default EventForm;