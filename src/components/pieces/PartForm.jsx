import { useState } from 'react';
import { Button, Form, Spinner, Stack } from 'react-bootstrap';
import { MAX_PDF_SIZE } from './PieceForm';

function PartForm({ instruments, onSubmit, onCancel }) {
  const [instrumentId, setInstrumentId] = useState('');
  const [voice, setVoice] = useState('1');
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (e) => {
    const f = e.target.files[0] ?? null;
    let err;
    if (f && f.type !== 'application/pdf') err = 'Il file deve essere un PDF';
    else if (f && f.size > MAX_PDF_SIZE) err = 'Il file supera i 10 MB';
    if (err) e.target.value = '';
    setFile(err ? null : f);
    setErrors((p) => ({ ...p, file: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!instrumentId) errs.instrumentId = 'Scegli uno strumento';
    if (!(Number(voice) >= 1)) errs.voice = 'La voce deve essere almeno 1';
    if (!file) errs.file = 'Seleziona il PDF della parte';
    if (Object.keys(errs).length > 0) return setErrors(errs);

    setSubmitting(true);
    try {
      await onSubmit({ instrumentId, voice: Number(voice), file });
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form noValidate onSubmit={handleSubmit} className="border rounded p-2">
      <Form.Group className="mb-2" controlId="partInstrument">
        <Form.Select size="sm" value={instrumentId} isInvalid={Boolean(errors.instrumentId)}
          onChange={(e) => { setInstrumentId(e.target.value); setErrors((p) => ({ ...p, instrumentId: undefined })); }}>
          <option value="">Strumento...</option>
          {instruments.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </Form.Select>
        <Form.Control.Feedback type="invalid">{errors.instrumentId}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-2" controlId="partVoice">
        <Form.Control size="sm" type="number" min={1} placeholder="Voce" value={voice}
          isInvalid={Boolean(errors.voice)}
          onChange={(e) => { setVoice(e.target.value); setErrors((p) => ({ ...p, voice: undefined })); }} />
        <Form.Control.Feedback type="invalid">{errors.voice}</Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-2" controlId="partFile">
        <Form.Control size="sm" type="file" accept="application/pdf" onChange={handleFile}
          isInvalid={Boolean(errors.file)} />
        <Form.Control.Feedback type="invalid">{errors.file}</Form.Control.Feedback>
      </Form.Group>

      <Stack direction="horizontal" gap={2}>
        <Button size="sm" type="submit" disabled={submitting}>
          {submitting && <Spinner as="span" animation="border" size="sm" className="me-2" />}
          Carica
        </Button>
        <Button size="sm" variant="outline-secondary" type="button" onClick={onCancel} disabled={submitting}>
          Annulla
        </Button>
      </Stack>
    </Form>
  );
}

export default PartForm;