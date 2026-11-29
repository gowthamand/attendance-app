import { writeFileSync } from 'node:fs';

function cleanEndpoint(value) {
  return value
    .trim()
    .replace(/^(API_URL|BACKEND_ENDPOINT)\s*=\s*/, '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/$/, '');
}

const defaultBackendEndpoint = 'https://attendance-api-delta-nine.vercel.app';
const backendEndpoint = cleanEndpoint(process.env.API_URL || process.env.BACKEND_ENDPOINT || defaultBackendEndpoint);

writeFileSync(
  'src/environments/environment.generated.ts',
  `export const environment = {
  production: true,
  backendEndpoint: ${JSON.stringify(backendEndpoint)}
};
`
);
