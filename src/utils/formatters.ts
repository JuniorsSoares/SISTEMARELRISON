import { CommissionRecord } from '../types';

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  if (!year || !month || !day) return dateString;
  return `${day}/${month}/${year}`;
};

export const formatDateFull = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const getTodayDateString = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_SAMPLE_DATA: CommissionRecord[] = [
  {
    id: 'comm-1',
    date: getTodayDateString(),
    name: 'Carlos Eduardo Silva',
    saleValue: 15000.00,
    commissionRate: 10.0,
    commissionValue: 1500.00,
    status: 'pending',
    notes: 'Venda de equipamentos corporativos',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'comm-2',
    date: getTodayDateString(),
    name: 'Mariana Oliveira',
    saleValue: 8500.00,
    commissionRate: 30.0,
    commissionValue: 2550.00,
    status: 'paid',
    notes: 'Consultoria técnica bimestral',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'comm-3',
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    name: 'Roberto Santos',
    saleValue: 42000.00,
    commissionRate: 10.0,
    commissionValue: 4200.00,
    status: 'paid',
    notes: 'Contrato comercial fechado',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'comm-4',
    date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    name: 'Ana Paula Costa',
    saleValue: 1200.00,
    commissionRate: 30.0,
    commissionValue: 360.00,
    status: 'pending',
    notes: 'Serviço de alta rentabilidade',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
