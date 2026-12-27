import React from 'react';
import { fitOptionsFor, FIT_OTHER_MAX } from '../../utils/fitTypes';

interface Props {
  value?: string;
  other?: string;
  onChange: (value: string) => void;
  onOtherChange: (value: string) => void;
  label?: string;
  compact?: boolean; // no label (when the caller renders its own)
  disabled?: boolean;
}

// Fit dropdown shown on every non-accessory product (create, edit, package
// garments). Blank by default; "Other…" opens a small text box.
const FitSelect: React.FC<Props> = ({ value, other, onChange, onOtherChange, label = 'Fit', compact, disabled }) => (
  <div>
    {!compact && <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>}
    <select
      value={value || ''}
      disabled={disabled}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
    >
      <option value="">Fit</option>
      {fitOptionsFor(value).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {value === 'other' && (
      <input
        type="text"
        value={other || ''}
        maxLength={FIT_OTHER_MAX}
        onChange={e => onOtherChange(e.target.value)}
        placeholder="Type the fit"
        className="mt-1 w-full px-3 py-1.5 text-sm border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
      />
    )}
  </div>
);

export default FitSelect;
