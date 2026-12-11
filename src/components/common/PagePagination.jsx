import { Pagination } from 'react-bootstrap';

function pageItems(current, total, delta = 2) {
  const items = [];
  for (let i = 0; i < total; i++) {
    if (i === 0 || i === total - 1 || Math.abs(i - current) <= delta) items.push(i);
    else if (items[items.length - 1] !== '...') items.push('...');
  }
  return items;
}

function PagePagination({ page, current, onChange }) {
  const totalPages = Math.max(1, page?.totalPages ?? 0);
  const go = (n) => { if (n !== current) onChange(n); };

  return (
    <Pagination className="justify-content-center">
      <Pagination.Prev disabled={current <= 0} onClick={() => go(current - 1)} />
      {pageItems(current, totalPages).map((item, i) =>
        item === '...' ? (
          <Pagination.Ellipsis key={`e${i}`} disabled />
        ) : (
          <Pagination.Item key={item} active={item === current} onClick={() => go(item)}>
            {item + 1}
          </Pagination.Item>
        )
      )}
      <Pagination.Next disabled={current >= totalPages - 1} onClick={() => go(current + 1)} />
    </Pagination>
  );
}

export default PagePagination;