import { useState } from 'react';
import Pill from './Pill';
import { Store } from './store';
import { BASE_DATE, staffList, dealStages, isOpenDeal, isOverdueDeal, daysBetween, yen } from './data';

type StageFilter = 'open' | 'overdue' | 'all' | string;

export default function Deals({ store, preset }: { store: Store; preset?: string }) {
  const { deals, customerName, openForm, go } = store;
  const [stage, setStage] = useState<StageFilter>(preset === 'overdue' ? 'overdue' : 'open');
  const [staff, setStaff] = useState('all');
  const [term, setTerm] = useState('');

  const rows = deals
    .filter(d =>
      (stage === 'all' ||
        (stage === 'open' && isOpenDeal(d)) ||
        (stage === 'overdue' && isOverdueDeal(d)) ||
        d.stage === stage) &&
      (staff === 'all' || d.staff === staff) &&
      (!term || d.title.includes(term) || customerName(d.customerId).includes(term))
    )
    .sort((a, b) => a.closeDate.localeCompare(b.closeDate));

  return (
    <div className="page">
      <div className="page-head">
        <h2>案件</h2>
        <div className="toolbar">
          <select value={stage} onChange={e => setStage(e.target.value)}>
            <option value="open">商談中（受注・失注以外）</option>
            <option value="overdue">完了予定日を過ぎたもの</option>
            <option value="all">すべて</option>
            {dealStages.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={staff} onChange={e => setStaff(e.target.value)}>
            <option value="all">担当：すべて</option>
            {staffList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="text" placeholder="案件名・顧客で検索" value={term} onChange={e => setTerm(e.target.value)} />
          <button className="primary" onClick={() => openForm({ kind: 'deal', value: {} })}>新規登録</button>
        </div>
      </div>

      <table className="table">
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
              <td className={isOverdueDeal(d) ? 'minus strong' : ''}>
                {d.closeDate}{isOverdueDeal(d) && `（${daysBetween(d.closeDate, BASE_DATE)}日超過）`}
              </td>
              <td className="wrap"><button className="link plain" onClick={() => go(`customers/${d.customerId}`)}>{customerName(d.customerId)}</button></td>
              <td className="wrap strong">{d.title}</td>
              <td><Pill label={d.stage} /></td>
              <td className="num">{yen(d.amount)}</td>
              <td className="num">{d.probability}%</td>
              <td className="wrap">{d.nextAction || '—'}</td>
              <td>{d.staff}</td>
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
            <td colSpan={4}>合計 {rows.length} 件</td>
            <td className="num">{yen(rows.reduce((s, d) => s + d.amount, 0))}</td>
            <td colSpan={4}></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
