import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import {
  Activity,
  AlertTriangle,
  Building2,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  Package,
  Pill,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { AdminPage } from '../../modules/admin/components/AdminUI';
import OperationsPageHeader from '../../modules/operations/components/OperationsPageHeader';
import OperationsSubNavigation from '../../modules/operations/components/OperationsSubNavigation';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import { formatINR } from '../../utils/formatters';
import {
  PHARMACY_CATEGORIES,
  hydrateMedicineRecord,
  hydratePrescriptionRecord,
} from '../../modules/services/pharmacy/pharmacyCatalog';
import PharmacyOverviewTab from '../../modules/services/pharmacy/PharmacyOverviewTab';
import PharmacyPrescriptionsTab from '../../modules/services/pharmacy/PharmacyPrescriptionsTab';
import PharmacyInventoryTab from '../../modules/services/pharmacy/PharmacyInventoryTab';
import PharmacyStockMonitorTab from '../../modules/services/pharmacy/PharmacyStockMonitorTab';
import PharmacyDispensingTab from '../../modules/services/pharmacy/PharmacyDispensingTab';
import PharmacySuppliersTab from '../../modules/services/pharmacy/PharmacySuppliersTab';
import PharmacyReportsTab from '../../modules/services/pharmacy/PharmacyReportsTab';

/**
 * Enterprise Hospital Pharmacy & Supply Chain Workspace (Services Module).
 * Combines Level 1 Stock/Dispensing Overview with Level 2 Prescriptions,
 * Inventory, Monitoring, 7-Step Dispensing Console, Suppliers/POs, and Reports.
 */
export default function PharmacyPage() {
  const {
    medicines = [],
    prescriptions = [],
    suppliers = [],
    pharmacyTransactions = [],
    purchaseOrders = [],
    patients = [],
    doctors = [],
    settings = {},
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    deleteMedicine,
    addSupplier,
    createPurchaseOrder,
    receivePurchaseOrder,
    verifyPrescription,
    dispensePrescription,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('overview');
  const [preselectRxId, setPreselectRxId] = useState(null);

  // Modals
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);

  const [adjustMed, setAdjustMed] = useState(null);
  const [adjustMode, setAdjustMode] = useState('add'); // add | deduct
  const [adjustQty, setAdjustQty] = useState(25);
  const [adjustNote, setAdjustNote] = useState('');

  const [supplierModalOpen, setSupplierModalOpen] = useState(false);

  const [poModalOpen, setPoModalOpen] = useState(false);
  const [poSupplierId, setPoSupplierId] = useState('');
  const [poMedId, setPoMedId] = useState('');
  const [poQty, setPoQty] = useState(50);
  const [poExpectedDate, setPoExpectedDate] = useState(dayjs().add(2, 'day').format('YYYY-MM-DD'));

  const [deleteTarget, setDeleteTarget] = useState(null);

  const hydratedMedicines = useMemo(
    () => medicines.map(hydrateMedicineRecord),
    [medicines]
  );

  const hydratedPrescriptions = useMemo(
    () =>
      prescriptions.map((rx) =>
        hydratePrescriptionRecord(rx, { patients, doctors, hydratedMedicines })
      ),
    [prescriptions, patients, doctors, hydratedMedicines]
  );

  const counts = useMemo(() => {
    const pendingRx = hydratedPrescriptions.filter(
      (r) => r.status === 'Active' || r.status === 'Verified Rx'
    ).length;
    const stockAlerts = hydratedMedicines.filter(
      (m) => m.isOut || m.isExpired || m.isLow || m.isExpiringSoon
    ).length;
    const openPOs = purchaseOrders.filter((p) => p.status !== 'Received').length;
    return { pendingRx, stockAlerts, openPOs };
  }, [hydratedPrescriptions, hydratedMedicines, purchaseOrders]);

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'prescriptions', label: 'Prescriptions', icon: ClipboardList, count: counts.pendingRx },
      { id: 'inventory', label: 'Medicine Inventory', icon: Package, count: hydratedMedicines.length },
      { id: 'stock-monitor', label: 'Stock Monitoring', icon: AlertTriangle, count: counts.stockAlerts },
      { id: 'dispensing', label: 'Dispensing', icon: Pill, count: counts.pendingRx },
      { id: 'suppliers', label: 'Suppliers & POs', icon: Building2, count: counts.openPOs },
      { id: 'reports', label: 'Reports', icon: FileBarChart2 },
    ],
    [counts, hydratedMedicines.length]
  );

  const handleStartDispense = (rx) => {
    setPreselectRxId(rx?.id || null);
    setActiveTab('dispensing');
  };

  // Add / Edit Medicine Form
  const {
    register: registerMed,
    handleSubmit: handleMedSubmit,
    reset: resetMedForm,
  } = useForm();

  const openAddMedicine = () => {
    setEditingMed(null);
    resetMedForm({
      name: '',
      genericName: '',
      category: PHARMACY_CATEGORIES[0],
      manufacturer: '',
      batchNumber: `BN-${dayjs().format('YYMM')}`,
      stockQuantity: 100,
      reorderLevel: 30,
      unitPrice: 45,
      expiryDate: dayjs().add(14, 'month').format('YYYY-MM-DD'),
    });
    setMedModalOpen(true);
  };

  const openEditMedicine = (med) => {
    setEditingMed(med);
    resetMedForm({
      name: med.name,
      genericName: med.genericName,
      category: med.category,
      manufacturer: med.manufacturer,
      batchNumber: med.batchNumber,
      stockQuantity: med.stockQuantity,
      reorderLevel: med.reorderLevel,
      unitPrice: med.unitPrice,
      expiryDate: med.expiryDate,
    });
    setMedModalOpen(true);
  };

  const onSaveMedicine = (data) => {
    const payload = {
      ...data,
      stockQuantity: Number(data.stockQuantity) || 0,
      reorderLevel: Number(data.reorderLevel) || 20,
      unitPrice: Number(data.unitPrice) || 0,
    };
    if (editingMed) {
      updateMedicine(editingMed.id, payload);
    } else {
      addMedicine(payload);
    }
    setMedModalOpen(false);
    setEditingMed(null);
  };

  // Adjust Stock Modal Submit
  const handleConfirmStockAdjust = (e) => {
    e.preventDefault();
    if (!adjustMed) return;
    const numeric = Math.max(1, Number(adjustQty) || 1);
    const delta = adjustMode === 'add' ? numeric : -numeric;
    adjustMedicineStock(adjustMed.id, delta, {
      party: adjustNote.trim() || (adjustMode === 'add' ? 'Central Store Replenishment' : 'Manual Audit Adjustment'),
      reference: `${adjustMode === 'add' ? 'ADJ-IN' : 'ADJ-OUT'}-${dayjs().format('MMDD')}`,
    });
    setAdjustMed(null);
    setAdjustNote('');
  };

  // Add Supplier Form
  const {
    register: registerSup,
    handleSubmit: handleSupSubmit,
    reset: resetSupForm,
  } = useForm();

  const openAddSupplier = () => {
    resetSupForm({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      city: 'Chennai, TN',
      gstin: '',
      category: 'General Formulary',
    });
    setSupplierModalOpen(true);
  };

  const onSaveSupplier = (data) => {
    addSupplier({ ...data, activeSkus: 0 });
    setSupplierModalOpen(false);
  };

  // Create Purchase Order Helper
  const openCreatePO = (med = null, supplierId = null) => {
    const targetMed = med || hydratedMedicines.find((m) => m.isOut || m.isLow) || hydratedMedicines[0];
    setPoMedId(targetMed?.id || '');
    setPoSupplierId(supplierId || suppliers[0]?.id || '');
    setPoQty(targetMed?.suggestedReorderQty || 50);
    setPoExpectedDate(dayjs().add(2, 'day').format('YYYY-MM-DD'));
    setPoModalOpen(true);
  };

  const selectedPoMed = useMemo(
    () => hydratedMedicines.find((m) => m.id === poMedId) || null,
    [hydratedMedicines, poMedId]
  );

  const handleConfirmPO = (e) => {
    e.preventDefault();
    if (!poSupplierId || !poMedId) return;
    createPurchaseOrder({
      supplierId: poSupplierId,
      medicineId: poMedId,
      quantity: Math.max(1, Number(poQty) || 1),
      unitPrice: selectedPoMed?.unitPrice || 0,
      expectedDate: poExpectedDate,
    });
    setPoModalOpen(false);
  };

  return (
    <AdminPage>
      <div className="space-y-5">
        <OperationsPageHeader
          eyebrow="Clinical Services · Dispensary & Supply Chain"
          title="Pharmacy Management"
          description="Monitor live inventory availability, fulfill active prescriptions through safety-checked dispensing, manage vendor purchase orders, and track near-expiry lots."
          operationalMeta={[
            {
              label: `${counts.pendingRx} Prescriptions to Dispense`,
              dot: counts.pendingRx > 0 ? 'bg-[#147F80]' : 'bg-[#16A37A]',
            },
            {
              label: `${counts.stockAlerts} Inventory / Expiry Alerts`,
              dot: counts.stockAlerts > 0 ? 'bg-[#E5A329]' : 'bg-[#16A37A]',
            },
            {
              label: `${counts.openPOs} Open Purchase Orders`,
              dot: 'bg-[#4285C5]',
            },
          ]}
          secondaryActions={[
            {
              label: 'New PO',
              icon: ShoppingCart,
              active: activeTab === 'suppliers',
              onClick: () => openCreatePO(),
            },
            {
              label: 'Dispense Queue',
              icon: Activity,
              active: activeTab === 'dispensing',
              onClick: () => setActiveTab('dispensing'),
            },
          ]}
          primaryAction={{
            label: 'Add Medicine',
            icon: Plus,
            onClick: openAddMedicine,
          }}
        />

        <OperationsSubNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          layoutId="pharmacy-subnav"
        />

        {activeTab === 'overview' && (
          <PharmacyOverviewTab
            hydratedMedicines={hydratedMedicines}
            hydratedPrescriptions={hydratedPrescriptions}
            purchaseOrders={purchaseOrders}
            onNavigateTab={setActiveTab}
            onStartDispense={handleStartDispense}
            onVerifyRx={verifyPrescription}
            onOpenCreatePO={(med) => openCreatePO(med)}
          />
        )}

        {activeTab === 'prescriptions' && (
          <PharmacyPrescriptionsTab
            hydratedPrescriptions={hydratedPrescriptions}
            settings={settings}
            onVerifyRx={verifyPrescription}
            onStartDispense={handleStartDispense}
          />
        )}

        {activeTab === 'inventory' && (
          <PharmacyInventoryTab
            hydratedMedicines={hydratedMedicines}
            pharmacyTransactions={pharmacyTransactions}
            onAddMedicine={openAddMedicine}
            onEditMedicine={openEditMedicine}
            onAdjustStock={(med) => {
              setAdjustMed(med);
              setAdjustMode('add');
              setAdjustQty(25);
              setAdjustNote('');
            }}
            onCreatePO={(med) => openCreatePO(med)}
            onDeleteMedicine={setDeleteTarget}
          />
        )}

        {activeTab === 'stock-monitor' && (
          <PharmacyStockMonitorTab
            hydratedMedicines={hydratedMedicines}
            onOpenCreatePO={(med) => openCreatePO(med)}
            onAdjustStock={(med) => {
              setAdjustMed(med);
              setAdjustMode('add');
              setAdjustQty(med.suggestedReorderQty || 25);
              setAdjustNote('Stock replenishment adjustment');
            }}
          />
        )}

        {activeTab === 'dispensing' && (
          <PharmacyDispensingTab
            hydratedPrescriptions={hydratedPrescriptions}
            hydratedMedicines={hydratedMedicines}
            initialSelectedRxId={preselectRxId}
            settings={settings}
            onDispensePrescription={dispensePrescription}
            onClearPreselect={() => setPreselectRxId(null)}
          />
        )}

        {activeTab === 'suppliers' && (
          <PharmacySuppliersTab
            suppliers={suppliers}
            purchaseOrders={purchaseOrders}
            pharmacyTransactions={pharmacyTransactions}
            onOpenAddSupplier={openAddSupplier}
            onOpenCreatePO={openCreatePO}
            onReceivePO={receivePurchaseOrder}
          />
        )}

        {activeTab === 'reports' && (
          <PharmacyReportsTab
            hydratedMedicines={hydratedMedicines}
            pharmacyTransactions={pharmacyTransactions}
            purchaseOrders={purchaseOrders}
          />
        )}
      </div>

      {/* Add / Edit Medicine Modal */}
      <Modal
        isOpen={medModalOpen}
        onClose={() => {
          setMedModalOpen(false);
          setEditingMed(null);
        }}
        title={editingMed ? `Edit Formulation · ${editingMed.id}` : 'Add Medicine SKU to Formulary'}
        subtitle="Maintain batch traceability, reorder floor, unit rate, and expiry metadata."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setMedModalOpen(false);
                setEditingMed(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="med-form">
              {editingMed ? 'Save Changes' : 'Add Medicine'}
            </Button>
          </div>
        }
      >
        <form id="med-form" onSubmit={handleMedSubmit(onSaveMedicine)} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Brand / Medicine Name *
              </label>
              <input
                type="text"
                {...registerMed('name', { required: true })}
                placeholder="e.g., Tab. Atorvastatin 20mg"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Generic Name
              </label>
              <input
                type="text"
                {...registerMed('genericName')}
                placeholder="Auto-derived or custom salt"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#147F80]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Category *</label>
              <select
                {...registerMed('category', { required: true })}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              >
                {PHARMACY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Manufacturer *
              </label>
              <input
                type="text"
                {...registerMed('manufacturer', { required: true })}
                placeholder="e.g., Sun Pharma"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Batch Number *</label>
              <input
                type="text"
                {...registerMed('batchNumber', { required: true })}
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Available Qty</label>
              <input
                type="number"
                min={0}
                {...registerMed('stockQuantity', { required: true })}
                className="w-full h-9 px-3 text-xs tabular-nums border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Reorder Floor</label>
              <input
                type="number"
                min={1}
                {...registerMed('reorderLevel', { required: true })}
                className="w-full h-9 px-3 text-xs tabular-nums border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Unit Price (₹)</label>
              <input
                type="number"
                min={1}
                step="0.01"
                {...registerMed('unitPrice', { required: true })}
                className="w-full h-9 px-3 text-xs tabular-nums border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Expiry Date *</label>
              <input
                type="date"
                {...registerMed('expiryDate', { required: true })}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={Boolean(adjustMed)}
        onClose={() => setAdjustMed(null)}
        title={adjustMed ? `Adjust Inventory Balance · ${adjustMed.name}` : 'Adjust Stock'}
        subtitle={adjustMed ? `Current Available: ${adjustMed.stockQuantity} units · Batch ${adjustMed.batchNumber}` : ''}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAdjustMed(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="adjust-stock-form">
              Confirm Adjustment
            </Button>
          </div>
        }
      >
        {adjustMed && (
          <form id="adjust-stock-form" onSubmit={handleConfirmStockAdjust} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'add', label: 'Add / Restock (+)' },
                { id: 'deduct', label: 'Deduct / Write-off (-)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAdjustMode(opt.id)}
                  className={`h-9 rounded-lg text-xs font-semibold border transition-colors ${
                    adjustMode === opt.id
                      ? 'bg-[#172B3A] border-[#172B3A] text-white'
                      : 'bg-[#FAFBFC] border-[#E5EDF1] text-[#64748B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Quantity Units</label>
              <input
                type="number"
                min={1}
                required
                value={adjustQty}
                onChange={(e) => setAdjustQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-9 px-3 text-xs font-semibold tabular-nums border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Adjustment Reason / Audit Note
              </label>
              <input
                type="text"
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="e.g., Emergency stock transfer or physical count reconciliation"
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Add Supplier Modal */}
      <Modal
        isOpen={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        title="Register Pharmaceutical Vendor"
        subtitle="Add an institutional supplier to the Pharmacy Purchase Directory."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setSupplierModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="add-supplier-form">
              Save Supplier
            </Button>
          </div>
        }
      >
        <form id="add-supplier-form" onSubmit={handleSupSubmit(onSaveSupplier)} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Vendor Company Name *
              </label>
              <input
                type="text"
                {...registerSup('name', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Account Representative *
              </label>
              <input
                type="text"
                {...registerSup('contactPerson', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Phone *</label>
              <input
                type="text"
                {...registerSup('phone', { required: true })}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Email</label>
              <input
                type="email"
                {...registerSup('email')}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">City</label>
              <input
                type="text"
                {...registerSup('city')}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">GSTIN</label>
              <input
                type="text"
                {...registerSup('gstin')}
                className="w-full h-9 px-3 text-xs font-mono border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">
                Primary Supply Specialization
              </label>
              <input
                type="text"
                {...registerSup('category')}
                className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Create Purchase Order Modal */}
      <Modal
        isOpen={poModalOpen}
        onClose={() => setPoModalOpen(false)}
        title="Create Pharmacy Purchase Order"
        subtitle="Generate an authorized replenishment order to a contracted distributor."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPoModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="create-po-form">
              Issue Purchase Order
            </Button>
          </div>
        }
      >
        <form id="create-po-form" onSubmit={handleConfirmPO} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Supplier *</label>
            <select
              value={poSupplierId}
              onChange={(e) => setPoSupplierId(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1">Medicine SKU *</label>
            <select
              value={poMedId}
              onChange={(e) => {
                const id = e.target.value;
                setPoMedId(id);
                const m = hydratedMedicines.find((x) => x.id === id);
                if (m) setPoQty(m.suggestedReorderQty);
              }}
              className="w-full h-9 px-3 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
            >
              {hydratedMedicines.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.id}] {m.name} · Current: {m.stockQuantity} ({m.stockStatus})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Order Quantity</label>
              <input
                type="number"
                min={1}
                required
                value={poQty}
                onChange={(e) => setPoQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-9 px-3 text-xs font-semibold tabular-nums border border-[#E5EDF1] rounded-lg bg-white text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Expected Delivery</label>
              <input
                type="date"
                value={poExpectedDate}
                onChange={(e) => setPoExpectedDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-[#E5EDF1] rounded-lg bg-[#FAFBFC] text-[#172B3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1">Est. PO Value</label>
              <div className="h-9 px-3 rounded-lg border border-[#E5EDF1] bg-[#FAFBFC] flex items-center text-xs font-bold text-[#147F80] tabular-nums">
                {formatINR((Number(poQty) || 0) * (selectedPoMed?.unitPrice || 0))}
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMedicine(deleteTarget.id);
        }}
        title="Remove Medicine SKU"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.id}) from the active formulary?`
            : ''
        }
        confirmLabel="Remove Medicine"
        variant="danger"
      />
    </AdminPage>
  );
}
