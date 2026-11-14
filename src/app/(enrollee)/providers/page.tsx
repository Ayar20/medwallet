"use client";

import { useState, useEffect } from "react";
import { offlineDb, type OfflineProvider } from "@/lib/offline/db";
import {
  Search,
  Building2,
  Phone,
  Navigation,
  ShieldCheck,
  MapPin,
  Clock,
  WifiOff,
  Stethoscope,
  Pill,
  Activity,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

export default function ProvidersDirectoryPage() {
  const [providers, setProviders] = useState<OfflineProvider[]>([]);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    async function fetchProviders() {
      try {
        const res = await fetch(`/api/providers?type=${selectedType}&q=${searchQuery}`);
        if (res.ok) {
          const json = await res.json();
          setProviders(json.providers || []);

          // Sync to local Dexie storage
          if (json.providers && json.providers.length > 0) {
            await offlineDb.providers.clear();
            await offlineDb.providers.bulkPut(json.providers);
          }
          setIsOfflineMode(false);
        } else {
          fallbackToDexie();
        }
      } catch (err) {
        fallbackToDexie();
      } finally {
        setLoading(false);
      }
    }

    async function fallbackToDexie() {
      setIsOfflineMode(true);
      let collection = offlineDb.providers.toCollection();
      let list = await collection.toArray();

      if (selectedType !== "all") {
        list = list.filter((p) => p.facilityType === selectedType);
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        list = list.filter(
          (p) =>
            p.facilityName.toLowerCase().includes(q) ||
            p.state.toLowerCase().includes(q) ||
            p.lga.toLowerCase().includes(q) ||
            p.facilityCode.includes(q)
        );
      }
      setProviders(list);
    }

    fetchProviders();
  }, [selectedType, searchQuery]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Real-time Provider Registry
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Accredited Care Directory</h1>
            <p className="text-xs text-white/60 mt-0.5">
              Cached locally in IndexedDB for instant offline point-of-care lookups anywhere in Nigeria.
            </p>
          </div>

          {isOfflineMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-300">
              <WifiOff className="w-3.5 h-3.5" />
              Offline Cache
            </span>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search clinic or pharmacy by name, city, LGA (e.g. Wuse, Makurdi, Lagos)..."
          className="w-full bg-[#111114] border border-white/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-white placeholder:text-white/30 focus:outline-none min-h-tap transition-all shadow-lg"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: "all", label: "All Facilities", count: providers.length },
          { id: "pharmacy", label: "Pharmacies & Rx", icon: Pill },
          { id: "primary_clinic", label: "24/7 Primary Clinics", icon: Stethoscope },
          { id: "diagnostic_lab", label: "Diagnostic Labs", icon: Activity },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedType(tab.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap min-h-tap transition-all border flex items-center gap-2 ${
              selectedType === tab.id
                ? "bg-emerald-500 text-black border-emerald-400 font-bold shadow-lg shadow-emerald-500/20"
                : "bg-white/[0.03] text-white/70 border-white/5 hover:border-white/15 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {providers.map((p) => {
          const isPharmacy = p.facilityType === "pharmacy";
          const isLab = p.facilityType === "diagnostic_lab";

          return (
            <div
              key={p.id}
              className="bg-[#111114] border border-white/10 hover:border-white/20 rounded-3xl p-5 space-y-4 shadow-xl flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {/* Card Top: Code Pill & Type */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg bg-black border border-amber-500/30 text-[11px] font-mono font-bold text-amber-300">
                    TERMINAL CODE: {p.facilityCode}
                  </span>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 uppercase">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Accredited</span>
                  </div>
                </div>

                {/* Facility Info */}
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">{p.facilityName}</h3>
                  <p className="text-xs text-white/50 flex items-start gap-1.5 mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">
                      {p.address}, {p.lga}, {p.state}
                    </span>
                  </p>
                </div>
              </div>

              {/* Action Buttons: Call & Route */}
              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <a
                  href={`tel:${p.phone || "+234800000000"}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] text-white text-xs font-semibold py-3 rounded-xl border border-white/10 min-h-tap transition-all"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Call Desk</span>
                </a>

                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    `${p.facilityName} ${p.address} Nigeria`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] text-white text-xs font-semibold py-3 rounded-xl border border-white/10 min-h-tap transition-all"
                >
                  <Navigation className="w-3.5 h-3.5 text-amber-400" />
                  <span>Get Route</span>
                </a>
              </div>
            </div>
          );
        })}

        {providers.length === 0 && !loading && (
          <div className="col-span-full text-center py-16 bg-[#111114] border border-white/10 rounded-3xl">
            <Building2 className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-sm font-bold text-white">No accredited providers found</p>
            <p className="text-xs text-white/50 mt-1">Try adjusting your search keywords or filter category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
