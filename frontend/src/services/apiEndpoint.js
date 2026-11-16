// Production runs on cPanel PHP. Only the local Vite development server uses Node routes.
export function apiEndpoint(resource, params = {}) {
  const php = import.meta.env.PROD;
  const base = php ? '/api' : (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
  const query = new URLSearchParams(params).toString();
  return `${base}/${resource}${php ? '.php' : ''}${query ? `?${query}` : ''}`;
}
