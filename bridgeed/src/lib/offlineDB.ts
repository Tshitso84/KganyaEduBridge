import Dexie, { Table } from 'dexie';
import type { School, User, Resource, TutoringSession, SessionLog } from './supabase';

export class KganyaOfflineDB extends Dexie {
  schools!: Table<School, string>;
  users!: Table<User, string>;
  resources!: Table<Resource, string>;
  sessions!: Table<TutoringSession, string>;
  sessionLogs!: Table<SessionLog, string>;
  pendingSync!: Table<{ id: string; table: string; operation: 'create' | 'update' | 'delete'; data: unknown; timestamp: number }, string>;

  constructor() {
    super('KganyaOffline');
    this.version(1).stores({
      schools: 'id, slug, type, region, province',
      users: 'id, email, school_id, role',
      resources: 'id, school_id, subject, grade, type, is_shared',
      sessions: 'id, tutor_id, learner_id, school_id, scheduled_at, status',
      sessionLogs: 'id, session_id, tutor_id, date',
      pendingSync: 'id, table, timestamp'
    });
  }
}

export const db = new KganyaOfflineDB();

export async function syncToServer() {
  const pending = await db.pendingSync.toArray();
  
  for (const item of pending) {
    try {
      // Process sync based on operation type
      console.log(`Syncing ${item.operation} on ${item.table}:`, item.data);
      await db.pendingSync.delete(item.id);
    } catch (error) {
      console.error('Sync failed for item:', item.id, error);
    }
  }
}

export async function queueForSync(table: string, operation: 'create' | 'update' | 'delete', data: unknown) {
  await db.pendingSync.add({
    id: crypto.randomUUID(),
    table,
    operation,
    data,
    timestamp: Date.now()
  });
}