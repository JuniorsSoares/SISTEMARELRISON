export type CommissionStatus = 'pending' | 'paid' | 'cancelled';

export interface CommissionRecord {
  id: string;
  date: string; // YYYY-MM-DD
  name: string; // Nome do colaborador / vendedor / cliente
  saleValue: number; // Valor total da venda/transação
  commissionRate: number; // 10 ou 30 (10% ou 30%)
  commissionValue: number; // Valor calculado da comissão
  status: CommissionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FilterOptions {
  search: string;
  status: 'all' | CommissionStatus;
  dateRange: 'all' | 'today' | 'this_week' | 'this_month' | 'custom';
  startDate?: string;
  endDate?: string;
  sortBy: 'date_desc' | 'date_asc' | 'value_desc' | 'value_asc' | 'name';
}

export interface DatabaseStats {
  totalRecords: number;
  totalSales: number;
  totalCommission: number;
  pendingCommission: number;
  paidCommission: number;
  lastBackupDate?: string;
}

