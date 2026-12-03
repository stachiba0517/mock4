import { useMemo, useState } from 'react';
import { trackEvent } from './analytics';
import { Store } from './store';
import { buildFacts, Fact, months } from './data';

type Dimension = 'month' | 'customer' | 'industry' | 'staff' | 'product' | 'kind';
type Measure = 'amount' | 'count';

const dimensionLabels: { [key in Dimension]: string } = {
  month: '年月',
  customer: '顧客',
  industry: '業種',
  staff: '担当',
  product: '商品',
  kind: '新規・既存'
};

const measureLabels: { [key in Measure]: string } = {
  amount: '受注金額',
  count: '受注件数'
};

const TOTAL = '合計';

export default function Reports({ store }: { store: Store }) {
  const records: Fact[] = useMemo(() => buildFacts(store.customers, store.deals), [store.customers, store.deals]);
  const [rowDim, setRowDim] = useState<Dimension>('staff');
  const [colDim, setColDim] = useState<Dimension | ''>('month');
  const [measure, setMeasure] = useState<Measure>('amount');
  const [kindFilter, setKindFilter] = useState<'all' | '新規' | '既存'>('all');
  const [fromMonth, setFromMonth] = useState(months[0]);
  const [toMonth, setToMonth] = useState(months[months.length - 1]);

  const pivot = useMemo(() => {
    const rows = records.filter(r =>
      (kindFilter === 'all' || r.kind === kindFilter) &&
      r.month >= fromMonth && r.month <= toMonth
    );

    const value = (r: Fact) => (measure === 'count' ? 1 : r.amount);
    const cells = new Map<string, number>();
    const add = (key: string, v: number) => cells.set(key, (cells.get(key) || 0) + v);
    const rowKeys = new Set<string>();
    const colKeys = new Set<string>();

    for (const r of rows) {
      const rk = r[rowDim];
      const ck = colDim ? r[colDim] : TOTAL;
      const v = value(r);
      rowKeys.add(rk);
      colKeys.add(ck);
      add(`${rk}\t${ck}`, v);
      add(`${rk}\t${TOTAL}`, v);
      add(`${TOTAL}\t${ck}`, v);
      add(`${TOTAL}\t${TOTAL}`, v);
    }

    const sortKeys = (keys: Set<string>) => Array.from(keys).sort((a, b) => a.localeCompare(b, 'ja'));
    return {
      rowKeys: sortKeys(rowKeys),
      colKeys: colDim ? sortKeys(colKeys) : [],
      get: (rk: string, ck: string) => cells.get(`${rk}\t${ck}`)
    };
  }, [records, rowDim, colDim, measure, kindFilter, fromMonth, toMonth]);

  const format = (v: number | undefined) => {
    if (v === undefined) return '';
    return measure === 'amount' ? `¥${v.toLocaleString()}` : v.toLocaleString();
  };

  const headers = [dimensionLabels[rowDim], ...pivot.colKeys, TOTAL];
  const bodyRows = [...pivot.rowKeys, TOTAL].map(rk => [
    rk,
    ...pivot.colKeys.map(ck => pivot.get(rk, ck)),
    pivot.get(rk, TOTAL)
  ] as [string, ...(number | undefined)[]]);

  const exportCsv = () => {
    trackEvent('csv_export', { screen: 'reports', rows: rowDim, columns: colDim || 'none', measure });
    const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escape).join(','),
      ...bodyRows.map(([label, ...vals]) => [escape(label), ...vals.map(v => v ?? '')].join(','))
    ];
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `集計_${measureLabels[measure]}_${fromMonth}_${toMonth}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const dims = Object.keys(dimensionLabels) as Dimension[];

  return (
    <div className="page">
      <div className="page-head">
        <h2>集計</h2>
        <button onClick={exportCsv}>CSV出力</button>
      </div>

      <div className="pivot-controls">
        <label>行
          <select value={rowDim} onChange={e => {
            const d = e.target.value as Dimension;
            setRowDim(d);
            if (d === colDim) setColDim('');
          }}>
            {dims.map(d => <option key={d} value={d}>{dimensionLabels[d]}</option>)}
          </select>
        </label>
        <label>列
          <select value={colDim} onChange={e => setColDim(e.target.value as Dimension | '')}>
            <option value="">（なし）</option>
            {dims.filter(d => d !== rowDim).map(d => <option key={d} value={d}>{dimensionLabels[d]}</option>)}
          </select>
        </label>
        <label>値
          <select value={measure} onChange={e => setMeasure(e.target.value as Measure)}>
            {(Object.keys(measureLabels) as Measure[]).map(m => <option key={m} value={m}>{measureLabels[m]}</option>)}
          </select>
        </label>
        <label>新規・既存
          <select value={kindFilter} onChange={e => setKindFilter(e.target.value as 'all' | '新規' | '既存')}>
            <option value="all">すべて</option>
            <option value="新規">新規</option>
            <option value="既存">既存</option>
          </select>
        </label>
        <label>期間
          <span className="range">
            <select value={fromMonth} onChange={e => setFromMonth(e.target.value)}>
              {months.filter(m => m <= toMonth).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            〜
            <select value={toMonth} onChange={e => setToMonth(e.target.value)}>
              {months.filter(m => m >= fromMonth).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </span>
        </label>
      </div>

      <div className="table-scroll">
        <table className="table pivot">
          <thead>
            <tr>
              {headers.map((h, i) => <th key={h} className={i === 0 ? '' : 'num'}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {bodyRows.slice(0, -1).map(([label, ...vals]) => (
              <tr key={label}>
                <th>{label}</th>
                {vals.map((v, i) => (
                  <td key={i} className={`num ${i === vals.length - 1 ? 'total' : ''}`}>{format(v)}</td>
                ))}
              </tr>
            ))}
            {bodyRows.length === 1 && (
              <tr><td colSpan={headers.length} className="empty">データがありません</td></tr>
            )}
          </tbody>
          <tfoot>
            {bodyRows.slice(-1).map(([label, ...vals]) => (
              <tr key={label}>
                <td>{label}</td>
                {vals.map((v, i) => <td key={i} className="num">{format(v)}</td>)}
              </tr>
            ))}
          </tfoot>
        </table>
      </div>
    </div>
  );
}
