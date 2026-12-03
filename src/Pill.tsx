// 区分・状態の色分け
const colors: { [label: string]: string } = {
  // 顧客の状態
  見込み: 'orange',
  商談中: 'blue',
  契約中: 'green',
  休眠: 'gray',
  // 案件のステージ
  初回商談: 'blue',
  ヒアリング: 'blue',
  提案: 'blue',
  見積提出: 'purple',
  交渉: 'purple',
  受注: 'green',
  失注: 'gray',
  // タスク
  未着手: 'orange',
  進行中: 'blue',
  完了: 'green',
  高: 'red',
  // 予定
  予定: 'blue',
  中止: 'gray',
  // 注意
  期限切れ: 'red',
  フォロー切れ: 'red',
  予定日超過: 'red'
};

export default function Pill({ label }: { label: string }) {
  return <span className={`pill pill-${colors[label] || 'gray'}`}>{label}</span>;
}
