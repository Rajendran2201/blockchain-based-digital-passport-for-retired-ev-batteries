"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function Navigation() {
    const pathname = usePathname();

    const routes = [
        { path: "/dashboard", label: "Dashboard" },
        { path: "/verify", label: "Verify" },
        { path: "/manufacture", label: "Manufacture" },
        { path: "/usage", label: "Usage" },
        { path: "/repair", label: "Repair" },
        { path: "/transfer", label: "Transfer" },
        { path: "/recycle", label: "Recycle" },
    ];

    return (
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-2.5 text-gray-900 hover:text-blue-600 transition-colors">
                    <ShieldCheck className="w-6 h-6" />
                    <span className="font-bold tracking-tight text-lg">Battery Passport</span>
                </Link>
                <nav className="flex items-center gap-1">
                    {routes.map((route) => (
                        <Link
                            key={route.path}
                            href={route.path}
                            className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${pathname === route.path
                                    ? "bg-gray-900 text-white shadow-md"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                                }`}
                        >
                            {route.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </header>
    );
}
