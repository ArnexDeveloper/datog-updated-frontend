import React from 'react';
import { fitLabel } from '../../utils/fitTypes';
import DATOG_LOGO_DATA_URI from '../../assets/datogLogo';
import { formatDateIST, formatDateOnly } from '../../utils/dates';

const COLORS = {
  gold: '#c9900a',
  darkBg: '#1a1a1a',
  paperWarm: '#f9f6f0',
  paperBorder: '#e8e0d0',
  cuttingBg: '#fafaf8',
  cuttingBorder: '#c0b8b0',
  cuttingLine: '#ece6de',
  cuttingHead: '#f5f0e8',
  cuttingLabel: '#5c4e38',
  statusPartial: { bg: '#fffbeb', text: '#92400e', border: '#f59e0b' },
  statusPaid: { bg: '#f0fdf4', text: '#15803d', border: '#22c55e' },
  statusUnpaid: { bg: '#fff1f2', text: '#dc2626', border: '#fca5a5' },
  balanceDue: '#dc2626',
  advanceGreen: '#16a34a',
};

const CUTTING_ROWS = 18;

// Font sizes are in pt so print output is predictable: nothing below 9pt,
// body/table text 11pt (see InvoiceDocument.css for the print/page-break rules).

interface Fabric { _id?: string; name?: string; type?: string; color?: string; }

interface Garment {
  _id?: string;
  type?: string;
  name?: string;
  quantity?: number;
  fabricSource?: 'customer' | 'lounge';
  fabric?: Fabric;
  fabricName?: string;
  customerFabricDetails?: { description?: string; type?: string; color?: string };
  fit?: string;
  fitOther?: string;
  style?: string;
  specialInstructions?: string;
  price?: number;
  category?: string;
  catalogCategory?: string;
  catalogType?: string;
  catalogVariant?: string;
  selections?: { group?: string; values?: string[] }[];
}

interface PackageGarment {
  type?: string;
  name?: string;
  fabricSource?: 'customer' | 'lounge';
  fabric?: Fabric;
  fabricName?: string;
  customerFabricDetails?: { description?: string; type?: string; color?: string };
  notes?: string;
}

interface OrderPackage {
  packageId?: string;
  packagePrice?: number;
  quantity?: number;
  garments: PackageGarment[];
}

interface Order {
  orderNumber?: string;
  deliveryDate?: string;
  trialDate?: string;
  garments?: Garment[];
  packages?: OrderPackage[];
  assignedTo?: { name?: string; role?: string };
}

interface Customer {
  name?: string;
  phone?: string;
  email?: string;
}

interface InvoiceItem {
  description?: string;
  size?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
}

interface Invoice {
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  deliveryDate?: string;
  walkInName?: string;
  walkInMobile?: string;
  order?: Order;
  customer?: Customer;
  items?: InvoiceItem[];
  charges?: { subtotal?: number; total?: number };
  payment?: { totalPaid?: number; balanceDue?: number; status?: string };
  notes?: string;
  generatedBy?: { name?: string; email?: string };
}

interface ShopDetails {
  shopName?: string;
  address?: string;
  phone?: string;
  email?: string;
}

interface InvoiceDocumentProps {
  invoice: Invoice;
  shopDetails?: ShopDetails;
}

const fmtMoney = (n?: number) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Invoice date is a moment in time (IST day); delivery / trial are date-only.
const fmtDate = (d?: string) => formatDateIST(d, '—');
const fmtDateOnly = (d?: string) => formatDateOnly(d, '—');

const statusStyle = (status?: string) => {
  if (status === 'paid') return { ...COLORS.statusPaid, label: 'Paid' };
  if (status === 'partial') return { ...COLORS.statusPartial, label: 'Partial' };
  if (status === 'overdue') return { ...COLORS.statusUnpaid, label: 'Overdue' };
  return { ...COLORS.statusUnpaid, label: 'Unpaid' };
};

const fabricLabel = (g: Garment | PackageGarment) => {
  if (g.fabricSource === 'customer') {
    return g.customerFabricDetails?.description || g.customerFabricDetails?.type || 'Customer fabric';
  }
  return g.fabric?.name || g.fabricName || 'Lounge fabric';
};

const sourceLabel = (source?: string) => (source === 'customer' ? 'Customer' : 'Lounge');

const formatSelections = (selections?: { group?: string; values?: string[] }[]) =>
  (selections || [])
    .filter((s) => s.group && s.values && s.values.length)
    .map((s) => `${s.group}: ${s.values!.join(', ')}`)
    .join(' · ');

type Row = {
  type: 'package' | 'individual' | 'custom';
  tag?: string;
  name: string;
  garments: string[];
  fabric: string;
  fabricSource: string;
  fit: string;
  details: string;
  quantity: number;
  rate: number;
  amount: number;
};

const buildRows = (order?: Order): Row[] => {
  const rows: Row[] = [];

  (order?.garments || []).forEach((g) => {
    rows.push({
      type: 'individual',
      tag: g.catalogType ? [g.catalogType, g.catalogVariant].filter(Boolean).join(' · ') : g.type,
      name: g.name || 'Garment',
      garments: [],
      fabric: g.category === 'accessory' ? '' : fabricLabel(g),
      fabricSource: g.category === 'accessory' ? '' : sourceLabel(g.fabricSource),
      fit: g.category === 'accessory' ? '' : fitLabel(g.fit, g.fitOther),
      details: [formatSelections(g.selections), g.style || g.specialInstructions || ''].filter(Boolean).join(' — '),
      quantity: g.quantity || 1,
      rate: g.price || 0,
      amount: (g.price || 0) * (g.quantity || 1),
    });
  });

  (order?.packages || []).forEach((pkg) => {
    const sources = new Set((pkg.garments || []).map((g) => g.fabricSource));
    rows.push({
      type: 'package',
      name: 'Complete Package',
      garments: (pkg.garments || []).map((g) => g.name || 'Garment'),
      fabric: (pkg.garments || []).map(fabricLabel).join(' · '),
      fabricSource: sources.size > 1 ? 'Mixed' : sourceLabel((pkg.garments || [])[0]?.fabricSource),
      fit: '',
      details: (pkg.garments || []).map((g) => g.notes).filter(Boolean).join(', '),
      quantity: pkg.quantity || 1,
      rate: pkg.packagePrice || 0,
      amount: (pkg.packagePrice || 0) * (pkg.quantity || 1),
    });
  });

  return rows;
};

// Custom invoices have no linked order — build rows straight from the
// invoice's own line items instead (no fabric/fit columns to show).
const buildRowsFromItems = (items?: InvoiceItem[]): Row[] =>
  (items || []).map((item) => ({
    type: 'custom',
    name: item.description || 'Item',
    garments: [],
    fabric: '',
    fabricSource: item.size ? `Size: ${item.size}` : '',
    fit: '',
    details: '',
    quantity: item.quantity || 1,
    rate: item.unitPrice || 0,
    amount: item.totalPrice ?? ((item.unitPrice || 0) * (item.quantity || 1)),
  }));

// Fixed shop contact/payment details — keep in sync with SHOP in backend/services/invoiceService.js (the WhatsApp PDF).
const SHOP = {
  address: '27, IQBAL HEIGHTS KAPTAN SAHAB KI BAGIYA GINNORI ROAD BHOPAL (M.P.) 462001',
  phone: '+918889488801',
  email: 'datogs00@gmail.com',
  upi: 'datog@upi',
};

const InvoiceDocument = React.forwardRef<HTMLDivElement, InvoiceDocumentProps>(({ invoice, shopDetails }, ref) => {
  const order = invoice.order || {};
  const customer = invoice.customer || {};
  const isCustom = !invoice.order;
  const rows = isCustom ? buildRowsFromItems(invoice.items) : buildRows(order);
  const billedToName = customer.name || invoice.walkInName || '—';
  const deliveryDate = order.deliveryDate || invoice.deliveryDate;
  const subtotal = invoice.charges?.total ?? invoice.charges?.subtotal ?? 0;
  const advancePaid = invoice.payment?.totalPaid ?? 0;
  const balanceDue = invoice.payment?.balanceDue ?? Math.max(0, subtotal - advancePaid);
  const badge = statusStyle(invoice.payment?.status);
  const createdBy = invoice.generatedBy;

  return (
    <div id="invoice-paper" ref={ref} className="invoice-paper">
      {/* HEADER */}
      <div className="inv-avoid-break" style={{ background: COLORS.gold, padding: '14px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={DATOG_LOGO_DATA_URI} alt="Da Tog's" width={48} height={48} style={{ width: 48, height: 48, borderRadius: 10, display: 'block', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '20pt', fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>Da Tog's</div>
              <div style={{ fontSize: '11pt', fontWeight: 700, color: '#000' }}>Designer Lounge</div>
            </div>
          </div>
          <div style={{ fontSize: '9pt', fontWeight: 700, color: '#000', marginTop: 6 }}>
            {SHOP.address}
          </div>
          <div style={{ fontSize: '9pt', fontWeight: 700, color: '#000' }}>
            {SHOP.phone} · {SHOP.email} · GSTIN: 23XXXXX1234Z1X
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '10pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#000' }}>
            Tax Invoice
          </div>
          <div style={{ fontSize: '16pt', fontWeight: 700, color: '#fff' }}>#{invoice.invoiceNumber || '—'}</div>
          <div style={{ fontSize: '10pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#000' }}>
            {isCustom ? 'Custom Invoice' : `Order: ${String(order.orderNumber || '—').replace(/^ORD/i, '')}`}
          </div>
          <span style={{
            display: 'inline-block', marginTop: 5, borderRadius: 20, fontSize: '9pt', fontWeight: 700,
            padding: '2px 10px', background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`
          }}>
            {badge.label}
          </span>
        </div>
      </div>

      {/* META STRIP */}
      <div className="inv-avoid-break" style={{ background: COLORS.paperWarm, borderBottom: `1px solid ${COLORS.paperBorder}`, padding: '8px 26px', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={metaLabel}>Billed To</div>
          <div style={metaValue}>{billedToName}</div>
          <div style={metaSub}>{[customer.phone || invoice.walkInMobile, customer.email].filter(Boolean).join(' · ')}</div>
        </div>
        <div>
          <div style={metaLabel}>Invoice Date</div>
          <div style={metaValue}>{fmtDate(invoice.invoiceDate)}</div>
        </div>
        <div>
          <div style={metaLabel}>Delivery Date</div>
          <div style={metaValue}>{fmtDateOnly(deliveryDate)}</div>
        </div>
        {order.trialDate && (
          <div>
            <div style={metaLabel}>Trial Date</div>
            <div style={metaValue}>{fmtDateOnly(order.trialDate)}</div>
          </div>
        )}
        <div style={{ textAlign: 'right' }}>
          <div style={metaLabel}>Created By</div>
          <div style={metaValue}>{createdBy?.name || '—'}</div>
          <div style={metaSub}>{createdBy ? 'Employee' : ''}</div>
        </div>
      </div>

      {/* BODY: two columns */}
      <div style={{ display: 'flex', padding: '14px 26px', gap: 16, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <SectionTitle title="Order Items" />
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11pt', fontWeight: 500 }}>
            <thead style={{ display: 'table-header-group' }}>
              <tr style={{ background: COLORS.paperWarm, borderTop: `2px solid ${COLORS.gold}`, borderBottom: '1px solid #e0d8cc' }}>
                <th style={{ ...th, width: '27%', textAlign: 'left' }}>Item</th>
                <th style={{ ...th, width: '39%', textAlign: 'left' }}>Details</th>
                <th style={{ ...th, width: '8%', textAlign: 'right' }}>Qty</th>
                <th style={{ ...th, width: '13%', textAlign: 'right' }}>Rate</th>
                <th style={{ ...th, width: '13%', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="inv-avoid-break" style={{ borderBottom: '1px solid #f0ece6' }}>
                  <td style={{ ...td, textAlign: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, color: '#1a1a1a' }}>{row.name}</span>
                      {row.type === 'package' && (
                        <span style={{ ...tag, background: '#eff6ff', color: '#1e40af' }}>PKG</span>
                      )}
                    </div>
                    {row.type === 'package' ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 3 }}>
                        {row.garments.map((g, gi) => (
                          <span key={gi} style={tag}>{g}</span>
                        ))}
                      </div>
                    ) : row.tag ? (
                      <div style={{ marginTop: 3 }}>
                        <span style={tag}>{row.tag}</span>
                      </div>
                    ) : null}
                  </td>
                  <td style={{ ...td, textAlign: 'left', color: '#3a3a3a', fontWeight: 600 }}>
                    {row.fabric && <div>{row.fabric}</div>}
                    {(row.fabricSource || row.fit) && <div>{row.fabricSource}{row.fit ? ` · ${row.fit}` : ''}</div>}
                    {row.details && <div>{row.details}</div>}
                  </td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 600 }}>{row.quantity}</td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 600 }}>{fmtMoney(row.rate)}</td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{fmtMoney(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals — kept together so they never split across pages */}
          <div className="inv-avoid-break" style={{ borderTop: '1px solid #e0d8cc', marginTop: 4 }}>
            <SummaryRow label="Subtotal" value={fmtMoney(subtotal)} />
            <SummaryRow label="Advance received" value={`−${fmtMoney(advancePaid)}`} valueColor={COLORS.advanceGreen} labelColor={COLORS.advanceGreen} />
            <div style={{ background: COLORS.paperWarm, borderTop: `2px solid ${COLORS.gold}`, padding: '7px 7px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12pt', fontWeight: 700, color: '#1a1a1a' }}>Balance due</span>
              <span style={{ fontSize: '15pt', fontWeight: 700, color: COLORS.balanceDue }}>{fmtMoney(balanceDue)}</span>
            </div>
          </div>

          {/* Payment box */}
          <div className="inv-avoid-break" style={{ background: COLORS.paperWarm, border: `1px solid ${COLORS.paperBorder}`, borderLeft: `3px solid ${COLORS.gold}`, borderRadius: 2, padding: '8px 10px', marginTop: 12 }}>
            <div style={metaLabel}>Payment Methods Accepted</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
              <PaymentMethod label="UPI ID" value={SHOP.upi} />
              <PaymentMethod label="GPay/PhonePe" value={SHOP.phone} />
              <PaymentMethod label="Bank (SBI)" value="XXXX XXXX XX21" />
              <PaymentMethod label="Cash" value="Accepted in store" />
            </div>
          </div>

          {/* Signatures */}
          <div className="inv-avoid-break" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, borderTop: '1px dashed #c8bfb0', paddingTop: 8 }}>
            <div>
              <div style={{ height: 24 }} />
              <div style={{ width: 100, height: 1, background: '#aaa' }} />
              <div style={sigLabel}>Customer Signature</div>
            </div>
            <div style={{ maxWidth: 180, textAlign: 'center', fontSize: '9pt', fontWeight: 600, color: '#444' }}>
              Alterations free within 7 days of delivery. All garments subject to final fitting.
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ height: 24 }} />
              <div style={{ width: 100, height: 1, background: '#aaa', marginLeft: 'auto' }} />
              <div style={sigLabel}>Authorised Signature</div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — cutting chart */}
        <div className="inv-avoid-break" style={{ width: 210, flexShrink: 0, background: COLORS.cuttingBg, display: 'flex', flexDirection: 'column' }}>
          <SectionTitle title="Fabric Cutting Chart" />
          <div style={{ border: `1px solid ${COLORS.cuttingBorder}`, borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ background: COLORS.darkBg, padding: '5px 9px' }}>
              <div style={{ fontSize: '10pt', fontWeight: 700, color: '#fff' }}>Cutting measurements</div>
              <div style={{ fontSize: '9pt', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Fill manually before cutting</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', background: COLORS.cuttingHead, borderBottom: `1px solid #c8bfb0` }}>
              {['Piece', 'Length', 'Width'].map((h, i) => (
                <div key={h} style={{
                  fontSize: '9pt', fontWeight: 700, color: COLORS.cuttingLabel, textTransform: 'uppercase',
                  textAlign: 'center', padding: '5px 0', borderRight: i < 2 ? '1px solid #c8bfb0' : 'none'
                }}>
                  {h}
                </div>
              ))}
            </div>
            {Array.from({ length: CUTTING_ROWS }).map((_, r) => (
              <div key={r} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', minHeight: 28,
                borderBottom: r < CUTTING_ROWS - 1 ? `1px solid ${COLORS.cuttingLine}` : 'none'
              }}>
                {[0, 1, 2].map((c) => (
                  <div key={c} style={{ background: '#fff', borderRight: c < 2 ? '1px solid #ddd6cc' : 'none' }} />
                ))}
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '54px 1fr', borderTop: '1px solid #c8bfb0' }}>
              <div style={{ fontSize: '9pt', fontWeight: 700, textTransform: 'uppercase', color: COLORS.cuttingLabel, background: COLORS.cuttingHead, borderRight: '1px solid #c8bfb0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                Notes
              </div>
              <div style={{ minHeight: 40, background: '#fff' }} />
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="inv-avoid-break" style={{ background: COLORS.darkBg, padding: '8px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: '10pt', fontWeight: 700, color: '#fff' }}>Da Tog's Designer Lounge</span>
        <span style={{ fontSize: '9pt', fontWeight: 600, color: '#aaa' }}>Computer-generated invoice · No physical stamp required</span>
        <span style={{ fontSize: '9pt', fontWeight: 600, color: '#aaa' }}>#{invoice.invoiceNumber || ''}</span>
      </div>

      {/* Watermark */}
      <div style={{
        position: 'absolute', bottom: 50, right: 20, fontSize: 52, fontWeight: 900,
        color: 'rgba(201, 144, 10, 0.04)', transform: 'rotate(-30deg)', textTransform: 'uppercase',
        letterSpacing: 4, pointerEvents: 'none', userSelect: 'none'
      }}>
        DATOG
      </div>
    </div>
  );
});

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
    <span style={{ fontSize: '9pt', fontWeight: 700, textTransform: 'uppercase', color: '#6b5d42', whiteSpace: 'nowrap', letterSpacing: '0.06em' }}>{title}</span>
    <span style={{ flex: 1, height: 1, background: '#e8e0d0' }} />
  </div>
);

const SummaryRow: React.FC<{ label: string; value: string; valueColor?: string; labelColor?: string }> = ({ label, value, valueColor, labelColor }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 7px', fontSize: '12pt', fontWeight: 600 }}>
    <span style={{ color: labelColor || '#222' }}>{label}</span>
    <span style={{ color: valueColor || '#1a1a1a', fontWeight: 700 }}>{value}</span>
  </div>
);

const PaymentMethod: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <div style={metaLabel}>{label}</div>
    <div style={{ fontSize: '11pt', fontWeight: 700, color: '#1a1a1a' }}>{value}</div>
  </div>
);

const metaLabel: React.CSSProperties = { fontSize: '9pt', fontWeight: 700, textTransform: 'uppercase', color: '#6b5d42', letterSpacing: '0.05em' };
const metaValue: React.CSSProperties = { fontSize: '12pt', fontWeight: 700, color: '#1a1a1a' };
const metaSub: React.CSSProperties = { fontSize: '9pt', fontWeight: 600, color: '#3a3a3a' };
const sigLabel: React.CSSProperties = { fontSize: '9pt', fontWeight: 700, textTransform: 'uppercase', color: '#6b5d42', letterSpacing: '0.07em', marginTop: 4 };
const th: React.CSSProperties = { fontSize: '9pt', textTransform: 'uppercase', color: '#6b5d42', padding: '6px 7px', fontWeight: 700 };
const td: React.CSSProperties = { padding: '7px 7px', verticalAlign: 'top', color: '#1a1a1a' };
const tag: React.CSSProperties = { fontSize: '9pt', fontWeight: 700, background: '#f0ece6', border: '1px solid #e0d8cc', borderRadius: 3, padding: '1px 6px', color: '#333' };

export default InvoiceDocument;
