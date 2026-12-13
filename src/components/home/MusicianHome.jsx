import { useEffect, useState } from 'react';
import { Badge } from 'react-bootstrap';
import UpcomingEvents from './UpcomingEvents';
import { getEvents } from '../../api/events';
import { getMyResponses } from '../../api/users';

const today = () => new Date().toISOString().slice(0, 10);

function MusicianHome() {
  const [events, setEvents] = useState([]);
  const [responses, setResponses] = useState({});   // { eventId: 'SI' | 'NO' }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getEvents({ from: today(), page: 0, size: 10, sort: 'startsAt,asc' }, controller.signal),
      getMyResponses({ from: today() }, controller.signal),
    ])
      .then(([page, mine]) => {
        setEvents(page.content);
        setResponses(Object.fromEntries(mine.map((r) => [r.eventId, r.response])));
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const extra = (e) => {
    if (e.type !== 'SERVICE') return null;
    const answer = responses[e.id];
    if (answer) return <Badge bg={answer === 'SI' ? 'success' : 'danger'}>{answer === 'SI' ? 'Ci sarò' : 'Assente'}</Badge>;
    const open = new Date(e.service.responseDeadline) > new Date();
    return open ? <Badge bg="warning" text="dark">Da rispondere</Badge> : null;
  };

  return <UpcomingEvents events={events} loading={loading} renderExtra={extra} />;
}

export default MusicianHome;