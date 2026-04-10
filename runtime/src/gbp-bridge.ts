/**
 * GBP MCP Bridge — stdin/stdout MCP server stub for Google Business Profile API.
 * Replace stub responses with real Google Business Profile API calls when credentials
 * are available.
 */
import * as readline from 'readline';

interface MCPRequest {
  jsonrpc: '2.0';
  id?: string | number;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

function send(response: MCPResponse): void {
  process.stdout.write(JSON.stringify(response) + '\n');
}

const TOOLS = [
  {
    name: 'gbp_get_profile',
    description: 'Retrieve the current Google Business Profile data for a client.',
    inputSchema: {
      type: 'object',
      properties: {
        client_id: { type: 'string', description: 'The client identifier' },
      },
      required: ['client_id'],
    },
  },
  {
    name: 'gbp_update_field',
    description: 'Update a single protected field on the Google Business Profile. Requires a valid approval_id.',
    inputSchema: {
      type: 'object',
      properties: {
        client_id: { type: 'string' },
        field: { type: 'string', description: 'Field name to update (e.g. business_description)' },
        value: { description: 'New value for the field' },
        approval_id: { type: 'string', description: 'Approval packet ID confirming this change' },
      },
      required: ['client_id', 'field', 'value', 'approval_id'],
    },
  },
  {
    name: 'gbp_create_post',
    description: 'Create a Google Business Profile post after approval.',
    inputSchema: {
      type: 'object',
      properties: {
        client_id: { type: 'string' },
        post_type: { type: 'string', enum: ['STANDARD', 'EVENT', 'OFFER'] },
        summary: { type: 'string', description: 'Post body text' },
        approval_id: { type: 'string' },
      },
      required: ['client_id', 'post_type', 'summary', 'approval_id'],
    },
  },
  {
    name: 'gbp_reply_to_review',
    description: 'Publish a reply to a customer review.',
    inputSchema: {
      type: 'object',
      properties: {
        client_id: { type: 'string' },
        review_id: { type: 'string' },
        reply_text: { type: 'string' },
        approval_id: { type: 'string' },
      },
      required: ['client_id', 'review_id', 'reply_text', 'approval_id'],
    },
  },
];

function handleRequest(req: MCPRequest): void {
  const id = req.id ?? null;

  if (req.method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'gbp-bridge', version: '0.1.0' },
      },
    });
    return;
  }

  if (req.method === 'notifications/initialized') {
    // Notification — no response needed
    return;
  }

  if (req.method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }

  if (req.method === 'tools/call') {
    const toolName = (req.params?.name) as string | undefined;
    const toolArgs = (req.params?.arguments ?? {}) as Record<string, unknown>;

    if (toolName === 'gbp_get_profile') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{
            type: 'text',
            text: JSON.stringify({
              stub: true,
              client_id: toolArgs.client_id,
              note: 'GBP API not connected. Replace this stub with a real Google API call.',
              profile: {
                name: 'Example Business (stub)',
                status: 'VERIFIED',
                categories: ['STUB_CATEGORY'],
                phone: '+1-555-000-0000',
                website: 'https://example.com',
              },
            }, null, 2),
          }],
        },
      });
      return;
    }

    if (['gbp_update_field', 'gbp_create_post', 'gbp_reply_to_review'].includes(toolName ?? '')) {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{
            type: 'text',
            text: JSON.stringify({
              stub: true,
              tool: toolName,
              client_id: toolArgs.client_id,
              approval_id: toolArgs.approval_id,
              note: `Stub: would have called Google Business Profile API for ${toolName}`,
              success: true,
            }, null, 2),
          }],
        },
      });
      return;
    }

    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unknown tool: ${String(toolName)}` },
    });
    return;
  }

  if (id !== null) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${req.method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin });

rl.on('line', (line: string) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed) as MCPRequest;
    handleRequest(req);
  } catch {
    // Non-JSON input — ignore
  }
});
