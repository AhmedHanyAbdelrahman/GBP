import { enqueueJob, getPendingJobs, updateJobStatus, completeJob } from './queue';
import { getHandler, noopHandler, validateJobPacket } from './tasks';
import { JobPacket, JobType, Priority } from './types';

// Process all pending jobs for a given client
export async function processClientQueue(clientId: string): Promise<void> {
  const pending = getPendingJobs(clientId);
  if (pending.length === 0) {
    console.log(`[dispatch] No pending jobs for client: ${clientId}`);
    return;
  }

  console.log(`[dispatch] Processing ${pending.length} pending jobs for client: ${clientId}`);
  for (const job of pending) {
    await dispatchJob(clientId, job);
  }
}

// Dispatch a single job to its registered handler
export async function dispatchJob(clientId: string, job: JobPacket): Promise<string> {
  if (!validateJobPacket(job)) {
    const jobId = (job as unknown as Record<string, unknown>).job_id as string | undefined;
    console.error(`[dispatch] Invalid job packet: ${JSON.stringify(job)}`);
    if (jobId) updateJobStatus(clientId, jobId, 'failed');
    return 'Invalid job packet structure.';
  }

  // Jobs requiring approval pause here — they need a human to approve via /approvals API
  if (job.approval_required) {
    console.log(`[dispatch] Job ${job.job_id} requires approval. Holding.`);
    updateJobStatus(clientId, job.job_id, 'awaiting_approval');
    return `Job ${job.job_id} held pending approval.`;
  }

  updateJobStatus(clientId, job.job_id, 'processing');

  const handler = getHandler(job.job_type) ?? noopHandler;

  try {
    const result = await handler(job);
    completeJob(clientId, job.job_id);
    console.log(`[dispatch] Job ${job.job_id} (${job.job_type}) completed: ${result}`);
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    updateJobStatus(clientId, job.job_id, 'failed');
    console.error(`[dispatch] Job ${job.job_id} failed: ${message}`);
    return `Job failed: ${message}`;
  }
}

// Convenience re-export so callers can import dispatch.ts as one-stop shop
export { enqueueJob };
export type { JobType, Priority };
