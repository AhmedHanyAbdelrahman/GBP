// Shared TypeScript types derived from schemas/job-packet.json and schemas/approval-packet.json

export type JobType =
  | 'client_onboarding'
  | 'profile_audit'
  | 'profile_update'
  | 'description_refresh'
  | 'post_generation'
  | 'review_reply_batch'
  | 'monthly_report'
  | 'approval_request'
  | 'publish_request'
  | 'publish_result'
  | 'escalation';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type JobStatus =
  | 'pending'
  | 'processing'
  | 'awaiting_approval'
  | 'approved_for_publish'
  | 'published'
  | 'rejected'
  | 'failed'
  | 'completed';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface JobPacket {
  job_id: string;
  client_id: string;
  source_agent: string;
  target_agent: string;
  job_type: JobType;
  priority: Priority;
  payload: Record<string, unknown>;
  approval_required: boolean;
  status: JobStatus;
  created_at: string;
  updated_at?: string;
}

export interface ApprovalChange {
  field: string;
  current_value: unknown;
  proposed_value: unknown;
  risk_level: RiskLevel;
}

export interface ApprovalPacket {
  approval_id: string;
  client_id: string;
  requested_by: string;
  job_id?: string;
  changes: ApprovalChange[];
  status: ApprovalStatus;
  created_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  notes?: string;
}

export interface ChangeLogEntry {
  entry_id: string;
  client_id: string;
  job_id: string;
  approval_id?: string;
  agent: string;
  action: string;
  fields_changed: string[];
  timestamp: string;
}

export interface ProfileState {
  client_id: string;
  gbp_connected: boolean;
  approval_policy: 'tier_1' | 'tier_2' | 'tier_3';
  last_audit: string | null;
  protected_fields: string[];
}

export interface ResultPacket {
  job_id: string;
  client_id: string;
  handled_by: string;
  status: JobStatus;
  summary: string;
  artifacts: string[];
  next_action: string;
  updated_at: string;
}
