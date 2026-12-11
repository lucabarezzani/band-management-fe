import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Button, Collapse, Form, Modal, Spinner, Stack, Table, Toast, ToastContainer } from 'react-bootstrap';
import { Plus } from 'react-bootstrap-icons';
import PartForm from './PartForm';
import { MAX_PDF_SIZE } from './PieceForm';
import { createPart, deletePart, getParts, replacePartPdf } from '../../api/parts';
import { getAllInstruments, clearError } from '../../store/instrumentsSlice';

function PartsManager({ pieceId }) {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const fileInput = useRef(null);
  const replaceTarget = useRef(null);

  const dispatch = useDispatch();

  const closeToast = () => {
      dispatch(clearError());
    }

  const { list: instruments, status: instrumentsNetworkStatus, error: instrumentsNetworkError } = useSelector((state) => state.instruments);

  const instrumentName = useMemo(
    () => Object.fromEntries(instruments.map((i) => [i.id, i.name])),
    [instruments]
  );
  
  useEffect(() => {
    if (instrumentsNetworkStatus === 'idle')
      dispatch(getAllInstruments());
  }, [dispatch, instrumentsNetworkStatus]);

  const loadParts = useCallback((signal) =>
    getParts(pieceId, signal)
        .then(setParts)
        .catch((err) => { if (err.name !== 'AbortError') setToast({ bg: 'danger', text: err.message }); }),
    [pieceId]);

  useEffect(() => {
    const controller = new AbortController();
    loadParts(controller.signal).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [pieceId, loadParts]);

  const sortedParts = useMemo(
    () => [...parts].sort((a, b) =>
      (instrumentName[a.instrumentId] ?? '').localeCompare(instrumentName[b.instrumentId] ?? '')
      || a.voice - b.voice),
    [parts, instrumentName]
  );

  // --- creazione ---
  const handleCreate = async (data) => {
    try {
      await createPart(pieceId, data);
    } catch (err) {
      const text = err.status === 409
        ? 'Esiste già una parte per questo strumento e questa voce: sostituisci il PDF dalla tabella'
        : err.message;
      setToast({ bg: 'danger', text });
      throw err;
    }
    setShowForm(false);
    setToast({ bg: 'success', text: 'Parte caricata' });
    loadParts();
  };

  // --- sostituzione PDF: un solo campo file nascosto per tutte le righe ---
  const askReplace = (part) => {
    replaceTarget.current = part;
    fileInput.current.value = '';
    fileInput.current.click();
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files[0];
    const part = replaceTarget.current;
    if (!file || !part) return;
    if (file.type !== 'application/pdf') return setToast({ bg: 'danger', text: 'Il file deve essere un PDF' });
    if (file.size > MAX_PDF_SIZE) return setToast({ bg: 'danger', text: 'Il file supera i 10 MB' });

    setBusyId(part.id);
    try {
      const updated = await replacePartPdf(part.id, file);
      setParts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setToast({ bg: 'success', text: 'PDF sostituito' });
    } catch (err) {
      setToast({ bg: 'danger', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  // --- eliminazione ---
  const confirmDelete = async () => {
    const part = toDelete;
    setBusyId(part.id);
    try {
      await deletePart(part.id);
      setParts((prev) => prev.filter((p) => p.id !== part.id));
      setToast({ bg: 'success', text: 'Parte eliminata' });
      setToDelete(null);
    } catch (err) {
      setToast({ bg: 'danger', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="text-center my-4"><Spinner animation="border" /></div>;

  return (
    <>
      {instrumentsNetworkStatus === 'failed' && instrumentsNetworkError &&  
        <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
          <Toast bg="danger" delay={5000} show onClose={closeToast} autohide>
            <Toast.Body className="text-white">{instrumentsNetworkError.message}</Toast.Body>
          </Toast>
        </ToastContainer> }
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg={toast?.bg} show={Boolean(toast)} onClose={() => setToast(null)} delay={5000} autohide>
          <Toast.Body className="text-white">{toast?.text}</Toast.Body>
        </Toast>
      </ToastContainer>

      <Form.Control ref={fileInput} type="file" accept="application/pdf" className="d-none" onChange={handleReplaceFile} />

      <Stack direction="horizontal" className="justify-content-end mb-2">
        <Button title="Nuova parte" onClick={() => setShowForm((s) => !s)} aria-expanded={showForm}>
          <Plus size={20} />
        </Button>
      </Stack>

      <Collapse in={showForm} unmountOnExit>
        <div className="mb-3 ms-auto" style={{ maxWidth: 360 }}>
          <PartForm instruments={instruments} onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      </Collapse>

      <Table responsive striped hover size="sm">
        <thead>
          <tr>
            <th>Strumento</th>
            <th>Voce</th>
            <th>PDF</th>
            <th className="text-end">Azioni</th>
          </tr>
        </thead>
        <tbody>
          {sortedParts.length > 0 ? sortedParts.map((p) => (
            <tr key={p.id}>
              <td>{instrumentName[p.instrumentId]}</td>
              <td>{p.voice}</td>
              <td>
                <Button as="a" variant="link" size="sm" className="p-0" href={p.pdfUrl} target="_blank" rel="noreferrer">
                  Apri
                </Button>
              </td>
              <td className="text-end">
                {busyId === p.id ? <Spinner animation="border" size="sm" /> : (
                  <Stack direction="horizontal" gap={2} className="justify-content-end">
                    <Button size="sm" variant="outline-secondary" onClick={() => askReplace(p)} disabled={busyId !== null}>
                      Sostituisci PDF
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => setToDelete(p)} disabled={busyId !== null}>
                      Elimina
                    </Button>
                  </Stack>
                )}
              </td>
            </tr>
          )) : (
            <tr><td colSpan={4} className="text-center text-muted">Nessuna parte caricata</td></tr>
          )}
        </tbody>
      </Table>

      <Modal show={Boolean(toDelete)} onHide={() => busyId === null && setToDelete(null)} centered>
        <Modal.Header closeButton={busyId === null}>
          <Modal.Title>Eliminare la parte?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {toDelete && <>Stai per eliminare <strong>{instrumentName[toDelete.instrumentId]} {toDelete.voice}</strong>. Verranno rimosse anche le assegnazioni ai musicisti.</>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setToDelete(null)} disabled={busyId !== null}>Annulla</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={busyId !== null}>Elimina</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default PartsManager;