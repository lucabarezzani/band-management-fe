import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card, Col, Row, Stack } from 'react-bootstrap';
import UpcomingEvents from './UpcomingEvents';
import { getOverview } from '../../api/stats';

function Stat({ label, value, variant = 'body' }) {
  return (
    <Card body className="text-center h-100">
      <div className={`display-6 text-${variant}`}>{value ?? '—'}</div>
      <small className="text-muted">{label}</small>
    </Card>
  );
}

function AdminHome() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    getOverview(controller.signal)
      .then(setOverview)
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  return (
    <>
      <Row className="g-3 mb-3">
        <Col sm={4}><Stat label="Utenti attivi" value={overview?.activeUsers} /></Col>
        <Col sm={4}><Stat label="Eventi in programma" value={overview?.futureEvents.length} /></Col>
        <Col sm={4}><Stat label="Servizi a rischio" value={overview?.servicesAtRisk}
          variant={overview?.servicesAtRisk ? 'danger' : 'body'} /></Col>
      </Row>
      <Stack direction="horizontal" gap={2} className="mb-3">
        <Button variant="outline-primary" onClick={() => navigate('/admin/users')}>Gestione utenti</Button>
        <Button variant="outline-primary" onClick={() => navigate('/admin/instruments')}>Gestione strumenti</Button>
      </Stack>
      <UpcomingEvents events={overview?.futureEvents ?? []} loading={loading} />
    </>
  );
}

export default AdminHome;