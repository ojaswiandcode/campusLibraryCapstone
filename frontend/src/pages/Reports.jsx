import { useEffect, useState } from 'react';
import { api, fmtDate, rupees } from '../api.js';
import { useToast } from '../context/Toast.jsx';

export default function Reports() {
  const toast = useToast();
  const [d, setD] = useState({ top: [], overdue: [], sum: null, monthly: [], cats: [] });

  useEffect(() => {
    Promise.all([
      api('/reports/most-borrowed'), api('/reports/overdue'), api('/reports/summary'),
      api('/reports/monthly'), api('/reports/by-category'),
    ]).then(([top, overdue, sum, monthly, cats]) => setD({ top, overdue, sum, monthly, cats }))
      .catch((e) => toast(e.message, 'error'));
  }, []);

  const remind = async () => {
    try {
      const r = await api('/reports/send-reminders', { method: 'POST' });
      toast(!r.students ? 'No overdue books to remind anyone about'
        : r.delivered ? `Reminder emailed to ${r.emails} student${r.emails === 1 ? '' : 's'}`
        : `Email isn't set up, so ${r.students} reminder${r.students === 1 ? ' was' : 's were'} printed in the server terminal`);
    } catch (ex) { toast(ex.message, 'error'); }
  };

  const { top, overdue, sum, monthly, cats } = d;
  const maxTop = Math.max(1, ...top.map((t) => t.count));
  const maxM = Math.max(1, ...monthly.map((m) => m.count));
  const maxC = Math.max(1, ...cats.map((c) => c.count));

  return (
    <section>
      <h2 className="title">Reports</h2>
      {sum && (
        <div className="stats">
          <div><b>{sum.titles}</b><span>Titles ({sum.copies} copies)</span></div>
          <div><b>{sum.available}</b><span>Copies on shelf</span></div>
          <div><b>{sum.issued}</b><span>Out right now</span></div>
          <div className={sum.overdue ? 'warn' : ''}><b>{sum.overdue}</b><span>Overdue</span></div>
          <div><b>{sum.members}</b><span>Student members</span></div>
          <div><b>{rupees(sum.feesCollected)}</b><span>Fees collected</span></div>
          <div className={sum.feesPending ? 'warn' : ''}><b>{rupees(sum.feesPending)}</b><span>Fees pending</span></div>
        </div>
      )}

      <h3>Books issued per month</h3>
      <div className="vchart" role="img" aria-label="Books issued per month, last six months">
        {monthly.map((m) => (
          <div key={m.month} className="vcol">
            <b>{m.count}</b>
            <div className="track"><i style={{ height: `${(m.count / maxM) * 100}%` }} /></div>
            <span>{m.label}</span>
          </div>
        ))}
      </div>

      <div className="two">
        <div>
          <h3>Most borrowed books</h3>
          <ul className="bars">
            {top.map((t) => (
              <li key={t.bookId}>
                <span className="grow">{t.title}</span>
                <div className="bar"><i style={{ width: `${(t.count / maxTop) * 100}%` }} /></div>
                <b>{t.count}</b>
              </li>
            ))}
            {!top.length && <li className="muted">No borrowing data yet.</li>}
          </ul>
        </div>
        <div>
          <h3>Borrowing by category</h3>
          <ul className="bars">
            {cats.map((c) => (
              <li key={c.category}>
                <span className="grow">{c.category}</span>
                <div className="bar"><i style={{ width: `${(c.count / maxC) * 100}%` }} /></div>
                <b>{c.count}</b>
              </li>
            ))}
            {!cats.length && <li className="muted">No data yet.</li>}
          </ul>
        </div>
      </div>

      <div className="row between head">
        <h3>Overdue books ({overdue.length})</h3>
        <button className="sun" onClick={remind} disabled={!overdue.length}>Send reminders</button>
      </div>
      <table>
        <thead><tr><th>Book</th><th>Student</th><th>Due</th><th>Days late</th><th>Fee so far</th></tr></thead>
        <tbody>
          {overdue.map((o) => (
            <tr key={o._id}>
              <td>{o.title}</td>
              <td>{o.studentName}<div className="muted">{o.studentEmail}</div></td>
              <td>{fmtDate(o.dueDate)}</td><td>{o.daysOverdue}</td><td>{rupees(o.fee)}</td>
            </tr>
          ))}
          {!overdue.length && <tr><td colSpan="5" className="muted">Nothing overdue. Nice.</td></tr>}
        </tbody>
      </table>
    </section>
  );
}