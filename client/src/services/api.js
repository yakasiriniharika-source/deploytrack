async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.errors?.map((e) => e.message).join('. ');
    throw new Error(detail || data.message || 'Request failed');
  }
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return p.toString() ? `?${p}` : '';
};

const resource = (name) => ({
  list: (params = {}) => request(`/${name}${qs(params)}`),
  create: (body) => request(`/${name}`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/${name}/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/${name}/${id}`, { method: 'DELETE' }),
});

export const deployments = resource('deployments');
export const incidents = { ...resource('incidents'), stats: () => request('/incidents/stats') };
