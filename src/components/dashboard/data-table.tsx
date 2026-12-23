import type { ReactNode } from "react";

type Column<T> = {
  label: string;
  render: (row: T) => ReactNode;
};

// Use the same headings and controls for the table and the compact layout.
export function DataTable<T extends { id: string }>({ rows, columns }: {
  rows: readonly T[];
  columns: Column<T>[];
}) {
  return (
    <div className="data-table-wrapper">
      <table className="data-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            {columns.map(({ label }) => <th scope="col" role="columnheader" key={label}>{label}</th>)}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(row => (
            <tr key={row.id} role="row">
              {columns.map(({ label, render }) => (
                <td key={label} role="cell">
                  <span className="cell-label" aria-hidden="true">{label}</span>
                  <div className="cell-value">{render(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
