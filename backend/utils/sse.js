export function streamGenerate(controller) {
  return async function streamingGenerate(req, res, next) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    const startedAt = Date.now();
    const send = (event, data) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };
    const heartbeat = setInterval(() => {
      if (!res.writableEnded) res.write(': heartbeat\n\n');
    }, 15000);
    const cleanup = () => clearInterval(heartbeat);
    res.on('close', cleanup);

    send('progress', { stage: 'queued', elapsedMs: 0 });

    const originalJson = res.json.bind(res);
    let settled = false;
    res.json = (payload) => {
      if (settled) return res;
      settled = true;
      send(res.statusCode >= 400 ? 'error' : 'result', {
        statusCode: res.statusCode,
        elapsedMs: Date.now() - startedAt,
        payload,
      });
      cleanup();
      res.end();
      return res;
    };
    void originalJson;

    send('progress', { stage: 'generating', elapsedMs: Date.now() - startedAt });
    try {
      await controller(req, res, next);
    } catch (err) {
      next(err);
    }
  };
}

export default streamGenerate;
