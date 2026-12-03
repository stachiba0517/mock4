import React from 'react';
import Pill from './Pill';
import { Store } from './store';
import {
  BASE_DATE, FOLLOW_DAYS, openStages, addDays, daysBetween, shortDate, weekdayOf, yen, pct,
  isOpenDeal, isOverdueDeal, isOverdueTask, followStatus, buildFacts
} from './data';

// ホームの1行：左に大きな数字、右にその中身
function KpiRow({ tone, label, value, unit, sub, onClick, children }: {
  tone: 'red' | 'green' | 'blue' | 'gray';
  label: string;
  value: React.ReactNode;
  unit?: string;
  sub?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className={`kpi-row kpi-${tone}`}>
      <button className="kpi-card" onClick={onClick}>
        <span className="kpi-label">{label}</span>
        <span className="kpi-value">{value}{unit && <small>{unit}</small>}</span>
        {sub && <span className="kpi-sub">{sub}</span>}
      </button>
      <div className="kpi-body">{children}</div>
    </section>
  );
}

const stageColors = ['#a9c6ea', '#7eaadf', '#4f87cc', '#2563a8', '#173f6e'];

export default function Home({ store }: { store: Store }) {
  const { customers, deals, activities, tasks, events, customerName, openForm, completeTask, go } = store;

  // 期限切れタスク（古い順）
  const overdueTasks = tasks.filter(isOverdueTask).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // フォロー切れの顧客（間が空いている順）
  const follow = customers
    .map(c => followStatus(c, activities, events))
    .filter(f => f.needsFollow)
    .sort((a, b) => (b.daysSince ?? 9999) - (a.daysSince ?? 9999));

  // 完了予定日を過ぎた案件
  const overdueDeals = deals.filter(isOverdueDeal).sort((a, b) => a.closeDate.localeCompare(b.closeDate));

  // 商談中の金額（ステージ別）
  const openDeals = deals.filter(isOpenDeal);
  const openTotal = openDeals.reduce((s, d) => s + d.amount, 0);
  const byStage = openStages.map(stage => {
    const rows = openDeals.filter(d => d.stage === stage);
    return { stage, count: rows.length, amount: rows.reduce((s, d) => s + d.amount, 0) };
  });
  const thisMonth = BASE_DATE.slice(0, 7);
  const monthOrders = buildFacts(customers, deals).filter(f => f.month === thisMonth);
  const monthOrderTotal = monthOrders.reduce((s, f) => s + f.amount, 0);

  // 今週の予定（基準日から7日間）
  const weekEnd = addDays(BASE_DATE, 6);
  const weekEvents = events
    .filter(e => e.status === '予定' && e.date >= BASE_DATE && e.date <= weekEnd)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

  return (
    <div className="page">
      <div className="page-head">
        <h2>ホーム</h2>
        <span className="note">基準日 {BASE_DATE}（{weekdayOf(BASE_DATE)}）</span>
      </div>

      <KpiRow
        tone={overdueTasks.length > 0 ? 'red' : 'green'}
        label="期限切れのタスク"
        value={overdueTasks.length}
        unit="件"
        sub={`今日が期限 ${tasks.filter(t => t.status !== '完了' && t.dueDate === BASE_DATE).length} 件`}
        onClick={() => go('tasks/overdue')}
      >
        <table className="table">
          <thead>
            <tr>
              <th>期限</th>
              <th className="num">超過</th>
              <th>タスク</th>
              <th>顧客</th>
              <th>担当</th>
              <th>状態</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {overdueTasks.map(t => (
              <tr key={t.id}>
                <td>{shortDate(t.dueDate)}</td>
                <td className="num minus strong">{daysBetween(t.dueDate, BASE_DATE)}日</td>
                <td className="wrap strong">{t.title}</td>
                <td className="wrap">{t.customerId ? customerName(t.customerId) : '—'}</td>
                <td>{t.staff}</td>
                <td><Pill label={t.status} /></td>
                <td className="actions">
                  <button className="link" onClick={() => completeTask(t.id)}>完了にする</button>
                  <button className="link" onClick={() => openForm({ kind: 'task', value: t })}>開く</button>
                </td>
              </tr>
            ))}
            {overdueTasks.length === 0 && (
              <tr><td colSpan={7} className="empty">期限切れのタスクはありません</td></tr>
            )}
          </tbody>
        </table>
      </KpiRow>

      <KpiRow
        tone={follow.length > 0 ? 'red' : 'green'}
        label="フォローが途切れた顧客"
        value={follow.length}
        unit="社"
        sub={`最終接触から${FOLLOW_DAYS}日以上・予定なし`}
        onClick={() => go('customers/follow')}
      >
        <table className="table">
          <thead>
            <tr>
              <th>最終接触</th>
              <th className="num">経過</th>
              <th>顧客</th>
              <th>先方担当</th>
              <th>電話</th>
              <th>状態</th>
              <th>担当営業</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {follow.map(f => (
              <tr key={f.customer.id}>
                <td>{f.lastContact || '—'}</td>
                <td className="num minus strong">{f.daysSince === null ? '—' : `${f.daysSince}日`}</td>
                <td className="wrap strong"><button className="link plain" onClick={() => go(`customers/${f.customer.id}`)}>{f.customer.name}</button></td>
                <td>{f.customer.contact}</td>
                <td>{f.customer.phone}</td>
                <td><Pill label={f.customer.status} /></td>
                <td>{f.customer.staff}</td>
                <td className="actions">
                  <button className="link" onClick={() => openForm({ kind: 'activity', value: { customerId: f.customer.id, staff: f.customer.staff, date: BASE_DATE } })}>記録を追加</button>
                  <button className="link" onClick={() => openForm({ kind: 'event', value: { customerId: f.customer.id, staff: f.customer.staff, title: '訪問', date: addDays(BASE_DATE, 3) } })}>予定を入れる</button>
                </td>
              </tr>
            ))}
            {follow.length === 0 && (
              <tr><td colSpan={8} className="empty">フォローが途切れた顧客はありません</td></tr>
            )}
          </tbody>
        </table>
      </KpiRow>

      <KpiRow
        tone={overdueDeals.length > 0 ? 'red' : 'green'}
        label="完了予定日を過ぎた案件"
        value={overdueDeals.length}
        unit="件"
        sub={`合計 ${yen(overdueDeals.reduce((s, d) => s + d.amount, 0))}`}
        onClick={() => go('deals/overdue')}
      >
        <table className="table">
          <thead>
            <tr>
              <th>完了予定</th>
              <th className="num">超過</th>
              <th>顧客</th>
              <th>案件</th>
              <th>ステージ</th>
              <th className="num">金額</th>
              <th>次の行動</th>
              <th>担当</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {overdueDeals.map(d => (
              <tr key={d.id}>
                <td>{shortDate(d.closeDate)}</td>
                <td className="num minus strong">{daysBetween(d.closeDate, BASE_DATE)}日</td>
                <td className="wrap strong">{customerName(d.customerId)}</td>
                <td className="wrap">{d.title}</td>
                <td><Pill label={d.stage} /></td>
                <td className="num">{yen(d.amount)}</td>
                <td className="wrap">{d.nextAction || '—'}</td>
                <td>{d.staff}</td>
                <td className="actions">
                  <button className="link" onClick={() => openForm({ kind: 'deal', value: d })}>開く</button>
                </td>
              </tr>
            ))}
            {overdueDeals.length === 0 && (
              <tr><td colSpan={9} className="empty">完了予定日を過ぎた案件はありません</td></tr>
            )}
          </tbody>
        </table>
      </KpiRow>

      <KpiRow
        tone="blue"
        label="商談中の金額"
        value={yen(openTotal)}
        sub={`${openDeals.length} 件・今月の受注 ${yen(monthOrderTotal)}`}
        onClick={() => go('deals')}
      >
        <div className="stack">
          {byStage.map((s, i) => (
            <div key={s.stage} className="stack-seg" style={{ width: pct(s.amount, openTotal), background: stageColors[i] }} />
          ))}
        </div>
        <div className="stack-legend">
          {byStage.map((s, i) => (
            <span key={s.stage}><i style={{ background: stageColors[i] }} />{s.stage} {pct(s.amount, openTotal)}</span>
          ))}
        </div>
        <table className="table">
          <thead>
            <tr><th>ステージ</th><th className="num">件数</th><th className="num">金額</th><th>構成比</th></tr>
          </thead>
          <tbody>
            {byStage.map(s => (
              <tr key={s.stage}>
                <td>{s.stage}</td>
                <td className="num">{s.count}</td>
                <td className="num">{yen(s.amount)}</td>
                <td>
                  <span className="meter"><span style={{ width: pct(s.amount, openTotal) }} /></span>
                  {pct(s.amount, openTotal)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>合計</td>
              <td className="num">{openDeals.length}</td>
              <td className="num">{yen(openTotal)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </KpiRow>

      <KpiRow
        tone="gray"
        label="今週の予定"
        value={weekEvents.length}
        unit="件"
        sub={`${shortDate(BASE_DATE)}〜${shortDate(weekEnd)}`}
        onClick={() => go('schedule')}
      >
        <table className="table">
          <thead>
            <tr><th>日付</th><th>時間</th><th>種類</th><th>顧客</th><th>件名</th><th>場所</th><th>担当</th><th></th></tr>
          </thead>
          <tbody>
            {weekEvents.map(e => (
              <tr key={e.id}>
                <td className={e.date === BASE_DATE ? 'strong' : ''}>{shortDate(e.date)}（{weekdayOf(e.date)}）</td>
                <td>{e.start}〜{e.end}</td>
                <td>{e.type}</td>
                <td className="wrap">{e.customerId ? customerName(e.customerId) : '—'}</td>
                <td className="wrap">{e.title}</td>
                <td className="wrap">{e.place || '—'}</td>
                <td>{e.staff}</td>
                <td className="actions">
                  <button className="link" onClick={() => openForm({ kind: 'event', value: e })}>開く</button>
                </td>
              </tr>
            ))}
            {weekEvents.length === 0 && (
              <tr><td colSpan={8} className="empty">今週の予定はありません</td></tr>
            )}
          </tbody>
        </table>
      </KpiRow>
    </div>
  );
}
