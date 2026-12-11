import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Col, Row, Spinner, Toast, ToastContainer } from 'react-bootstrap';
import EventForm from '../../components/events/EventForm';
import { createEvent, getEvent, updateEvent } from '../../api/events';

function EventEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    getEvent(id, controller.signal)
      .then(setEvent)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); });
    return () => controller.abort();
  }, [id]);

  const handleSubmit = async (type, data) => {
    try {
      const saved = id ? await updateEvent(type, id, data) : await createEvent(type, data);
      navigate(`/events/${saved.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <>
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" show={Boolean(error)} onClose={() => setError(null)} delay={5000} autohide>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer>
      <Row className="justify-content-center mt-5">
        <Col md={10} lg={8}>
          <h2 className="mb-4">{id ? 'Modifica evento' : 'Nuovo evento'}</h2>
          {id && !event
            ? !error && <div className="text-center"><Spinner animation="border" /></div>
            : <EventForm initialEvent={event} onSubmit={handleSubmit} />}
        </Col>
      </Row>
    </>
  );
}

export default EventEdit;