import { useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const buildUrl = (path) => {
  if (!path) return BASE;
  if (path.startsWith('http')) return path;
  // ensure leading slash
  if (!path.startsWith('/')) path = `/${path}`;
  return `${BASE}${path}`;
};

const check = async (path) => {
  const url = buildUrl(path);
  try {
    const res = await fetch(url, { method: 'GET' });
    const text = await res.text();
    let data = text;
    try { data = JSON.parse(text); } catch (e) { /* keep text */ }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || String(err) };
  }
};

const Badge = ({ ok }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
    {ok ? 'OK' : 'DOWN'}
  </span>
);

const StatusPanel = () => {
  const [statuses, setStatuses] = useState({
    root: { checking: true },
    health: { checking: true },
    docs: { checking: true }
  });

  const refresh = async () => {
    setStatuses({ root: { checking: true }, health: { checking: true }, docs: { checking: true } });
    const [root, health, docs] = await Promise.all([check('/'), check('/health'), check('/api-docs')]);
    setStatuses({ root, health, docs });
  };

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-700">API Status</h3>
        <button onClick={refresh} className="text-sm text-blue-600">Refresh</button>
      </div>

      <div className="mt-3 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <div className="text-slate-600">Root</div>
          <div className="flex items-center gap-2">
            {statuses.root.checking ? <span className="text-slate-400">Checking…</span> : <Badge ok={statuses.root.ok} />}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-slate-600">Health</div>
          <div className="flex items-center gap-2">
            {statuses.health.checking ? <span className="text-slate-400">Checking…</span> : <Badge ok={statuses.health.ok} />}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-slate-600">Swagger UI</div>
          <div className="flex items-center gap-2">
            {statuses.docs.checking ? <span className="text-slate-400">Checking…</span> : <Badge ok={statuses.docs.ok} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPanel;
