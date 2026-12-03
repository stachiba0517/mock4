import React, { useState } from 'react';
import {
  BASE_DATE, LOGIN_USER, staffList,
  Customer, Deal, Activity, Task, CalendarEvent,
  customerStatuses, dealStages, products, activityTypes, taskStatuses, eventTypes, eventStatuses,
  industries, companySizes, yen
} from './data';

// どの入力フォームを、どの値で開くか
export type FormRequest =
  | { kind: 'customer'; value: Partial<Customer> }
  | { kind: 'deal'; value: Partial<Deal> }
  | { kind: 'activity'; value: Partial<Activity> }
  | { kind: 'task'; value: Partial<Task> }
  | { kind: 'event'; value: Partial<CalendarEvent> };

type Saved =
  | { kind: 'customer'; value: Customer }
  | { kind: 'deal'; value: Deal }
  | { kind: 'activity'; value: Activity }
  | { kind: 'task'; value: Task }
  | { kind: 'event'; value: CalendarEvent };

interface Props {
  request: FormRequest;
  customers: Customer[];
  onSave: (saved: Saved) => void;
  onDelete: (kind: FormRequest['kind'], id: number) => void;
  onClose: () => void;
}

const titles: { [k in FormRequest['kind']]: string } = {
  customer: '顧客',
  deal: '案件',
  activity: '活動',
  task: 'タスク',
  event: '予定'
};

const defaults = {
  customer: (): Omit<Customer, 'id'> => ({
    name: '', industry: '', size: '', contact: '', position: '', email: '', phone: '', address: '',
    status: '見込み', staff: LOGIN_USER, createdDate: BASE_DATE, notes: ''
  }),
  deal: (): Omit<Deal, 'id'> => ({
    customerId: 0, title: '', product: 'ライセンス', stage: '初回商談', probability: 20, amount: 0,
    closeDate: '', staff: LOGIN_USER, nextAction: '', notes: ''
  }),
  activity: (): Omit<Activity, 'id'> => ({
    customerId: 0, date: BASE_DATE, time: '10:00', type: '電話', staff: LOGIN_USER, subject: '', summary: '', nextAction: ''
  }),
  task: (): Omit<Task, 'id'> => ({
    title: '', customerId: null, staff: LOGIN_USER, priority: '中', status: '未着手', dueDate: BASE_DATE, completedDate: null, notes: ''
  }),
  event: (): Omit<CalendarEvent, 'id'> => ({
    date: BASE_DATE, start: '10:00', end: '11:00', type: '訪問', customerId: null, staff: LOGIN_USER, title: '', place: '', status: '予定'
  })
};

function CustomerSelect({ customers, value, onChange, optional }: {
  customers: Customer[];
  value: number | null;
  onChange: (id: number | null) => void;
  optional?: boolean;
}) {
  return (
    <select value={value || ''} onChange={e => onChange(e.target.value ? Number(e.target.value) : null)} required={!optional}>
      <option value="">{optional ? '（なし）' : '選択してください'}</option>
      {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );
}

function StaffSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}>
      {staffList.map(s => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

export default function FormModal({ request, customers, onSave, onDelete, onClose }: Props) {
  const isEdit = request.value.id !== undefined;
  const [v, setV] = useState<any>(() => ({ ...defaults[request.kind](), ...request.value }));
  const set = (key: string, value: unknown) => setV((prev: object) => ({ ...prev, [key]: value }));
  const text = (key: string) => ({
    value: v[key] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(key, e.target.value)
  });
  const num = (key: string) => ({
    value: v[key] ?? 0,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, Number(e.target.value))
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    let value = v;
    if (request.kind === 'task') {
      value = { ...v, completedDate: v.status === '完了' ? v.completedDate || BASE_DATE : null };
    }
    if (request.kind === 'deal') {
      if (v.stage === '受注') value = { ...v, probability: 100 };
      if (v.stage === '失注') value = { ...v, probability: 0 };
    }
    onSave({ kind: request.kind, value } as Saved);
  };

  const remove = () => {
    if (window.confirm('削除しますか？')) onDelete(request.kind, v.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>{titles[request.kind]}の{isEdit ? '編集' : '登録'}</h3>
        <form className="form" onSubmit={submit}>
          {request.kind === 'customer' && (
            <>
              <div className="form-grid">
                <label className="span2">会社名 *<input type="text" {...text('name')} required /></label>
                <label>業種
                  <select {...text('industry')}>
                    <option value="">選択してください</option>
                    {industries.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>従業員数
                  <select {...text('size')}>
                    <option value="">選択してください</option>
                    {companySizes.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>先方担当者 *<input type="text" {...text('contact')} required /></label>
                <label>役職<input type="text" {...text('position')} /></label>
                <label>メール<input type="email" {...text('email')} /></label>
                <label>電話<input type="tel" {...text('phone')} /></label>
                <label className="span2">住所<input type="text" {...text('address')} /></label>
                <label>状態
                  <select {...text('status')}>
                    {customerStatuses.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>担当営業<StaffSelect value={v.staff} onChange={x => set('staff', x)} /></label>
              </div>
              <label>備考<textarea rows={2} {...text('notes')} /></label>
            </>
          )}

          {request.kind === 'deal' && (
            <>
              <div className="form-grid">
                <label className="span2">顧客 *<CustomerSelect customers={customers} value={v.customerId} onChange={x => set('customerId', x || 0)} /></label>
                <label className="span2">案件名 *<input type="text" {...text('title')} required /></label>
                <label>商品
                  <select {...text('product')}>
                    {products.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>ステージ
                  <select {...text('stage')}>
                    {dealStages.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>金額 *<input type="number" min="0" step="10000" {...num('amount')} required /></label>
                <label>確度（%）<input type="number" min="0" max="100" step="5" {...num('probability')} /></label>
                <label>{v.stage === '受注' || v.stage === '失注' ? '確定日' : '完了予定日'} *<input type="date" {...text('closeDate')} required /></label>
                <label>担当営業<StaffSelect value={v.staff} onChange={x => set('staff', x)} /></label>
                <label className="span2">次の行動<input type="text" {...text('nextAction')} /></label>
              </div>
              <label>備考<textarea rows={2} {...text('notes')} /></label>
            </>
          )}

          {request.kind === 'activity' && (
            <>
              <div className="form-grid">
                <label className="span2">顧客 *<CustomerSelect customers={customers} value={v.customerId} onChange={x => set('customerId', x || 0)} /></label>
                <label>日付 *<input type="date" {...text('date')} required /></label>
                <label>時刻<input type="time" {...text('time')} /></label>
                <label>種類
                  <select {...text('type')}>
                    {activityTypes.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
                <label>担当営業<StaffSelect value={v.staff} onChange={x => set('staff', x)} /></label>
                <label className="span2">件名 *<input type="text" {...text('subject')} required /></label>
              </div>
              <label>内容<textarea rows={3} {...text('summary')} /></label>
              <label>次の行動<input type="text" {...text('nextAction')} /></label>
            </>
          )}

          {request.kind === 'task' && (
            <>
              <div className="form-grid">
                <label className="span2">タスク *<input type="text" {...text('title')} required /></label>
                <label className="span2">顧客<CustomerSelect customers={customers} value={v.customerId} onChange={x => set('customerId', x)} optional /></label>
                <label>期限 *<input type="date" {...text('dueDate')} required /></label>
                <label>担当<StaffSelect value={v.staff} onChange={x => set('staff', x)} /></label>
                <label>優先度
                  <select {...text('priority')}>
                    <option value="高">高</option>
                    <option value="中">中</option>
                    <option value="低">低</option>
                  </select>
                </label>
                <label>状態
                  <select {...text('status')}>
                    {taskStatuses.map(x => <option key={x} value={x}>{x}</option>)}
                  </select>
                </label>
              </div>
              <label>メモ<textarea rows={2} {...text('notes')} /></label>
            </>
          )}

          {request.kind === 'event' && (
            <div className="form-grid">
              <label className="span2">件名 *<input type="text" {...text('title')} required /></label>
              <label className="span2">顧客<CustomerSelect customers={customers} value={v.customerId} onChange={x => set('customerId', x)} optional /></label>
              <label>日付 *<input type="date" {...text('date')} required /></label>
              <label>時間
                <span className="range">
                  <input type="time" {...text('start')} />〜<input type="time" {...text('end')} />
                </span>
              </label>
              <label>種類
                <select {...text('type')}>
                  {eventTypes.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </label>
              <label>担当<StaffSelect value={v.staff} onChange={x => set('staff', x)} /></label>
              <label>場所<input type="text" {...text('place')} /></label>
              <label>状態
                <select {...text('status')}>
                  {eventStatuses.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </label>
            </div>
          )}

          <div className="form-actions">
            {request.kind === 'deal' && <span className="note">{yen(v.amount || 0)}</span>}
            {isEdit && <button type="button" className="link danger" onClick={remove}>削除</button>}
            <button type="button" onClick={onClose}>キャンセル</button>
            <button type="submit" className="primary">{isEdit ? '更新' : '登録'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
