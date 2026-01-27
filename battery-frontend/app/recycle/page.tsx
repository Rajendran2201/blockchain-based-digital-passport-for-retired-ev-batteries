"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function RecyclePage() {
    const [batteryId, setBatteryId] = useState("");
    const [form, setForm] = useState({
        decommissionDate: new Date().toISOString().slice(0, 16),
        recyclingFacilityId: "RECYCLE-001",
        finalSOH: 80,
        recoveryPercentage: 90
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);

        const payload = {
            decommissionDate: new Date(form.decommissionDate).toISOString(),
            recyclingFacilityId: form.recyclingFacilityId,
            finalSOH: Number(form.finalSOH),
            recoveryPercentage: Number(form.recoveryPercentage),
            recoveredMaterials: ["Lithium", "Cobalt", "Nickel"],
            certificateOfDestruction: "CERT-001"
        };

        try {
            const res = await fetch(`http://localhost:4000/api/passport/recycle/${batteryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Recycling failed");
            setResult(await res.json());
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50">
            <main className="max-w-2xl mx-auto px-6 py-12">
                <h1 className="text-3xl font-extrabold text-red-600 mb-4 tracking-tight">Decommission Battery</h1>

                <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-8 text-red-700 flex items-center gap-3">
                    <div className="bg-red-100 p-2 rounded-full"><Trash2 className="w-4 h-4" /></div>
                    <p className="font-medium text-sm">Permanent Action: This battery will be flagged as decommissioned.</p>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-red-100 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <input
                            required
                            value={batteryId}
                            onChange={e => setBatteryId(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all font-medium"
                            placeholder="Target Battery ID"
                        />

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Decommission Date</label>
                            <input
                                required
                                type="datetime-local"
                                value={form.decommissionDate}
                                onChange={e => setForm({ ...form, decommissionDate: e.target.value })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-red-500 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Facility ID</label>
                            <input
                                required
                                value={form.recyclingFacilityId}
                                onChange={e => setForm({ ...form, recyclingFacilityId: e.target.value })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-red-500 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Final SOH</label>
                                <input
                                    required
                                    type="number"
                                    value={form.finalSOH}
                                    onChange={e => setForm({ ...form, finalSOH: Number(e.target.value) })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-red-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Recovery %</label>
                                <input
                                    required
                                    type="number"
                                    value={form.recoveryPercentage}
                                    onChange={e => setForm({ ...form, recoveryPercentage: Number(e.target.value) })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-red-500 transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all"
                        >
                            {loading ? "Processing..." : "Decommission Battery"}
                        </button>

                        {result && (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-800 font-bold text-center">
                                BATTERY DECOMMISSIONED
                            </div>
                        )}
                    </form>
                </div>
            </main>
        </div>
    );
}
