/**
 * Assets MCP Bridge — stdin/stdout MCP server for brand assets (voice, services, photos).
 * Reads directly from the clients/{client_id}/brand/ and clients/{client_id}/assets/ directories.
 */
import * as readline from 'readline';
import * as path from 'path';
import * as fs from 'fs';

const PROJECT_ROOT = path.resolve(__dirname, '../../');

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

function readClientFile(clientId: string, relativePath: string): string | null {
  const full = path.join(PROJECT_ROOT, 'clients', clientId, relativePath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf-8');
}

const TOOLS = [
  {
    name: 'assets_read_brand_voice',
    description: 'Read the brand voice guidelines for a client.',
    inputSchema: {
      type: 'object',
      properties: { client_id: { type: 'string' } },
      required: ['client_id'],
    },
  },
  {
    name: 'assets_read_services',
    description: 'Read the services list for a client.',
    inputSchema: {
      type: 'object',
      properties: { client_id: { type: 'string' } },
      required: ['client_id'],
    },
  },
  {
    name: 'assets_read_policies',
    description: 'Read the approval and publishing policies for a client.',
    inputSchema: {
      type: 'object',
      properties: { client_id: { type: 'string' } },
      required: ['client_id'],
    },
  },
  {
    name: 'assets_list_photos',
    description: 'List available photo filenames for a client.',
    inputSchema: {
      type: 'object',
      properties: { client_id: { type: 'string' } },
      required: ['client_id'],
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
        serverInfo: { name: 'assets-bridge', version: '0.1.0' },
      },
    });
    return;
  }

  if (req.method === 'notifications/initialized') {
    return;
  }

  if (req.method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }

  if (req.method === 'tools/call') {
    const toolName = req.params?.name as string | undefined;
    const toolArgs = (req.params?.arguments ?? {}) as Record<string, unknown>;
    const clientId = toolArgs.client_id as string;

    if (toolName === 'assets_read_brand_voice') {
      const content = readClientFile(clientId, 'brand/voice.md');
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: content ?? `No voice.md found for client: ${clientId}` }],
        },
      });
      return;
    }

    if (toolName === 'assets_read_services') {
      const content = readClientFile(clientId, 'brand/services.md');
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: content ?? `No services.md found for client: ${clientId}` }],
        },
      });
      return;
    }

    if (toolName === 'assets_read_policies') {
      const content = readClientFile(clientId, 'brand/policies.md');
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: content ?? `No policies.md found for client: ${clientId}` }],
        },
      });
      return;
    }

    if (toolName === 'assets_list_photos') {
      const photosDir = path.join(PROJECT_ROOT, 'clients', clientId, 'assets', 'photos');
      const photos = fs.existsSync(photosDir) ? fs.readdirSync(photosDir) : [];
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ client_id: clientId, photos }) }],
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
