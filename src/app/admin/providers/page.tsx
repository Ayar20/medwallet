"use client";

import { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Stethoscope,
  Pill,
  ExternalLink,
  ShieldCheck,
  Phone,
  MapPin,
  Landmark,
  Sparkles,
  X,
} from "lucide-react";

interface ProviderItem {
  id: string;
  facilityName: string;
  facilityType: "pharmacy" | "primary_clinic" | "diagnostic_lab";
  facilityCode: string;
  state: string;
  lga: string;
  address: string;
  phone: string;
  bankCode: string;
  accountNumber: string;
  accountName?: string;
  isVerified: boolean;
  createdAt: string;
}

const NIGERIAN_BANKS = [
  { code: "058", name: "Guaranty Trust Bank (GTBank)" },
  { code: "057", name: "Zenith Bank" },
  { code: "044", name: "Access Bank" },
  { code: "033", name: "United Bank for Africa (UBA)" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "070", name: "Fidelity Bank" },
  { code: "214", name: "First City Monument Bank (FCMB)" },
  { code: "221", name: "Stanbic IBTC Bank" },
  { code: "035", name: "Wema Bank / ALAT" },
  { code: "101", name: "Providus Bank" },
  { code: "50211", name: "Kuda Microfinance Bank" },
  { code: "50515", name: "Moniepoint Microfinance Bank" },
  { code: "999992", name: "OPay / Paycom" },
  { code: "999991", name: "PalmPay" },
];

const NIGERIAN_STATES = [
  "FCT Abuja",
  "Lagos",
  "Benue",
  "Rivers",
  "Kano",
  "Oyo",
  "Enugu",
  "Kaduna",
  "Delta",
  "Anambra",
  "Edo",
  "Ogun",
  "Plateau",
];

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState<ProviderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Onboarding Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [onboardedResult, setOnboardedResult] = useState<any | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form Fields
  const [facilityName, setFacilityName] = useState("");
  const [facilityType, setFacilityType] = useState<"pharmacy" | "primary_clinic" | "diagnostic_lab">("pharmacy");
  const [state, setState] = useState("FCT Abuja");
  const [lga, setLga] = useState("Abuja Municipal");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("+23480");
  const [bankCode, setBankCode] = useState("058");
  const [accountNumber, setAccountNumber] = useState("");

  const loadProviders = () => {
    setLoading(true);
    fetch("/api/providers")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setProviders(json.providers || []);
        }
      })
      .catch((err) => console.error("Error loading providers:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityName,
          facilityType,
          state,
          lga,
          address,
          phone,
          bankCode,
          accountNumber,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.message || "Failed to onboard facility");
        setSubmitting(false);
        return;
      }

      // Success
      setOnboardedResult(data);
      loadProviders();
      // Reset form fields
      setFacilityName("");
      setAddress("");
      setAccountNumber("");
    } catch {
      setFormError("Network error submitting provider registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProviders = providers.filter((p) => {
    const matchesType = typeFilter === "all" || p.facilityType === typeFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.facilityName.toLowerCase().includes(q) ||
      p.facilityCode.includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.lga.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const pharmacyCount = providers.filter((p) => p.facilityType === "pharmacy").length;
  const clinicCount = providers.filter((p) => p.facilityType === "primary_clinic").length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-black-card border border-black-border p-6 rounded-2xl shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-green-light" />
            <h1 className="text-xl font-black text-white tracking-tight">Accredited Healthcare Providers</h1>
          </div>
          <p className="text-xs text-white-muted">
            Manage Care Giver terminals, assign 4-digit check-in codes, and configure instant Paystack NIP bank payouts.
          </p>
        </div>

        <button
          onClick={() => {
            setOnboardedResult(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green hover:bg-green-dark text-white text-xs font-bold shadow-lg shadow-green/20 transition-all min-h-tap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Accredit New Facility</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-black-card border border-black-border p-4 rounded-xl">
          <span className="text-xs font-bold text-white-muted uppercase">Total Accredited</span>
          <p className="text-2xl font-black text-white mt-1">{providers.length}</p>
          <span className="text-[10px] text-green-light font-mono">100% NIP Settlement Active</span>
        </div>

        <div className="bg-black-card border border-black-border p-4 rounded-xl">
          <span className="text-xs font-bold text-white-muted uppercase">Pharmacies (OTC & ACT)</span>
          <p className="text-2xl font-black text-bronze-light mt-1">{pharmacyCount}</p>
          <span className="text-[10px] text-white-muted font-mono">Wuse II, Garki, Utako, Ikeja</span>
        </div>

        <div className="bg-black-card border border-black-border p-4 rounded-xl">
          <span className="text-xs font-bold text-white-muted uppercase">Clinics & In-Patient</span>
          <p className="text-2xl font-black text-green-light mt-1">{clinicCount}</p>
          <span className="text-[10px] text-white-muted font-mono">Primary Care & Maternity</span>
        </div>

        <div className="bg-black-card border border-black-border p-4 rounded-xl">
          <span className="text-xs font-bold text-white-muted uppercase">NIP Payout Rail</span>
          <p className="text-2xl font-black text-white mt-1">&lt; 0.6s</p>
          <span className="text-[10px] text-green-light font-mono">Sub-3-second CBN guarantee</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-black-card border border-black-border p-3.5 rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-white-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search facility name, state, or 4-digit code..."
            className="w-full bg-black-elevated border border-black-border rounded-lg pl-9 pr-3.5 py-2 text-xs text-white placeholder-white-muted outline-none focus:border-green"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {[
            { id: "all", label: "All Facilities" },
            { id: "pharmacy", label: "Pharmacies" },
            { id: "primary_clinic", label: "Primary Clinics" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-tap ${
                typeFilter === tab.id
                  ? "bg-green/15 text-green-light border border-green/40 shadow-sm"
                  : "bg-black-elevated text-white-muted border border-black-border hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Provider List Grid */}
      {loading ? (
        <div className="p-12 text-center bg-black-card border border-black-border rounded-2xl">
          <div className="w-8 h-8 border-2 border-green border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-white-muted">Loading accredited network...</p>
        </div>
      ) : filteredProviders.length === 0 ? (
        <div className="p-12 text-center bg-black-card border border-black-border rounded-2xl space-y-3">
          <Building2 className="w-10 h-10 text-white-muted mx-auto" />
          <p className="text-sm font-bold text-white">No facilities match your search criteria.</p>
          <p className="text-xs text-white-muted">Try clearing your filters or onboard a new provider facility.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProviders.map((p) => {
            const isPharmacy = p.facilityType === "pharmacy";
            const bankName = NIGERIAN_BANKS.find((b) => b.code === p.bankCode)?.name || `Bank (${p.bankCode})`;

            return (
              <div
                key={p.id}
                className="bg-black-card border border-black-border rounded-2xl p-5 space-y-4 hover:border-white/20 transition-all flex flex-col justify-between shadow-md"
              >
                <div className="space-y-3">
                  {/* Card Header: Type Badge + 4-digit code */}
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                        isPharmacy
                          ? "bg-bronze/15 text-bronze-light border-bronze/40"
                          : "bg-green/15 text-green-light border-green/40"
                      }`}
                    >
                      {isPharmacy ? <Pill className="w-3 h-3" /> : <Stethoscope className="w-3 h-3" />}
                      <span>{isPharmacy ? "Community Pharmacy" : "Primary Clinic"}</span>
                    </span>

                    <div className="text-right">
                      <span className="text-[9px] text-white-muted uppercase block font-mono">Terminal Code</span>
                      <button
                        onClick={() => handleCopy(p.facilityCode)}
                        title="Click to copy code"
                        className="inline-flex items-center gap-1 font-mono font-bold text-xs bg-black-elevated border border-black-border px-2 py-0.5 rounded text-white hover:border-green"
                      >
                        <span>{p.facilityCode}</span>
                        {copiedCode === p.facilityCode ? (
                          <Check className="w-3 h-3 text-green-light" />
                        ) : (
                          <Copy className="w-3 h-3 text-white-muted" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Facility Name & Location */}
                  <div>
                    <h3 className="font-extrabold text-white text-base leading-snug">{p.facilityName}</h3>
                    <p className="text-xs text-white-muted flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-bronze-light" />
                      <span>{p.lga}, {p.state}</span>
                    </p>
                    <p className="text-[11px] text-white-subtle line-clamp-1 mt-0.5">{p.address}</p>
                  </div>

                  {/* NIP Settlement Box */}
                  <div className="bg-black-elevated rounded-xl p-3 border border-black-border text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-white-muted uppercase font-bold flex items-center gap-1">
                        <Landmark className="w-3 h-3 text-green-light" />
                        <span>NIP Settlement NUBAN</span>
                      </span>
                      <span className="text-[10px] text-green-light font-bold">Auto-Pay</span>
                    </div>
                    <p className="font-mono text-white text-xs font-bold tracking-wider">
                      {p.accountNumber || "0123456789"}
                    </p>
                    <p className="text-[10px] text-white-muted truncate">{bankName}</p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-black-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-[11px] text-white-muted">
                    <Phone className="w-3 h-3" />
                    <span>{p.phone}</span>
                  </div>

                  <a
                    href={`/provider/terminal`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-green-light hover:underline text-xs font-bold"
                  >
                    <span>Terminal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Onboarding Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-black-card border border-black-border rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-white-muted hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            {!onboardedResult ? (
              <>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-green/20 border border-green text-green-light flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-black text-white">Accredit Healthcare Facility</h2>
                  </div>
                  <p className="text-xs text-white-muted">
                    Register a hospital or pharmacy for point-of-care adjudication & instant NIP settlement.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleOnboardSubmit} className="space-y-4">
                  {/* Facility Name */}
                  <div>
                    <label className="text-xs font-bold text-white-muted uppercase">Facility Name</label>
                    <input
                      type="text"
                      required
                      value={facilityName}
                      onChange={(e) => setFacilityName(e.target.value)}
                      placeholder="e.g. HealthPlus Pharmacy Wuse II or Garki General Hospital"
                      className="w-full bg-black-elevated border border-black-border rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-green mt-1 min-h-tap"
                    />
                  </div>

                  {/* Facility Type Selector */}
                  <div>
                    <label className="text-xs font-bold text-white-muted uppercase">Facility Care Tier</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => setFacilityType("pharmacy")}
                        className={`p-3 rounded-xl border text-left transition-all min-h-tap ${
                          facilityType === "pharmacy"
                            ? "bg-bronze/15 border-bronze text-white shadow-sm"
                            : "bg-black-elevated border-black-border text-white-muted"
                        }`}
                      >
                        <p className="text-xs font-bold flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-bronze-light" />
                          <span>Community Pharmacy</span>
                        </p>
                        <p className="text-[10px] text-white-muted mt-0.5">
                          Restricted to Malaria ACTs, ORS, URTIs, Peptic drugs
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFacilityType("primary_clinic")}
                        className={`p-3 rounded-xl border text-left transition-all min-h-tap ${
                          facilityType === "primary_clinic"
                            ? "bg-green/15 border-green text-white shadow-sm"
                            : "bg-black-elevated border-black-border text-white-muted"
                        }`}
                      >
                        <p className="text-xs font-bold flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-green-light" />
                          <span>Primary Clinic / Hospital</span>
                        </p>
                        <p className="text-[10px] text-white-muted mt-0.5">
                          Full Clinical GP Consultations, Antenatal & In-Patient
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* State & LGA */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-white-muted uppercase">State</label>
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full bg-black-elevated border border-black-border rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-green mt-1 min-h-tap"
                      >
                        {NIGERIAN_STATES.map((s) => (
                          <option key={s} value={s} className="bg-black-card text-white">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-white-muted uppercase">LGA</label>
                      <input
                        type="text"
                        required
                        value={lga}
                        onChange={(e) => setLga(e.target.value)}
                        placeholder="e.g. Abuja Municipal, Ikeja, Makurdi"
                        className="w-full bg-black-elevated border border-black-border rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-green mt-1 min-h-tap"
                      />
                    </div>
                  </div>

                  {/* Physical Address */}
                  <div>
                    <label className="text-xs font-bold text-white-muted uppercase">Physical Street Address</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Plot 14 Aminu Kano Crescent, Wuse II"
                      className="w-full bg-black-elevated border border-black-border rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-green mt-1 min-h-tap"
                    />
                  </div>

                  {/* Contact Phone */}
                  <div>
                    <label className="text-xs font-bold text-white-muted uppercase">Facility Contact Phone</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+2348021112233"
                      className="w-full bg-black-elevated border border-black-border rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-green mt-1 min-h-tap font-mono"
                    />
                  </div>

                  {/* Bank NIP Settlement Section */}
                  <div className="p-4 rounded-xl bg-black-elevated border border-black-border space-y-3">
                    <span className="text-xs font-bold text-green-light uppercase flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" />
                      <span>Instant NIP Settlement Account</span>
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-white-muted uppercase">Settlement Bank</label>
                        <select
                          value={bankCode}
                          onChange={(e) => setBankCode(e.target.value)}
                          className="w-full bg-black-card border border-black-border rounded-lg px-2.5 py-2 text-xs text-white outline-none focus:border-green mt-1 min-h-tap"
                        >
                          {NIGERIAN_BANKS.map((b) => (
                            <option key={b.code} value={b.code} className="bg-black-card text-white">
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-white-muted uppercase">10-Digit NUBAN</label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                          placeholder="0123456789"
                          className="w-full bg-black-card border border-black-border rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-green mt-1 min-h-tap font-mono"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-white-muted">
                      Wallet disbursements (90% of tariff) land in this account within 0.6 seconds via Paystack NIP.
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-green hover:bg-green-dark text-white text-xs font-bold shadow-lg shadow-green/20 transition-all min-h-tap flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{submitting ? "Accrediting Facility..." : "Complete Accreditation & Issue Terminal Code"}</span>
                  </button>
                </form>
              </>
            ) : (
              /* Success & Credential Slip */
              <div className="space-y-5 text-center py-2">
                <div className="w-14 h-14 rounded-full bg-green/20 border-2 border-green text-green-light flex items-center justify-center mx-auto shadow-lg shadow-green/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <span className="text-[10px] font-bold text-green-light uppercase tracking-widest">
                    Accreditation Successful
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">
                    {onboardedResult.provider?.facilityName}
                  </h3>
                  <p className="text-xs text-white-muted mt-0.5">
                    Facility has been registered and provisioned for Instant Point-of-Care Adjudication.
                  </p>
                </div>

                {/* Printable Credential Box */}
                <div className="bg-black-elevated border border-green/40 rounded-2xl p-5 text-left space-y-3 font-mono shadow-xl">
                  <div className="flex items-center justify-between pb-2 border-b border-black-border">
                    <span className="text-xs text-white-muted">Point-of-Care Credentials</span>
                    <span className="text-[10px] text-green-light bg-green/10 border border-green/30 px-2 py-0.5 rounded">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] text-white-muted uppercase">Terminal Login Code</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-2xl font-black text-bronze-light">
                          {onboardedResult.credentials?.facilityCode}
                        </span>
                        <button
                          onClick={() => handleCopy(onboardedResult.credentials?.facilityCode)}
                          className="text-white-muted hover:text-white"
                          title="Copy Code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-white-muted uppercase">Default PIN</p>
                      <span className="text-2xl font-black text-white mt-0.5 block">
                        {onboardedResult.credentials?.defaultPin}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-black-border text-[11px] text-white-subtle space-y-1">
                    <p>• Account: {onboardedResult.provider?.accountNumber}</p>
                    <p>• Bank: {NIGERIAN_BANKS.find((b) => b.code === onboardedResult.provider?.bankCode)?.name}</p>
                    <p>• Verified Name: {onboardedResult.provider?.accountName || "Accredited Facility"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={`/login?redirect=%2Fprovider%2Fterminal`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-3 rounded-xl bg-green hover:bg-green-dark text-white text-xs font-bold transition-all min-h-tap flex items-center justify-center gap-1.5"
                  >
                    <span>Test Login as Facility</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-3 rounded-xl bg-black-elevated hover:bg-black-border text-white text-xs font-bold border border-black-border transition-all min-h-tap"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}