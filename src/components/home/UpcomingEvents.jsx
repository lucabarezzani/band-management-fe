import { useNavigate } from 'react-router';
import { Badge, Card, ListGroup, Spinner } from 'react-bootstrap';
import { EVENT_TYPES } from '../../utils/eventOptions'

const formatDate = (iso) => new Date(iso).toLocaleString('it-IT', {
  weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

function UpcomingEvents({ title = 'Prossimi eventi', events, loading, renderExtra, emptyText = 'Nessun evento in programma' }) {
    
  const navigate = useNavigate();

  return (
    <Card className="mb-3">
      <Card.Header>{title}</Card.Header>
      {loading ? (
        <div className="text-center my-3"><Spinner animation="border" size="sm" /></div>
      ) : (
        <ListGroup variant="flush">
          {events.length ? events.map((e) => (
            <ListGroup.Item key={e.id} action onClick={() => navigate(`/events/${e.id}`)}
              className="d-flex align-items-center gap-2">
              <Badge bg={EVENT_TYPES[e.type].bg}>{EVENT_TYPES[e.type].label}</Badge>
              <div className="me-auto">
                <div>{e.title}</div>
                <small className="text-muted">{formatDate(e.startsAt)}, {e.location}</small>
              </div>
              {renderExtra?.(e)}
            </ListGroup.Item>
          )) : (
            <ListGroup.Item className="text-muted">{emptyText}</ListGroup.Item>
          )}
        </ListGroup>
      )}
    </Card>
  );
}

export default UpcomingEvents;