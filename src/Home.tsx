import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import {
  BASE_DATE, FOLLOW_DAYS, LOGIN_USER, staffList, monthlyTargets, openStages,
  addDays, daysBetween, shortDate, weekdayOf, yen, pct,
  isOpenDeal, isOverdueDeal, isOverdueTask, followStatus, buildFacts
} from './data';

type Scope = 'me' | 'team';

function Kpi({ tone, label, value, unit, sub, onClick }: {
  tone: 'red' | 'green' | 'accent' | 'slate';
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  onClick: () => void;
}) {
  return (
    <button className={`kpi kpi-${tone}`} onClick={onClick}>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}{unit && <small>{unit}</small>}</span>
      {sub && <span className="kpi-sub">{sub}</span>}
    </button>
  );
}

const [baseY, baseM, baseD] = BASE_DATE.split('-').map(Number);

export default function Home({ store }: { store: Store }) {
  const { customers, deals, activities, tasks, events, customerName, openForm, completeTask, go } = store;
  const [scope, setScope] = useState<Scope>('me');
  const mine = (staff: string) => scope === 'team' || staff === LOGIN_USER;

  // 今日の予定
  const todayEvents = events
    .filter(e => e.date === BASE_DATE && e.status !== '中止' && mine(e.staff))
    .sort((a, b) => a.start.localeCompare(b.start));
  const weekEnd = addDays(BASE_DATE, 6);
  const laterEvents = events
    .filter(e => e.date > BASE_DATE && e.date <= weekEnd && e.status === '予定' && mine(e.staff))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

  // やること：期限切れ・今日・7日以内の未完了タスク
  const openTasks = tasks
    .filter(t => t.status !== '完了' && t.dueDate <= weekEnd && mine(t.staff))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const overdueTasks = openTasks.filter(isOverdueTask);

  // フォローが必要な顧客
  const follow = customers
    .filter(c => mine(c.staff))
    .map(c => followStatus(c, activities, events))
    .filter(f => f.needsFollow)
    .sort((a, b) => (b.daysSince ?? 9999) - (a.daysSince ?? 9999));

  // 案件
  const myDeals = deals.filter(d => mine(d.staff));
  const openDeals = myDeals.filter(isOpenDeal);
  const openTotal = openDeals.reduce((s, d) => s + d.amount, 0);
  const overdueDeals = myDeals.filter(isOverdueDeal).sort((a, b) => a.closeDate.localeCompare(b.closeDate));
  const byStage = openStages.map(stage => {
    const rows = openDeals.filter(d => d.stage === stage);
    return { stage, count: rows.length, amount: rows.reduce((s, d) => s + d.amount, 0) };
  });
  const maxStage = Math.max(1, ...byStage.map(s => s.amount));

  // 今月の受注と目標
  const thisMonth = BASE_DATE.slice(0, 7);
  const monthFacts = buildFacts(customers, deals).filter(f => f.month === thisMonth);
  const targetRows = staffList.filter(s => mine(s)).map(staff => {
    const actual = monthFacts.filter(f => f.staff === staff).reduce((s, f) => s + f.amount, 0);
    return { staff, actual, target: monthlyTargets[staff] || 0 };
  });
  const actualTotal = targetRows.reduce((s, r) => s + r.actual, 0);
  const targetTotal = targetRows.reduce((s, r) => s + r.target, 0);
  const daysInMonth = new Date(baseY, baseM, 0).getDate();

  const recordAfter = (e: typeof todayEvents[number]) => openForm({
    kind: 'activity',
    value: { customerId: e.customerId || 0, staff: e.staff, date: e.date, time: e.start, type: e.type === '電話' ? '電話' : e.type === '会議' ? '会議' : '訪問', subject: e.title }
  });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>{baseM}月{baseD}日（{weekdayOf(BASE_DATE)}）</h2>
          <span className="note">{scope === 'me' ? `${LOGIN_USER} の担当分` : 'チーム全体'}</span>
        </div>
        <div className="segmented">
          <button className={scope === 'me' ? 'active' : ''} onClick={() => setScope('me')}>自分</button>
          <button className={scope === 'team' ? 'active' : ''} onClick={() => setScope('team')}>チーム</button>
        </div>
      </div>

      <div className="kpis">
        <Kpi
          tone={actualTotal >= targetTotal ? 'green' : 'accent'}
          label="今月の受注"
          value={yen(actualTotal)}
          sub={`目標 ${yen(targetTotal)}・達成 ${pct(actualTotal, targetTotal)}`}
          onClick={() => go('reports')}
        />
        <Kpi
          tone="slate"
          label="商談中の金額"
          value={yen(openTotal)}
          sub={`${openDeals.length} 件・予定日超過 ${overdueDeals.length} 件`}
          onClick={() => go('deals')}
        />
        <Kpi
          tone={overdueTasks.length > 0 ? 'red' : 'green'}
          label="期限切れのタスク"
          value={overdueTasks.length}
          unit="件"
          sub={`今日が期限 ${openTasks.filter(t => t.dueDate === BASE_DATE).length} 件`}
          onClick={() => go('tasks/overdue')}
        />
        <Kpi
          tone={follow.length > 0 ? 'red' : 'green'}
          label="フォローが必要な顧客"
          value={follow.length}
          unit="社"
          sub={`最終接触から${FOLLOW_DAYS}日以上・予定なし`}
          onClick={() => go('customers/follow')}
        />
      </div>

      <div className="home-grid">
        <div className="home-col">
          <section className="panel">
            <div className="panel-head">
              <h3>今日の予定</h3>
              <button className="link" onClick={() => openForm({ kind: 'event', value: { date: BASE_DATE } })}>予定を追加</button>
            </div>
            <ul className="timeline">
              {todayEvents.map(e => (
                <li key={e.id} className={e.status === '完了' ? 'done' : ''}>
                  <div className="tl-time">{e.start}<span>{e.end}</span></div>
                  <div className="tl-body">
                    <div className="tl-title">
                      <span className="tag">{e.type}</span>
                      {e.customerId
                        ? <button className="link plain strong" onClick={() => go(`customers/${e.customerId}`)}>{customerName(e.customerId)}</button>
                        : <strong>{e.title}</strong>}
                    </div>
                    <div className="tl-sub">
                      {e.customerId ? e.title : ''}{e.place ? `　${e.place}` : ''}{scope === 'team' ? `　${e.staff}` : ''}
                    </div>
                  </div>
                  <div className="tl-actions">
                    {e.customerId && <button className="link" onClick={() => recordAfter(e)}>記録する</button>}
                  </div>
                </li>
              ))}
              {todayEvents.length === 0 && <li className="empty">今日の予定はありません</li>}
            </ul>
            {laterEvents.length > 0 && (
              <>
                <div className="panel-sub">この先7日間</div>
                <table className="table compact">
                  <tbody>
                    {laterEvents.map(e => (
                      <tr key={e.id}>
                        <td>{shortDate(e.date)}（{weekdayOf(e.date)}）{e.start}</td>
                        <td>{e.type}</td>
                        <td className="wrap">{e.customerId ? customerName(e.customerId) : e.title}</td>
                        {scope === 'team' && <td>{e.staff}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>やること</h3>
              <button className="link" onClick={() => openForm({ kind: 'task', value: { dueDate: BASE_DATE } })}>タスクを追加</button>
            </div>
            <ul className="todo">
              {openTasks.map(t => {
                const overdue = isOverdueTask(t);
                return (
                  <li key={t.id}>
                    <input type="checkbox" checked={false} onChange={() => completeTask(t.id)} title="完了にする" />
                    <div className="todo-body">
                      <button className="link plain strong" onClick={() => openForm({ kind: 'task', value: t })}>{t.title}</button>
                      <div className="todo-sub">
                        {t.customerId ? customerName(t.customerId) : '社内'}{scope === 'team' ? `・${t.staff}` : ''}
                      </div>
                    </div>
                    <span className={`due ${overdue ? 'over' : t.dueDate === BASE_DATE ? 'today' : ''}`}>
                      {overdue ? `${daysBetween(t.dueDate, BASE_DATE)}日超過` : t.dueDate === BASE_DATE ? '今日まで' : `${shortDate(t.dueDate)}まで`}
                    </span>
                  </li>
                );
              })}
              {openTasks.length === 0 && <li className="empty">今週のタスクはありません</li>}
            </ul>
          </section>

          {overdueDeals.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <h3>完了予定日を過ぎた案件</h3>
                <button className="link" onClick={() => go('deals/overdue')}>すべて見る</button>
              </div>
              <table className="table compact">
                <tbody>
                  {overdueDeals.map(d => (
                    <tr key={d.id}>
                      <td className="wrap">
                        <div className="strong">{customerName(d.customerId)}</div>
                        <div className="muted">{d.title}・{d.nextAction || '次の行動未定'}</div>
                      </td>
                      <td><Pill label={d.stage} /></td>
                      <td className="num">{yen(d.amount)}</td>
                      <td className="num minus strong">{daysBetween(d.closeDate, BASE_DATE)}日超過</td>
                      <td className="actions"><button className="link" onClick={() => openForm({ kind: 'deal', value: d })}>更新</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>

        <div className="home-col">
          <section className="panel">
            <div className="panel-head">
              <h3>今月の受注と目標</h3>
              <span className="note">{baseD}/{daysInMonth}日経過</span>
            </div>
            {targetRows.map(r => (
              <div key={r.staff} className="goal">
                <div className="goal-line">
                  <span>{scope === 'me' ? '受注' : r.staff}</span>
                  <span><strong>{yen(r.actual)}</strong> / {yen(r.target)}</span>
                </div>
                <div className="progress">
                  <span style={{ width: pct(Math.min(r.actual, r.target), r.target) }} />
                  <i style={{ left: pct(baseD, daysInMonth) }} title="月の経過" />
                </div>
                <div className="goal-sub">
                  達成 {pct(r.actual, r.target)}・残り {yen(Math.max(0, r.target - r.actual))}
                </div>
              </div>
            ))}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>商談中の案件</h3>
              <button className="link" onClick={() => go('deals')}>ボードを開く</button>
            </div>
            <div className="bars">
              {byStage.map(s => (
                <div key={s.stage} className="bar-row">
                  <span className="bar-label">{s.stage}</span>
                  <span className="bar"><span style={{ width: pct(s.amount, maxStage) }} /></span>
                  <span className="bar-value">{yen(s.amount)}</span>
                  <span className="bar-count">{s.count}件</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>フォローが必要な顧客</h3>
              <button className="link" onClick={() => go('customers/follow')}>一覧</button>
            </div>
            <ul className="follow">
              {follow.map(f => (
                <li key={f.customer.id}>
                  <div className="follow-body">
                    <button className="link plain strong" onClick={() => go(`customers/${f.customer.id}`)}>{f.customer.name}</button>
                    <div className="muted">
                      {f.customer.contact}・<a href={`tel:${f.customer.phone}`}>{f.customer.phone}</a>
                      {scope === 'team' ? `・${f.customer.staff}` : ''}
                    </div>
                  </div>
                  <span className="days">{f.daysSince === null ? '接触なし' : `${f.daysSince}日`}</span>
                  <div className="follow-actions">
                    <button className="link" onClick={() => openForm({ kind: 'activity', value: { customerId: f.customer.id, staff: f.customer.staff } })}>記録</button>
                    <button className="link" onClick={() => openForm({ kind: 'event', value: { customerId: f.customer.id, staff: f.customer.staff, title: '訪問', date: addDays(BASE_DATE, 3) } })}>予定</button>
                  </div>
                </li>
              ))}
              {follow.length === 0 && <li className="empty">フォローが必要な顧客はありません</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
