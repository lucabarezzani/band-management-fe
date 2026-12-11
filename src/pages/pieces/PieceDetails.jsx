import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Col, Row, Spinner, Toast, ToastContainer, Modal, Alert, Button, Tab, Tabs } from 'react-bootstrap';
import PieceForm from '../../components/pieces/PieceForm';
import { createPiece, getPiece, updatePiece, uploadScore, deletePiece } from '../../api/pieces';
import PartsManager from '../../components/pieces/PartsManager';

function PieceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [piece, setPiece] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [toast, setToast] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = id && searchParams.get('tab') === 'parts' ? 'parts' : 'details';

  const selectTab = (key) =>
    setSearchParams(key === 'parts' ? { tab: 'parts' } : {}, { replace: true });

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    getPiece(id, controller.signal)
      .then(setPiece)
      .catch((err) => { if (err.name !== 'AbortError') setLoadError(err.message); });
    return () => controller.abort();
  }, [id]);

  const handleSubmit = async (data, file) => {
    let saved;
    try {
      saved = id ? await updatePiece(id, data) : await createPiece(data);
    } catch (err) {
      setToast({ bg: 'danger', text: err.message });
      throw err; // il form mostra gli errori sui campi
    }

    if (file) {
      try {
        saved = await uploadScore(saved.id, file);
      } catch (err) {
        setToast({ bg: 'warning', text: `Dati salvati, ma la partitura non è stata caricata: ${err.message}` });
      }
    }

    setPiece(saved);
    setToast((t) => t ?? { bg: 'success', text: id ? 'Pezzo aggiornato' : 'Pezzo creato' });
    if (!id) navigate(`/pieces/${saved.id}`, { replace: true });
  };

  const ready = !id || piece;

  const openDelete = () => setShowDelete(true);

  const closeDelete = () => {
    if (deleting) return;
    setShowDelete(false);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePiece(id);
      navigate('/pieces', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

  return (
    <>
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg={toast?.bg} show={Boolean(toast)} onClose={() => setToast(null)} delay={5000} autohide>
          <Toast.Body className={toast?.bg === 'warning' ? '' : 'text-white'}>{toast?.text}</Toast.Body>
        </Toast>
      </ToastContainer>

      <Row className="justify-content-center mt-5">
        <Col md={8} lg={6}>
          <h2 className="mb-4">{id ? 'Modifica pezzo' : 'Nuovo pezzo'}</h2>
          {loadError && <p className="text-danger">{loadError}</p>}
          {!ready && !loadError && <div className="text-center"><Spinner animation="border" /></div>}
          <Tabs activeKey={activeTab} onSelect={selectTab} className="mb-3" mountOnEnter>
            <Tab eventKey="details" title="Dettagli">
              {ready && (
                <PieceForm
                  key={piece?.updatedAt ?? 'new'}
                  initialValues={piece}
                  onSubmit={handleSubmit}
                  onDelete={id ? openDelete : undefined}
                />
              )}
            </Tab>
            <Tab eventKey="parts" title="Parti" disabled={!id}>
              <PartsManager pieceId={id} />
            </Tab>
          </Tabs>
        </Col>
      </Row>
      <Modal show={showDelete} onHide={closeDelete} centered backdrop={deleting ? 'static' : true}>
        <Modal.Header closeButton={!deleting}>
          <Modal.Title>Eliminare il pezzo?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {deleteError && <Alert variant="danger">{deleteError}</Alert>}
          Stai per eliminare <strong>{piece?.title}</strong>.
          Verranno rimosse anche le sue parti, la sua presenza nelle scalette dei concerti e le relative assegnazioni.
          L'operazione non si può annullare.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDelete} disabled={deleting}>Annulla</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
            {deleting && <Spinner as="span" animation="border" size="sm" className="me-2" />}
            Elimina
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default PieceDetails;