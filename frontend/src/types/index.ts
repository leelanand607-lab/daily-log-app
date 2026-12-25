export type DataType = 'BOOLEAN' | 'TEXT' | 'NUMBER' | 'DURATION' | 'TIME';

export interface User {
  uid: number;
  uname: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LogType {
  logTypeId: number;
  description: string;
  dataType: DataType;
  isDefault: boolean;
}

export interface LogItem {
  logId: number;
  logTypeId: number;
  description: string;
  dataType: DataType;
  value: string | null;
  time: string;
}

export interface PlannerItem {
  planId: number;
  logTypeId: number;
  description: string;
  dataType: DataType;
  isDefault: boolean;
  planDate: string;
  status: 'DONE' | 'NOT_DONE';
  logItem: LogItem | null;
}

export interface SummaryMetrics {
  completionRate: number;
  loggedToday: number;
  notDoneToday: number;
  totalLogsInRange: number;
}

export interface DailyBarPoint {
  date: string;
  doneCount: number;
  notDoneCount: number;
}

export interface PieSlice {
  name: string;
  value: number;
  unlogged: boolean;
}

export interface DashboardResponse {
  summary: SummaryMetrics;
  barChart: DailyBarPoint[];
  pieChart: PieSlice[];
  recentLogs: LogItem[];
}
