"use client";

import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";

export default function TransferPage() {
    const [batteryId, setBatteryId] = useState("");
    const [form, setForm] = useState({
        transferDate: new Date().toISOString().slice(0, 16),
        fromOwner: "",
        toOwner: "",
        updatedSOH: 95,
        sellerSignature: "",
        buyerSignature: ""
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
            transferDate: new Date(form.transferDate).toISOString(),
            fromOwner: form.fromOwner,
            toOwner: form.toOwner,
            updatedSOH: Number(form.updatedSOH),
            sellerSignature: form.sellerSignature,
            buyerSignature: form.buyerSignature
        };

        try {
            const res = await fetch(`http://localhost:4000/api/passport/transfer/${batteryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Transfer failed");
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
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Transfer Ownership</h1>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <input
                            required
                            value={batteryId}
                            onChange={e => setBatteryId(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-all font-medium"
                            placeholder="Target Battery ID"
                        />

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Transfer Date</label>
                            <input
                                required
                                type="datetime-local"
                                value={form.transferDate}
                                onChange={e => setForm({ ...form, transferDate: e.target.value })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">From Owner</label>
                                <input
                                    required
                                    value={form.fromOwner}
                                    onChange={e => setForm({ ...form, fromOwner: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">To Owner</label>
                                <input
                                    required
                                    value={form.toOwner}
                                    onChange={e => setForm({ ...form, toOwner: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Verified SOH</label>
                            <input
                                required
                                type="number"
                                value={form.updatedSOH}
                                onChange={e => setForm({ ...form, updatedSOH: Number(e.target.value) })}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Seller Sign</label>
                                <input
                                    required
                                    value={form.sellerSignature}
                                    onChange={e => setForm({ ...form, sellerSignature: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Buyer Sign</label>
                                <input
                                    required
                                    value={form.buyerSignature}
                                    onChange={e => setForm({ ...form, buyerSignature: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-gray-900 transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black disabled:opacity-50 shadow-lg hover:shadow-xl transition-all"
                        >
                            {loading ? "Processing..." : "Transfer Ownership"}
                        </button>

                        {result && (
                            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 text-green-800">
                                <div className="bg-green-100 p-2 rounded-full"><ArrowRightLeft className="w-4 h-4" /></div>
                                <p className="font-bold">Ownership Transferred</p>
                            </div>
                        )}
                    </form>
                </div>
            </main>
        </div>
    );
}
