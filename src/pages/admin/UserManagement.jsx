import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Badge, Form } from 'react-bootstrap';
import ManagementLayout from '../../components/admin/ManagementLayout';
import UserForm from '../../components/admin/UserForm';
import PagePagination from '../../components/common/PagePagination';
import AlertToast from '../../components/common/AlertToast';
import { getUsers } from '../../api/users';
import { getAllInstruments } from '../../store/instrumentsSlice';
import { ROLES } from '../../utils/roles';

const PAGE_SIZE = 15;

function UserManagement() {
  const dispatch = useDispatch();
  const instrumentsStatus = useSelector((state) => state.instruments.status);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');      // query "stabilizzata" dal debounce
  const [pageNumber, setPageNumber] = useState(0);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null); // oggetto utente, 'new' o null
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (instrumentsStatus === 'idle') dispatch(getAllInstruments());
  }, [dispatch, instrumentsStatus]);

  // debounce della ricerca: dopo 300 ms aggiorna search e torna a pagina 0
  useEffect(() => {
    const t = setTimeout(() => { setSearch(query.trim()); setPageNumber(0); }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    getUsers({ q: search, page: pageNumber, size: PAGE_SIZE, sort: ['lastName,asc', 'firstName,asc'] }, controller.signal)
      .then(setPage)
      .catch((err) => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, pageNumber, reload]);

  const handleSaved = (saved) => {
    setSelected(saved);
    setReload((r) => r + 1);   // ricarica la lista con i dati aggiornati
  };

  return (
    <>
      {error && <AlertToast bg="danger" message={error} closeToast={() => setError(null)} />}

      <ManagementLayout
        title="Utenti"
        items={page?.content ?? []}
        selectedId={selected === 'new' ? 'new' : selected?.id}
        onSelect={setSelected}
        onNew={() => setSelected('new')}
        loading={loading && !page}
        toolbar={
          <Form.Control size="sm" className="mb-3" placeholder="Cerca nome, cognome, email…"
            value={query} onChange={(e) => setQuery(e.target.value)} />
        }
        footer={page?.totalPages > 1 &&
          <PagePagination page={page} current={pageNumber} onChange={setPageNumber} size="sm" />}
        renderItem={(u) => (
          <div className="d-flex align-items-center">
            <span className={`me-auto ${u.active ? '' : 'text-muted text-decoration-line-through'}`}>
              {u.lastName} {u.firstName}
            </span>
            <Badge bg="light" text="dark">{ROLES[u.role]}</Badge>
          </div>
        )}
      >
        <UserForm
          key={selected === 'new' ? 'new' : selected?.id}
          user={selected === 'new' ? null : selected}
          onSaved={handleSaved}
        />
      </ManagementLayout>
    </>
  );
}

export default UserManagement;