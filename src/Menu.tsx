export type ActiveTab = 'home' | 'customers' | 'deals' | 'activities' | 'tasks' | 'schedule' | 'daily' | 'reports';

export const menuItems: { id: ActiveTab; label: string }[] = [
  { id: 'home', label: '今日' },
  { id: 'deals', label: '案件' },
  { id: 'customers', label: '顧客' },
  { id: 'schedule', label: '予定' },
  { id: 'tasks', label: 'タスク' },
  { id: 'activities', label: '活動履歴' },
  { id: 'daily', label: '日報' },
  { id: 'reports', label: '集計' }
];

export default function Menu({ activeTab, onSelect }: { activeTab: ActiveTab; onSelect: (tab: ActiveTab) => void }) {
  return (
    <nav className="tabs">
      {menuItems.map(item => (
        <button key={item.id} className={activeTab === item.id ? 'active' : ''} onClick={() => onSelect(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
