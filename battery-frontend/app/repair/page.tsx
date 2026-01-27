"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import AccessGuard from "../components/AccessGuard";

export default function RepairPage() {
    const [batteryId, setBatteryId] = useState("");
    const [form, setForm] = useState({
        serviceDate: new Date().toISOString().slice(0, 16),
        serviceProviderId: "SERVICE-001",
        repairType: "ComponentReplacement",
        postRepairSOH: 98,
        technicianSignature: ""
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
            serviceDate: new Date(form.serviceDate).toISOString(),
            serviceProviderId: form.serviceProviderId,
            repairType: form.repairType,
            postRepairSOH: Number(form.postRepairSOH),
            technicianSignature: form.technicianSignature,
            replacedComponents: []
        };

        try {
            const res = await fetch(`http://localhost:4000/api/passport/repair/${batteryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Repair logging failed");
            }
            setResult(await res.json());
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AccessGuard requiredRole="SERVICE">
            <div className="min-h-screen bg-gray-50/50">
                <main className="max-w-2xl mx-auto px-6 py-12">
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Log Repair</h1>

                    <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">

                            <input
                                required
                                value={batteryId}
                                onChange={e => setBatteryId(e.target.value)}
                                suppressHydrationWarning
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all font-medium"
                                placeholder="Target Battery ID"
                            />

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Service Date</label>
                                <input
                                    required
                                    type="datetime-local"
                                    value={form.serviceDate}
                                    onChange={e => setForm({ ...form, serviceDate: e.target.value })}
                                    suppressHydrationWarning
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Provider ID</label>
                                    <input
                                        required
                                        value={form.serviceProviderId}
                                        onChange={e => setForm({ ...form, serviceProviderId: e.target.value })}
                                        suppressHydrationWarning
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Repair Type</label>
                                    <select
                                        required
                                        value={form.repairType}
                                        onChange={e => setForm({ ...form, repairType: e.target.value })}
                                        suppressHydrationWarning
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all appearance-none"
                                    >
                                        <option value="ComponentReplacement">Component Replacement</option>
                                        <option value="SoftwareUpdate">Software Update</option>
                                        <option value="Inspection">Inspection</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Post-Repair SOH</label>
                                    <input
                                        required
                                        type="number"
                                        value={form.postRepairSOH}
                                        onChange={e => setForm({ ...form, postRepairSOH: Number(e.target.value) })}
                                        suppressHydrationWarning
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Technician</label>
                                    <input
                                        required
                                        value={form.technicianSignature}
                                        onChange={e => setForm({ ...form, technicianSignature: e.target.value })}
                                        suppressHydrationWarning
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                suppressHydrationWarning
                                className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black disabled:opacity-50 shadow-lg hover:shadow-xl transition-all"
                            >
                                {loading ? "Processing..." : "Log Repair"}
                            </button>

                            {result && (
                                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 text-green-800">
                                    <div className="bg-green-100 p-2 rounded-full"><Save className="w-4 h-4" /></div>
                                    <p className="font-bold">Repair Logged Successfully</p>
                                </div>
                            )}

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-900 text-sm font-medium">
                                    {error}
                                </div>
                            )}
                        </form>
                    </div>
                </main>
            </div>
        </AccessGuard>
    );
}
