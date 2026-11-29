import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  Building,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  FileText,
  Ship,
  Box,
  Edit,
  ArrowLeft,
  Plus,
  Loader2,
  CheckCircle2,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { Party, PartyCharge, ChargeMaster } from '../types/index';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { formatCurrencyWithSymbol } from '../utils/currency';

interface PartyDetailPageProps {
  partyId: string;
  onBack: () => void;
  onCreateInvoice: (party: Party) => void;
  onViewInvoice: (invoiceId: string) => void;
}

export const PartyDetailPage: React.FC<PartyDetailPageProps> = ({
  partyId,
  onBack,
  onCreateInvoice,
  onViewInvoice,
}) => {
  const [party, setParty] = useState<Party | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'charges' | 'invoices' | 'jobs' | 'containers' | 'payments'>('overview');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editSection, setEditSection] = useState<'party' | 'contact' | 'billing' | 'gst' | 'address'>('party');
  const [editFormData, setEditFormData] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Party Charge Rates State
  const [isChargeModalOpen, setIsChargeModalOpen] = useState(false);
  const [chargeMasters, setChargeMasters] = useState<ChargeMaster[]>([]);
  const [chargeFormData, setChargeFormData] = useState<{
    id?: string;
    chargeMasterId?: string;
    chargeName: string;
    billFormat: 'ALL' | 'HT_BILL' | 'EMPTY_CONTAINER' | 'FORWARDING' | 'CREDIT_NOTE' | 'PROFORMA';
    description: string;
    rate: number;
    unit: string;
    gstRate: number;
    isActive: boolean;
  }>({
    chargeName: '',
    billFormat: 'ALL',
    description: '',
    rate: 0,
    unit: 'PER_CONTAINER',
    gstRate: 18,
    isActive: true,
  });
  const [savingCharge, setSavingCharge] = useState(false);

  const fetchParty = async () => {
    setLoading(true);
    try {
      const data = await api.getParty(partyId);
      setParty(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParty();
    api.getCharges(true).then(setChargeMasters).catch(() => []);
  }, [partyId]);

  const openAddChargeModal = () => {
    setChargeFormData({
      chargeName: '',
      billFormat: 'ALL',
      description: '',
      rate: 0,
      unit: 'PER_CONTAINER',
      gstRate: 18,
      isActive: true,
    });
    setIsChargeModalOpen(true);
  };

  const openEditChargeModal = (c: PartyCharge) => {
    setChargeFormData({
      id: c.id,
      chargeMasterId: c.chargeMasterId || '',
      chargeName: c.chargeName,
      billFormat: c.billFormat || 'ALL',
      description: c.description || '',
      rate: c.rate,
      unit: c.unit || 'PER_CONTAINER',
      gstRate: c.gstRate || 18,
      isActive: c.isActive !== false,
    });
    setIsChargeModalOpen(true);
  };

  const handleSaveCharge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!party) return;
    if (!chargeFormData.chargeName.trim()) {
      alert('Please enter a charge name.');
      return;
    }
    setSavingCharge(true);
    try {
      await api.savePartyCharge(party.id, chargeFormData);
      setIsChargeModalOpen(false);
      fetchParty();
    } catch (err: any) {
      alert(err.message || 'Failed to save charge rate.');
    } finally {
      setSavingCharge(false);
    }
  };

  const handleDeleteCharge = async (chargeId: string, chargeName: string) => {
    if (!party) return;
    if (!window.confirm(`Are you sure you want to delete rate for "${chargeName}"?`)) return;
    try {
      await api.deletePartyCharge(party.id, chargeId);
      fetchParty();
    } catch (err: any) {
      alert(err.message || 'Failed to delete charge rate.');
    }
  };

  const openEditor = (section: 'party' | 'contact' | 'billing' | 'gst' | 'address') => {
    if (!party) return;
    setEditSection(section);
    setEditFormData({ ...party });
    setIsEditModalOpen(true);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!party) return;
    setSaving(true);
    try {
      await api.updateParty(party.id, editFormData);
      setIsEditModalOpen(false);
      fetchParty();
    } catch (e) {
      alert('Error updating party details');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
        <span>Loading Party Profile...</span>
      </div>
    );
  }

  if (!party) {
    return (
      <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
        <p className="text-slate-600 mb-4">Party not found or was removed.</p>
        <button onClick={onBack} className="text-xs text-blue-600 font-semibold hover:underline">
          Return to Parties Master
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Parties List</span>
        </button>

        <button
          onClick={() => onCreateInvoice(party)}
          className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Create Invoice for this Party</span>
        </button>
      </div>

      {/* Main Party Profile Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{party.legalName}</h1>
              {party.isGstVerified && (
                <Badge variant="blue" size="sm">
                  <ShieldCheck className="w-3.5 h-3.5" /> GST Verified
                </Badge>
              )}
              {party.hasManualOverride && (
                <Badge variant="amber" size="sm">
                  Manually Updated
                </Badge>
              )}
              <Badge variant={party.gstStatus === 'Active' ? 'green' : 'amber'} size="sm">
                {party.gstStatus}
              </Badge>
            </div>
            {party.tradeName && <p className="text-xs text-slate-500 mt-0.5">Exporter Name: {party.tradeName}</p>}
            <p className="text-xs font-mono font-semibold text-blue-700 mt-1">GSTIN: {party.gstin}</p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-center min-w-[360px]">
            <div>
              <p className="text-[10px] text-slate-500 uppercase">Invoices</p>
              <p className="text-base font-bold text-slate-900">{party.invoices?.length || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase">Party Rates</p>
              <p className="text-base font-bold text-teal-700">{party.partyCharges?.length || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase">Jobs</p>
              <p className="text-base font-bold text-slate-900">{party.jobs?.length || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase">Containers</p>
              <p className="text-base font-bold text-slate-900">{party.containers?.length || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase">Outstanding</p>
              <p className="text-base font-bold text-rose-600">
                ₹{(party.outstanding || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-t border-slate-100 pt-3 text-xs overflow-x-auto">
          {(['overview', 'charges', 'invoices', 'jobs', 'containers', 'payments'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg font-semibold uppercase tracking-wider text-[11px] transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-red-50 text-red-700 font-bold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>{tab === 'charges' ? 'Rates & Tariff' : tab}</span>
              {tab === 'charges' && (
                <span className="text-[10px] bg-red-200/60 text-red-900 px-1.5 py-0.2 rounded-full font-bold">
                  {party.partyCharges?.length || 0}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab: Overview (Detailed Sections with individual Edit buttons) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Party Details [Edit] */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Party Details
              </h3>
              <button
                onClick={() => openEditor('party')}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-slate-400">Party Name:</span> <strong className="text-slate-900">{party.legalName}</strong></p>
              <p><span className="text-slate-400">Exporter Name:</span> <span className="text-slate-800">{party.tradeName || 'N/A'}</span></p>
              <p><span className="text-slate-400">Vendor Code:</span> <span className="font-mono text-slate-800">{party.vendorCode || 'N/A'}</span></p>
              <p><span className="text-slate-400">Notes:</span> <span className="text-slate-600">{party.notes || 'None'}</span></p>
            </div>
          </div>

          {/* Section 2: Contact Details [Edit] */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Contact Details
              </h3>
              <button
                onClick={() => openEditor('contact')}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-slate-400">Contact Person:</span> <strong className="text-slate-900">{party.contactPerson || 'N/A'}</strong></p>
              <p><span className="text-slate-400">Mobile Phone:</span> <span className="font-mono text-slate-800">{party.mobile || 'N/A'}</span></p>
              <p><span className="text-slate-400">Email Address:</span> <span className="text-slate-800">{party.email || 'N/A'}</span></p>
            </div>
          </div>

          {/* Section 3: Billing & Shipping Details [Edit] */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Billing & Shipping Details
              </h3>
              <button
                onClick={() => openEditor('billing')}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-slate-400">Billing Address:</span></p>
              <p className="text-slate-800 bg-slate-50 p-2 rounded border border-slate-100">{party.billingAddress || party.registeredAddress}</p>
              <p className="mt-2"><span className="text-slate-400">Shipping / Delivery CFS Yard:</span></p>
              <p className="text-slate-800 bg-slate-50 p-2 rounded border border-slate-100">{party.shippingAddress || 'Same as billing'}</p>
            </div>
          </div>

          {/* Section 4: GST & Tax Details [Edit] */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                GST Registration Details
              </h3>
              <button
                onClick={() => openEditor('gst')}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>View / Edit</span>
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-slate-400">GSTIN:</span> <strong className="font-mono text-blue-700">{party.gstin}</strong></p>
              <p><span className="text-slate-400">State / Code:</span> <span className="text-slate-800">{party.state} (Code: {party.stateCode})</span></p>
              <p><span className="text-slate-400">Registration Status:</span> <span className="text-emerald-700 font-semibold">{party.gstStatus}</span></p>
              <p><span className="text-slate-400">Last GST Verification:</span> <span className="text-slate-600">{party.gstVerifiedAt ? new Date(party.gstVerifiedAt).toLocaleDateString() : 'Manual Entry'}</span></p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Party Rates & Charges */}
      {activeTab === 'charges' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-red-600" />
                <span>Configured Party Charges & Rates</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                These rates automatically auto-populate when creating bills (Empty Container, H&T Bill, Forwarding, Credit Note) for {party.legalName}.
              </p>
            </div>
            <button
              onClick={openAddChargeModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-xs transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Charge Rate</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3 w-10 text-center">#</th>
                  <th className="p-3">Charge Name</th>
                  <th className="p-3">Applicable Bill Format</th>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Rate (₹)</th>
                  <th className="p-3 text-center">Unit</th>
                  <th className="p-3 text-center">GST Rate</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(!party.partyCharges || party.partyCharges.length === 0) ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400">
                      No custom rates configured for this party. Invoices will use standard tariff unless configured here.
                      <div className="mt-2">
                        <button
                          onClick={openAddChargeModal}
                          className="text-xs text-red-600 hover:text-red-700 font-semibold underline cursor-pointer"
                        >
                          + Configure first charge rate now
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  party.partyCharges.map((pc, idx) => (
                    <tr key={pc.id} className="hover:bg-slate-50">
                      <td className="p-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-900">{pc.chargeName}</td>
                      <td className="p-3">
                        <Badge
                          variant={
                            pc.billFormat === 'EMPTY_CONTAINER'
                              ? 'emerald'
                              : pc.billFormat === 'HT_BILL'
                              ? 'blue'
                              : pc.billFormat === 'PROFORMA'
                              ? 'purple'
                              : pc.billFormat === 'FORWARDING'
                              ? 'purple'
                              : pc.billFormat === 'CREDIT_NOTE'
                              ? 'amber'
                              : 'slate'
                          }
                          size="sm"
                        >
                          {pc.billFormat === 'ALL'
                            ? 'All Bills'
                            : pc.billFormat === 'EMPTY_CONTAINER'
                            ? 'Empty Container'
                            : pc.billFormat === 'HT_BILL'
                            ? 'H & T Bill'
                            : pc.billFormat === 'FORWARDING'
                            ? 'Forwarding'
                            : pc.billFormat === 'CREDIT_NOTE'
                            ? 'Credit Note'
                            : pc.billFormat}
                        </Badge>
                      </td>
                      <td className="p-3 text-slate-600 max-w-xs truncate" title={pc.description || ''}>
                        {pc.description || '-'}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">
                        ₹{Number(pc.rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-center font-mono text-[11px] text-slate-600">
                        {pc.unit || 'PER_CONTAINER'}
                      </td>
                      <td className="p-3 text-center font-bold text-slate-700">
                        {pc.gstRate ?? 18}%
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant={pc.isActive !== false ? 'green' : 'slate'} size="sm">
                          {pc.isActive !== false ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditChargeModal(pc)}
                            className="p-1 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 cursor-pointer"
                            title="Edit Rate"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCharge(pc.id, pc.chargeName)}
                            className="p-1 text-slate-500 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer"
                            title="Delete Rate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Invoices */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Invoice No</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Taxable Amount</th>
                <th className="p-3 text-right">GST</th>
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-right">Balance</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {party.invoices?.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-blue-700">{inv.invoiceNumber}</td>
                  <td className="p-3 text-slate-600">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td className="p-3 text-right font-medium">{formatCurrencyWithSymbol(inv.taxableAmount, inv.currency)}</td>
                  <td className="p-3 text-right text-slate-600">{formatCurrencyWithSymbol(inv.totalGst, inv.currency)}</td>
                  <td className="p-3 text-right font-bold text-slate-900">{formatCurrencyWithSymbol(inv.grandTotal, inv.currency)}</td>
                  <td className="p-3 text-right font-bold text-rose-600">{formatCurrencyWithSymbol(inv.balanceAmount, inv.currency)}</td>
                  <td className="p-3">
                    <Badge variant={inv.status === 'PAID' ? 'green' : inv.status === 'FINALIZED' ? 'blue' : 'amber'}>
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => onViewInvoice(inv.id)}
                      className="text-xs text-blue-600 hover:underline font-semibold"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Jobs */}
      {activeTab === 'jobs' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Job Number</th>
                <th className="p-3">Port</th>
                <th className="p-3">Destination</th>
                <th className="p-3">Shipping Bill(s)</th>
                <th className="p-3 text-center">Containers</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {party.jobs?.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{j.jobNumber}</td>
                  <td className="p-3 text-slate-600">{j.port}</td>
                  <td className="p-3 text-slate-600">{j.destination || '-'}</td>
                  <td className="p-3 text-slate-600 font-mono text-[11px]">{j.sbNumber || '-'}</td>
                  <td className="p-3 text-center font-bold text-slate-800">{j._count?.containers || 0}</td>
                  <td className="p-3">
                    <Badge variant={j.status === 'ACTIVE' ? 'blue' : 'slate'}>{j.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Containers */}
      {activeTab === 'containers' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Container Number</th>
                <th className="p-3">Size / Type</th>
                <th className="p-3">Carting Date</th>
                <th className="p-3">Empty Gate-In</th>
                <th className="p-3">Stuffing Date</th>
                <th className="p-3">LDD Out Date</th>
                <th className="p-3">Ground Days</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {party.containers?.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-slate-900">{c.containerNumber}</td>
                  <td className="p-3">{c.size} {c.type}</td>
                  <td className="p-3 text-slate-600">{c.cartingDate ? new Date(c.cartingDate).toLocaleDateString() : '-'}</td>
                  <td className="p-3 text-slate-600">{c.emptyGateInDate ? new Date(c.emptyGateInDate).toLocaleDateString() : '-'}</td>
                  <td className="p-3 text-slate-600">{c.stuffingDate ? new Date(c.stuffingDate).toLocaleDateString() : '-'}</td>
                  <td className="p-3 text-slate-600">{c.lddOutDate ? new Date(c.lddOutDate).toLocaleDateString() : '-'}</td>
                  <td className="p-3 font-semibold text-slate-800">Empty: {c.emptyGroundRentDays}d | LDD: {c.loadedGroundDays}d</td>
                  <td className="p-3">
                    <Badge variant="blue">{c.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Payments */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Mode</th>
                <th className="p-3">Reference No</th>
                <th className="p-3">Recorded By</th>
                <th className="p-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {party.payments?.map((pmt) => (
                <tr key={pmt.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-600">{new Date(pmt.paymentDate).toLocaleDateString()}</td>
                  <td className="p-3 font-bold text-emerald-700">{formatCurrencyWithSymbol(pmt.amount, pmt.currency || 'INR')}</td>
                  <td className="p-3">{pmt.paymentMode}</td>
                  <td className="p-3 font-mono text-[11px]">{pmt.referenceNumber || '-'}</td>
                  <td className="p-3 text-slate-600">{pmt.recordedBy || 'System'}</td>
                  <td className="p-3 text-slate-500">{pmt.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Section Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit ${editSection.toUpperCase()} Details`}
        subtitle={`Update ${editSection} parameters for ${party.legalName}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveSection} className="space-y-4 text-xs">
          {editSection === 'party' && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Party Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.legalName || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, legalName: e.target.value })}
                  placeholder="e.g. MSK Logistics"
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Exporter Name</label>
                <input
                  type="text"
                  value={editFormData.tradeName || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, tradeName: e.target.value })}
                  placeholder="e.g. MSK Logistics Exporter"
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Vendor Code</label>
                <input
                  type="text"
                  value={editFormData.vendorCode || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, vendorCode: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
            </>
          )}

          {editSection === 'contact' && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Contact Person</label>
                <input
                  type="text"
                  value={editFormData.contactPerson || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, contactPerson: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Mobile Phone</label>
                <input
                  type="text"
                  value={editFormData.mobile || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editFormData.email || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
            </>
          )}

          {editSection === 'billing' && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Billing Address</label>
                <textarea
                  rows={3}
                  value={editFormData.billingAddress || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, billingAddress: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Shipping / Yard Address</label>
                <textarea
                  rows={2}
                  value={editFormData.shippingAddress || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, shippingAddress: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
            </>
          )}

          {editSection === 'gst' && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  required
                  value={editFormData.gstin || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, gstin: e.target.value.toUpperCase() })}
                  className="w-full rounded border border-slate-300 p-2 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  value={editFormData.state || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">State Code</label>
                <input
                  type="text"
                  value={editFormData.stateCode || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, stateCode: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2 font-mono"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add/Edit Charge Rate */}
      {isChargeModalOpen && (
        <Modal
          isOpen={isChargeModalOpen}
          onClose={() => setIsChargeModalOpen(false)}
          title={chargeFormData.id ? 'Edit Party Charge Rate' : 'Add Party Charge Rate'}
        >
          <form onSubmit={handleSaveCharge} className="space-y-4 text-xs">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select from Charge Master (Optional)
              </label>
              <select
                onChange={(e) => {
                  const mId = e.target.value;
                  if (!mId) return;
                  const master = chargeMasters.find((cm) => cm.id === mId);
                  if (master) {
                    setChargeFormData((prev) => ({
                      ...prev,
                      chargeMasterId: master.id,
                      chargeName: master.name,
                      description: master.description || prev.description,
                      rate: master.defaultRate || prev.rate,
                      unit: master.unit || prev.unit,
                      gstRate: master.gstRate || prev.gstRate,
                    }));
                  }
                }}
                className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800 bg-white"
              >
                <option value="">-- Choose from Standard Charge Master --</option>
                {chargeMasters.map((cm) => (
                  <option key={cm.id} value={cm.id}>
                    {cm.name} (Std: ₹{cm.defaultRate || 0} / {cm.unit || 'UNIT'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Charge Name *
              </label>
              <input
                type="text"
                required
                value={chargeFormData.chargeName}
                onChange={(e) => setChargeFormData({ ...chargeFormData, chargeName: e.target.value })}
                placeholder="e.g. Lift-On (LoLo) Fees, Storage Charges"
                className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800 font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Applicable Bill Format
                </label>
                <select
                  value={chargeFormData.billFormat}
                  onChange={(e) => setChargeFormData({ ...chargeFormData, billFormat: e.target.value as any })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800 bg-white"
                >
                  <option value="ALL">All Bill Formats</option>
                  <option value="EMPTY_CONTAINER">Empty Container Bill</option>
                  <option value="HT_BILL">H & T Bill</option>
                  <option value="PROFORMA">Proforma H&T Bill</option>
                  <option value="FORWARDING">Forwarding Bill</option>
                  <option value="CREDIT_NOTE">Credit Note</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rate (₹ INR) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0"
                  value={chargeFormData.rate}
                  onChange={(e) => setChargeFormData({ ...chargeFormData, rate: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 font-mono font-bold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit
                </label>
                <select
                  value={chargeFormData.unit}
                  onChange={(e) => setChargeFormData({ ...chargeFormData, unit: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800 bg-white"
                >
                  <option value="PER_CONTAINER">PER_CONTAINER</option>
                  <option value="PER_DAY">PER_DAY</option>
                  <option value="PER_JOB">PER_JOB</option>
                  <option value="PER_BL">PER_BL</option>
                  <option value="FLAT">FLAT</option>
                  <option value="PERCENTAGE">PERCENTAGE</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GST Rate (%)
                </label>
                <select
                  value={chargeFormData.gstRate}
                  onChange={(e) => setChargeFormData({ ...chargeFormData, gstRate: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800 bg-white font-semibold"
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18% (Standard Logistics)</option>
                  <option value={28}>28%</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description / Memo
              </label>
              <textarea
                rows={2}
                value={chargeFormData.description}
                onChange={(e) => setChargeFormData({ ...chargeFormData, description: e.target.value })}
                placeholder="Optional notes or contractual basis"
                className="w-full text-xs rounded-lg border border-slate-300 p-2 text-slate-800"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isChargeActive"
                checked={chargeFormData.isActive}
                onChange={(e) => setChargeFormData({ ...chargeFormData, isActive: e.target.checked })}
                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
              />
              <label htmlFor="isChargeActive" className="text-xs font-medium text-slate-700 cursor-pointer">
                Active (Auto-populate this rate when creating invoices)
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsChargeModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCharge}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                {savingCharge && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Charge Rate</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
