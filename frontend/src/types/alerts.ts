export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  createdAt: string;
  read: boolean;
}

export interface AlertsData {
  unreadCount: number;
  items: AlertItem[];
}
