import { createServiceClient } from '@/lib/supabase/server';
import { AuditAction } from '@/types';

interface AuditLogData {
  userId?: string | null;
  action: AuditAction;
  tableName?: string;
  recordId?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export async function createAuditLog(data: AuditLogData): Promise<void> {
  try {
    const supabase = await createServiceClient();

    await supabase.from('audit_logs').insert({
      user_id: data.userId || null,
      action: data.action,
      table_name: data.tableName || null,
      record_id: data.recordId || null,
      old_values: data.oldValues || null,
      new_values: data.newValues || null,
      ip_address: data.ipAddress || null,
      user_agent: data.userAgent || null,
      metadata: data.metadata || {},
    });
  } catch (error) {
    // Log to console but don't throw - audit logging shouldn't break operations
    console.error('Failed to create audit log:', error);
  }
}

export function getClientInfo(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
             req.headers.get('x-real-ip') ||
             'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  return { ipAddress: ip, userAgent };
}
