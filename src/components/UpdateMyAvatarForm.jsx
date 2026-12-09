import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Form, Button, Image, Alert, Spinner, ToastContainer, Toast } from 'react-bootstrap';
import { updateMyAvatar, deleteMyAvatar } from '../api/users';
import { userUpdated } from '../store/authSlice';

const MAX_SIZE = 1 * 1024 * 1024; // 1 MB

function UpdateMyAvatarForm() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  const [success, setSuccess] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0] ?? null;
    setError(null);
    if (selected && !selected.type.startsWith('image/')) {
      setError('Seleziona un file immagine');
      return;
    }
    if (selected && selected.size > MAX_SIZE) {
      setError("L'immagine non può superare i 1 MB");
      return;
    }
    setFile(selected);
  };

  const resetInput = () => {
    setFile(null);
    setInputKey((k) => k + 1);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateMyAvatar(file);
      dispatch(userUpdated(updated));
      resetInput();
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await deleteMyAvatar();
      dispatch(userUpdated(updated ?? { ...user, avatarUrl: null }));
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const shown = preview ?? user.avatarUrl;

  const closeSuccessToast = () => {
    setSuccess(false);
  }

  return (
    <>
    {success &&  
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="success" delay={5000} show onClose={closeSuccessToast} autohide>
          <Toast.Body className="text-white">Immagine caricata con successo!</Toast.Body>
        </Toast>
      </ToastContainer> }
    <Form onSubmit={handleUpload}>
      {error && <Alert variant="danger">{error}</Alert>}

      <div className="text-center mb-3">
        {shown ? (
          <Image src={shown} roundedCircle width={120} height={120} style={{ objectFit: 'cover' }} alt="Avatar" />
        ) : (
          <div className="text-muted">Nessuna immagine</div>
        )}
      </div>

      <Form.Group className="mb-3" controlId="avatar">
        <Form.Label>Nuova immagine</Form.Label>
        <Form.Control key={inputKey} type="file" accept="image/*" onChange={handleFileChange} disabled={submitting} />
      </Form.Group>

      <div className="d-flex gap-2">
        <Button type="submit" disabled={!file || submitting}>
          {submitting ? <Spinner as="span" animation="border" size="sm" /> : 'Carica'}
        </Button>
        {file && (
          <Button variant="secondary" onClick={resetInput} disabled={submitting}>
            Annulla
          </Button>
        )}
        {user.avatarUrl && !file && (
          <Button variant="outline-danger" onClick={handleDelete} disabled={submitting}>
            Rimuovi
          </Button>
        )}
      </div>
    </Form>
    </>
  );
}

export default UpdateMyAvatarForm;