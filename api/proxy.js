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
  const value = (process.env.RAILS_API_BASE_URL || process.env.API_BASE_URL || '').trim();
  return value.replace(/^(RAILS_API_BASE_URL|API_BASE_URL)\s*=\s*/, '').trim().replace(/^['"]|['"]$/g, '');
}

function targetUrl(req) {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) {
    return null;
  }

  const path = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  let base;
  let url;
  try {
    base = new URL(baseUrl);
    url = new URL(`${baseUrl.replace(/\/$/, '')}/${path}`);
  } catch {
    return { error: 'RAILS_API_BASE_URL must be an absolute URL' };
  }
  if (base.hostname.toLowerCase() === 'your-rails-backend-domain') {
    return { error: 'RAILS_API_BASE_URL must be set to your deployed Rails backend URL' };
  }
  if (base.host === req.headers.host) {
    return { error: 'RAILS_API_BASE_URL must point to the Rails backend, not this Vercel frontend' };
  }

  Object.entries(req.query).forEach(([key, value]) => {
    if (key === 'path') {
      return;
    }

    const values = Array.isArray(value) ? value : [value];
    values.forEach(item => url.searchParams.append(key, item));
  });

  return { url };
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
  const target = targetUrl(req);
  if (!target) {
    res.status(500).json({ error: 'RAILS_API_BASE_URL is not configured' });
    return;
  }
  if (target.error) {
    res.status(500).json({ error: target.error });
    return;
  }

  try {
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await readBody(req);
    const response = await fetch(target.url, {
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
