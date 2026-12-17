import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server.ts';

const appPromise = createApp({ includeStatic: false });

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.url && req.url.startsWith('/api/index')) {
    const parsed = new URL(req.url, 'http://localhost');
    const targetPath = parsed.searchParams.get('__path');
    if (targetPath) {
      parsed.searchParams.delete('__path');
      const remainingQuery = parsed.searchParams.toString();
      req.url = remainingQuery ? `${targetPath}?${remainingQuery}` : targetPath;
    }
  }
  const app = await appPromise;
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
