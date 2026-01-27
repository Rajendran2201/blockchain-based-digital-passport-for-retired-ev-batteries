"use client";

import { Wallet, ShieldCheck, ArrowRight, UserCheck, Activity, Recycle, Settings } from "lucide-react";
import { useWallet } from "./context/WalletContext";
import Link from "next/link";

export default function Home() {
  const { account, connectWallet, roles } = useWallet();

  const testAccounts = [
    { role: "Mass Admin (Global Control)", address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266", icon: <Settings className="w-5 h-5" />, color: "bg-purple-500" },
    { role: "Manufacturer (Passport Minting)", address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266", icon: <ShieldCheck className="w-5 h-5" />, color: "bg-blue-500" },
    { role: "Service Provider (Usage/Repair)", address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", icon: <Activity className="w-5 h-5" />, color: "bg-green-500" },
    { role: "Recycler (Decommissioning)", address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", icon: <Recycle className="w-5 h-5" />, color: "bg-amber-500" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">v2.0 Beta Live</span>
            </div>

            <h1 className="text-6xl font-black text-gray-900 leading-[1.1] tracking-tight">
              Digital Battery <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-500">Passport System.</span>
            </h1>

            <p className="text-xl text-gray-500 leading-relaxed max-w-xl">
              Track the entire lifecycle of EV batteries on a decentralized ledger.
              Secure, transparent, and strictly role-based.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              {account ? (
                <Link
                  href="/dashboard"
                  className="flex items-center justify-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-black transition-all shadow-xl hover:shadow-2xl active:scale-95"
                >
                  Go to Dashboard <ArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <button
                  onClick={connectWallet}
                  className="flex items-center justify-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-black transition-all shadow-xl hover:shadow-2xl active:scale-95 group"
                >
                  <Wallet className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  Connect Wallet to Start
                </button>
              )}
              <Link
                href="/verify"
                className="flex items-center justify-center gap-3 bg-white text-gray-900 border-2 border-gray-100 px-10 py-5 rounded-2xl font-bold hover:bg-gray-50 transition-all active:scale-95"
              >
                Public Verification
              </Link>
            </div>
          </div>

          {/* Graphics / Placeholder */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-gray-100 to-transparent rounded-[4rem] -z-10" />
            <div className="bg-white border border-gray-100 rounded-[3rem] p-8 shadow-2xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 bg-gray-100 rounded-full" />
                  <div className="h-4 w-4 bg-gray-100 rounded-full" />
                </div>
                <div className="aspect-video bg-gray-50 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-100">
                  <ShieldCheck className="w-12 h-12 text-gray-200" />
                </div>
                <div className="space-y-3">
                  <div className="h-3 w-full bg-gray-50 rounded-full" />
                  <div className="h-3 w-5/6 bg-gray-50 rounded-full" />
                  <div className="h-3 w-4/6 bg-gray-50 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Role Guide Section */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Role Discovery Guide</h2>
            <p className="text-gray-500 font-medium">Use these local Hardhat accounts to test specific permissions.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testAccounts.map((test, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl border border-gray-200/50 shadow-sm hover:shadow-md transition-shadow group">
                <div className={`${test.color} w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform`}>
                  {test.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{test.role}</h3>
                <p className="text-[10px] font-mono text-gray-400 break-all bg-gray-50 p-2 rounded-lg border border-gray-100">
                  {test.address}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
