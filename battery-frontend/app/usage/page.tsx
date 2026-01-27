"use client";

import { useState } from "react";
import { ArrowRight, Save } from "lucide-react";

export default function UsagePage() {
    const [batteryId, setBatteryId] = useState("");
    const [form, setForm] = useState({
        mileage: 0,
        averageTempCelsius: 25,
        sohPercentage: 100,
        snapshotDate: new Date().toISOString().slice(0, 16)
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
            mileage: Number(form.mileage),
            averageTempCelsius: Number(form.averageTempCelsius),
            sohPercentage: Number(form.sohPercentage),
            snapshotDate: new Date(form.snapshotDate).toISOString()
        };

        try {
            const res = await fetch(`http://localhost:4000/api/passport/usage/${batteryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Usage logging failed");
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
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Log Usage</h1>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <input
                            required
                            value={batteryId}
                            onChange={e => setBatteryId(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all font-medium"
                            placeholder="Target Battery ID"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Mileage (km)</label>
                                <input
                                    required
                                    type="number"
                                    value={form.mileage}
                                    onChange={e => setForm({ ...form, mileage: Number(e.target.value) })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Avg Temp (°C)</label>
                                <input
                                    required
                                    type="number"
                                    value={form.averageTempCelsius}
                                    onChange={e => setForm({ ...form, averageTempCelsius: Number(e.target.value) })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">State of Health (%)</label>
                            <input
                                required
                                type="number"
                                value={form.sohPercentage}
                                onChange={e => setForm({ ...form, sohPercentage: Number(e.target.value) })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Snapshot Date</label>
                            <input
                                required
                                type="datetime-local"
                                value={form.snapshotDate}
                                onChange={e => setForm({ ...form, snapshotDate: e.target.value })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black disabled:opacity-50 shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? "Logging..." : "Record Usage Event"}
                        </button>

                        {result && (
                            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 text-green-800">
                                <div className="bg-green-100 p-2 rounded-full"><Save className="w-4 h-4" /></div>
                                <p className="font-bold">Usage Recorded Successfully</p>
                            </div>
                        )}
                    </form>
                </div>
            </main>
        </div>
    );
}
