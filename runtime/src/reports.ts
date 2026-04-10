import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ChangeLogEntry, ApprovalPacket } from './types';

const PROJECT_ROOT = path.resolve(__dirname, '../../');

function readJsonArray<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  if (!raw || raw === '[]') return [];
  return JSON.parse(raw) as T[];
}

export interface MonthlyReport {
  client_id: string;
  period: string;
  total_jobs_completed: number;
  fields_changed: string[];
  pending_approvals: number;
  approved_changes: number;
  rejected_changes: number;
  generated_at: string;
}

export function generateMonthlyReport(clientId: string, year: number, month: number): MonthlyReport {
  const period = `${year}-${String(month).padStart(2, '0')}`;
  const monthStart = new Date(year, month - 1, 1).toISOString();
  const monthEnd = new Date(year, month, 1).toISOString();

  const changeLogFile = path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'change-log.json');
  const approvalsFile = path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'approvals.json');

  const entries = readJsonArray<ChangeLogEntry>(changeLogFile).filter(
    e => e.timestamp >= monthStart && e.timestamp < monthEnd
  );

  const approvals = readJsonArray<ApprovalPacket>(approvalsFile).filter(
    a => a.created_at >= monthStart && a.created_at < monthEnd
  );

  const allFields = entries.flatMap(e => e.fields_changed);
  const uniqueFields = [...new Set(allFields)];

  return {
    client_id: clientId,
    period,
    total_jobs_completed: entries.length,
    fields_changed: uniqueFields,
    pending_approvals: approvals.filter(a => a.status === 'pending').length,
    approved_changes: approvals.filter(a => a.status === 'approved').length,
    rejected_changes: approvals.filter(a => a.status === 'rejected').length,
    generated_at: new Date().toISOString(),
  };
}

export function logChange(
  clientId: string,
  jobId: string,
  agent: string,
  action: string,
  fieldsChanged: string[],
  approvalId?: string
): ChangeLogEntry {
  const entry: ChangeLogEntry = {
    entry_id: `log_${Date.now()}_${uuidv4().slice(0, 8)}`,
    client_id: clientId,
    job_id: jobId,
    approval_id: approvalId,
    agent,
    action,
    fields_changed: fieldsChanged,
    timestamp: new Date().toISOString(),
  };

  const logFile = path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'change-log.json');
  const entries = readJsonArray<ChangeLogEntry>(logFile);
  entries.push(entry);
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  fs.writeFileSync(logFile, JSON.stringify(entries, null, 2), 'utf-8');
  return entry;
}
