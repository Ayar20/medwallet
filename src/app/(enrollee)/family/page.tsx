"use client";

import { useState } from "react";
import { koboToNaira } from "@/lib/utils/money";
import {
  Users,
  UserPlus,
  Share2,
  Copy,
  Check,
  Globe,
  Heart,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export default function FamilySponsorshipPage() {
  const [dependents, setDependents] = useState([
    {
      id: "d1",
      name: "Chukwuma Okonkwo",
      relationship: "Child",
      phone: "+2348012345679",
      subLimitKobo: 5000000,
    },
    {
      id: "d2",
      name: "Mama Ngozi Okonkwo",
      relationship: "Parent (Dependent)",
      phone: "+2348098765432",
      subLimitKobo: 7500000,
    },
  ]);

  const [copied, setCopied] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRel, setNewRel] = useState("parent");
  const [newPhone, setNewPhone] = useState("");

  const enrolleeCode = "DWSA-884-921";
  const sponsorLink = typeof window !== "undefined"
    ? `${window.location.origin}/sponsor/${enrolleeCode}`
    : `https://medwallet-pink.vercel.app/sponsor/${enrolleeCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(sponsorLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddDependent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    setDependents((prev) => [
      ...prev,
      {
        id: `d-${Date.now()}`,
        name: newName,
        relationship: newRel === "parent" ? "Parent" : newRel === "child" ? "Child" : "Spouse",
        phone: newPhone || "+234800000000",
        subLimitKobo: 5000000,
      },
    ]);
    setShowAddModal(false);
    setNewName("");
    setNewPhone("");
  };

  const whatsappShareText = encodeURIComponent(
    `Hello! You can sponsor my healthcare coverage directly on MedWallet using this link: ${sponsorLink}`
  );

  return (
    <div className="space-y-6 pb-8 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Multi-Member Shield & Diaspora Funding
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Family & Sponsorship</h1>
        <p className="text-xs text-white/60 mt-0.5">
          Manage covered family dependents or share your direct payment link for diaspora family sponsorship.
        </p>
      </div>

      {/* Luxury Diaspora Sponsorship Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 border border-amber-500/30 shadow-2xl bg-gradient-to-br from-[#1c140c] via-[#120f0b] to-[#0a0806]">
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
                  International Diaspora Link
                </span>
                <h2 className="text-base font-bold text-white">Direct Family Care Sponsorship</h2>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-bold">
              USD / NGN Accepted
            </span>
          </div>

          <p className="text-xs text-white/70 leading-relaxed">
            Relatives in the <strong>UK, US, Canada, Europe, or Lagos</strong> can fund your health coverage directly using any International Mastercard, Visa, or Nigerian bank transfer. All funds go 100% to your healthcare wallet.
          </p>

          {/* Shareable Link Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-black/60 rounded-2xl p-2.5 border border-white/10">
            <input
              type="text"
              readOnly
              value={sponsorLink}
              className="flex-1 bg-transparent px-2 text-xs font-mono text-amber-300/90 truncate outline-none"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all min-h-tap shadow-md"
              >
                {copied ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>

              <a
                href={`https://wa.me/?text=${whatsappShareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] border border-[#25D366]/40 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all min-h-tap"
                title="Share via WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Dependents Directory */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Covered Dependents</h3>
              <p className="text-[11px] text-white/50">Each dependent shares your subsidized care benefits</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-white font-bold bg-emerald-500/10 hover:bg-emerald-500/20 px-3.5 py-2 rounded-xl border border-emerald-500/30 transition-all min-h-tap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="space-y-3">
          {dependents.map((dep) => (
            <div
              key={dep.id}
              className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-white">{dep.name}</p>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-white/60">
                    {dep.relationship}
                  </span>
                </div>
                <p className="text-xs text-white/40 mt-0.5">{dep.phone}</p>
                <p className="text-[11px] text-emerald-400 font-semibold mt-1">
                  Individual Care Sub-limit: {koboToNaira(dep.subLimitKobo)}
                </p>
              </div>

              <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Add Dependent */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-white/15 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Add Family Dependent</h3>
            <form onSubmit={handleAddDependent} className="space-y-3.5">
              <div>
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Mary Okonkwo"
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-3 text-xs text-white outline-none min-h-tap mt-1 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider">Relationship</label>
                <select
                  value={newRel}
                  onChange={(e) => setNewRel(e.target.value)}
                  className="w-full bg-[#1c1c22] border border-white/10 rounded-xl px-3.5 py-3 text-xs text-white outline-none min-h-tap mt-1 focus:border-emerald-500"
                >
                  <option value="parent">Parent</option>
                  <option value="child">Child</option>
                  <option value="spouse">Spouse</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+23480..."
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-3 text-xs text-white outline-none min-h-tap mt-1 focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-white/[0.04] text-white/60 hover:text-white py-3 rounded-xl text-xs font-semibold border border-white/10 min-h-tap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white py-3 rounded-xl text-xs font-extrabold min-h-tap shadow-lg shadow-emerald-500/20"
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
