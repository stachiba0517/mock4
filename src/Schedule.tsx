import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import { BASE_DATE, staffList, addDays, shortDate, weekdayOf, CalendarEvent } from './data';

const weekdays = ['日', '月', '火', '水', '木', '金', '土'];

const shiftMonth = (ym: string, diff: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + diff, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// 月表示用：その月を含む週（日曜始まり）の日付をすべて返す
const monthGrid = (ym: string) => {
  const first = `${ym}-01`;
  const start = addDays(first, -weekdays.indexOf(weekdayOf(first)));
  const next = `${shiftMonth(ym, 1)}-01`;
  const days: string[] = [];
  for (let d = start; d < next || weekdayOf(d) !== '日'; d = addDays(d, 1)) days.push(d);
  return days;
};

export default function Schedule({ store }: { store: Store }) {
  const { events, customerName, openForm } = store;
  const [month, setMonth] = useState(BASE_DATE.slice(0, 7));
  const [staff, setStaff] = useState('all');
  const [view, setView] = useState<'list' | 'month'>('list');

  const visible = events
    .filter(e => staff === 'all' || e.staff === staff)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const inMonth = visible.filter(e => e.date.startsWith(month));
  const label = (e: CalendarEvent) => (e.customerId ? customerName(e.customerId) : e.title);

  const [y, m] = month.split('-');
  const grid = monthGrid(month);
  const weeks: string[][] = [];
  for (let i = 0; i < grid.length; i += 7) weeks.push(grid.slice(i, i + 7));

  return (
    <div className="page">
      <div className="page-head">
        <h2>予定</h2>
        <div className="toolbar">
          <div className="segmented">
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>一覧</button>
            <button className={view === 'month' ? 'active' : ''} onClick={() => setView('month')}>月</button>
          </div>
          <button onClick={() => setMonth(shiftMonth(month, -1))}>&lt;</button>
          <span className="month">{y}年{parseInt(m)}月</span>
          <button onClick={() => setMonth(shiftMonth(month, 1))}>&gt;</button>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="primary" onClick={() => openForm({ kind: 'event', value: {} })}>予定を追加</button>
        </div>
      </div>

      {view === 'list' ? (
        <>
          <table className="table cards">
            <thead>
              <tr><th>日付</th><th>時間</th><th>種類</th><th>顧客</th><th>件名</th><th>場所</th><th>担当</th><th>状態</th><th></th></tr>
            </thead>
            <tbody>
              {inMonth.map(e => (
                <tr key={e.id} className={e.status === '中止' ? 'muted' : ''}>
                  <td data-label="日付" className={e.date === BASE_DATE ? 'strong' : ''}>{shortDate(e.date)}（{weekdayOf(e.date)}）</td>
                  <td data-label="時間">{e.start}〜{e.end}</td>
                  <td data-label="種類">{e.type}</td>
                  <td data-label="顧客" className="wrap">{e.customerId ? customerName(e.customerId) : '—'}</td>
                  <td data-label="件名" className="wrap title">{e.title}</td>
                  <td data-label="場所" className="wrap">{e.place || '—'}</td>
                  <td data-label="担当">{e.staff}</td>
                  <td data-label="状態" className="badge"><Pill label={e.status} /></td>
                  <td className="actions"><button className="link" onClick={() => openForm({ kind: 'event', value: e })}>編集</button></td>
                </tr>
              ))}
              {inMonth.length === 0 && <tr><td colSpan={9} className="empty">この月の予定はありません</td></tr>}
            </tbody>
          </table>
          <p className="note">{inMonth.length} 件</p>
        </>
      ) : (
        <table className="calendar">
          <thead>
            <tr>{weekdays.map(w => <th key={w}>{w}</th>)}</tr>
          </thead>
          <tbody>
            {weeks.map(week => (
              <tr key={week[0]}>
                {week.map(d => (
                  <td key={d} className={`${d.startsWith(month) ? '' : 'other'} ${d === BASE_DATE ? 'today' : ''}`}>
                    <button className="day" onClick={() => openForm({ kind: 'event', value: { date: d } })}>{parseInt(d.slice(8))}</button>
                    {visible.filter(e => e.date === d).map(e => (
                      <button key={e.id} className={`cal-event ${e.status !== '予定' ? 'done' : ''}`} onClick={() => openForm({ kind: 'event', value: e })}>
                        {e.start} {e.staff.split(' ')[0]} {label(e)}
                      </button>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
