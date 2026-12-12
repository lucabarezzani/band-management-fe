import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Accordion, Alert, Button, Spinner, Stack } from 'react-bootstrap';
import { autoAssign, confirmAssignments, getSetlist } from '../../api/events';
import { getUsers } from '../../api/users';
import { getAllInstruments } from '../../store/instrumentsSlice';
import PieceAssignments from '../../components/events/PieceAssignments';

function ConcertAssignments() {

  const { id } = useParams();

  const navigate = useNavigate();

  const dispatch = useDispatch();

  const { list: instruments, status } = useSelector((state) => state.instruments);

  const [setlist, setSetlist] = useState(null);
  const [musicians, setMusicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [activeKey, setActiveKey] = useState(null);
  const [version, setVersion] = useState(0);   // cambia dopo "genera": ricarica i pannelli

  useEffect(() => {
    if (status === 'idle') dispatch(getAllInstruments());
  }, [dispatch, status]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getSetlist(id, controller.signal),
      getUsers({ role: 'MUSICIAN', active: true, size: 500, sort: 'sectionOrder,asc' }, controller.signal),
    ])
      .then(([s, page]) => { setSetlist(s); setMusicians(page.content); })
      .catch((err) => { if (err.name !== 'AbortError') setMessage({ variant: 'danger', text: err.message }); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  const instrumentName = useMemo(
    () => Object.fromEntries(instruments.map((i) => [i.id, i.name])),
    [instruments]
  );

  const run = async (action, okText) => {
    setBusy(true);
    setMessage(null);
    try {
      await action(id);
      setVersion((v) => v + 1);
      setMessage({ variant: 'success', text: okText });
    } catch (err) {
      setMessage({ variant: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="text-center my-5"><Spinner animation="border" /></div>;

  return (
    <>
      <Stack direction="horizontal" gap={2} className="mb-3">
        <h2 className="me-auto mb-0">Assegnazioni: {setlist?.concertTitle}</h2>
        <Button variant="outline-primary" disabled={busy}
          onClick={() => run(autoAssign, 'Proposta generata')}>Genera automaticamente</Button>
        <Button variant="success" disabled={busy}
          onClick={() => run(confirmAssignments, 'Assegnazioni confermate')}>Conferma tutte</Button>
      </Stack>
      {message && <Alert variant={message.variant} dismissible onClose={() => setMessage(null)}>{message.text}</Alert>}

      {setlist?.pieces.length ? <>
        <Accordion activeKey={activeKey} onSelect={setActiveKey}>
          {setlist.pieces.map(({ position, piece }) => (
            <Accordion.Item key={piece.id} eventKey={piece.id}>
              <Accordion.Header>{position}. {piece.title}</Accordion.Header>
              <Accordion.Body>
                {activeKey === piece.id && (
                  <PieceAssignments key={version} concertId={id} pieceId={piece.id}
                    musicians={musicians} instrumentName={instrumentName} />
                )}
              </Accordion.Body>
            </Accordion.Item>
          ))}
        </Accordion>
        <Button size="sm" onClick={() => navigate(`/events/${id}/editSetlist`)}>Modifica scaletta</Button>
        </>
      : (
        <Alert variant="info" className="d-flex align-items-center">
          <span className="me-auto">La scaletta è vuota: definiscila prima di assegnare le parti.</span>
          <Button size="sm" onClick={() => navigate(`/events/${id}/editSetlist`)}>Modifica scaletta</Button>
        </Alert>
      )}
    </>
  );
}

export default ConcertAssignments;