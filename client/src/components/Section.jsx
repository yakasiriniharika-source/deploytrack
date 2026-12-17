import { useCallback, useEffect, useState } from 'react';
import Form from './Form.jsx';

// One reusable list + form + filters panel for both resources.
export default function Section({ title, noun, api, fields, filters, blank, columns, onChange, extraOptions }) {
  const [items, setItems] = useState([]);
  const [params, setParams] = useState({});
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [state, setState] = useState({ loading: true, error: '' });

  const load = useCallback(async () => {
    try {
      setItems(await api.list(params));
      setState({ loading: false, error: '' });
    } catch (e) {
      setState({ loading: false, error: e.message });
    }
  }, [api, params, extraOptions]);

  useEffect(() => { load(); }, [load]);

  const save = async (values) => {
    const body = { ...values };
    if ('deployment' in body && !body.deployment) body.deployment = null;
    editing === 'new' ? await api.create(body) : await api.update(editing._id, body);
    setEditing(null);
    await load();
    onChange?.();
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete this ${noun}?`)) return;
    try { await api.remove(item._id); await load(); onChange?.(); }
    catch (e) { setState({ loading: false, error: e.message }); }
  };

  const formFields = typeof fields === 'function' ? fields(extraOptions) : fields;

  return (
    <section className="panel">
      <header>
        <h2>{title}</h2>
        <button className="primary" onClick={() => setEditing('new')}>Add {noun}</button>
      </header>

      <div className="filters">
        <input placeholder={`Search ${title.toLowerCase()}`} onChange={(e) => setParams({ ...params, q: e.target.value })} />
        {filters.map((f) => (
          <select key={f.name} aria-label={f.label} onChange={(e) => setParams({ ...params, [f.name]: e.target.value })}>
            <option value="">{f.label}: all</option>
            {f.options.map((o) => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
          </select>
        ))}
      </div>

      {editing && (
        <Form
          fields={formFields}
          initial={editing === 'new' ? blank : { ...editing, deployment: editing.deployment?._id || '' }}
          submitLabel={editing === 'new' ? `Save ${noun}` : 'Save changes'}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.loading ? <p className="muted">Loading…</p> : items.length === 0 ? (
        <p className="muted">No {title.toLowerCase()} match. Add your first {noun} to get started.</p>
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li key={item._id}>
              <div>{columns(item)}</div>
              <div className="row-actions">
                <button onClick={() => setEditing(item)}>Edit</button>
                <button className="danger" onClick={() => remove(item)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
