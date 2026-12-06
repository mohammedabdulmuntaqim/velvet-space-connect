// The frame of every admin table. "columns" are the header names. The rows are the children.
export default function TableShell({ columns, children }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-surface shadow-md">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-ink/10 text-ink/60">
          <tr>
            {columns.map((column, i) => (
              <th key={i} className="px-4 py-3 font-medium">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}