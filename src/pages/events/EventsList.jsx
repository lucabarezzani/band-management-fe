import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Badge, Button, Col, Collapse, Form, Row, Spinner, Stack, Table, Toast, ToastContainer } from 'react-bootstrap';
import { Plus, Search } from 'react-bootstrap-icons';
import { Link, useNavigate } from 'react-router';
import { getEvents } from '../../api/events';
import SortableTh from '../../components/common/SortableTh';
import PagePagination from '../../components/common/PagePagination';
import { EVENT_TYPES } from '../../utils/eventOptions';
import { hasRole } from '../../utils/roles';



// yyyy-MM-dd nel fuso locale
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const DEFAULT_FILTERS = { type: '', from: todayIso(), to: '' };

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('it-IT', {
    weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

function EventsList() {
  const navigate = useNavigate();
  const canEdit = hasRole(useSelector((state) => state.auth.user), "DIRECTOR");

  const [showFilters, setShowFilters] = useState(false);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [pageNumber, setPageNumber] = useState(0);
  const [page, setPage] = useState(null);
  const [sortField, setSortField] = useState('startsAt');
  const [sortDir, setSortDir] = useState('asc');
  const [error, setError] = useState(null);
  const [draftError, setDraftError] = useState(null);
  const [loading, setLoading] = useState(true);

  // il "da oggi" di default non conta come filtro attivo
  const activeFilters = Object.entries(filters)
    .filter(([k, v]) => v && v !== DEFAULT_FILTERS[k]).length;

  useEffect(() => {
    const controller = new AbortController();
    getEvents({ ...filters, sort: `${sortField},${sortDir}`, page: pageNumber, size: 10 }, controller.signal)
      .then(setPage)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, sortField, sortDir, pageNumber]);

  const startLoading = () => { setLoading(true); setError(null); };

  const handleDraftChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    setDraftError(null);
  };

  const applyFilters = (e) => {
    e.preventDefault();
    if (draft.from && draft.to && draft.to < draft.from) {
      setDraftError('La data finale deve essere successiva a quella iniziale');
      return;
    }
    setFilters(draft);
    setPageNumber(0);
    startLoading();
  };

  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS);
    setFilters(DEFAULT_FILTERS);
    setDraftError(null);
    setPageNumber(0);
    startLoading();
  };

  const handleSort = (field) => {
    if (field === sortField) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
    setPageNumber(0);
    startLoading();
  };

  const goToPage = (n) => { setPageNumber(n); startLoading(); };

  return (
    <>
      <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg="danger" show={Boolean(error)} onClose={() => setError(null)} delay={5000} autohide>
          <Toast.Body className="text-white">{error}</Toast.Body>
        </Toast>
      </ToastContainer>

      <Row className="justify-content-center mt-5">
        <Col md={10}>
          <Stack direction="horizontal" gap={2}>
            <h2 className="me-auto mb-0">Eventi</h2>
            <Button variant="outline-secondary" title="Filtri" className="position-relative"
              onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} aria-controls="events-filters">
              <Search />
              {activeFilters > 0 && (
                <Badge pill bg="primary" className="position-absolute top-0 start-100 translate-middle">
                  {activeFilters}
                </Badge>
              )}
            </Button>
            {canEdit && (
              <Button title="Nuovo evento" onClick={() => navigate('/events/new')}>
                <Plus size={20} />
              </Button>
            )}
          </Stack>

          <Collapse in={showFilters}>
            <div id="events-filters">
              <Row className="mt-2">
                <Col md={6} lg={4} className="ms-auto">
                  <Form noValidate onSubmit={applyFilters} className="border rounded p-2">
                    <Form.Select size="sm" className="mb-2" name="type" value={draft.type} onChange={handleDraftChange}>
                      <option value="">Tutti i tipi</option>
                      {Object.entries(EVENT_TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
                    </Form.Select>
                    <Form.Group className="mb-2" controlId="eventsFrom">
                      <Form.Label className="small mb-0">Dal</Form.Label>
                      <Form.Control size="sm" type="date" name="from" value={draft.from} onChange={handleDraftChange} />
                    </Form.Group>
                    <Form.Group className="mb-2" controlId="eventsTo">
                      <Form.Label className="small mb-0">Al</Form.Label>
                      <Form.Control size="sm" type="date" name="to" value={draft.to} onChange={handleDraftChange}
                        isInvalid={Boolean(draftError)} />
                      <Form.Control.Feedback type="invalid">{draftError}</Form.Control.Feedback>
                    </Form.Group>
                    <Stack direction="horizontal" gap={2} className="justify-content-end">
                      <Button size="sm" variant="link" onClick={resetFilters}>Azzera</Button>
                      <Button size="sm" type="submit">Cerca</Button>
                    </Stack>
                  </Form>
                </Col>
              </Row>
            </div>
          </Collapse>
        </Col>
      </Row>

      <Row className="justify-content-center mt-3">
        <Col md={10}>
          {loading && !page ? (
            <div className="text-center my-5"><Spinner animation="border" /></div>
          ) : (
            <div className="position-relative">
              {loading && (
                <div className="position-absolute top-50 start-50 translate-middle">
                  <Spinner animation="border" size="sm" />
                </div>
              )}
              <Table responsive striped hover style={{ opacity: loading ? 0.5 : 1 }}>
                <thead>
                  <tr>
                    <SortableTh field="startsAt" label="Data" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <th>Tipo</th>
                    <SortableTh field="title" label="Titolo" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                    <th>Luogo</th>
                  </tr>
                </thead>
                <tbody>
                  {page && page.content.length > 0 ? page.content.map((ev) => (
                    <tr key={ev.id}>
                      <td className="text-nowrap">{formatDateTime(ev.startsAt)}</td>
                      <td><Badge bg={EVENT_TYPES[ev.type]?.bg}>{EVENT_TYPES[ev.type]?.label}</Badge></td>
                      <td><Link to={`/events/${ev.id}`}>{ev.title}</Link></td>
                      <td>{ev.location}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={4} className="text-center text-muted">Nessun evento trovato</td></tr>
                  )}
                </tbody>
              </Table>
            </div>
          )}
          {page && <PagePagination page={page} current={pageNumber} onChange={goToPage} />}
        </Col>
      </Row>
    </>
  );
}

export default EventsList;