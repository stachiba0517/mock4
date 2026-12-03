import { Customer, Deal, Activity, Task, CalendarEvent, DealStage } from './data';
import { FormRequest } from './Forms';

// 全画面で共有するデータと操作
export interface Store {
  customers: Customer[];
  deals: Deal[];
  activities: Activity[];
  tasks: Task[];
  events: CalendarEvent[];
  customerName: (id: number | null) => string;
  openForm: (request: FormRequest) => void;
  completeTask: (id: number) => void;
  moveDeal: (id: number, stage: DealStage) => void;
  // 画面移動（例：'customers/3'、'tasks/overdue'）
  go: (path: string) => void;
}
