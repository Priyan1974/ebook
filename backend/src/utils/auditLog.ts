import { AuthRequest } from '../middleware/auth';
import { AuditLog } from '../models/AuditLog';
import { User } from '../models/User';

type TargetType = 'student' | 'book' | 'subscription' | 'settings' | 'auth' | 'system';

export async function logAudit(
  req: AuthRequest,
  action: string,
  targetType: TargetType,
  targetId?: string,
  targetName?: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    const admin = await User.findById(req.user!.id).select('name email').lean();
    await AuditLog.create({
      adminId: req.user!.id,
      adminEmail: admin?.email ?? 'unknown',
      adminName: admin?.name ?? 'Admin',
      action,
      targetType,
      targetId,
      targetName,
      details,
      ip: req.ip || req.socket?.remoteAddress,
    });
  } catch {
    // Never let audit logging break the main request
  }
}
