import React, { useCallback, useEffect, useState } from 'react';
import { apiService } from '../../services/api';

// Settings > Product Catalog. Lets the client edit the Category > Type >
// Detailing/Style lists the Create Order screen is driven by: add, rename,
// delete and reorder options, and add whole new groups — no developer needed.
// Orders snapshot the chosen names, so editing here never changes old orders.

interface Group { _id?: string; name: string; inputType: 'single' | 'multi' | 'boolean'; options: string[] }
interface CatType { _id?: string; name: string; legacyType?: string; variants: string[] }
interface Category {
  _id: string; key: string; name: string; icon?: string; kind: 'garment' | 'accessory';
  bodyPart: string; types: CatType[]; detailingGroups: Group[]; styleGroups: Group[];
}

const move = <T,>(arr: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
};

const iconBtn = 'px-1.5 py-0.5 text-xs rounded border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-30';

// Editable list of plain strings (options / variants) with add, rename, delete, reorder.
const StringList: React.FC<{
  items: string[]; onChange: (items: string[]) => void; disabled?: boolean; placeholder: string;
}> = ({ items, onChange, disabled, placeholder }) => {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (items.some(i => i.toLowerCase() === v.toLowerCase())) { setDraft(''); return; }
    onChange([...items, v]);
    setDraft('');
  };
  return (
    <div className="space-y-1">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-1">
          <input value={item} disabled={disabled}
            onChange={e => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded" />
          <button type="button" className={iconBtn} disabled={disabled || i === 0} onClick={() => onChange(move(items, i, i - 1))} title="Move up">▲</button>
          <button type="button" className={iconBtn} disabled={disabled || i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))} title="Move down">▼</button>
          <button type="button" className={`${iconBtn} text-red-600`} disabled={disabled} onClick={() => onChange(items.filter((_, j) => j !== i))} title="Delete">✕</button>
        </div>
      ))}
      {!disabled && (
        <div className="flex gap-1">
          <input value={draft} placeholder={placeholder}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            className="flex-1 px-2 py-1 text-sm border border-dashed border-gray-300 rounded" />
          <button type="button" onClick={add} className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700">Add</button>
        </div>
      )}
    </div>
  );
};

const GroupsEditor: React.FC<{
  title: string; hint: string; groups: Group[]; onChange: (g: Group[]) => void; disabled?: boolean;
}> = ({ title, hint, groups, onChange, disabled }) => {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const update = (i: number, patch: Partial<Group>) => onChange(groups.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  return (
    <section className="border border-gray-200 rounded-lg">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
        <h4 className="font-semibold text-gray-900">{title}</h4>
        <p className="text-xs text-gray-500">{hint}</p>
      </div>
      <div className="p-3 space-y-2">
        {groups.map((g, i) => (
          <div key={g._id || i} className="border border-gray-200 rounded">
            <div className="flex items-center gap-1 p-2">
              <button type="button" className={iconBtn} onClick={() => setOpen({ ...open, [i]: !open[i] })}>{open[i] ? '▾' : '▸'}</button>
              <input value={g.name} disabled={disabled} onChange={e => update(i, { name: e.target.value })}
                className="flex-1 px-2 py-1 text-sm font-medium border border-gray-300 rounded" />
              <select value={g.inputType} disabled={disabled} onChange={e => update(i, { inputType: e.target.value as Group['inputType'] })}
                className="px-2 py-1 text-xs border border-gray-300 rounded">
                <option value="single">Pick one</option>
                <option value="multi">Pick many</option>
                <option value="boolean">Yes / No</option>
              </select>
              <span className={`text-xs px-2 py-0.5 rounded-full ${g.options.length ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {g.options.length ? `${g.options.length} options` : 'empty · hidden on order form'}
              </span>
              <button type="button" className={iconBtn} disabled={disabled || i === 0} onClick={() => onChange(move(groups, i, i - 1))}>▲</button>
              <button type="button" className={iconBtn} disabled={disabled || i === groups.length - 1} onClick={() => onChange(move(groups, i, i + 1))}>▼</button>
              <button type="button" className={`${iconBtn} text-red-600`} disabled={disabled}
                onClick={() => { if (window.confirm(`Delete the "${g.name}" group and its options?`)) onChange(groups.filter((_, j) => j !== i)); }}>✕</button>
            </div>
            {open[i] && (
              <div className="px-3 pb-3">
                {g.inputType === 'boolean'
                  ? <p className="text-xs text-gray-500">Shown as a single Yes/No checkbox — no options needed.</p>
                  : <StringList items={g.options} disabled={disabled} placeholder="New option…" onChange={options => update(i, { options })} />}
              </div>
            )}
          </div>
        ))}
        {!disabled && (
          <button type="button"
            onClick={() => { onChange([...groups, { name: 'New group', inputType: 'single', options: [] }]); setOpen({ ...open, [groups.length]: true }); }}
            className="px-3 py-1.5 text-sm rounded border border-dashed border-gray-400 text-gray-700 hover:bg-gray-50">
            + Add group
          </button>
        )}
      </div>
    </section>
  );
};

const ProductCatalogTab: React.FC<any> = ({ isAdmin, showNotification }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeKey, setActiveKey] = useState('');
  const [draft, setDraft] = useState<Category | null>(null);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openType, setOpenType] = useState<Record<number, boolean>>({});

  const load = useCallback(async (keepKey?: string) => {
    setLoading(true);
    try {
      const res = await apiService.getCatalog();
      const list: Category[] = res?.data?.data || [];
      setCategories(list);
      const key = keepKey && list.some(c => c.key === keepKey) ? keepKey : list[0]?.key || '';
      setActiveKey(key);
      setDraft(list.find(c => c.key === key) ? JSON.parse(JSON.stringify(list.find(c => c.key === key))) : null);
      setDirty(false);
    } catch (e: any) {
      showNotification?.(e?.response?.data?.message || 'Failed to load the product catalog', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => { load(); }, [load]);

  const selectCategory = (key: string) => {
    if (dirty && !window.confirm('Discard unsaved changes to this category?')) return;
    const cat = categories.find(c => c.key === key);
    setActiveKey(key);
    setDraft(cat ? JSON.parse(JSON.stringify(cat)) : null);
    setDirty(false);
    setOpenType({});
  };

  const patch = (p: Partial<Category>) => { setDraft(d => (d ? { ...d, ...p } : d)); setDirty(true); };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await apiService.updateCatalogCategory(draft._id, {
        name: draft.name, types: draft.types, detailingGroups: draft.detailingGroups, styleGroups: draft.styleGroups
      });
      showNotification?.(`${draft.name} saved`, 'success');
      await load(draft.key);
    } catch (e: any) {
      showNotification?.(e?.response?.data?.message || 'Failed to save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const seed = async () => {
    try {
      const res = await apiService.seedCatalog();
      showNotification?.(res?.data?.message || 'Catalog seeded', 'success');
      await load(activeKey);
    } catch (e: any) {
      showNotification?.(e?.response?.data?.message || 'Seed failed', 'error');
    }
  };

  if (loading) return <div className="p-6 text-sm text-gray-500">Loading product catalog…</div>;

  if (categories.length === 0) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-600 mb-3">The product catalog is empty.</p>
        {isAdmin && <button onClick={seed} className="px-4 py-2 text-sm rounded bg-blue-600 text-white">Load default catalog</button>}
      </div>
    );
  }

  const readOnly = !isAdmin;
  const isAccessory = draft?.kind === 'accessory';

  return (
    <div className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Product Catalog</h3>
        <p className="text-sm text-gray-500">
          These lists drive the Create Order screen: Category → Type → Detailing and Style options.
          Groups with no options are hidden on the order form until you add some.
          {readOnly && ' (View only — only an admin can edit.)'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {categories.map(c => (
          <button key={c.key} type="button" onClick={() => selectCategory(c.key)}
            className={`px-3 py-1.5 text-sm rounded-lg border ${activeKey === c.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      {draft && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Category name</label>
              <input value={draft.name} disabled={readOnly} onChange={e => patch({ name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded" />
            </div>
            <div className="text-xs text-gray-500 self-end pb-2">
              {isAccessory
                ? 'Accessories: name, quantity, price and an optional image. No measurements, no detailing.'
                : draft.bodyPart === 'lower' ? 'Uses the lower-body measurement form.' : 'Uses the upper-body measurement form.'}
            </div>
          </div>

          <section className="border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h4 className="font-semibold text-gray-900">Types</h4>
              <p className="text-xs text-gray-500">{isAccessory ? 'Accessory products.' : 'What the customer is ordering. Variants (e.g. Bootcut) are optional.'}</p>
            </div>
            <div className="p-3 space-y-2">
              {draft.types.map((t, i) => (
                <div key={t._id || i} className="border border-gray-200 rounded">
                  <div className="flex items-center gap-1 p-2">
                    <button type="button" className={iconBtn} onClick={() => setOpenType({ ...openType, [i]: !openType[i] })}>{openType[i] ? '▾' : '▸'}</button>
                    <input value={t.name} disabled={readOnly}
                      onChange={e => patch({ types: draft.types.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                      className="flex-1 px-2 py-1 text-sm font-medium border border-gray-300 rounded" />
                    {t.variants.length > 0 && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{t.variants.length} variants</span>}
                    <button type="button" className={iconBtn} disabled={readOnly || i === 0} onClick={() => patch({ types: move(draft.types, i, i - 1) })}>▲</button>
                    <button type="button" className={iconBtn} disabled={readOnly || i === draft.types.length - 1} onClick={() => patch({ types: move(draft.types, i, i + 1) })}>▼</button>
                    <button type="button" className={`${iconBtn} text-red-600`} disabled={readOnly}
                      onClick={() => { if (window.confirm(`Delete "${t.name}"?`)) patch({ types: draft.types.filter((_, j) => j !== i) }); }}>✕</button>
                  </div>
                  {openType[i] && (
                    <div className="px-3 pb-3">
                      <div className="text-xs font-semibold text-gray-600 mb-1">Variants</div>
                      <StringList items={t.variants} disabled={readOnly} placeholder="New variant…"
                        onChange={variants => patch({ types: draft.types.map((x, j) => (j === i ? { ...x, variants } : x)) })} />
                    </div>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button type="button"
                  onClick={() => { patch({ types: [...draft.types, { name: 'New type', legacyType: 'other', variants: [] }] }); setOpenType({ ...openType, [draft.types.length]: true }); }}
                  className="px-3 py-1.5 text-sm rounded border border-dashed border-gray-400 text-gray-700 hover:bg-gray-50">
                  + Add type
                </button>
              )}
            </div>
          </section>

          {!isAccessory && (
            <>
              <GroupsEditor title="Detailing" hint="Construction details picked per item (thread, trim, buttons, pockets…)."
                groups={draft.detailingGroups} disabled={readOnly} onChange={detailingGroups => patch({ detailingGroups })} />
              <GroupsEditor title="Style" hint="Style choices picked per item (collar, cuff, sleeves…). Empty groups stay hidden until you add options."
                groups={draft.styleGroups} disabled={readOnly} onChange={styleGroups => patch({ styleGroups })} />
            </>
          )}

          {!readOnly && (
            <div className="flex items-center gap-3 sticky bottom-0 bg-white py-3 border-t border-gray-200">
              <button type="button" onClick={save} disabled={!dirty || saving}
                className="px-5 py-2 text-sm font-medium rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" onClick={() => selectCategory(activeKey)} disabled={!dirty}
                className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-700 disabled:opacity-50">
                Discard
              </button>
              {dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
              <button type="button" onClick={seed} className="ml-auto text-xs text-gray-500 underline">
                Restore any missing default categories
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductCatalogTab;
