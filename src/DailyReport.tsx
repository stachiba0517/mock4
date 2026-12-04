import { useState } from 'react';
import { Store } from './store';
import { trackEvent } from './analytics';
import { BASE_DATE, LOGIN_USER, staffList, addDays, weekdayOf, shortDate } from './data';

// 翌営業日（土日を飛ばす）
const nextBusinessDay = (date: string) => {
  let d = addDays(date, 1);
  while (weekdayOf(d) === '土' || weekdayOf(d) === '日') d = addDays(d, 1);
  return d;
};

const minutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export default function DailyReport({ store }: { store: Store }) {
  const { activities, events, tasks, customerName, openForm } = store;
  const [date, setDate] = useState(BASE_DATE);
  const [staff, setStaff] = useState(LOGIN_USER);
  // 所感は日付と担当ごとに保持（画面を離れると消える）
  const [comments, setComments] = useState<{ [key: string]: string }>({});
  const [draft, setDraft] = useState<{ [key: string]: string }>({});
  const key = `${date}|${staff}`;
  const text = draft[key] ?? comments[key] ?? '';
  const saved = comments[key] !== undefined && text === comments[key];

  const myActivities = activities
    .filter(a => a.date === date && a.staff === staff)
    .sort((a, b) => a.time.localeCompare(b.time));
  const myEvents = events
    .filter(e => e.date === date && e.staff === staff && e.status !== '中止')
    .sort((a, b) => a.start.localeCompare(b.start));
  const next = nextBusinessDay(date);
  const nextEvents = events
    .filter(e => e.date === next && e.staff === staff && e.status === '予定')
    .sort((a, b) => a.start.localeCompare(b.start));
  const doneTasks = tasks.filter(t => t.completedDate === date && t.staff === staff);
  const eventMinutes = myEvents.reduce((s, e) => s + Math.max(0, minutes(e.end) - minutes(e.start)), 0);

  const save = () => {
    setComments({ ...comments, [key]: text });
    trackEvent('register', { form: 'daily_report' });
  };

  return (
    <div className="page">
      <div className="page-head">
        <h2>日報</h2>
        <div className="toolbar">
          <button onClick={() => setDate(addDays(date, -1))}>&lt;</button>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          <button onClick={() => setDate(addDays(date, 1))}>&gt;</button>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="primary" onClick={() => openForm({ kind: 'activity', value: { date, staff } })}>活動を追加</button>
        </div>
      </div>

      <table className="table kv summary">
        <tbody>
          <tr>
            <th>日付</th><td>{date}（{weekdayOf(date)}）</td>
            <th>担当</th><td>{staff}</td>
            <th>活動</th><td>{myActivities.length} 件</td>
            <th>予定の時間</th><td>{Math.floor(eventMinutes / 60)}時間{eventMinutes % 60 ? `${eventMinutes % 60}分` : ''}</td>
            <th>完了したタスク</th><td>{doneTasks.length} 件</td>
          </tr>
        </tbody>
      </table>

      <section>
        <h3>活動</h3>
        <table className="table cards">
          <thead>
            <tr><th>時刻</th><th>種類</th><th>顧客</th><th>件名</th><th>内容</th><th>次の行動</th><th></th></tr>
          </thead>
          <tbody>
            {myActivities.map(a => (
              <tr key={a.id}>
                <td data-label="時刻">{a.time}</td>
                <td data-label="種類">{a.type}</td>
                <td data-label="顧客" className="wrap">{customerName(a.customerId)}</td>
                <td data-label="件名" className="wrap strong title">{a.subject}</td>
                <td data-label="内容" className="free">{a.summary}</td>
                <td data-label="次の行動" className="wrap">{a.nextAction || '—'}</td>
                <td className="actions"><button className="link" onClick={() => openForm({ kind: 'activity', value: a })}>編集</button></td>
              </tr>
            ))}
            {myActivities.length === 0 && <tr><td colSpan={7} className="empty">この日の活動はありません</td></tr>}
          </tbody>
        </table>
      </section>

      <div className="two-col">
        <section>
          <h3>この日の予定</h3>
          <table className="table cards">
            <thead><tr><th>時間</th><th>種類</th><th>顧客・件名</th><th>状態</th></tr></thead>
            <tbody>
              {myEvents.map(e => (
                <tr key={e.id}>
                  <td data-label="時間">{e.start}〜{e.end}</td>
                  <td data-label="種類">{e.type}</td>
                  <td data-label="顧客・件名" className="wrap title">{e.customerId ? `${customerName(e.customerId)} ` : ''}{e.title}</td>
                  <td data-label="状態">{e.status}</td>
                </tr>
              ))}
              {myEvents.length === 0 && <tr><td colSpan={4} className="empty">予定はありません</td></tr>}
            </tbody>
          </table>
        </section>
        <section>
          <h3>翌営業日の予定（{shortDate(next)} {weekdayOf(next)}）</h3>
          <table className="table cards">
            <thead><tr><th>時間</th><th>種類</th><th>顧客・件名</th><th>場所</th></tr></thead>
            <tbody>
              {nextEvents.map(e => (
                <tr key={e.id}>
                  <td data-label="時間">{e.start}〜{e.end}</td>
                  <td data-label="種類">{e.type}</td>
                  <td data-label="顧客・件名" className="wrap title">{e.customerId ? `${customerName(e.customerId)} ` : ''}{e.title}</td>
                  <td data-label="場所" className="wrap">{e.place || '—'}</td>
                </tr>
              ))}
              {nextEvents.length === 0 && <tr><td colSpan={4} className="empty">予定はありません</td></tr>}
            </tbody>
          </table>
        </section>
      </div>

      <section>
        <h3>所感・連絡事項</h3>
        <div className="form panel-form">
          <textarea rows={4} value={text} onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
          <div className="form-actions">
            <span className="note">{saved ? '保存済み' : ''}</span>
            <button className="primary" onClick={save}>保存</button>
          </div>
        </div>
      </section>
    </div>
  );
}
