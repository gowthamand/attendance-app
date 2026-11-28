const hopByHopHeaders = new Set([
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade'
]);

function apiBaseUrl() {
  return process.env.RAILS_API_BASE_URL || process.env.API_BASE_URL;
}

function targetUrl(req) {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) {
    return null;
  }

  const path = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  const url = new URL(`${baseUrl.replace(/\/$/, '')}/${path}`);

  Object.entries(req.query).forEach(([key, value]) => {
    if (key === 'path') {
      return;
    }

    const values = Array.isArray(value) ? value : [value];
    values.forEach(item => url.searchParams.append(key, item));
  });

  return url;
}

function requestHeaders(req) {
  return Object.entries(req.headers).reduce((headers, [key, value]) => {
    if (!hopByHopHeaders.has(key) && value !== undefined) {
      headers[key] = Array.isArray(value) ? value.join(', ') : value;
    }
    return headers;
  }, {});
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  const url = targetUrl(req);
  if (!url) {
    res.status(500).json({ error: 'RAILS_API_BASE_URL is not configured' });
    return;
  }

  try {
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await readBody(req);
    const response = await fetch(url, {
      method: req.method,
      headers: requestHeaders(req),
      body
    });

    res.status(response.status);
    response.headers.forEach((value, key) => {
      if (!hopByHopHeaders.has(key)) {
        res.setHeader(key, value);
      }
    });

    const responseBody = Buffer.from(await response.arrayBuffer());
    res.send(responseBody);
  } catch {
    res.status(502).json({ error: 'API proxy request failed' });
  }
}
