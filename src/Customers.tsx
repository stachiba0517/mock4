import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import {
  BASE_DATE, staffList, customerStatuses, CustomerStatus, Customer,
  followStatus, isOpenDeal, isOverdueDeal, isOverdueTask, shortDate, yen, daysBetween
} from './data';

export function CustomerList({ store, preset }: { store: Store; preset?: string }) {
  const { customers, deals, activities, events, openForm, go } = store;
  const [status, setStatus] = useState<'all' | CustomerStatus>('all');
  const [staff, setStaff] = useState('all');
  const [followOnly, setFollowOnly] = useState(preset === 'follow');
  const [term, setTerm] = useState('');

  const rows = customers
    .map(c => ({
      ...followStatus(c, activities, events),
      openAmount: deals.filter(d => d.customerId === c.id && isOpenDeal(d)).reduce((s, d) => s + d.amount, 0)
    }))
    .filter(r =>
      (status === 'all' || r.customer.status === status) &&
      (staff === 'all' || r.customer.staff === staff) &&
      (!followOnly || r.needsFollow) &&
      (!term || r.customer.name.includes(term) || r.customer.contact.includes(term))
    );

  return (
    <div className="page">
      <div className="page-head">
        <h2>顧客</h2>
        <div className="toolbar">
          <select value={status} onChange={e => setStatus(e.target.value as 'all' | CustomerStatus)}>
            <option value="all">状態：すべて</option>
            {customerStatuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <label className="check">
            <input type="checkbox" checked={followOnly} onChange={e => setFollowOnly(e.target.checked)} />
            フォロー切れのみ
          </label>
          <input type="text" placeholder="会社名・担当者で検索" value={term} onChange={e => setTerm(e.target.value)} />
          <button className="primary" onClick={() => openForm({ kind: 'customer', value: {} })}>新規登録</button>
        </div>
      </div>

      <table className="table cards">
        <thead>
          <tr>
            <th>会社名</th>
            <th>先方担当</th>
            <th>電話</th>
            <th>状態</th>
            <th>担当営業</th>
            <th>最終接触</th>
            <th className="num">経過</th>
            <th>次の予定</th>
            <th className="num">商談中の金額</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.customer.id}>
              <td data-label="会社名" className="wrap strong title"><button className="link plain" onClick={() => go(`customers/${r.customer.id}`)}>{r.customer.name}</button></td>
              <td data-label="先方担当">{r.customer.contact}</td>
              <td data-label="電話">{r.customer.phone}</td>
              <td data-label="状態" className="badge"><Pill label={r.customer.status} /></td>
              <td data-label="担当営業">{r.customer.staff}</td>
              <td data-label="最終接触">{r.lastContact || '—'}</td>
              <td data-label="経過" className={`num ${r.needsFollow ? 'minus strong' : ''}`}>{r.daysSince === null ? '—' : `${r.daysSince}日`}</td>
              <td data-label="次の予定">{r.nextEvent ? `${shortDate(r.nextEvent.date)} ${r.nextEvent.type}` : '—'}</td>
              <td data-label="商談中の金額" className="num">{r.openAmount > 0 ? yen(r.openAmount) : '—'}</td>
              <td className="actions">
                <button className="link" onClick={() => openForm({ kind: 'activity', value: { customerId: r.customer.id, staff: r.customer.staff } })}>記録を追加</button>
                <button className="link" onClick={() => openForm({ kind: 'customer', value: r.customer })}>編集</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={10} className="empty">該当する顧客はありません</td></tr>
          )}
        </tbody>
      </table>
      <p className="note">{rows.length} 社</p>
    </div>
  );
}

export function CustomerDetail({ store, customer }: { store: Store; customer: Customer }) {
  const { deals, activities, tasks, events, openForm, completeTask, go } = store;
  const f = followStatus(customer, activities, events);
  const myDeals = deals.filter(d => d.customerId === customer.id).sort((a, b) => b.closeDate.localeCompare(a.closeDate));
  const myActivities = activities.filter(a => a.customerId === customer.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const myTasks = tasks.filter(t => t.customerId === customer.id && t.status !== '完了').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const myEvents = events.filter(e => e.customerId === customer.id && e.date >= BASE_DATE && e.status === '予定').sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

  return (
    <div className="page">
      <div className="page-head">
        <div className="title-line">
          <button className="link" onClick={() => go('customers')}>顧客一覧</button>
          <span className="muted">/</span>
          <h2>{customer.name}</h2>
          <Pill label={customer.status} />
          {f.needsFollow && <Pill label="フォロー切れ" />}
        </div>
        <div className="toolbar">
          <button onClick={() => openForm({ kind: 'customer', value: customer })}>編集</button>
          <button className="primary" onClick={() => openForm({ kind: 'activity', value: { customerId: customer.id, staff: customer.staff } })}>活動を記録</button>
        </div>
      </div>

      <section>
        <table className="table kv">
          <tbody>
            <tr>
              <th>先方担当</th><td>{customer.contact}（{customer.position || '—'}）</td>
              <th>担当営業</th><td>{customer.staff}</td>
            </tr>
            <tr>
              <th>電話</th><td>{customer.phone ? <a href={`tel:${customer.phone}`}>{customer.phone}</a> : '—'}</td>
              <th>メール</th><td>{customer.email ? <a href={`mailto:${customer.email}`}>{customer.email}</a> : '—'}</td>
            </tr>
            <tr>
              <th>業種</th><td>{customer.industry || '—'}</td>
              <th>従業員数</th><td>{customer.size || '—'}</td>
            </tr>
            <tr>
              <th>住所</th><td className="wrap">{customer.address || '—'}</td>
              <th>登録日</th><td>{customer.createdDate}</td>
            </tr>
            <tr>
              <th>最終接触</th><td>{f.lastContact ? `${f.lastContact}（${f.daysSince === 0 ? '今日' : `${f.daysSince}日前`}）` : '—'}</td>
              <th>次の予定</th><td>{f.nextEvent ? `${f.nextEvent.date} ${f.nextEvent.start} ${f.nextEvent.title}` : '—'}</td>
            </tr>
            <tr>
              <th>備考</th><td colSpan={3} className="wrap">{customer.notes || '—'}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <div className="section-head">
          <h3>案件</h3>
          <button className="link" onClick={() => openForm({ kind: 'deal', value: { customerId: customer.id, staff: customer.staff } })}>案件を追加</button>
        </div>
        <table className="table cards">
          <thead>
            <tr><th>案件</th><th>商品</th><th>ステージ</th><th className="num">金額</th><th className="num">確度</th><th>完了予定・確定日</th><th>次の行動</th><th>担当</th><th></th></tr>
          </thead>
          <tbody>
            {myDeals.map(d => (
              <tr key={d.id}>
                <td data-label="案件" className="wrap strong title">{d.title}</td>
                <td data-label="商品">{d.product}</td>
                <td data-label="ステージ" className="badge"><Pill label={d.stage} /></td>
                <td data-label="金額" className="num">{yen(d.amount)}</td>
                <td data-label="確度" className="num">{d.probability}%</td>
                <td data-label="完了予定・確定日" className={isOverdueDeal(d) ? 'minus strong' : ''}>{d.closeDate}{isOverdueDeal(d) && <> <Pill label="予定日超過" /></>}</td>
                <td data-label="次の行動" className="wrap">{d.nextAction || '—'}</td>
                <td data-label="担当">{d.staff}</td>
                <td className="actions"><button className="link" onClick={() => openForm({ kind: 'deal', value: d })}>編集</button></td>
              </tr>
            ))}
            {myDeals.length === 0 && <tr><td colSpan={9} className="empty">案件はありません</td></tr>}
          </tbody>
        </table>
      </section>

      <div className="two-col">
        <section>
          <div className="section-head">
            <h3>未完了のタスク</h3>
            <button className="link" onClick={() => openForm({ kind: 'task', value: { customerId: customer.id, staff: customer.staff } })}>タスクを追加</button>
          </div>
          <table className="table cards">
            <thead><tr><th>期限</th><th>タスク</th><th>担当</th><th></th></tr></thead>
            <tbody>
              {myTasks.map(t => (
                <tr key={t.id}>
                  <td data-label="期限" className={isOverdueTask(t) ? 'minus strong' : ''}>{shortDate(t.dueDate)}{isOverdueTask(t) && `（${daysBetween(t.dueDate, BASE_DATE)}日超過）`}</td>
                  <td data-label="タスク" className="wrap title">{t.title}</td>
                  <td data-label="担当">{t.staff}</td>
                  <td className="actions"><button className="link" onClick={() => completeTask(t.id)}>完了にする</button></td>
                </tr>
              ))}
              {myTasks.length === 0 && <tr><td colSpan={4} className="empty">未完了のタスクはありません</td></tr>}
            </tbody>
          </table>
        </section>
        <section>
          <div className="section-head">
            <h3>今後の予定</h3>
            <button className="link" onClick={() => openForm({ kind: 'event', value: { customerId: customer.id, staff: customer.staff } })}>予定を追加</button>
          </div>
          <table className="table cards">
            <thead><tr><th>日時</th><th>種類</th><th>件名</th><th>担当</th></tr></thead>
            <tbody>
              {myEvents.map(e => (
                <tr key={e.id}>
                  <td data-label="日時">{shortDate(e.date)} {e.start}</td>
                  <td data-label="種類">{e.type}</td>
                  <td data-label="件名" className="wrap title">{e.title}</td>
                  <td data-label="担当">{e.staff}</td>
                </tr>
              ))}
              {myEvents.length === 0 && <tr><td colSpan={4} className="empty">予定はありません</td></tr>}
            </tbody>
          </table>
        </section>
      </div>

      <section>
        <h3>活動履歴</h3>
        <table className="table cards">
          <thead>
            <tr><th>日時</th><th>種類</th><th>件名</th><th>内容</th><th>次の行動</th><th>担当</th><th></th></tr>
          </thead>
          <tbody>
            {myActivities.map(a => (
              <tr key={a.id}>
                <td data-label="日時">{a.date} {a.time}</td>
                <td data-label="種類">{a.type}</td>
                <td data-label="件名" className="wrap strong title">{a.subject}</td>
                <td data-label="内容" className="free">{a.summary}</td>
                <td data-label="次の行動" className="wrap">{a.nextAction || '—'}</td>
                <td data-label="担当">{a.staff}</td>
                <td className="actions"><button className="link" onClick={() => openForm({ kind: 'activity', value: a })}>編集</button></td>
              </tr>
            ))}
            {myActivities.length === 0 && <tr><td colSpan={7} className="empty">活動の記録はありません</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
