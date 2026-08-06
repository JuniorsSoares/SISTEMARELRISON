import { CommissionRecord } from '../types';
import { INITIAL_SAMPLE_DATA } from '../utils/formatters';
import { supabase } from './supabase';

const DB_NAME = 'SistemaComissoesDB';
const DB_VERSION = 1;
const STORE_NAME = 'comissoes';
const LOCAL_STORAGE_KEY = 'sistema_comissoes_records_v1';
const INITIALIZED_KEY = 'sistema_comissoes_initialized_v1';

// Open IndexedDB
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB não suportado neste navegador'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.warn('Erro ao abrir IndexedDB, usando LocalStorage como fallback');
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('date', 'date', { unique: false });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('status', 'status', { unique: false });
      }
    };
  });
};

// Sync backup in LocalStorage for redundancy
const syncToLocalStorage = (data: CommissionRecord[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Falha ao salvar no LocalStorage', e);
  }
};

const getFromLocalStorage = (): CommissionRecord[] | null => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Falha ao ler do LocalStorage', e);
  }
  return null;
};

// Database Methods
export const dbService = {
  // Load all records from Supabase, IndexedDB, or LocalStorage
  async getAll(): Promise<CommissionRecord[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('commissions')
        .select('*')
        .order('date', { ascending: false });

      if (error) {
        console.error('Erro ao buscar dados do Supabase:', error);
      } else if (data) {
        // Mapear saleValue para o tipo numérico caso venha diferente do BD
        const records = data.map(r => ({
          ...r,
          saleValue: Number(r.saleValue || 0),
          commissionRate: Number(r.commissionRate || 0),
          commissionValue: Number(r.commissionValue || 0)
        })) as CommissionRecord[];
        
        syncToLocalStorage(records);
        return records;
      }
    }

    // Fallback para armazenamento local
    try {
      const db = await openDB();
      return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
          let records = request.result as CommissionRecord[];
          const isInitialized = localStorage.getItem(INITIALIZED_KEY);

          if (!records || records.length === 0) {
            const localRecords = getFromLocalStorage();
            if (localRecords && localRecords.length > 0) {
              records = localRecords;
              this.saveAll(records);
            } else if (!isInitialized) {
              records = INITIAL_SAMPLE_DATA;
              localStorage.setItem(INITIALIZED_KEY, 'true');
              this.saveAll(records);
            } else {
              records = [];
            }
          } else {
            localStorage.setItem(INITIALIZED_KEY, 'true');
            syncToLocalStorage(records);
          }
          resolve(records);
        };

        request.onerror = () => {
          const fallback = getFromLocalStorage() || [];
          resolve(fallback);
        };
      });
    } catch (err) {
      console.warn('Fallback para LocalStorage ativado:', err);
      const fallback = getFromLocalStorage() || [];
      return fallback;
    }
  },

  // Save single record (insert or update)
  async save(record: CommissionRecord): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('commissions')
        .upsert(record);
      
      if (error) {
        console.error('Erro ao salvar no Supabase:', error);
      }
    }

    // Mantém também no armazenamento local como fallback/cache offline
    const records = await this.getAll();
    const existingIndex = records.findIndex((r) => r.id === record.id);
    let updatedRecords: CommissionRecord[];

    if (existingIndex >= 0) {
      updatedRecords = [...records];
      updatedRecords[existingIndex] = { ...record, updatedAt: new Date().toISOString() };
    } else {
      updatedRecords = [record, ...records];
    }

    syncToLocalStorage(updatedRecords);

    try {
      const db = await openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      await new Promise<void>((resolve, reject) => {
        const request = store.put(record);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('Erro ao salvar no IndexedDB:', e);
    }
  },

  // Save array of records
  async saveAll(records: CommissionRecord[]): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('commissions')
        .upsert(records);
      
      if (error) {
        console.error('Erro ao salvar todos no Supabase:', error);
      }
    }

    syncToLocalStorage(records);
    try {
      const db = await openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.clear();
      records.forEach((record) => store.put(record));
    } catch (e) {
      console.error('Erro ao salvar lista no IndexedDB:', e);
    }
  },

  // Delete single record
  async delete(id: string): Promise<CommissionRecord[]> {
    if (supabase) {
      const { error } = await supabase
        .from('commissions')
        .delete()
        .eq('id', id);
        
      if (error) {
        console.error('Erro ao excluir no Supabase:', error);
      }
    }

    const records = await this.getAll();
    const filtered = records.filter((r) => r.id !== id);
    syncToLocalStorage(filtered);

    try {
      const db = await openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      await new Promise<void>((resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('Erro ao deletar no IndexedDB:', e);
    }

    return filtered;
  },

  // Clear all data
  async clearAll(): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('commissions')
        .delete()
        .neq('id', '0'); // Gambiarra para deletar todos os registros de forma segura
      
      if (error) {
        console.error('Erro ao limpar Supabase:', error);
      }
    }

    localStorage.removeItem(LOCAL_STORAGE_KEY);
    try {
      const db = await openDB();
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      store.clear();
    } catch (e) {
      console.error('Erro ao limpar IndexedDB:', e);
    }
  },

  // Export records to JSON
  exportJSON(records: CommissionRecord[]): string {
    return JSON.stringify(records, null, 2);
  },

  // Export records to CSV
  exportCSV(records: CommissionRecord[]): string {
    const headers = ['ID', 'Data', 'Nome', 'Valor Venda', '% Comissão', 'Valor Comissão', 'Status', 'Observações'];
    const rows = records.map((r) => [
      r.id,
      r.date,
      `"${r.name.replace(/"/g, '""')}"`,
      r.saleValue.toFixed(2),
      r.commissionRate.toFixed(2),
      r.commissionValue.toFixed(2),
      r.status,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  },
};
