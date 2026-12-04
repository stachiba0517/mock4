import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import {
  BASE_DATE, staffList, dealStages, openStages, DealStage, Deal,
  isOpenDeal, isOverdueDeal, daysBetween, shortDate, yen
} from './data';

type StageFilter = 'open' | 'overdue' | 'all' | string;
type View = 'board' | 'list';

// ボードに出す列：商談中のステージと、今月の受注
const boardStages: DealStage[] = [...openStages, '受注'];

export default function Deals({ store, preset }: { store: Store; preset?: string }) {
  const { deals, customerName, openForm, moveDeal, go } = store;
  const [view, setView] = useState<View>(preset === 'overdue' ? 'list' : 'board');
  const [stage, setStage] = useState<StageFilter>(preset === 'overdue' ? 'overdue' : 'open');
  const [staff, setStaff] = useState('all');
  const [term, setTerm] = useState('');
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropStage, setDropStage] = useState<DealStage | null>(null);

  const match = (d: Deal) =>
    (staff === 'all' || d.staff === staff) &&
    (!term || d.title.includes(term) || customerName(d.customerId).includes(term));

  const rows = deals
    .filter(d =>
      match(d) &&
      (stage === 'all' ||
        (stage === 'open' && isOpenDeal(d)) ||
        (stage === 'overdue' && isOverdueDeal(d)) ||
        d.stage === stage)
    )
    .sort((a, b) => a.closeDate.localeCompare(b.closeDate));

  const thisMonth = BASE_DATE.slice(0, 7);
  const columnDeals = (s: DealStage) =>
    deals
      .filter(d => match(d) && d.stage === s && (s !== '受注' || d.closeDate.startsWith(thisMonth)))
      .sort((a, b) => a.closeDate.localeCompare(b.closeDate));

  const drop = (s: DealStage) => {
    if (dragId !== null) moveDeal(dragId, s);
    setDragId(null);
    setDropStage(null);
  };

  return (
    <div className="page">
      <div className="page-head">
        <h2>案件</h2>
        <div className="toolbar">
          <div className="segmented">
            <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>ボード</button>
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>一覧</button>
          </div>
          {view === 'list' && (
            <select value={stage} onChange={e => setStage(e.target.value)}>
              <option value="open">商談中（受注・失注以外）</option>
              <option value="overdue">完了予定日を過ぎたもの</option>
              <option value="all">すべて</option>
              {dealStages.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="text" placeholder="案件名・顧客で検索" value={term} onChange={e => setTerm(e.target.value)} />
          <button className="primary" onClick={() => openForm({ kind: 'deal', value: {} })}>新規登録</button>
        </div>
      </div>

      {view === 'board' ? (
        <div className="board-scroll">
          <div className="board">
            {boardStages.map(s => {
              const list = columnDeals(s);
              return (
                <div
                  key={s}
                  className={`column ${s === '受注' ? 'won' : ''} ${dropStage === s ? 'drop' : ''}`}
                  onDragOver={e => { e.preventDefault(); setDropStage(s); }}
                  onDragLeave={() => setDropStage(null)}
                  onDrop={() => drop(s)}
                >
                  <div className="column-head">
                    <span className="column-title">{s === '受注' ? '今月の受注' : s}</span>
                    <span className="column-count">{list.length}</span>
                  </div>
                  <div className="column-sum">{yen(list.reduce((sum, d) => sum + d.amount, 0))}</div>
                  {list.map(d => {
                    const overdue = isOverdueDeal(d);
                    return (
                      <div
                        key={d.id}
                        className={`deal-card ${overdue ? 'overdue' : ''} ${dragId === d.id ? 'dragging' : ''}`}
                        draggable
                        onDragStart={() => setDragId(d.id)}
                        onDragEnd={() => { setDragId(null); setDropStage(null); }}
                        onClick={() => openForm({ kind: 'deal', value: d })}
                      >
                        <div className="deal-customer">{customerName(d.customerId)}</div>
                        <div className="deal-title">{d.title}</div>
                        <div className="deal-amount">{yen(d.amount)}</div>
                        <div className="deal-meta">
                          <span className={overdue ? 'minus strong' : ''}>
                            {shortDate(d.closeDate)}{overdue && ` ${daysBetween(d.closeDate, BASE_DATE)}日超過`}
                          </span>
                          <span>{d.staff.split(' ')[0]}</span>
                        </div>
                        {d.nextAction && s !== '受注' && <div className="deal-next">次：{d.nextAction}</div>}
                      </div>
                    );
                  })}
                  {list.length === 0 && <div className="column-empty">なし</div>}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <table className="table cards">
          <thead>
            <tr>
              <th>完了予定・確定日</th>
              <th>顧客</th>
              <th>案件</th>
              <th>ステージ</th>
              <th className="num">金額</th>
              <th className="num">確度</th>
              <th>次の行動</th>
              <th>担当</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(d => (
              <tr key={d.id}>
                <td data-label="完了予定・確定日" className={isOverdueDeal(d) ? 'minus strong' : ''}>
                  {d.closeDate}{isOverdueDeal(d) && `（${daysBetween(d.closeDate, BASE_DATE)}日超過）`}
                </td>
                <td data-label="顧客" className="wrap"><button className="link plain" onClick={() => go(`customers/${d.customerId}`)}>{customerName(d.customerId)}</button></td>
                <td data-label="案件" className="wrap strong title">{d.title}</td>
                <td data-label="ステージ" className="badge"><Pill label={d.stage} /></td>
                <td data-label="金額" className="num">{yen(d.amount)}</td>
                <td data-label="確度" className="num">{d.probability}%</td>
                <td data-label="次の行動" className="wrap">{d.nextAction || '—'}</td>
                <td data-label="担当">{d.staff}</td>
                <td className="actions">
                  <button className="link" onClick={() => openForm({ kind: 'deal', value: d })}>編集</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={9} className="empty">該当する案件はありません</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="title">合計 {rows.length} 件</td>
              <td data-label="金額" className="num">{yen(rows.reduce((s, d) => s + d.amount, 0))}</td>
              <td colSpan={4} className="blank"></td>
            </tr>
          </tfoot>
        </table>
      )}
    </div>
  );
}
