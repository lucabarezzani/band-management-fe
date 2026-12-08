import Container from 'react-bootstrap/Container';

function AppFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-body-tertiary border-top py-3 mt-auto">
      <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small text-body-secondary">
        <span>© {year} Gestionale Banda</span>
        <span>Epicode - Progetto universitario</span>
      </Container>
    </footer>
  );
}

export default AppFooter;