import * as fs from 'fs';
import * as path from 'path';
import { JobPacket, JobType, ProfileState } from './types';

const PROJECT_ROOT = path.resolve(__dirname, '../../');

// Handler signature: receives a job, returns a summary string
export type JobHandler = (job: JobPacket) => Promise<string>;

// Registry maps job types to handler functions
const handlerRegistry = new Map<JobType, JobHandler>();

export function registerHandler(jobType: JobType, handler: JobHandler): void {
  handlerRegistry.set(jobType, handler);
}

export function getHandler(jobType: JobType): JobHandler | undefined {
  return handlerRegistry.get(jobType);
}

export function listRegisteredTypes(): JobType[] {
  return Array.from(handlerRegistry.keys());
}

// Default no-op handler for unimplemented job types
export const noopHandler: JobHandler = async (job: JobPacket): Promise<string> => {
  return `Job type "${job.job_type}" received but no handler registered. Job ID: ${job.job_id}`;
};

// Validate a job packet has all required fields
export function validateJobPacket(raw: unknown): raw is JobPacket {
  if (typeof raw !== 'object' || raw === null) return false;
  const j = raw as Record<string, unknown>;
  return (
    typeof j.job_id === 'string' &&
    typeof j.client_id === 'string' &&
    typeof j.source_agent === 'string' &&
    typeof j.target_agent === 'string' &&
    typeof j.job_type === 'string' &&
    typeof j.priority === 'string' &&
    typeof j.payload === 'object' &&
    typeof j.approval_required === 'boolean' &&
    typeof j.status === 'string' &&
    typeof j.created_at === 'string'
  );
}

// Check if a field is protected for a given client
export function isProtectedField(field: string, clientId: string): boolean {
  const statePath = path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'profile-state.json');
  if (!fs.existsSync(statePath)) return false;
  const state = JSON.parse(fs.readFileSync(statePath, 'utf-8')) as ProfileState;
  return state.protected_fields.includes(field);
}

// Read a client's profile state
export function getProfileState(clientId: string): ProfileState | null {
  const statePath = path.join(PROJECT_ROOT, 'clients', clientId, 'state', 'profile-state.json');
  if (!fs.existsSync(statePath)) return null;
  return JSON.parse(fs.readFileSync(statePath, 'utf-8')) as ProfileState;
}
