"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Wallet, User as UserIcon, LogOut } from "lucide-react";
import { useWallet } from "../context/WalletContext";

export default function Navigation() {
    const pathname = usePathname();
    const { account, connectWallet, disconnectWallet, roles, hasRole } = useWallet();

    const routes = [
        { path: "/dashboard", label: "Dashboard", role: "ADMIN" },
        { path: "/verify", label: "Verify", public: true },
        { path: "/manufacture", label: "Manufacture", role: "MANUFACTURER" },
        { path: "/usage", label: "Usage", role: "SERVICE" },
        { path: "/repair", label: "Repair", role: "SERVICE" },
        { path: "/transfer", label: "Transfer", role: "ADMIN" }, // Updated per plan: Owner logic handled in guard
        { path: "/recycle", label: "Recycle", role: "RECYCLER" },
    ];

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="bg-gray-900 p-2 rounded-xl group-hover:scale-105 transition-transform">
                        <ShieldCheck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <span className="text-xl font-bold text-gray-900 tracking-tight">EV Passport</span>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Blockchain Verified</div>
                    </div>
                </Link>

                <div className="flex items-center gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-200/50">
                    {routes.map((route) => {
                        const isActive = pathname === route.path;
                        const canSee = route.public || hasRole(route.role!);

                        if (!canSee) return null;

                        return (
                            <Link
                                key={route.path}
                                href={route.path}
                                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${isActive
                                    ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-white/50"
                                    }`}
                            >
                                {route.label}
                            </Link>
                        );
                    })}
                </div>

                <div className="flex items-center gap-4">
                    {account ? (
                        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs font-mono font-bold text-gray-600">
                                {account.slice(0, 6)}...{account.slice(-4)}
                            </span>
                            <div className="flex gap-1">
                                {roles.map(r => (
                                    <span key={r} className="text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded uppercase">
                                        {r}
                                    </span>
                                ))}
                            </div>
                            <button
                                onClick={disconnectWallet}
                                title="Log Out"
                                className="ml-2 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={connectWallet}
                            className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-black transition-all shadow-md hover:shadow-lg active:scale-95"
                        >
                            <Wallet className="w-4 h-4" />
                            Connect Wallet
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
