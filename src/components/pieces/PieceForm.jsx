import { useState } from 'react';
import { Button, Form, Spinner, Stack } from 'react-bootstrap';

export const MAX_PDF_SIZE = 10 * 1024 * 1024;
const EMPTY = { title: '', composer: '', arranger: '', duration: '' };

const toMmSs = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const toSeconds = (s) => {
  const m = /^(\d{1,3}):([0-5]\d)$/.exec(s.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Il titolo è obbligatorio';
  if (!v.composer.trim()) e.composer = 'Il compositore è obbligatorio';
  if (!v.arranger.trim()) e.arranger = "L'arrangiatore è obbligatorio";
  if (toSeconds(v.duration) === null) e.duration = 'Formato m:ss, es. 4:05';
  return e;
}

function PieceForm({ initialValues, onSubmit, onDelete = null }) {
  const isNew = !initialValues?.id;
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    ...(initialValues && {
      title: initialValues.title,
      composer: initialValues.composer,
      arranger: initialValues.arranger,
      duration: toMmSs(initialValues.duration),
    }),
  }));
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleFile = (e) => {
    const f = e.target.files[0] ?? null;
    let err;
    if (f && f.type !== 'application/pdf') err = 'Il file deve essere un PDF';
    else if (f && f.size > MAX_PDF_SIZE) err = 'Il file supera i 10 MB';
    if (err) e.target.value = '';
    setFile(err ? null : f);
    setErrors((p) => ({ ...p, score: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) return setErrors(clientErrors);

    setSubmitting(true);
    try {
      await onSubmit({ ...values, duration: toSeconds(values.duration) }, file);
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, placeholder) => (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} placeholder={placeholder}
        onChange={handleChange} isInvalid={Boolean(errors[name])} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <>
    <Form noValidate onSubmit={handleSubmit}>
      {field('title', 'Titolo')}
      {field('composer', 'Compositore')}
      {field('arranger', 'Arrangiatore')}
      {field('duration', 'Durata', 'm:ss')}

      <Form.Group className="mb-3" controlId="score">
        <Form.Label>Partitura {initialValues?.scoreUrl && '(sostituisce quella attuale)'}</Form.Label>
        <Form.Control type="file" accept="application/pdf" onChange={handleFile}
          isInvalid={Boolean(errors.score)} />
        <Form.Control.Feedback type="invalid">{errors.score}</Form.Control.Feedback>
        {initialValues?.scoreUrl && (
          <Form.Text>
            <a href={initialValues.scoreUrl} target="_blank" rel="noreferrer">Apri la partitura attuale</a>
          </Form.Text>
        )}
      </Form.Group>

      <Stack direction="horizontal" gap={2}>
        <Button type="submit" disabled={submitting}>
          {submitting && <Spinner as="span" animation="border" size="sm" className="me-2" />}
          {isNew ? 'Crea' : 'Aggiorna'}
        </Button>
        { onDelete && 
        <Button variant="outline-danger" type="button" onClick={onDelete} disabled={submitting}>Cancella pezzo</Button> }
      </Stack>
    </Form>
    </>
  );
}

export default PieceForm;