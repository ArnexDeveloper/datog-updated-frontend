import React, { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { apiService } from '../../services/api';
import InvoiceDocument from './InvoiceDocument';
import InvoiceActions from './InvoiceActions';
import './InvoiceDocument.css';

const InvoiceDetail: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, setToast] = useState<{ kind: string; text: string } | null>((location.state as any)?.toast || null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [invoice, setInvoice] = useState<any>(null);
  const [shopDetails, setShopDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [invRes, settingsRes] = await Promise.all([
          apiService.getInvoice(id),
          apiService.getSettings().catch(() => null),
        ]);
        setInvoice(invRes?.data?.data || null);
        setShopDetails(settingsRes?.data?.data?.shopDetails || null);
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load invoice');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!loading && invoice && searchParams.get('print') === '1') {
      const t = setTimeout(() => window.print(), 300);
      return () => clearTimeout(t);
    }
  }, [loading, invoice, searchParams]);

  // A freshly created custom invoice sends on WhatsApp in the background
  // ('pending'); poll briefly so the status badge settles without a reload.
  useEffect(() => {
    if (!id || invoice?.whatsapp_status !== 'pending') return;
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      try {
        const res = await apiService.getInvoice(id);
        const fresh = res?.data?.data;
        if (fresh && fresh.whatsapp_status !== 'pending') {
          setInvoice((prev: any) => prev ? { ...prev, whatsapp_status: fresh.whatsapp_status, whatsapp_error: fresh.whatsapp_error } : prev);
          clearInterval(timer);
        }
      } catch { /* keep trying until the cap */ }
      if (tries >= 10) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [id, invoice?.whatsapp_status]);

  if (loading) {
    return <div className="loading"><div className="spinner"></div>Loading invoice...</div>;
  }

  if (error || !invoice) {
    return (
      <div style={{ padding: 24 }}>
        <div className="error-banner">{error || 'Invoice not found'}</div>
        <button onClick={() => navigate('/invoices')} style={{ marginTop: 12 }}>Back to Invoices</button>
      </div>
    );
  }

  return (
    <div className="invoice-page-bg">
      {toast && (
        <div
          role="status"
          className="invoice-toolbar print:hidden"
          style={{
            position: 'fixed', top: 16, right: 16, zIndex: 1000, maxWidth: 380, padding: '10px 14px', borderRadius: 8,
            fontSize: 13, fontWeight: 600, boxShadow: '0 4px 16px rgba(0,0,0,0.18)', cursor: 'pointer',
            background: toast.kind === 'warn' ? '#fff7ed' : '#f0fdf4',
            color: toast.kind === 'warn' ? '#9a3412' : '#166534',
            border: `1px solid ${toast.kind === 'warn' ? '#fdba74' : '#86efac'}`
          }}
          onClick={() => setToast(null)}
        >
          {toast.text}
        </div>
      )}
      <InvoiceActions
        contentRef={contentRef}
        invoiceId={id}
        invoiceNumber={invoice.invoiceNumber}
        subtotal={invoice.charges?.total ?? invoice.charges?.subtotal}
        balanceDue={invoice.payment?.balanceDue}
        orderNumber={invoice.order?.orderNumber}
        customerPhone={invoice.customer?.phone || invoice.walkInMobile}
        whatsappStatus={invoice.whatsapp_status}
        whatsappError={invoice.whatsapp_error}
        onWhatsAppResult={(status, error) => setInvoice((prev: any) => prev ? { ...prev, whatsapp_status: status, whatsapp_error: error || '' } : prev)}
        onPaymentRecorded={(payment) => setInvoice((prev: any) => prev ? { ...prev, payment } : prev)}
      />
      <InvoiceDocument ref={contentRef} invoice={invoice} shopDetails={shopDetails} />
    </div>
  );
};

export default InvoiceDetail;
