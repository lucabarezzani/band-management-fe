import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Form, Spinner, Table } from 'react-bootstrap';
import { getPieceAssignments, updatePieceAssignments } from '../../api/events';
import { getParts } from '../../api/parts';

function PieceAssignments({ concertId, pieceId, musicians, instrumentName }) {
  const [parts, setParts] = useState([]);
  const [draft, setDraft] = useState({});   // userId: partId
  const [autoIds, setAutoIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getParts(pieceId, controller.signal),
      getPieceAssignments(concertId, pieceId, controller.signal),
    ])
      .then(([p, assignments]) => {
        setParts(p);
        setDraft(Object.fromEntries(assignments.map((a) => [a.userId, a.partId])));
        setAutoIds(new Set(assignments.filter((a) => a.auto).map((a) => a.userId)));
      })
      .catch((err) => { if (err.name !== 'AbortError') setMessage({ variant: 'danger', text: err.message }); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [concertId, pieceId]);

  // parti del pezzo raggruppate per strumento, in ordine di voce
  const partsByInstrument = useMemo(() => {
    const groups = Object.groupBy(parts, (p) => p.instrumentId);
    Object.values(groups).forEach((g) => g.sort((a, b) => a.voice - b.voice));
    return groups;
  }, [parts]);

  // solo i musicisti il cui strumento ha almeno una parte nel pezzo
  const players = musicians.filter((m) => partsByInstrument[m.instrumentId]);

  const change = (userId, partId) => setDraft((prev) => ({ ...prev, [userId]: partId }));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const assignments = Object.entries(draft)
        .filter(([, partId]) => partId)
        .map(([userId, partId]) => ({ userId, partId }));
      const saved = await updatePieceAssignments(concertId, pieceId, assignments);
      setAutoIds(new Set(saved.filter((a) => a.auto).map((a) => a.userId)));
      setMessage({ variant: 'success', text: 'Assegnazioni salvate' });
    } catch (err) {
      setMessage({ variant: 'danger', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center"><Spinner animation="border" size="sm" /></div>;
  if (!players.length) return <p className="text-muted mb-0">Nessuna parte caricata per questo pezzo.</p>;

  return (
    <>
      {message && <Alert variant={message.variant} dismissible onClose={() => setMessage(null)}>{message.text}</Alert>}
      <Table size="sm" responsive className="align-middle">
        <thead><tr><th>Musicista</th><th>Strumento</th><th>Parte</th><th></th></tr></thead>
        <tbody>
          {players.map((m) => (
            <tr key={m.id}>
              <td>{m.firstName} {m.lastName}</td>
              <td>{instrumentName[m.instrumentId] ?? '—'}</td>
              <td>
                <Form.Select size="sm" value={draft[m.id] ?? ''} onChange={(e) => change(m.id, e.target.value)}>
                  <option value="">Non suona</option>
                  {partsByInstrument[m.instrumentId].map((p) => (
                    <option key={p.id} value={p.id}>{p.voice}ª voce</option>
                  ))}
                </Form.Select>
              </td>
              <td>
                {draft[m.id] && (autoIds.has(m.id)
                  ? <Badge bg="warning" text="dark">Proposta</Badge>
                  : <Badge bg="success">Confermata</Badge>)}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="text-end">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving && <Spinner size="sm" className="me-1" />}Salva pezzo
        </Button>
      </div>
    </>
  );
}

export default PieceAssignments;