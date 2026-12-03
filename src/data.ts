// モックデータと判定ロジック

// 基準日（モックなので固定）
export const BASE_DATE = '2024-03-15';
// 最終接触からこの日数以上たち、今後の予定もない顧客を「フォロー切れ」とする
export const FOLLOW_DAYS = 14;
// ログイン中の利用者（日報の初期値）
export const LOGIN_USER = '佐藤 花子';

export const staffList = ['佐藤 花子', '鈴木 一郎', '田村 正樹'];

// 担当ごとの月間受注目標（モック。基準日の月のもの）
export const monthlyTargets: { [staff: string]: number } = {
  '佐藤 花子': 3000000,
  '鈴木 一郎': 5000000,
  '田村 正樹': 3000000
};

// ---------- 型 ----------

export type CustomerStatus = '見込み' | '商談中' | '契約中' | '休眠';
export const customerStatuses: CustomerStatus[] = ['見込み', '商談中', '契約中', '休眠'];

export interface Customer {
  id: number;
  name: string;
  industry: string;
  size: string;
  contact: string;
  position: string;
  email: string;
  phone: string;
  address: string;
  status: CustomerStatus;
  staff: string;
  createdDate: string;
  notes: string;
}

export type DealStage = '初回商談' | 'ヒアリング' | '提案' | '見積提出' | '交渉' | '受注' | '失注';
export const openStages: DealStage[] = ['初回商談', 'ヒアリング', '提案', '見積提出', '交渉'];
export const dealStages: DealStage[] = [...openStages, '受注', '失注'];
export const products = ['ライセンス', '導入支援', '追加モジュール', '保守'];

export interface Deal {
  id: number;
  customerId: number;
  title: string;
  product: string;
  stage: DealStage;
  probability: number;
  amount: number;
  closeDate: string; // 完了予定日（受注・失注は確定日）
  staff: string;
  nextAction: string;
  notes: string;
}

export type ActivityType = '電話' | 'メール' | '訪問' | '会議' | 'オンライン';
export const activityTypes: ActivityType[] = ['電話', 'メール', '訪問', '会議', 'オンライン'];

export interface Activity {
  id: number;
  customerId: number;
  date: string;
  time: string;
  type: ActivityType;
  staff: string;
  subject: string;
  summary: string;
  nextAction: string;
}

export type TaskStatus = '未着手' | '進行中' | '完了';
export const taskStatuses: TaskStatus[] = ['未着手', '進行中', '完了'];
export type Priority = '高' | '中' | '低';

export interface Task {
  id: number;
  title: string;
  customerId: number | null;
  staff: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  completedDate: string | null;
  notes: string;
}

export type EventType = '訪問' | '会議' | '電話' | 'デモ' | 'その他';
export const eventTypes: EventType[] = ['訪問', '会議', '電話', 'デモ', 'その他'];
export type EventStatus = '予定' | '完了' | '中止';
export const eventStatuses: EventStatus[] = ['予定', '完了', '中止'];

export interface CalendarEvent {
  id: number;
  date: string;
  start: string;
  end: string;
  type: EventType;
  customerId: number | null;
  staff: string;
  title: string;
  place: string;
  status: EventStatus;
}

// ---------- データ ----------

export const initialCustomers: Customer[] = [
  { id: 1, name: '株式会社テクノロジー・イノベーション', industry: 'IT・ソフトウェア', size: '100〜499名', contact: '田中 太郎', position: '営業部長', email: 'tanaka@tech-innovation.example.jp', phone: '03-1234-5678', address: '東京都渋谷区渋谷1-1-1', status: '商談中', staff: '佐藤 花子', createdDate: '2024-01-15', notes: '予算確保済み。' },
  { id: 2, name: 'グローバル商事株式会社', industry: '商社・貿易', size: '500名以上', contact: '山田 次郎', position: '情報システム課長', email: 'yamada@global-trade.example.jp', phone: '03-2345-6789', address: '東京都新宿区新宿2-2-2', status: '商談中', staff: '鈴木 一郎', createdDate: '2024-02-20', notes: '海外拠点での利用を検討。多言語対応が必要。' },
  { id: 3, name: '株式会社クリエイティブ・デザイン', industry: 'デザイン・広告', size: '50名未満', contact: '佐々木 美香', position: '代表取締役', email: 'sasaki@creative-design.example.jp', phone: '03-3456-7890', address: '東京都港区青山3-3-3', status: '見込み', staff: '佐藤 花子', createdDate: '2024-03-01', notes: '' },
  { id: 4, name: '製造業ソリューションズ株式会社', industry: '製造業', size: '100〜499名', contact: '高橋 健太', position: '工場長', email: 'takahashi@manufacturing-sol.example.jp', phone: '045-456-7890', address: '神奈川県横浜市西区4-4-4', status: '契約中', staff: '田村 正樹', createdDate: '2023-09-10', notes: '追加モジュールを検討中。' },
  { id: 5, name: 'フィナンシャル・サービス株式会社', industry: '金融・保険', size: '500名以上', contact: '伊藤 恵子', position: 'IT部門マネージャー', email: 'ito@financial-services.example.jp', phone: '03-5678-9012', address: '東京都千代田区丸の内5-5-5', status: '商談中', staff: '鈴木 一郎', createdDate: '2024-01-30', notes: 'セキュリティ要件が厳しい。' },
  { id: 6, name: '北斗建設株式会社', industry: '建設・不動産', size: '100〜499名', contact: '小林 誠', position: '総務部長', email: 'kobayashi@hokuto-kensetsu.example.jp', phone: '03-6789-0123', address: '東京都江東区豊洲6-6-6', status: '契約中', staff: '田村 正樹', createdDate: '2023-08-01', notes: '4月に契約更新。' },
  { id: 7, name: 'みなと医療サポート株式会社', industry: '医療・福祉', size: '50名未満', contact: '松本 由紀', position: '事務長', email: 'matsumoto@minato-iryo.example.jp', phone: '03-7890-1234', address: '東京都港区芝浦7-7-7', status: '見込み', staff: '佐藤 花子', createdDate: '2024-02-10', notes: '' },
  { id: 8, name: '東和物流株式会社', industry: '運輸・物流', size: '500名以上', contact: '井上 剛', position: '業務改革室長', email: 'inoue@towa-logi.example.jp', phone: '048-890-1234', address: '埼玉県さいたま市大宮区8-8-8', status: '契約中', staff: '鈴木 一郎', createdDate: '2023-07-20', notes: '利用部署の拡大を検討中。' },
  { id: 9, name: '株式会社さくら教育', industry: '教育', size: '50名未満', contact: '木村 彩', position: '教務課長', email: 'kimura@sakura-edu.example.jp', phone: '03-9012-3456', address: '東京都世田谷区桜9-9-9', status: '休眠', staff: '田村 正樹', createdDate: '2023-06-01', notes: '2023年12月で利用終了。' },
  { id: 10, name: '丸山食品工業株式会社', industry: '製造業', size: '100〜499名', contact: '斎藤 浩二', position: '営業企画課長', email: 'saito@maruyama-foods.example.jp', phone: '0480-12-3456', address: '埼玉県久喜市10-10', status: '見込み', staff: '田村 正樹', createdDate: '2024-03-01', notes: '' }
];

export const initialDeals: Deal[] = [
  { id: 1, customerId: 1, title: '営業管理システム導入', product: 'ライセンス', stage: '提案', probability: 70, amount: 5000000, closeDate: '2024-04-30', staff: '佐藤 花子', nextAction: '技術仕様書の最終確認', notes: '50ユーザー' },
  { id: 2, customerId: 2, title: '多言語対応システム構築', product: 'ライセンス', stage: 'ヒアリング', probability: 40, amount: 12000000, closeDate: '2024-06-15', staff: '鈴木 一郎', nextAction: '要件定義の日程調整', notes: 'アジア3拠点' },
  { id: 3, customerId: 3, title: 'デザイン業務向けカスタマイズ', product: '導入支援', stage: '初回商談', probability: 30, amount: 1500000, closeDate: '2024-05-31', staff: '佐藤 花子', nextAction: 'デモ実施', notes: '' },
  { id: 4, customerId: 4, title: '追加モジュール導入', product: '追加モジュール', stage: '交渉', probability: 85, amount: 3000000, closeDate: '2024-03-10', staff: '田村 正樹', nextAction: '契約書の最終確認', notes: '' },
  { id: 5, customerId: 5, title: 'セキュリティ強化版の導入', product: 'ライセンス', stage: '見積提出', probability: 60, amount: 15000000, closeDate: '2024-07-31', staff: '鈴木 一郎', nextAction: 'セキュリティ監査への回答', notes: '200ユーザー' },
  { id: 6, customerId: 6, title: '来期の契約更新', product: '保守', stage: '見積提出', probability: 70, amount: 2400000, closeDate: '2024-03-08', staff: '田村 正樹', nextAction: '更新見積の提出', notes: '' },
  { id: 7, customerId: 8, title: '追加ライセンス', product: 'ライセンス', stage: '提案', probability: 50, amount: 1800000, closeDate: '2024-02-29', staff: '鈴木 一郎', nextAction: '見積の提出', notes: '' },
  { id: 8, customerId: 10, title: '受発注管理の導入', product: 'ライセンス', stage: '初回商談', probability: 20, amount: 4000000, closeDate: '2024-06-30', staff: '田村 正樹', nextAction: '提案内容のすり合わせ', notes: '' },
  { id: 9, customerId: 7, title: '予約管理の導入', product: '導入支援', stage: 'ヒアリング', probability: 30, amount: 900000, closeDate: '2024-04-30', staff: '佐藤 花子', nextAction: '院内検討の結果確認', notes: '' },
  { id: 10, customerId: 4, title: '保守契約の延長', product: '保守', stage: '受注', probability: 100, amount: 1200000, closeDate: '2024-03-04', staff: '田村 正樹', nextAction: '', notes: '' },
  { id: 11, customerId: 8, title: '物流拠点への展開', product: '導入支援', stage: '受注', probability: 100, amount: 3600000, closeDate: '2024-02-15', staff: '鈴木 一郎', nextAction: '', notes: '' },
  { id: 13, customerId: 1, title: '業務フローの事前調査', product: '導入支援', stage: '受注', probability: 100, amount: 800000, closeDate: '2024-03-06', staff: '佐藤 花子', nextAction: '', notes: '本導入の前段階' },
  { id: 12, customerId: 9, title: '次年度の利用', product: 'ライセンス', stage: '失注', probability: 0, amount: 800000, closeDate: '2024-01-31', staff: '田村 正樹', nextAction: '', notes: '予算削減のため' }
];

export const initialActivities: Activity[] = [
  { id: 1, customerId: 1, date: '2024-03-05', time: '15:00', type: '会議', staff: '佐藤 花子', subject: '要件定義の打合せ', summary: '業務フローとシステム要件を整理。カスタマイズ範囲を決定。予算承認済み。', nextAction: '提案書の作成' },
  { id: 2, customerId: 4, date: '2024-03-05', time: '16:45', type: '電話', staff: '田村 正樹', subject: '契約条件の確認', summary: '追加モジュールの価格と導入スケジュールを確認。', nextAction: '契約書の準備' },
  { id: 3, customerId: 2, date: '2024-03-08', time: '10:15', type: 'メール', staff: '鈴木 一郎', subject: '多言語対応についての質問', summary: '中国語・韓国語・英語対応の範囲について質問を受けた。', nextAction: '多言語対応デモの準備' },
  { id: 4, customerId: 1, date: '2024-03-10', time: '14:30', type: '電話', staff: '佐藤 花子', subject: '提案書の内容確認', summary: '技術仕様を確認。セキュリティ機能の追加要望あり。', nextAction: 'セキュリティ仕様書の作成' },
  { id: 5, customerId: 5, date: '2024-03-11', time: '09:30', type: 'メール', staff: '鈴木 一郎', subject: 'セキュリティ監査の状況', summary: '第三者監査の結果を受領。追加要件について相談したいとのこと。', nextAction: '要件書の更新' },
  { id: 6, customerId: 3, date: '2024-03-12', time: '11:00', type: '訪問', staff: '佐藤 花子', subject: '初回ヒアリング', summary: '現在の課題を確認。予算は限られている。', nextAction: 'デモ環境の準備' },
  { id: 7, customerId: 3, date: '2024-03-14', time: '10:00', type: 'メール', staff: '佐藤 花子', subject: 'デモ日程の連絡', summary: '3/18 11:00 で確定。', nextAction: 'デモ準備' },
  { id: 8, customerId: 1, date: '2024-03-14', time: '13:30', type: '電話', staff: '佐藤 花子', subject: '提案書の送付連絡', summary: '提案書を送付。3/15 の訪問で説明する。', nextAction: '訪問' },
  { id: 9, customerId: 4, date: '2024-03-14', time: '15:30', type: '電話', staff: '田村 正樹', subject: '導入後の状況確認', summary: '順調に稼働中。追加の要望なし。', nextAction: '' },
  { id: 10, customerId: 6, date: '2024-02-20', time: '14:00', type: '訪問', staff: '田村 正樹', subject: '定例訪問', summary: '利用状況を確認。来期の契約更新の話が出た。', nextAction: '更新見積の作成' },
  { id: 11, customerId: 7, date: '2024-02-26', time: '16:00', type: '電話', staff: '佐藤 花子', subject: '資料送付後の確認', summary: '院内で検討中。3月中旬に改めて連絡する約束。', nextAction: '再連絡' },
  { id: 12, customerId: 8, date: '2024-02-09', time: '13:00', type: '会議', staff: '鈴木 一郎', subject: '四半期の定例会', summary: '利用部署の拡大を検討中。', nextAction: '追加ライセンスの見積' },
  { id: 13, customerId: 9, date: '2023-12-12', time: '11:00', type: '電話', staff: '田村 正樹', subject: '利用終了の連絡', summary: '年度末で利用終了とのこと。', nextAction: '' },
  { id: 14, customerId: 10, date: '2024-03-01', time: '10:00', type: '訪問', staff: '田村 正樹', subject: '初回訪問', summary: '受発注管理の課題を確認。', nextAction: '提案内容の検討' },
  { id: 15, customerId: 2, date: '2024-02-22', time: '15:00', type: '会議', staff: '鈴木 一郎', subject: '初回商談', summary: '海外拠点の業務を確認。', nextAction: '多言語対応の資料送付' },
  { id: 17, customerId: 1, date: '2024-03-15', time: '09:30', type: 'メール', staff: '佐藤 花子', subject: '訪問時間の確認', summary: '本日14:00の訪問を確認。鈴木副部長も同席。', nextAction: '訪問' },
  { id: 16, customerId: 5, date: '2024-02-28', time: '10:00', type: 'オンライン', staff: '鈴木 一郎', subject: '技術検証の打合せ', summary: '検証環境の準備について確認。', nextAction: '監査結果の共有を依頼' }
];

export const initialTasks: Task[] = [
  { id: 1, title: 'セキュリティ仕様書の作成', customerId: 1, staff: '佐藤 花子', priority: '高', status: '進行中', dueDate: '2024-03-15', completedDate: null, notes: '' },
  { id: 2, title: '多言語対応デモの準備', customerId: 2, staff: '鈴木 一郎', priority: '中', status: '未着手', dueDate: '2024-03-19', completedDate: null, notes: '' },
  { id: 3, title: '契約書の準備', customerId: 4, staff: '田村 正樹', priority: '高', status: '進行中', dueDate: '2024-03-12', completedDate: null, notes: '' },
  { id: 4, title: 'デモ環境の準備', customerId: 3, staff: '佐藤 花子', priority: '中', status: '未着手', dueDate: '2024-03-18', completedDate: null, notes: '' },
  { id: 5, title: 'セキュリティ要件書の更新', customerId: 5, staff: '鈴木 一郎', priority: '高', status: '進行中', dueDate: '2024-03-13', completedDate: null, notes: '' },
  { id: 6, title: '更新見積の作成', customerId: 6, staff: '田村 正樹', priority: '高', status: '未着手', dueDate: '2024-03-01', completedDate: null, notes: '' },
  { id: 7, title: '追加ライセンスの見積', customerId: 8, staff: '鈴木 一郎', priority: '中', status: '未着手', dueDate: '2024-02-23', completedDate: null, notes: '' },
  { id: 8, title: '月次売上の報告', customerId: null, staff: '佐藤 花子', priority: '中', status: '未着手', dueDate: '2024-03-29', completedDate: null, notes: '' },
  { id: 9, title: '新規問い合わせへの初回連絡', customerId: null, staff: '佐藤 花子', priority: '中', status: '完了', dueDate: '2024-03-13', completedDate: '2024-03-13', notes: '' },
  { id: 10, title: '院内検討の結果確認', customerId: 7, staff: '佐藤 花子', priority: '中', status: '未着手', dueDate: '2024-03-14', completedDate: null, notes: '' }
];

export const initialEvents: CalendarEvent[] = [
  { id: 1, date: '2024-03-15', start: '14:00', end: '16:00', type: '訪問', customerId: 1, staff: '佐藤 花子', title: '提案書の説明', place: '先方 本社', status: '予定' },
  { id: 2, date: '2024-03-18', start: '11:00', end: '12:30', type: 'デモ', customerId: 3, staff: '佐藤 花子', title: 'デモ', place: '先方 事務所', status: '予定' },
  { id: 3, date: '2024-03-19', start: '10:00', end: '11:30', type: '会議', customerId: 2, staff: '鈴木 一郎', title: '多言語対応の説明', place: 'オンライン', status: '予定' },
  { id: 4, date: '2024-03-14', start: '15:30', end: '16:00', type: '電話', customerId: 4, staff: '田村 正樹', title: '導入後の状況確認', place: '', status: '完了' },
  { id: 5, date: '2024-03-20', start: '13:00', end: '14:00', type: '会議', customerId: 5, staff: '鈴木 一郎', title: 'セキュリティ監査への回答', place: '先方 本社', status: '予定' },
  { id: 6, date: '2024-03-21', start: '10:00', end: '11:00', type: '訪問', customerId: 10, staff: '田村 正樹', title: '提案内容のすり合わせ', place: '先方 本社', status: '予定' },
  { id: 7, date: '2024-03-22', start: '15:00', end: '16:00', type: '会議', customerId: null, staff: '佐藤 花子', title: '営業定例', place: '社内 会議室A', status: '予定' },
  { id: 8, date: '2024-03-12', start: '11:00', end: '12:00', type: '訪問', customerId: 3, staff: '佐藤 花子', title: '初回ヒアリング', place: '先方 事務所', status: '完了' },
  { id: 9, date: '2024-03-05', start: '15:00', end: '16:30', type: '会議', customerId: 1, staff: '佐藤 花子', title: '要件定義', place: '先方 本社', status: '完了' },
  { id: 10, date: '2024-03-26', start: '14:00', end: '15:00', type: '訪問', customerId: 4, staff: '田村 正樹', title: '契約書の取り交わし', place: '先方 工場', status: '予定' },
  { id: 11, date: '2024-03-08', start: '17:00', end: '18:00', type: 'その他', customerId: null, staff: '鈴木 一郎', title: '製品勉強会', place: '社内', status: '中止' },
  { id: 12, date: '2024-04-02', start: '10:00', end: '11:00', type: '会議', customerId: 2, staff: '鈴木 一郎', title: '要件定義', place: 'オンライン', status: '予定' }
];

// ---------- 日付 ----------

const toUtc = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const addDays = (date: string, days: number) =>
  new Date(toUtc(date) + days * 86400000).toISOString().slice(0, 10);

// b − a の日数
export const daysBetween = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / 86400000);

export const shortDate = (d: string | null | undefined) => (d ? d.slice(5).replace('-', '/') : '—');

const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
export const weekdayOf = (date: string) => weekdays[new Date(toUtc(date)).getUTCDay()];

export const yen = (n: number) => `¥${n.toLocaleString()}`;
export const pct = (part: number, whole: number) => `${whole > 0 ? ((part / whole) * 100).toFixed(1) : '0.0'}%`;

// ---------- 判定 ----------

export const isOpenDeal = (d: Deal) => openStages.includes(d.stage);
export const isOverdueDeal = (d: Deal) => isOpenDeal(d) && d.closeDate < BASE_DATE;
export const isOverdueTask = (t: Task) => t.status !== '完了' && t.dueDate < BASE_DATE;

export const lastContactOf = (customerId: number, activities: Activity[]) =>
  activities.filter(a => a.customerId === customerId).map(a => a.date).sort().pop() || null;

export const nextEventOf = (customerId: number, events: CalendarEvent[]) =>
  events
    .filter(e => e.customerId === customerId && e.status === '予定' && e.date >= BASE_DATE)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0] || null;

export interface FollowStatus {
  customer: Customer;
  lastContact: string | null;
  daysSince: number | null;
  nextEvent: CalendarEvent | null;
  needsFollow: boolean;
}

// フォロー切れ：休眠以外で、最終接触から FOLLOW_DAYS 日以上たち、今後の予定がない
export function followStatus(customer: Customer, activities: Activity[], events: CalendarEvent[]): FollowStatus {
  const lastContact = lastContactOf(customer.id, activities);
  const daysSince = lastContact ? daysBetween(lastContact, BASE_DATE) : null;
  const nextEvent = nextEventOf(customer.id, events);
  const needsFollow = customer.status !== '休眠' && !nextEvent && (daysSince === null || daysSince >= FOLLOW_DAYS);
  return { customer, lastContact, daysSince, nextEvent, needsFollow };
}

// ---------- 集計用の明細（1行＝1件の受注） ----------

export interface Fact {
  month: string;
  customer: string;
  industry: string;
  staff: string;
  product: string;
  kind: string; // 新規 / 既存
  amount: number;
}

export const months = ['2023-10', '2023-11', '2023-12', '2024-01', '2024-02', '2024-03'];

interface OrderRecord {
  month: string;
  customerId: number;
  product: string;
  staff: string;
  amount: number;
}

// 過去の受注（案件一覧より前のもの）
const pastOrders: OrderRecord[] = [
  { month: '2023-10', customerId: 8, product: 'ライセンス', staff: '鈴木 一郎', amount: 6000000 },
  { month: '2023-10', customerId: 8, product: '導入支援', staff: '鈴木 一郎', amount: 1500000 },
  { month: '2023-11', customerId: 6, product: '追加モジュール', staff: '田村 正樹', amount: 1200000 },
  { month: '2023-12', customerId: 4, product: 'ライセンス', staff: '田村 正樹', amount: 2000000 },
  { month: '2024-01', customerId: 6, product: '導入支援', staff: '田村 正樹', amount: 600000 },
  { month: '2024-01', customerId: 4, product: '導入支援', staff: '田村 正樹', amount: 900000 }
];

// 毎月の保守料（契約開始月から。さくら教育は 2023-12 まで）
const maintenance: { customerId: number; staff: string; amount: number; from: string; to: string }[] = [
  { customerId: 9, staff: '田村 正樹', amount: 80000, from: '2023-10', to: '2023-12' },
  { customerId: 6, staff: '田村 正樹', amount: 100000, from: '2023-12', to: '2024-03' },
  { customerId: 8, staff: '鈴木 一郎', amount: 300000, from: '2023-11', to: '2024-03' },
  { customerId: 4, staff: '田村 正樹', amount: 150000, from: '2024-01', to: '2024-03' }
];

export function buildFacts(customers: Customer[], deals: Deal[]): Fact[] {
  const records: OrderRecord[] = [...pastOrders];
  for (const m of maintenance) {
    for (const month of months) {
      if (month >= m.from && month <= m.to) {
        records.push({ month, customerId: m.customerId, product: '保守', staff: m.staff, amount: m.amount });
      }
    }
  }
  for (const d of deals) {
    if (d.stage === '受注') {
      records.push({ month: d.closeDate.slice(0, 7), customerId: d.customerId, product: d.product, staff: d.staff, amount: d.amount });
    }
  }
  records.sort((a, b) => a.month.localeCompare(b.month));

  // その顧客の最初の受注月を「新規」、それより後を「既存」とする
  const firstMonth = new Map<number, string>();
  for (const r of records) {
    if (!firstMonth.has(r.customerId)) firstMonth.set(r.customerId, r.month);
  }

  return records.map(r => {
    const c = customers.find(x => x.id === r.customerId);
    return {
      month: r.month,
      customer: c?.name || '（削除済み）',
      industry: c?.industry || '',
      staff: r.staff,
      product: r.product,
      kind: firstMonth.get(r.customerId) === r.month ? '新規' : '既存',
      amount: r.amount
    };
  });
}

export const industries = ['IT・ソフトウェア', '製造業', '金融・保険', '商社・貿易', 'デザイン・広告', '建設・不動産', '医療・福祉', '運輸・物流', '教育', 'その他'];
export const companySizes = ['50名未満', '50〜99名', '100〜499名', '500名以上'];
