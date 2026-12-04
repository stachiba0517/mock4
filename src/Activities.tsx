import { useState } from 'react';
import { Store } from './store';
import { BASE_DATE, staffList, activityTypes } from './data';

const shiftMonth = (ym: string, diff: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + diff, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function Activities({ store }: { store: Store }) {
  const { activities, customerName, openForm, go } = store;
  const [month, setMonth] = useState(BASE_DATE.slice(0, 7));
  const [type, setType] = useState('all');
  const [staff, setStaff] = useState('all');
  const [term, setTerm] = useState('');

  const rows = activities
    .filter(a =>
      a.date.startsWith(month) &&
      (type === 'all' || a.type === type) &&
      (staff === 'all' || a.staff === staff) &&
      (!term || a.subject.includes(term) || a.summary.includes(term) || customerName(a.customerId).includes(term))
    )
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  const [y, m] = month.split('-');

  return (
    <div className="page">
      <div className="page-head">
        <h2>活動履歴</h2>
        <div className="toolbar">
          <button onClick={() => setMonth(shiftMonth(month, -1))}>&lt;</button>
          <span className="month">{y}年{parseInt(m)}月</span>
          <button onClick={() => setMonth(shiftMonth(month, 1))}>&gt;</button>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="all">種類：すべて</option>
            {activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="text" placeholder="顧客・件名・内容で検索" value={term} onChange={e => setTerm(e.target.value)} />
          <button className="primary" onClick={() => openForm({ kind: 'activity', value: {} })}>記録を追加</button>
        </div>
      </div>

      <table className="table cards">
        <thead>
          <tr>
            <th>日時</th>
            <th>種類</th>
            <th>顧客</th>
            <th>件名</th>
            <th>内容</th>
            <th>次の行動</th>
            <th>担当</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(a => (
            <tr key={a.id}>
              <td data-label="日時">{a.date} {a.time}</td>
              <td data-label="種類">{a.type}</td>
              <td data-label="顧客" className="wrap"><button className="link plain" onClick={() => go(`customers/${a.customerId}`)}>{customerName(a.customerId)}</button></td>
              <td data-label="件名" className="wrap strong title">{a.subject}</td>
              <td data-label="内容" className="free">{a.summary}</td>
              <td data-label="次の行動" className="wrap">{a.nextAction || '—'}</td>
              <td data-label="担当">{a.staff}</td>
              <td className="actions">
                <button className="link" onClick={() => openForm({ kind: 'activity', value: a })}>編集</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={8} className="empty">この月の記録はありません</td></tr>
          )}
        </tbody>
      </table>
      <p className="note">{rows.length} 件</p>
    </div>
  );
}
