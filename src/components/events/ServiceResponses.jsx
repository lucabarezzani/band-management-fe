import { useEffect, useState } from 'react';
import { Badge, Button, Card, ProgressBar, Spinner, Table } from 'react-bootstrap';
import { checkQuorum, getResponses } from '../../api/events';

function ServiceResponses({ eventId, quorum, onEventUpdate }) {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getResponses(eventId, controller.signal)
      .then(setResponses)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [eventId]);

  const yes = responses.filter((r) => r.response === 'SI').length;
  const no = responses.length - yes;
  const reached = yes >= quorum;

  const handleCheck = async () => {
    setChecking(true);
    setError(null);
    try {
      onEventUpdate(await checkQuorum(eventId));
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <div className="text-center my-3"><Spinner animation="border" /></div>;

  return (
    <Card className="mb-3">
      <Card.Header className="d-flex align-items-center">
        <span className="me-auto">Risposte</span>
        <Button size="sm" variant="outline-primary" onClick={handleCheck} disabled={checking}>
          {checking && <Spinner as="span" animation="border" size="sm" className="me-2" />}
          Verifica quorum
        </Button>
      </Card.Header>
      <Card.Body>
        <div className="d-flex justify-content-between small mb-1">
          <span>Presenti {yes} su quorum {quorum}</span>
          <span className="text-muted">Assenti {no}</span>
        </div>
        <ProgressBar
          now={Math.min(100, (yes / quorum) * 100)}
          variant={reached ? 'success' : 'warning'}
          className="mb-3"
        />
        {error && <div className="text-danger small mb-2">{error}</div>}

        <Table size="sm" responsive className="mb-0">
          <thead>
            <tr><th>Musicista</th><th>Risposta</th><th>Motivo</th></tr>
          </thead>
          <tbody>
            {responses.length > 0 ? responses.map((r) => (
              <tr key={r.userId}>
                <td>{r.name}</td>
                <td>
                  <Badge bg={r.response === 'SI' ? 'success' : 'danger'}>
                    {r.response === 'SI' ? 'Presente' : 'Assente'}
                  </Badge>
                </td>
                <td className="text-muted">{r.reason}</td>
              </tr>
            )) : (
              <tr><td colSpan={3} className="text-center text-muted">Nessuna risposta</td></tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}

export default ServiceResponses;