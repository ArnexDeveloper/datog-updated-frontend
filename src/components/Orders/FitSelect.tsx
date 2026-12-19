import React from 'react';
import { fitOptionsFor } from '../../utils/fitTypes';

interface Props {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
}

// Fit dropdown shown on every non-accessory product (create, edit, package garments).
const FitSelect: React.FC<Props> = ({ value, onChange, label = 'Fit' }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
    <select
      value={value || 'regular'}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
    >
      {fitOptionsFor(value).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

export default FitSelect;
