import React, { useState } from 'react';

export const MAX_SPEC_BUTTONS = 6;
export const MAX_SPEC_LENGTH = 60;

// Trim and cap a typed specification; '' when there is nothing to add.
export const cleanSpec = (raw: string): string => raw.trim().replace(/\s+/g, ' ').slice(0, MAX_SPEC_LENGTH);

// Case-insensitive duplicate check against already chosen values.
export const hasSpec = (values: string[], spec: string): boolean =>
  values.some(v => v.toLowerCase() === spec.toLowerCase());

interface Props {
  listId: string;
  suggestions: string[]; // presets that aren't shown as buttons
  onAdd: (value: string) => void;
}

// Free-text specification box shown under a group's (max 6) preset buttons.
const SpecTypeInput: React.FC<Props> = ({ listId, suggestions, onAdd }) => {
  const [text, setText] = useState('');
  const add = () => {
    const v = cleanSpec(text);
    if (!v) return;
    // Typing an exact preset name stores the preset's own spelling.
    const preset = suggestions.find(s => s.toLowerCase() === v.toLowerCase());
    onAdd(preset || v);
    setText('');
  };
  return (
    <div className="col-span-full flex gap-2 mt-1">
      <input
        type="text"
        list={listId}
        value={text}
        maxLength={MAX_SPEC_LENGTH}
        placeholder="Type other specification…"
        onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        className="flex-1 min-w-0 px-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
      />
      <datalist id={listId}>
        {suggestions.map(s => <option key={s} value={s} />)}
      </datalist>
      <button type="button" onClick={add}
        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">Add</button>
    </div>
  );
};

export default SpecTypeInput;
