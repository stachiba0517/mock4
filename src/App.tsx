import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import Menu, { ActiveTab, menuItems } from './Menu';
import FormModal, { FormRequest } from './Forms';
import { Store } from './store';
import { trackEvent, trackPage } from './analytics';
import Home from './Home';
import { CustomerList, CustomerDetail } from './Customers';
import Deals from './Deals';
import Activities from './Activities';
import Tasks from './Tasks';
import Schedule from './Schedule';
import DailyReport from './DailyReport';
import Reports from './Reports';
import {
  BASE_DATE, LOGIN_USER,
  initialCustomers, initialDeals, initialActivities, initialTasks, initialEvents,
  Customer, Deal, Activity, Task, CalendarEvent
} from './data';

// 画面は URL の # 以降で管理する（例：#/customers/3、#/tasks/overdue）
const tabIds = menuItems.map(m => m.id);
interface Route { tab: ActiveTab; sub?: string }
const routeFromHash = (): Route => {
  const [tab, sub] = window.location.hash.replace(/^#\/?/, '').split('/');
  return tabIds.includes(tab as ActiveTab) ? { tab: tab as ActiveTab, sub: sub || undefined } : { tab: 'home' };
};

type WithId = { id: number };
const upsert = <T extends WithId>(list: T[], item: T): T[] =>
  item.id ? list.map(x => (x.id === item.id ? item : x)) : [...list, { ...item, id: Math.max(0, ...list.map(x => x.id)) + 1 }];

function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  const mainRef = useRef<HTMLElement>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [form, setForm] = useState<FormRequest | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeFromHash());
      mainRef.current?.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const isDetail = route.tab === 'customers' && route.sub && /^\d+$/.test(route.sub);
    const title = isDetail ? '顧客詳細' : menuItems.find(m => m.id === route.tab)?.label || route.tab;
    trackPage(isDetail ? 'customer-detail' : route.tab, title);
  }, [route]);

  const go = (path: string) => {
    if (window.location.hash !== '#/' + path) window.location.hash = '/' + path;
  };

  const store: Store = {
    customers, deals, activities, tasks, events,
    customerName: id => customers.find(c => c.id === id)?.name || '—',
    openForm: setForm,
    completeTask: id => setTasks(list => list.map(t => (t.id === id ? { ...t, status: '完了', completedDate: BASE_DATE } : t))),
    moveDeal: (id, stage) => setDeals(list => list.map(d => (d.id === id ? { ...d, stage, probability: stage === '受注' ? 100 : stage === '失注' ? 0 : d.probability, closeDate: stage === '受注' || stage === '失注' ? BASE_DATE : d.closeDate } : d))),
    go
  };

  const save: React.ComponentProps<typeof FormModal>['onSave'] = saved => {
    const v = { ...saved.value, id: saved.value.id || 0 };
    switch (saved.kind) {
      case 'customer': setCustomers(l => upsert(l, v as Customer)); break;
      case 'deal': setDeals(l => upsert(l, v as Deal)); break;
      case 'activity': setActivities(l => upsert(l, v as Activity)); break;
      case 'task': setTasks(l => upsert(l, v as Task)); break;
      case 'event': setEvents(l => upsert(l, v as CalendarEvent)); break;
    }
    trackEvent('register', { form: `${saved.kind}_${saved.value.id ? 'edit' : 'new'}` });
    setForm(null);
  };

  const remove = (kind: FormRequest['kind'], id: number) => {
    const drop = <T extends WithId>(l: T[]) => l.filter(x => x.id !== id);
    switch (kind) {
      case 'customer': setCustomers(drop); break;
      case 'deal': setDeals(drop); break;
      case 'activity': setActivities(drop); break;
      case 'task': setTasks(drop); break;
      case 'event': setEvents(drop); break;
    }
    setForm(null);
  };

  const detailCustomer = route.tab === 'customers' && route.sub && /^\d+$/.test(route.sub)
    ? customers.find(c => c.id === Number(route.sub))
    : undefined;

  return (
    <div className="app">
      <header className="header">
        <h1>営業支援システム</h1>
        <div className="user-menu-container">
          <button className="user-button" onClick={() => setIsUserMenuOpen(v => !v)}>
            {LOGIN_USER} ▾
          </button>
          {isUserMenuOpen && (
            <div className="user-menu">
              <button>個人設定</button>
              <button>パスワード変更</button>
              <button onClick={() => setIsUserMenuOpen(false)}>ログアウト</button>
            </div>
          )}
        </div>
      </header>

      <div className="body">
        <Menu activeTab={route.tab} onSelect={tab => go(tab)} />

        <main className="main" ref={mainRef}>
          {route.tab === 'home' && <Home store={store} />}
          {route.tab === 'customers' && (
            detailCustomer
              ? <CustomerDetail store={store} customer={detailCustomer} />
              : <CustomerList key={route.sub || ''} store={store} preset={route.sub} />
          )}
          {route.tab === 'deals' && <Deals key={route.sub || ''} store={store} preset={route.sub} />}
          {route.tab === 'activities' && <Activities store={store} />}
          {route.tab === 'tasks' && <Tasks key={route.sub || ''} store={store} preset={route.sub} />}
          {route.tab === 'schedule' && <Schedule store={store} />}
          {route.tab === 'daily' && <DailyReport store={store} />}
          {route.tab === 'reports' && <Reports store={store} />}
        </main>
      </div>

      {/* スマホでは左のメニューの代わりに、下にタブを出す */}
      <nav className="tabbar">
        {menuItems.map(item => (
          <button key={item.id} className={route.tab === item.id ? 'active' : ''} onClick={() => go(item.id)}>
            {item.id === 'activities' ? '活動' : item.label}
          </button>
        ))}
      </nav>

      {form && (
        <FormModal
          key={JSON.stringify(form)}
          request={form}
          customers={customers}
          onSave={save}
          onDelete={remove}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}

export default App;
