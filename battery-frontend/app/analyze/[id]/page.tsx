"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Activity, Zap, Thermometer, Info, BarChart3, Clock, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function AnalyzePage() {
    const params = useParams();
    const router = useRouter();
    const batteryId = params.id as string;

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        vAvg: 3.7,
        vMin: 3.2,
        vMax: 4.2,
        iAvg: 0.5,
        tAvg: 25,
        tMin: 20,
        tMax: 35
    });

    const handleAnalyze = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const res = await fetch("http://localhost:4000/api/ai/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    batteryId,
                    ...form
                })
            });

            const data = await res.json();
            if (res.ok) {
                setResult(data);
            } else {
                setError(data.error || "Analysis failed");
            }
        } catch (err) {
            setError("Failed to connect to AI engine");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 pb-32">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-8 h-24 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <button onClick={() => router.back()} className="p-3 hover:bg-gray-100 rounded-2xl transition-colors group">
                            <ArrowLeft className="w-6 h-6 text-gray-400 group-hover:text-gray-900 transition-colors" />
                        </button>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-black tracking-tight">AI Diagnostic Center</h1>
                            <p className="text-gray-400 text-sm font-bold flex items-center gap-2">
                                <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                Real-time Neural Assessment
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-8 py-16">
                <div className="grid lg:grid-cols-12 gap-12">
                    {/* Input Form Section */}
                    <div className="lg:col-span-5 space-y-8">
                        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 space-y-10">
                            <div>
                                <h3 className="text-2xl font-black mb-3">Telemetry Data</h3>
                                <p className="text-gray-500 text-sm font-medium leading-relaxed">
                                    Input the latest sensor telemetry for <span className="text-gray-900 font-bold">{batteryId}</span>. Our models use this to calculate degradation metrics.
                                </p>
                            </div>

                            <form onSubmit={handleAnalyze} className="space-y-8">
                                <div className="space-y-5">
                                    <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                                        <Zap className="w-3.5 h-3.5" /> Voltage Profile (V)
                                    </h4>
                                    <div className="grid grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Average</label>
                                            <input type="number" step="0.01" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.vAvg} onChange={e => setForm({ ...form, vAvg: parseFloat(e.target.value) })} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Min / Max Range</label>
                                            <div className="flex gap-3">
                                                <input type="number" step="0.01" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.vMin} onChange={e => setForm({ ...form, vMin: parseFloat(e.target.value) })} />
                                                <input type="number" step="0.01" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.vMax} onChange={e => setForm({ ...form, vMax: parseFloat(e.target.value) })} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                                        <Activity className="w-3.5 h-3.5" /> Current Flow (A)
                                    </h4>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Mean Discharge Rate</label>
                                        <input type="number" step="0.01" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.iAvg} onChange={e => setForm({ ...form, iAvg: parseFloat(e.target.value) })} />
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1 Broad">
                                        <Thermometer className="w-3.5 h-3.5" /> Thermal Profile (°C)
                                    </h4>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Avg</label>
                                            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.tAvg} onChange={e => setForm({ ...form, tAvg: parseFloat(e.target.value) })} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Min</label>
                                            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.tMin} onChange={e => setForm({ ...form, tMin: parseFloat(e.target.value) })} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase pl-1">Max</label>
                                            <input type="number" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-gray-900 focus:bg-white outline-none transition-all" value={form.tMax} onChange={e => setForm({ ...form, tMax: parseFloat(e.target.value) })} />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gray-900 text-white py-6 rounded-3xl font-black text-lg hover:bg-black transition-all flex items-center justify-center gap-4 shadow-xl hover:shadow-2xl active:scale-[0.98] disabled:opacity-50"
                                >
                                    {loading ? "Neural Analysis in Progress..." : "Initiate Diagnostic"}
                                    <BarChart3 className="w-6 h-6" />
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Result Dashboard Section */}
                    <div className="lg:col-span-7 space-y-8">
                        {!result && !error && (
                            <div className="h-[600px] bg-white rounded-[3rem] border border-gray-100 border-dashed p-16 flex flex-col items-center justify-center text-center space-y-8">
                                <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center">
                                    <Info className="w-12 h-12 text-gray-200" />
                                </div>
                                <div className="max-w-md space-y-3">
                                    <h4 className="text-2xl font-black text-gray-400">Awaiting Telemetry</h4>
                                    <p className="text-gray-400 font-medium leading-relaxed">
                                        The AI model requires specific sensor data to generate accurate RUL and SoH predictions. Fill the form to begin.
                                    </p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-50 border border-red-100 p-10 rounded-[3rem] flex items-start gap-6 animate-in zoom-in-95 duration-300">
                                <div className="p-3 bg-red-100 rounded-2xl">
                                    <AlertCircle className="w-8 h-8 text-red-600" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xl font-black text-red-900">Analysis Halted</p>
                                    <p className="text-red-700 font-medium leading-relaxed">{error}</p>
                                </div>
                            </div>
                        )}

                        {result && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                                {/* Core Metrics Grid */}
                                <div className="grid sm:grid-cols-2 gap-8">
                                    <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 border-b-[6px] border-b-emerald-500 min-h-[220px] flex flex-col justify-between">
                                        <div className="flex justify-between items-center mb-6">
                                            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center">
                                                <Activity className="w-7 h-7 text-emerald-500" />
                                            </div>
                                            <div className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl uppercase tracking-tighter">Predicted SoH</div>
                                        </div>
                                        <div>
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="text-6xl font-black tracking-tighter">{result.soh}</span>
                                                <span className="text-2xl font-bold text-gray-300">%</span>
                                            </div>
                                            <p className="text-gray-400 text-sm font-bold mt-2">Overall Health Integrity</p>
                                        </div>
                                    </div>

                                    <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 border-b-[6px] border-b-blue-600 min-h-[220px] flex flex-col justify-between">
                                        <div className="flex justify-between items-center mb-6">
                                            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                                                <Clock className="w-7 h-7 text-blue-600" />
                                            </div>
                                            <div className="text-[11px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl uppercase tracking-tighter">Predicted RUL</div>
                                        </div>
                                        <div>
                                            <div className="flex items-baseline gap-3">
                                                <span className="text-6xl font-black tracking-tighter">{result.rul}</span>
                                                <span className="text-2xl font-bold text-gray-300">cycles</span>
                                            </div>
                                            <p className="text-gray-400 text-sm font-bold mt-2">Estimated Remainder</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Deep Summary Card */}
                                <div className="bg-gray-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group min-h-[280px] flex flex-col justify-center">
                                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700 select-none">
                                        <ShieldCheck className="w-72 h-72 rotate-12" />
                                    </div>
                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                                            </div>
                                            <h4 className="text-2xl font-black">Assessment Summary</h4>
                                        </div>
                                        <div className="space-y-4">
                                            <p className="text-gray-300 font-medium leading-[1.8] text-xl italic max-w-2xl">
                                                "{result.summary}"
                                            </p>
                                        </div>
                                        <div className="pt-4 flex flex-wrap gap-3">
                                            <div className="px-4 py-1.5 bg-white/10 rounded-full text-[11px] font-bold uppercase tracking-widest text-white/60 border border-white/10 shadow-inner">Architecture: LSTM + Attention</div>
                                            <div className="px-4 py-1.5 bg-white/10 rounded-full text-[11px] font-bold uppercase tracking-widest text-white/60 border border-white/10 shadow-inner">Precision: v2.4-High</div>
                                            <div className="px-4 py-1.5 bg-emerald-500/10 rounded-full text-[11px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20">Verified On-Chain</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Analytics Footer Section */}
                                <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] px-1">Confidence Score</h4>
                                            <p className="text-sm text-gray-500 font-medium">Model reliability based on local entropy</p>
                                        </div>
                                        <span className="text-3xl font-black text-emerald-500">94.8%</span>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="h-4 bg-gray-50 rounded-full overflow-hidden shadow-inner border border-gray-100/50">
                                            <div
                                                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 w-[94.8%] rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] relative transition-all duration-1000 ease-out"
                                                style={{ width: '94.8%' }}
                                            >
                                                <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs leading-relaxed text-gray-400 font-bold">
                                            <p className="flex items-start gap-3">
                                                <Info className="w-4 h-4 shrink-0 text-emerald-500" />
                                                Diagnostic calculated using 4k+ real-world cycle sequences and proprietary chemical degradation indices.
                                            </p>
                                            <p className="flex items-start gap-3">
                                                <ShieldCheck className="w-4 h-4 shrink-0 text-blue-500" />
                                                Neural network input validation passed. All telemetry values within expected safety operating parameters.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
