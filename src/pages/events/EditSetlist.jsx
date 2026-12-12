import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Alert, Button, Card, Col, Form, ListGroup, Row, Spinner, Stack } from 'react-bootstrap';
import { ArrowDown, ArrowUp, Plus, Trash } from 'react-bootstrap-icons';
import { getSetlist, updateSetlist } from '../../api/events';
import { getPieces } from '../../api/pieces';
import { toMmSs } from '../../utils/eventOptions';

const MAX_PIECES = 20;

function EditSetlist() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [pieces, setPieces] = useState([]);   // scaletta in modifica, in ordine
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  // scaletta attuale
  useEffect(() => {
    const controller = new AbortController();
    getSetlist(id, controller.signal)
      .then((s) => { setTitle(s.concertTitle); setPieces(s.pieces.map((i) => i.piece)); })
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  // ricerca pezzi
  // il timeout serve per evitare che venga fatta una chiamata ad ogni lettera scritta dall'utente
  useEffect(() => {
    if (query.trim().length < 2) return;
    const controller = new AbortController();
    const t = setTimeout(() => {
      getPieces({ title: query, page: 0, size: 10 }, controller.signal)
        .then((page) => setResults(page.content))
        .catch(() => {});
    }, 300);
    return () => { clearTimeout(t); controller.abort(); };
  }, [query]);

  const visibleResults = query.trim().length < 2 ? [] : results;

  const inSetlist = new Set(pieces.map((p) => p.id));
  const total = pieces.reduce((sum, p) => sum + p.duration, 0);

  const add = (piece) => setPieces((prev) => [...prev, piece]);
  const remove = (pid) => setPieces((prev) => prev.filter((p) => p.id !== pid));
  const move = (index, dir) => setPieces((prev) => {
    const next = [...prev];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
    return next;
  });

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateSetlist(id, pieces.map((p) => p.id));
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center my-5"><Spinner animation="border" /></div>;

  return (
    <>
      <h2 className="mb-3">Scaletta: {title}</h2>
      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}

      <Row className="g-3">
        <Col md={7}>
          <Card>
            <Card.Header>{pieces.length} brani, {toMmSs(total)}</Card.Header>
            <ListGroup variant="flush">
              {pieces.length ? pieces.map((p, i) => (
                <ListGroup.Item key={p.id} className="d-flex align-items-center">
                  <span className="me-2 text-muted">{i + 1}.</span>
                  <span className="me-auto">{p.title} <small className="text-muted">({p.composer})</small></span>
                  <small className="text-muted me-2">{toMmSs(p.duration)}</small>
                  <Stack direction="horizontal" gap={1}>
                    <Button size="sm" variant="outline-secondary" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
                    <Button size="sm" variant="outline-secondary" disabled={i === pieces.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
                    <Button size="sm" variant="outline-danger" onClick={() => remove(p.id)}><Trash /></Button>
                  </Stack>
                </ListGroup.Item>
              )) : (
                <ListGroup.Item className="text-muted">Nessun brano. Cercali a destra.</ListGroup.Item>
              )}
            </ListGroup>
          </Card>
        </Col>

        <Col md={5}>
          <Card>
            <Card.Header>Aggiungi brani</Card.Header>
            <Card.Body>
              <Form.Control placeholder="Cerca per titolo…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </Card.Body>
            <ListGroup variant="flush">
              {visibleResults.map((p) => (
                <ListGroup.Item key={p.id} className="d-flex align-items-center">
                  <span className="me-auto">{p.title} <small className="text-muted">({p.composer})</small></span>
                  <Button size="sm" variant="outline-primary"
                    disabled={inSetlist.has(p.id) || pieces.length >= MAX_PIECES} onClick={() => add(p)}>
                    <Plus />
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </Col>
      </Row>

      <Stack direction="horizontal" gap={2} className="mt-3 justify-content-end">
        <Button variant="secondary" onClick={() => navigate(`/events/${id}`)} disabled={saving}>Annulla</Button>
        <Button onClick={save} disabled={saving}>
          {saving && <Spinner size="sm" className="me-1" />}Salva scaletta
        </Button>
      </Stack>
    </>
  );
}

export default EditSetlist;