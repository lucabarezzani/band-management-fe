import { useEffect, useState } from 'react';
import { Badge, Col, Row } from 'react-bootstrap';
import UpcomingEvents from './UpcomingEvents';
import { getEvents, getServicesAtRisk } from '../../api/events';

const today = () => new Date().toISOString().slice(0, 10);

function DirectorHome() {
  const [events, setEvents] = useState([]);
  const [atRisk, setAtRisk] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getEvents({ from: today(), page: 0, size: 10, sort: 'startsAt,asc' }, controller.signal),
      getServicesAtRisk(controller.signal),
    ])
      .then(([page, risk]) => { setEvents(page.content); setAtRisk(risk); })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  return (
    <Row className="g-3">
      <Col lg={5}>
        <UpcomingEvents title="Servizi a rischio quorum" events={atRisk} loading={loading}
          emptyText="Nessun servizio a rischio"
          renderExtra={(e) => <Badge bg="danger">quorum {e.service.quorum}</Badge>} />
      </Col>
      <Col lg={7}>
        <UpcomingEvents events={events} loading={loading} />
      </Col>
    </Row>
  );
}

export default DirectorHome;