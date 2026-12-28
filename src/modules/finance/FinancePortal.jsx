import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FinanceWorkspaceShell, {
  FINANCE_ALL_SECTION_IDS,
} from './components/FinanceWorkspaceShell';
import FinancialDashboardView from './views/FinancialDashboardView';
import InvoicesWorkspaceView from './views/InvoicesWorkspaceView';
import PaymentsWorkspaceView, {
  RecordPaymentModal,
} from './views/PaymentsWorkspaceView';
import InsuranceWorkspaceView from './views/InsuranceWorkspaceView';
import ExpensesWorkspaceView from './views/ExpensesWorkspaceView';
import CollectionsWorkspaceView from './views/CollectionsWorkspaceView';
import RefundsWorkspaceView from './views/RefundsWorkspaceView';
import FinanceReportsView from './views/FinanceReportsView';
import FinanceConfigView from './views/FinanceConfigView';

const VALID_SECTIONS = new Set(FINANCE_ALL_SECTION_IDS);

export default function FinancePortal() {
  const { section } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentTargetInvoice, setPaymentTargetInvoice] = useState(null);

  const activeSection =
    section && VALID_SECTIONS.has(section) ? section : 'dashboard';

  const handleSelectSection = (nextId) => {
    const base = location.pathname.startsWith('/admin/billing')
      ? '/admin/billing'
      : '/billing';
    const targetPath = nextId === 'dashboard' ? base : `${base}/${nextId}`;
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  };

  const openPaymentModal = (invoice = null) => {
    setPaymentTargetInvoice(invoice);
    setPaymentModalOpen(true);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'invoices':
      case 'create-invoice':
        return (
          <InvoicesWorkspaceView
            mode={activeSection}
            onNavigateSection={handleSelectSection}
            onOpenPaymentModal={openPaymentModal}
          />
        );
      case 'transactions':
      case 'payment-history':
        return (
          <PaymentsWorkspaceView
            mode={activeSection}
            onOpenPaymentModal={openPaymentModal}
          />
        );
      case 'providers':
      case 'claims':
        return <InsuranceWorkspaceView mode={activeSection} />;
      case 'expense-overview':
      case 'manage-expenses':
        return <ExpensesWorkspaceView mode={activeSection} />;
      case 'outstanding':
      case 'follow-ups':
        return (
          <CollectionsWorkspaceView
            mode={activeSection}
            onOpenPaymentModal={openPaymentModal}
          />
        );
      case 'refund-requests':
      case 'refund-history':
        return <RefundsWorkspaceView mode={activeSection} />;
      case 'reports':
      case 'revenue-analytics':
        return (
          <FinanceReportsView
            mode={activeSection}
            onNavigateSection={handleSelectSection}
          />
        );
      case 'pricing':
      case 'tax-settings':
      case 'audit-logs':
        return (
          <FinanceConfigView
            mode={activeSection}
            onNavigateSection={handleSelectSection}
          />
        );
      case 'dashboard':
      default:
        return (
          <FinancialDashboardView
            onNavigateSection={handleSelectSection}
            onOpenPaymentModal={openPaymentModal}
          />
        );
    }
  };

  return (
    <>
      <FinanceWorkspaceShell activeSection={activeSection}>
        {renderSection()}
      </FinanceWorkspaceShell>

      <RecordPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          setPaymentTargetInvoice(null);
        }}
        initialInvoice={paymentTargetInvoice}
      />
    </>
  );
}
