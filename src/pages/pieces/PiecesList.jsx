import { useEffect, useState } from 'react';
import { Badge, Button, Col, Collapse, Form, Row, Spinner, Stack, Table, ToastContainer, Toast, Pagination } from 'react-bootstrap';
import { Plus, Search } from 'react-bootstrap-icons';
import { getPieces } from '../../api/pieces';
import { Link, useNavigate } from 'react-router';

const EMPTY_FILTERS = { title: '', composer: '', arranger: '' };

const toMmSs = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function SortableTh({ field, label, sortField, sortDir, onSort }) {
  const active = field === sortField;
  return (
    <th role="button" style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort(field)}>
      {label}{' '}
      <span className={active ? '' : 'text-muted'}>
        {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
      </span>
    </th>
  );
}

function pageItems(current, total, delta = 2) {
  const items = [];
  for (let i = 0; i < total; i++) {
    if (i === 0 || i === total - 1 || Math.abs(i - current) <= delta) {
      items.push(i);
    } else if (items[items.length - 1] !== '...') {
      items.push('...');
    }
  }
  return items;
}

function PiecesList() {

  const [showFilters, setShowFilters] = useState(false);
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [pageNumber, setPageNumber] = useState(0);
  const [page, setPage] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortField, setSortField] = useState('title');
  const [sortDir, setSortDir] = useState('asc');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const activeFilters = Object.values(filters).filter(Boolean).length;

  const navigate = useNavigate()

 useEffect(() => {
    const controller = new AbortController();
    const sort = `${sortField},${sortDir}`
    getPieces({ ...filters, sort, page: pageNumber, size: 10 }, controller.signal)
      .then(setPage)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, sortField, sortDir, pageNumber]);

  const handleDraftChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = (e) => {
    e.preventDefault();
    setFilters(draft);
    setPageNumber(0);
    setLoading(true);
  };

  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPageNumber(0);
    setLoading(true);
    setError(null);
  };

  const handleSort = (field) => {
    if (field === sortField) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPageNumber(0);
    setLoading(true);
    setError(null);
  };

  const closeToast = () => {
    setError(null);
  }

  const goToPage = (n) => {
    if (n === pageNumber) return;
    setPageNumber(n);
    setLoading(true);
  };

  const totalPages = Math.max(1, page?.totalPages ?? 0)

  return (
    <>
    {error && 
    <ToastContainer position="top-end" className="p-3" containerPosition="fixed">
      <Toast bg="danger" delay={5000} show onClose={closeToast} autohide>
        <Toast.Body className="text-white">{error}</Toast.Body>
      </Toast>
    </ToastContainer>
    }
    <Row className="justify-content-center mt-5">
      <Col md={6} lg={10}>
        <Stack direction="horizontal" gap={2} className="justify-content-end">
          <Button
            variant="outline-secondary"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            aria-controls="pieces-filters"
            title="Cerca"
            className="position-relative"
          >
            <Search />
            {activeFilters > 0 && (
              <Badge pill bg="primary" className="position-absolute top-0 start-100 translate-middle">
                {activeFilters}
              </Badge>
            )}
          </Button>
          <Button variant="primary" title="Nuovo pezzo" onClick={() => navigate('/pieces/new')}>
            <Plus size={20} />
          </Button>
        </Stack>

        <Collapse in={showFilters}>
          <div id="pieces-filters">
            <Row className="mt-2">
              <Col md={6} lg={4} className="ms-auto">
                <Form onSubmit={applyFilters} className="border rounded p-2">
                  <Form.Control size="sm" className="mb-2" name="title" placeholder="Titolo"
                    value={draft.title} onChange={handleDraftChange} />
                  <Form.Control size="sm" className="mb-2" name="composer" placeholder="Compositore"
                    value={draft.composer} onChange={handleDraftChange} />
                  <Form.Control size="sm" className="mb-2" name="arranger" placeholder="Arrangiatore"
                    value={draft.arranger} onChange={handleDraftChange} />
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
      <Col md={6} lg={10}>
        {loading && !page ? (
          <div className="text-center my-5">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Caricamento...</span>
            </Spinner>
          </div>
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
                  <SortableTh field="title" label="Titolo" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                  <th>Compositore</th>
                  <th>Arrangiatore</th>
                  <SortableTh field="duration" label="Durata" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
                </tr>
              </thead>
              <tbody>
                {
                  (page && page.content.length > 0) ?
                    page?.content.map((el) => (
                      <tr key={el.id}>
                        <td><Link to={`/pieces/${el.id}`}>{el.title}</Link></td>
                        <td>{el.composer}</td>
                        <td>{el.arranger}</td>
                        <td>{toMmSs(el.duration)}</td>
                      </tr>
                    ))
                  : <tr><td colSpan={4} className="text-center text-muted">Nessun pezzo trovato</td></tr>
                }
              </tbody>
            </Table>
          </div>
        )}
        {page && (
        <Pagination className="justify-content-center">
          <Pagination.Prev
            disabled={page.first}
            onClick={() => goToPage(pageNumber - 1)}
          />
          {pageItems(pageNumber, totalPages).map((item, i) =>
            item === '...' ? (
              <Pagination.Ellipsis key={`e${i}`} disabled />
            ) : (
              <Pagination.Item
                key={item}
                active={item === pageNumber}
                onClick={() => goToPage(item)}
              >
                {item + 1}
              </Pagination.Item>
            )
          )}
          <Pagination.Next
            disabled={pageNumber >= totalPages - 1}
            onClick={() => goToPage(pageNumber + 1)}
          />
        </Pagination>
      )}
      </Col>
    </Row>
    </>
  )
}

export default PiecesList;