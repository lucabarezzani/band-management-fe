import { useState } from 'react';
import { Button, Card, Form, Spinner, Stack } from 'react-bootstrap';
import { createInstrument, deleteInstrument, updateInstrument } from '../../api/instruments';
import { SECTIONS } from '../../utils/eventOptions';
import ConfirmModal from '../common/ConfirmModal';
import AlertToast from '../common/AlertToast';

const EMPTY = { name: '', section: '' };

function InstrumentForm({ instrument, onSaved, onDeleted }) {

  const isNew = !instrument;

  const [values, setValues] = useState(
    isNew ? EMPTY : { name: instrument.name, section: instrument.section }
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState(null);

  const change = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!values.name.trim()) e.name = 'Il nome è obbligatorio';
    if (!values.section) e.section = 'Scegli una sezione';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length) { setErrors(found); return; }

    setBusy(true);
    try {
      const data = { name: values.name.trim(), section: values.section };
      const saved = isNew ? await createInstrument(data) : await updateInstrument(instrument.id, data);
      onSaved(saved);
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setToast(err.message);
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteInstrument(instrument.id);
      onDeleted();
    } catch (err) {
      setToast(err.message);
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <>
      {toast && <AlertToast bg="danger" message={toast} closeToast={() => setToast(null)} />}

      <Card>
        <Card.Header>{isNew ? 'Nuovo strumento' : instrument.name}</Card.Header>
        <Card.Body>
          <Form noValidate onSubmit={submit}>
            <Form.Group className="mb-3" controlId="instrument-name">
              <Form.Label>Nome</Form.Label>
              <Form.Control name="name" value={values.name} onChange={change} isInvalid={!!errors.name} />
              <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="instrument-section">
              <Form.Label>Sezione</Form.Label>
              <Form.Select name="section" value={values.section} onChange={change} isInvalid={!!errors.section}>
                <option value="">Seleziona…</option>
                {Object.entries(SECTIONS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errors.section}</Form.Control.Feedback>
            </Form.Group>

            <Stack direction="horizontal" gap={2}>
              {!isNew && (
                <Button variant="outline-danger" onClick={() => setConfirmDelete(true)} disabled={busy}>
                  Elimina
                </Button>
              )}
              <Button type="submit" className="ms-auto" disabled={busy}>
                {busy && <Spinner size="sm" className="me-1" />}
                {isNew ? 'Crea' : 'Salva'}
              </Button>
            </Stack>
          </Form>
        </Card.Body>
      </Card>

      {!isNew && (
        <ConfirmModal
          show={confirmDelete}
          onHide={() => { if (!busy) setConfirmDelete(false); }}
          closeButton={!busy}
          title="Eliminare lo strumento?"
          message={`"${instrument.name}" verrà eliminato insieme alle parti scritte per questo strumento.`}
          buttons={
            <>
              <Button variant="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Annulla</Button>
              <Button variant="danger" onClick={remove} disabled={busy}>
                {busy && <Spinner size="sm" className="me-1" />}Elimina
              </Button>
            </>
          }
        />
      )}
    </>
  );
}

export default InstrumentForm;