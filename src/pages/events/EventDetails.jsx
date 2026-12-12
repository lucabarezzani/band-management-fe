import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { Badge, Button, Card, Col, Row, Spinner, Stack, Alert } from 'react-bootstrap';
import { deleteEvent, getEvent } from '../../api/events';
import { SECTIONS, SERVICE_STATUSES, SERVICE_TYPES, SIAE_STATUSES, UNIFORMS, EVENT_TYPES } from '../../utils/eventOptions';
import WeatherInfo from '../../components/events/WeatherInfo';
import ConcertSection from '../../components/events/ConcertSection';
import ServiceResponse from '../../components/events/ServiceResponse';
import ServiceResponses from '../../components/events/ServiceResponses';
import { hasRole, getUserRole } from '../../utils/roles';
import AlertToast from '../../components/common/AlertToast';
import ConfirmModal from '../../components/common/ConfirmModal';

const fmt = (iso) => new Date(iso).toLocaleString('it-IT', { dateStyle: 'full', timeStyle: 'short' });

const Info = ({ label, children }) => children ? <div><span className="text-muted">{label}:</span> {children}</div> : null;

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const canEdit = hasRole(user,"DIRECTOR");

  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getEvent(id, controller.signal)
      .then(setEvent)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [id]);

  const closeDelete = () => { if (!deleting) { setShowDelete(false); setDeleteError(null); } };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEvent(id);
      navigate('/events', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

  if (error) return <Alert variant="danger" className="mt-5">{error}</Alert>;
  if (!event) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  const { rehearsal, concert, service } = event;
  const type = EVENT_TYPES[event.type];

  return (
    <>
      {deleteError && <AlertToast bg="danger" closeToast={() => setDeleteError(null)} message={deleteError} />}

      <Row className="justify-content-center mt-5">
        <Col md={10} lg={8}>
          <Stack direction="horizontal" gap={2} className="mb-3">
            <Badge bg={type.bg}>{type.label}</Badge>
            <h2 className="me-auto mb-0">{event.title}</h2>
            {canEdit && (
              <>
                <Button variant="outline-primary" onClick={() => navigate(`/events/${id}/edit`)}>Modifica</Button>
                <Button variant="outline-danger" onClick={() => setShowDelete(true)}>Elimina</Button>
              </>
            )}
          </Stack>

          <Card className="mb-3">
            <Card.Body>
              <Info label="Quando">{fmt(event.startsAt)}</Info>
              <Info label="Ritrovo">{event.meetingTime && fmt(event.meetingTime)}</Info>
              <Info label="Dove">{event.location}{event.outdoor && ' (all\'aperto)'}</Info>
              {rehearsal && <Info label="Sezione">{rehearsal.section ? SECTIONS[rehearsal.section] : "Prova d'insieme"}</Info>}
              {concert && <Info label="Divisa">{UNIFORMS[concert.uniform]}</Info>}
              {concert && canEdit && <Info label="SIAE">{SIAE_STATUSES[concert.siaeStatus]}</Info>}
              {service && (
                <>
                  <Info label="Tipo">{SERVICE_TYPES[service.serviceType]}</Info>
                  <Info label="Divisa">{UNIFORMS[service.uniform]}</Info>
                  <Info label="Stato">{SERVICE_STATUSES[service.status]}</Info>
                  {canEdit && <Info label="Quorum">{service.quorum}</Info>}
                </>
              )}
              {event.notes && <p className="mt-2 mb-0" style={{ whiteSpace: 'pre-line' }}>{event.notes}</p>}
            </Card.Body>
          </Card>

          {event.outdoor && event.latitude != null && (
            <div className="mb-3"><WeatherInfo eventId={id} /></div>
          )}

          {service && <ServiceResponse eventId={id} deadline={service.responseDeadline} />}
          {service && getUserRole(user) === 'MUSICIAN' && <ServiceResponse eventId={id} deadline={service.responseDeadline} />}
          {service && canEdit && <ServiceResponses eventId={id} quorum={service.quorum} onEventUpdate={setEvent} />}
          {concert && <ConcertSection eventId={id} />}

          <ConfirmModal show={showDelete} 
            onHide={closeDelete}
            closeButton={!deleting}
            title="Eliminare l'evento?"
            message={<>Stai per eliminare <strong>{event.title}</strong>. L'operazione non si può annullare.</>}
            buttons= {
              <>
                <Button variant="secondary" onClick={closeDelete} disabled={deleting}>Annulla</Button>
                <Button variant="danger" onClick={confirmDelete} disabled={deleting}>Elimina</Button>
              </>
            }
          />
        </Col>
      </Row>
    </>
  );
}

export default EventDetails;