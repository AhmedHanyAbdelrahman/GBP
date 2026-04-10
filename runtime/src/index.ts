import express, { Request, Response } from 'express';
import { enqueueJob, getPendingJobs, getAllJobs, getJob, updateJobStatus } from './queue';
import { createApproval, getApproval, getPendingApprovals, getAllApprovals, reviewApproval } from './approvals';
import { processClientQueue } from './dispatch';
import { generateMonthlyReport } from './reports';
import { validateJobPacket } from './tasks';
import { JobType, Priority } from './types';

const app = express();
app.use(express.json());

const PORT = parseInt(process.env.PORT ?? '3000', 10);

// ─── Health ────────────────────────────────────────────────────────────────

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'gbp-runtime',
    timestamp: new Date().toISOString(),
  });
});

// ─── Jobs ──────────────────────────────────────────────────────────────────

// POST /jobs/:clientId — enqueue a new job
app.post('/jobs/:clientId', (req: Request, res: Response) => {
  const { clientId } = req.params;
  const body = req.body as Record<string, unknown>;

  if (!body.job_type || !body.source_agent || !body.target_agent) {
    res.status(400).json({ error: 'Missing required fields: job_type, source_agent, target_agent' });
    return;
  }

  const job = enqueueJob(
    clientId,
    body.source_agent as string,
    body.target_agent as string,
    body.job_type as JobType,
    (body.priority as Priority) ?? 'medium',
    (body.payload as Record<string, unknown>) ?? {},
    (body.approval_required as boolean) ?? false
  );

  res.status(201).json(job);
});

// GET /jobs/:clientId — list all jobs (pending by default, ?all=true for all)
app.get('/jobs/:clientId', (req: Request, res: Response) => {
  const { clientId } = req.params;
  const jobs = req.query.all === 'true' ? getAllJobs(clientId) : getPendingJobs(clientId);
  res.json(jobs);
});

// GET /jobs/:clientId/:jobId — get a single job
app.get('/jobs/:clientId/:jobId', (req: Request, res: Response) => {
  const { clientId, jobId } = req.params;
  const job = getJob(clientId, jobId);
  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }
  res.json(job);
});

// POST /jobs/:clientId/process — process the pending queue
app.post('/jobs/:clientId/process', async (req: Request, res: Response) => {
  const { clientId } = req.params;
  await processClientQueue(clientId);
  res.json({ message: `Queue processed for client: ${clientId}` });
});

// ─── Approvals ─────────────────────────────────────────────────────────────

// POST /approvals/:clientId — create an approval request
app.post('/approvals/:clientId', (req: Request, res: Response) => {
  const { clientId } = req.params;
  const { requested_by, changes, job_id } = req.body as Record<string, unknown>;

  if (!requested_by || !changes) {
    res.status(400).json({ error: 'Missing required fields: requested_by, changes' });
    return;
  }

  const packet = createApproval(
    clientId,
    requested_by as string,
    changes as Parameters<typeof createApproval>[2],
    job_id as string | undefined
  );
  res.status(201).json(packet);
});

// GET /approvals/:clientId — list pending approvals (or ?all=true for all)
app.get('/approvals/:clientId', (req: Request, res: Response) => {
  const { clientId } = req.params;
  const approvals = req.query.all === 'true' ? getAllApprovals(clientId) : getPendingApprovals(clientId);
  res.json(approvals);
});

// GET /approvals/:clientId/:approvalId — get a single approval
app.get('/approvals/:clientId/:approvalId', (req: Request, res: Response) => {
  const { clientId, approvalId } = req.params;
  const packet = getApproval(clientId, approvalId);
  if (!packet) {
    res.status(404).json({ error: 'Approval not found' });
    return;
  }
  res.json(packet);
});

// PATCH /approvals/:clientId/:approvalId — approve or reject
app.patch('/approvals/:clientId/:approvalId', (req: Request, res: Response) => {
  const { clientId, approvalId } = req.params;
  const { status, reviewed_by, notes } = req.body as Record<string, unknown>;

  if (status !== 'approved' && status !== 'rejected') {
    res.status(400).json({ error: 'status must be "approved" or "rejected"' });
    return;
  }

  const updated = reviewApproval(
    clientId,
    approvalId,
    status,
    (reviewed_by as string) ?? 'human',
    notes as string | undefined
  );

  if (!updated) {
    res.status(404).json({ error: 'Approval not found' });
    return;
  }

  // If approved and linked to a job, advance job status to approved_for_publish
  if (status === 'approved' && updated.job_id) {
    updateJobStatus(clientId, updated.job_id, 'approved_for_publish');
  }

  res.json(updated);
});

// ─── Reports ───────────────────────────────────────────────────────────────

// GET /reports/:clientId/:year/:month — generate a monthly report
app.get('/reports/:clientId/:year/:month', (req: Request, res: Response) => {
  const { clientId, year, month } = req.params;
  const report = generateMonthlyReport(clientId, parseInt(year, 10), parseInt(month, 10));
  res.json(report);
});

// ─── Start ─────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`[gbp-runtime] Server running on port ${PORT}`);
  console.log(`[gbp-runtime] Health: http://localhost:${PORT}/health`);
  console.log(`[gbp-runtime] Jobs:   POST http://localhost:${PORT}/jobs/:clientId`);
  console.log(`[gbp-runtime] Queue:  POST http://localhost:${PORT}/jobs/:clientId/process`);
});

export default app;
