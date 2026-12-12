import { useEffect, useState } from 'react';
import { Button, Card, ListGroup, Spinner, Stack, Toast, ToastContainer } from 'react-bootstrap';
import { Download } from 'react-bootstrap-icons';
import { getMyParts, getSetlist, getSetlistPdf } from '../../api/events';
import { toMmSs } from '../../utils/eventOptions';
import { useNavigate } from 'react-router'
import { hasRole } from '../../utils/roles';
import { useSelector } from 'react-redux';

function ConcertSection({ eventId }) {
  const [setlist, setSetlist] = useState(null);
  const [myParts, setMyParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getSetlist(eventId, controller.signal).then(setSetlist),
      getMyParts(eventId, controller.signal).then(setMyParts),
    ])
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [eventId]);

  const downloadPdf = async () => {
    setDownloading(true);
    try {
      const url = URL.createObjectURL(await getSetlistPdf(eventId));
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="text-center my-3"><Spinner animation="border" /></div>;

  const partsByPiece = Object.groupBy(myParts, (p) => p.pieceId);

  const closeErrorToast = () => {
    setError(null);
  }

  return (
    <>
      {error &&
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" delay={5000} show onClose={closeErrorToast} autohide>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer> }
      <Card className="mb-3">
        <Card.Header className="d-flex align-items-center">
          <span className="me-auto">
            Scaletta {setlist && `(${toMmSs(setlist.totalDurationSeconds)})`}
          </span>
          <Stack direction="horizontal" gap={2}>
            { hasRole(user,"DIRECTOR") && 
            <>
              <Button size="sm" variant="primary" onClick={() => navigate(`/events/${eventId}/editSetlist`)}>Modifica Scaletta</Button>
              <Button size="sm" variant="primary" onClick={() => navigate(`/events/${eventId}/assignments`)}>Assegna Parti</Button>
            </>
            }
            <Button size="sm" variant="outline-secondary" onClick={downloadPdf}
              disabled={downloading || !setlist?.pieces.length}>
              <Download className="me-1" /> PDF
            </Button>
          </Stack>
        </Card.Header>
        <ListGroup variant="flush">
          {setlist?.pieces.length ? setlist.pieces.map(({ position, piece }) => (
            <ListGroup.Item key={piece.id}>
              <div className="d-flex">
                <span className="me-2 text-muted">{position}.</span>
                <span className="me-auto">{piece.title} <small className="text-muted">({piece.composer})</small></span>
                <small className="text-muted">{toMmSs(piece.duration)}</small>
              </div>
              {partsByPiece[piece.id]?.map((a) => (
                <Button key={a.partId} as="a" href={a.pdfUrl} target="_blank" rel="noreferrer"
                  size="sm" variant="link" className="p-0 ms-4">
                  La mia parte: {a.instrumentName} {a.voice}
                </Button>
              ))}
            </ListGroup.Item>
          )) : (
            <ListGroup.Item className="text-muted">Scaletta non ancora definita</ListGroup.Item>
          )}
        </ListGroup>
      </Card>
    </>
  );
}

export default ConcertSection;