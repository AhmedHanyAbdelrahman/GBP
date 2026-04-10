import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { JobPacket, JobStatus, JobType, Priority } from './types';

// Resolve client paths relative to the project root (one level up from runtime/)
const PROJECT_ROOT = path.resolve(__dirname, '../../');

function inboxPath(clientId: string): string {
  return path.join(PROJECT_ROOT, 'clients', clientId, 'tasks', 'inbox.json');
}

function completedPath(clientId: string): string {
  return path.join(PROJECT_ROOT, 'clients', clientId, 'tasks', 'completed.json');
}

function readJsonArray<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8').trim();
  if (!raw || raw === '[]') return [];
  return JSON.parse(raw) as T[];
}

function writeJsonArray<T>(filePath: string, data: T[]): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export function enqueueJob(
  clientId: string,
  sourceAgent: string,
  targetAgent: string,
  jobType: JobType,
  priority: Priority,
  payload: Record<string, unknown>,
  approvalRequired: boolean
): JobPacket {
  const job: JobPacket = {
    job_id: `job_${Date.now()}_${uuidv4().slice(0, 8)}`,
    client_id: clientId,
    source_agent: sourceAgent,
    target_agent: targetAgent,
    job_type: jobType,
    priority,
    payload,
    approval_required: approvalRequired,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  const inbox = readJsonArray<JobPacket>(inboxPath(clientId));
  inbox.push(job);
  writeJsonArray(inboxPath(clientId), inbox);
  return job;
}

export function getPendingJobs(clientId: string): JobPacket[] {
  return readJsonArray<JobPacket>(inboxPath(clientId)).filter(j => j.status === 'pending');
}

export function getAllJobs(clientId: string): JobPacket[] {
  return readJsonArray<JobPacket>(inboxPath(clientId));
}

export function getJob(clientId: string, jobId: string): JobPacket | null {
  const inbox = readJsonArray<JobPacket>(inboxPath(clientId));
  return inbox.find(j => j.job_id === jobId) ?? null;
}

export function updateJobStatus(
  clientId: string,
  jobId: string,
  status: JobStatus,
  updates?: Partial<JobPacket>
): JobPacket | null {
  const inbox = readJsonArray<JobPacket>(inboxPath(clientId));
  const idx = inbox.findIndex(j => j.job_id === jobId);
  if (idx === -1) return null;

  inbox[idx] = {
    ...inbox[idx],
    ...updates,
    status,
    updated_at: new Date().toISOString(),
  };
  writeJsonArray(inboxPath(clientId), inbox);
  return inbox[idx];
}

export function completeJob(clientId: string, jobId: string): void {
  const inbox = readJsonArray<JobPacket>(inboxPath(clientId));
  const job = inbox.find(j => j.job_id === jobId);
  if (!job) return;

  const completedJob = { ...job, status: 'completed' as JobStatus, updated_at: new Date().toISOString() };

  // Update status in inbox
  const updatedInbox = inbox.map(j => j.job_id === jobId ? completedJob : j);
  writeJsonArray(inboxPath(clientId), updatedInbox);

  // Append to completed log
  const completed = readJsonArray<JobPacket>(completedPath(clientId));
  completed.push(completedJob);
  writeJsonArray(completedPath(clientId), completed);
}
