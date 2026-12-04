import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import { BASE_DATE, staffList, isOverdueTask, daysBetween, shortDate } from './data';

type Filter = 'open' | 'overdue' | 'done' | 'all';

export default function Tasks({ store, preset }: { store: Store; preset?: string }) {
  const { tasks, customerName, openForm, completeTask, go } = store;
  const [filter, setFilter] = useState<Filter>(preset === 'overdue' ? 'overdue' : 'open');
  const [staff, setStaff] = useState('all');

  const rows = tasks
    .filter(t =>
      (filter === 'all' ||
        (filter === 'open' && t.status !== '完了') ||
        (filter === 'overdue' && isOverdueTask(t)) ||
        (filter === 'done' && t.status === '完了')) &&
      (staff === 'all' || t.staff === staff)
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="page">
      <div className="page-head">
        <h2>タスク</h2>
        <div className="toolbar">
          <select value={filter} onChange={e => setFilter(e.target.value as Filter)}>
            <option value="open">未完了</option>
            <option value="overdue">期限切れ</option>
            <option value="done">完了</option>
            <option value="all">すべて</option>
          </select>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="primary" onClick={() => openForm({ kind: 'task', value: {} })}>新規登録</button>
        </div>
      </div>

      <table className="table cards">
        <thead>
          <tr>
            <th>期限</th>
            <th>タスク</th>
            <th>顧客</th>
            <th>担当</th>
            <th>優先度</th>
            <th>状態</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(t => {
            const overdue = isOverdueTask(t);
            return (
              <tr key={t.id}>
                <td data-label="期限" className={overdue ? 'minus strong' : t.dueDate === BASE_DATE && t.status !== '完了' ? 'strong' : ''}>
                  {shortDate(t.dueDate)}
                  {overdue && `（${daysBetween(t.dueDate, BASE_DATE)}日超過）`}
                  {!overdue && t.dueDate === BASE_DATE && t.status !== '完了' && '（今日）'}
                </td>
                <td data-label="タスク" className="wrap strong title">{t.title}</td>
                <td data-label="顧客" className="wrap">
                  {t.customerId
                    ? <button className="link plain" onClick={() => go(`customers/${t.customerId}`)}>{customerName(t.customerId)}</button>
                    : '—'}
                </td>
                <td data-label="担当">{t.staff}</td>
                <td data-label="優先度">{t.priority === '高' ? <Pill label="高" /> : t.priority}</td>
                <td data-label="状態" className="badge"><Pill label={t.status} />{t.completedDate && <span className="muted"> {shortDate(t.completedDate)}</span>}</td>
                <td className="actions">
                  {t.status !== '完了' && <button className="link" onClick={() => completeTask(t.id)}>完了にする</button>}
                  <button className="link" onClick={() => openForm({ kind: 'task', value: t })}>編集</button>
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr><td colSpan={7} className="empty">該当するタスクはありません</td></tr>
          )}
        </tbody>
      </table>
      <p className="note">{rows.length} 件</p>
    </div>
  );
}
