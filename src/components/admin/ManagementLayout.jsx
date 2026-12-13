import { Button, Card, Col, ListGroup, Row, Spinner, Stack } from 'react-bootstrap';
import { Plus } from 'react-bootstrap-icons';

function ManagementLayout({
  title,                // es. "Utenti"
  items,                // array di oggetti con un campo id
  selectedId,           // id selezionato, 'new' in creazione, null se niente
  onSelect,             // (item) => void
  onNew,                // () => void
  renderItem,           // (item) => JSX della riga
  loading = false,
  toolbar,              // opzionale: ricerca/filtri sopra la lista
  footer,               // opzionale: paginazione sotto la lista
  emptyText = 'Nessun elemento',
  placeholder = 'Seleziona un elemento o creane uno nuovo',
  children,             // la form a destra
}) {
    
  return (
    <Row className="g-3">
      <Col md={4}>
        <Card>
          <Card.Header>
            <Stack direction="horizontal" gap={2}>
              <Button size="sm" onClick={onNew} active={selectedId === 'new'} aria-label="Nuovo">
                <Plus />
              </Button>
              <span className="fw-semibold">{title}</span>
            </Stack>
          </Card.Header>

          {toolbar && <Card.Body className="pb-0">{toolbar}</Card.Body>}

          {loading ? (
            <div className="text-center my-3"><Spinner animation="border" size="sm" /></div>
          ) : (
            <ListGroup variant="flush" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {items.length ? items.map((item) => (
                <ListGroup.Item key={item.id} action
                  active={item.id === selectedId} onClick={() => onSelect(item)}>
                  {renderItem(item)}
                </ListGroup.Item>
              )) : (
                <ListGroup.Item className="text-muted">{emptyText}</ListGroup.Item>
              )}
            </ListGroup>
          )}

          {footer && <Card.Footer className="d-flex justify-content-center">{footer}</Card.Footer>}
        </Card>
      </Col>

      <Col md={8}>
        {selectedId ? children : (
          <Card body className="text-muted text-center">{placeholder}</Card>
        )}
      </Col>
    </Row>
  );
}

export default ManagementLayout;