import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import dayjs from 'dayjs';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { useHospital } from '../../context/HospitalContext';
import { useFinance } from '../../hooks/useFinance';
import { calculateInvoiceTotals, formatINR } from '../../utils/formatters';

const SERVICE_CATEGORIES = [
  'Consultation',
  'Laboratory Tests',
  'Pharmacy',
  'Room Charges',
  'Procedures',
  'Other Services',
];

const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'Bank Transfer'];

export default function InvoiceFormModal({ isOpen, onClose, initialData = null }) {
  const { patients, departments, settings } = useHospital();
  const { createInvoice, updateInvoice } = useFinance();
  const isEditing = Boolean(initialData?.id);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patientId: '',
      department: 'Cardiology',
      invoiceDate: dayjs().format('YYYY-MM-DD'),
      items: [{ category: 'Consultation', description: '', quantity: 1, unitPrice: 800 }],
      taxPercent: settings?.consultationSettings?.defaultTaxPercent ?? 5,
      discount: 0,
      paidAmount: 0,
      paymentMethod: 'UPI',
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({ ...initialData });
      } else {
        reset({
          patientId: patients[0]?.id || '',
          department: departments[0]?.name || 'Cardiology',
          invoiceDate: dayjs().format('YYYY-MM-DD'),
          items: [
            {
              category: 'Consultation',
              description: 'Specialist Consultation Fee',
              quantity: 1,
              unitPrice: 800,
            },
          ],
          taxPercent: settings?.consultationSettings?.defaultTaxPercent ?? 5,
          discount: 0,
          paidAmount: 0,
          paymentMethod: 'UPI',
        });
      }
    }
  }, [isOpen, initialData, reset, patients, departments, settings]);

  const watchItems = watch('items');
  const watchTax = watch('taxPercent');
  const watchDiscount = watch('discount');
  const watchPaid = watch('paidAmount');

  const totals = calculateInvoiceTotals(watchItems, watchTax, watchDiscount);
  const balanceDue = Math.max(0, totals.totalAmount - (Number(watchPaid) || 0));

  const onSubmit = (values) => {
    const cleanedItems = values.items.map((item) => ({
      ...item,
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
    }));
    const payload = {
      ...values,
      items: cleanedItems,
      taxPercent: Number(values.taxPercent) || 0,
      discount: Number(values.discount) || 0,
      paidAmount: Number(values.paidAmount) || 0,
    };
    if (isEditing) {
      updateInvoice(initialData.id, payload);
    } else {
      createInvoice(payload);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Invoice · ${initialData.id}` : 'Generate Hospital Invoice'}
      subtitle="Add itemized clinical, pharmacy, laboratory, or room charges."
      size="xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="invoice-form"
            className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
          >
            {isEditing ? 'Update Invoice' : 'Generate Invoice'}
          </button>
        </>
      }
    >
      <form id="invoice-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient *</label>
            <select
              {...register('patientId', { required: 'Select a patient' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
            <select
              {...register('department', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Invoice Date *</label>
            <input
              type="date"
              {...register('invoiceDate', { required: true })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-primary">Billable Services & Charges</span>
            <button
              type="button"
              onClick={() =>
                append({ category: 'Laboratory Tests', description: '', quantity: 1, unitPrice: 500 })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service
            </button>
          </div>

          <div className="divide-y divide-slate-100 p-3 space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-2.5 pt-2 first:pt-0 items-start">
                <div className="col-span-12 sm:col-span-3">
                  <label className="block text-[10px] font-medium text-slate-500 mb-1">Category</label>
                  <select
                    {...register(`items.${index}.category`)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-12 sm:col-span-4">
                  <label className="block text-[10px] font-medium text-slate-500 mb-1">Description *</label>
                  <input
                    type="text"
                    placeholder="Service description"
                    {...register(`items.${index}.description`, { required: 'Required' })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                  {errors.items?.[index]?.description && (
                    <p className="text-[10px] text-red-600 mt-0.5">Description required</p>
                  )}
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <label className="block text-[10px] font-medium text-slate-500 mb-1">Qty</label>
                  <input
                    type="number"
                    min="1"
                    {...register(`items.${index}.quantity`, { min: 1 })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="col-span-6 sm:col-span-2">
                  <label className="block text-[10px] font-medium text-slate-500 mb-1">Unit Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    {...register(`items.${index}.unitPrice`, { min: 0 })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1 flex justify-end pt-5">
                  <button
                    type="button"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                    className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 rounded-lg"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tax, Discount, Payment & Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tax (%)</label>
              <input
                type="number"
                min="0"
                max="28"
                {...register('taxPercent')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Discount (₹)</label>
              <input
                type="number"
                min="0"
                {...register('discount')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Amount Paid Now (₹)</label>
              <input
                type="number"
                min="0"
                {...register('paidAmount')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method</label>
              <select
                {...register('paymentMethod')}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-medium text-ink-primary">{formatINR(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST / Tax ({watchTax || 0}%)</span>
              <span className="font-medium text-ink-primary">{formatINR(totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount</span>
              <span className="font-medium text-emerald-700">− {formatINR(totals.discountVal)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-ink-primary">
              <span>Net Payable</span>
              <span>{formatINR(totals.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600 pt-1">
              <span>Remaining Balance</span>
              <span className="font-semibold text-amber-700">{formatINR(balanceDue)}</span>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

