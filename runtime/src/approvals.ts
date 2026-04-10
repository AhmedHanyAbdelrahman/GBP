import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ApprovalPacket, ApprovalChange, ApprovalStatus } from './types';

const PROJECT_ROOT = path.resolve(__dirname, '../../');

function approvalsPath(clientId: string): string {
  return path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'approvals.json');
}

function readApprovals(clientId: string): ApprovalPacket[] {
  const filePath = approvalsPath(clientId);
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  if (!raw || raw === '[]') return [];
  return JSON.parse(raw) as ApprovalPacket[];
}

function writeApprovals(clientId: string, approvals: ApprovalPacket[]): void {
  fs.mkdirSync(path.dirname(approvalsPath(clientId)), { recursive: true });
  fs.writeFileSync(approvalsPath(clientId), JSON.stringify(approvals, null, 2), 'utf-8');
}

export function createApproval(
  clientId: string,
  requestedBy: string,
  changes: ApprovalChange[],
  jobId?: string
): ApprovalPacket {
  const packet: ApprovalPacket = {
    approval_id: `appr_${Date.now()}_${uuidv4().slice(0, 8)}`,
    client_id: clientId,
    requested_by: requestedBy,
    job_id: jobId,
    changes,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  const all = readApprovals(clientId);
  all.push(packet);
  writeApprovals(clientId, all);
  return packet;
}

export function getApproval(clientId: string, approvalId: string): ApprovalPacket | null {
  return readApprovals(clientId).find(a => a.approval_id === approvalId) ?? null;
}

export function getPendingApprovals(clientId: string): ApprovalPacket[] {
  return readApprovals(clientId).filter(a => a.status === 'pending');
}

export function getAllApprovals(clientId: string): ApprovalPacket[] {
  return readApprovals(clientId);
}

export function reviewApproval(
  clientId: string,
  approvalId: string,
  decision: ApprovalStatus,
  reviewedBy: string,
  notes?: string
): ApprovalPacket | null {
  if (decision === 'pending') return null;

  const all = readApprovals(clientId);
  const idx = all.findIndex(a => a.approval_id === approvalId);
  if (idx === -1) return null;

  all[idx] = {
    ...all[idx],
    status: decision,
    reviewed_at: new Date().toISOString(),
    reviewed_by: reviewedBy,
    notes,
  };
  writeApprovals(clientId, all);
  return all[idx];
}

export function isApproved(clientId: string, approvalId: string): boolean {
  const packet = getApproval(clientId, approvalId);
  return packet?.status === 'approved';
}
