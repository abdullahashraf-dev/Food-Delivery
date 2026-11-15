export type TransactionReportRow = {
  orderId: number;
  restaurantId: number;
  customerId: number;
  status: string | null;
  totalAmount: string | null;
  serviceFees: string;
  placedAt: Date | null;
  createdAt: Date;
  cancelledAt: Date | null;
};

export type OrderTotalsAggregateRaw = {
  count: string;
  amount: string;
};

export type DailyReportQuery = {
  /** UTC calendar day YYYY-MM-DD; defaults to today UTC. */
  date?: string;
};

export type MonthlyReportQuery = {
  /** UTC calendar month YYYY-MM; defaults to current month UTC. */
  month?: string;
};

export type TransactionReportResult = {
  filename: string;
  csv: string;
};
