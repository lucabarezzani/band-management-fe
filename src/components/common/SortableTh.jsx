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

export default SortableTh;