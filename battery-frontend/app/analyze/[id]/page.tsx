"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Activity, Zap, Thermometer, Info, BarChart3, Clock, ShieldCheck, CheckCircle2, AlertCircle, LayoutGrid, Lightbulb } from "lucide-react";
import Link from "next/link";

export default function AnalyzePage() {
    const params = useParams();
    const router = useRouter();
    const batteryId = params.id as string;

    const [loading, setLoading] = useState(false);
    const [fetchingLedger, setFetchingLedger] = useState(false);
    const [fetchingCredit, setFetchingCredit] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [creditScore, setCreditScore] = useState<any>(null);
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

    const triggerAnalysis = async (telemetryData: any) => {
        if (!batteryId) {
            setError("No Asset ID identified in URL");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const payload = {
                batteryId,
                vAvg: telemetryData?.vAvg ?? form.vAvg,
                vMin: telemetryData?.vMin ?? form.vMin,
                vMax: telemetryData?.vMax ?? form.vMax,
                iAvg: telemetryData?.iAvg ?? form.iAvg,
                tAvg: telemetryData?.tAvg ?? form.tAvg,
                tMin: telemetryData?.tMin ?? form.tMin,
                tMax: telemetryData?.tMax ?? form.tMax
            };

            const res = await fetch("http://localhost:4000/api/ai/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (res.ok) {
                setResult(data);
            } else {
                setError(data.error || "Neural network returned an unhandled state.");
            }
        } catch (err) {
            setError("Connectivity interruption: Could not reach the AI Diagnostic Engine.");
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch from ledger on mount
    useEffect(() => {
        const autoLoad = async () => {
            if (!batteryId) return;
            setFetchingLedger(true);
            try {
                // We use dynamic batteryId encoding
                const encodedId = encodeURIComponent(batteryId);
                const res = await fetch(`http://localhost:4000/api/ai/latest-telemetry/${encodedId}`);
                if (res.ok) {
                    const data = await res.json();
                    setForm(data);
                    // Automatically trigger analysis if data is found
                    await triggerAnalysis(data);
                } else {
                    console.warn("Ledger sync: No historical data found for this asset ID.");
                }
            } catch (err) {
                console.warn("Ledger sync error: Connection refused.");
            } finally {
                setFetchingLedger(false);
            }

            // Fetch credit score in parallel
            setFetchingCredit(true);
            try {
                const encodedId = encodeURIComponent(batteryId);
                const creditRes = await fetch(`http://localhost:4000/api/ai/credit-score/${encodedId}`);
                if (creditRes.ok) {
                    const creditData = await creditRes.json();
                    setCreditScore(creditData);
                } else {
                    console.warn("Credit score: Insufficient lifecycle data.");
                }
            } catch (err) {
                console.warn("Credit score error: Connection refused.");
            } finally {
                setFetchingCredit(false);
            }
        };

        autoLoad();
    }, [batteryId]);

    const handleAnalyze = async (e: React.FormEvent) => {
        e.preventDefault();
        await triggerAnalysis(form);
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 pb-32">
            {/* Header - More Classic/Clean */}
            <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-10 h-28 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <button onClick={() => router.back()} className="p-4 hover:bg-slate-50 rounded-full transition-all border border-slate-100 group">
                            <ArrowLeft className="w-6 h-6 text-slate-400 group-hover:text-slate-900 transition-colors" />
                        </button>
                        <div className="space-y-1">
                            <h1 className="text-4xl font-serif font-black tracking-tight text-slate-900">Diagnostic Center</h1>
                            <p className="text-slate-400 text-sm font-medium tracking-wide flex items-center gap-3">
                                <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
                                Model Version: USECASE-LSTM v3.0
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-10 py-20">
                <div className="grid lg:grid-cols-12 gap-16">
                    {/* Dashboard Section - Centered & Spacious */}
                    <div className="lg:col-span-12">
                        {!result && !error && !fetchingLedger && !loading && (
                            <div className="h-full min-h-[600px] border-2 border-slate-100 border-dashed rounded-[3rem] flex flex-col items-center justify-center p-20 text-center space-y-10 group hover:border-slate-200 transition-colors">
                                <Activity className="w-20 h-20 text-slate-100 group-hover:text-slate-200 transition-colors" />
                                <div className="max-w-md space-y-4">
                                    <h2 className="text-3xl font-serif font-bold text-slate-300">Ready for Assessment</h2>
                                    <p className="text-slate-400 leading-relaxed text-lg">
                                        Our dual-layer neural network is standing by to evaluate the State of Health and predict optimal second-life use cases.
                                    </p>
                                    <button
                                        onClick={() => triggerAnalysis(form)}
                                        className="mt-8 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all"
                                    >
                                        Run AI Analysis Manually
                                    </button>
                                </div>
                            </div>
                        )}

                        {(fetchingLedger || (loading && !result)) && (
                            <div className="h-full min-h-[600px] bg-slate-50 border-2 border-slate-100 rounded-[3rem] flex flex-col items-center justify-center p-20 text-center space-y-10 animate-pulse">
                                <Activity className="w-20 h-20 text-slate-300" />
                                <div className="max-w-md space-y-4">
                                    <h2 className="text-3xl font-serif font-bold text-slate-400">
                                        {fetchingLedger ? "Syncing with Ledger..." : "Analyzing Health Baseline..."}
                                    </h2>
                                    <p className="text-slate-400 leading-relaxed text-lg">
                                        {fetchingLedger
                                            ? "Traversing blockchain event history to retrieve high-fidelity telemetry."
                                            : "Executing LSTM neural network to calculate SoH and predict second-life capability."}
                                    </p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-50 border border-red-100 p-12 rounded-[3rem] flex items-start gap-8 animate-in zoom-in-95 duration-500">
                                <div className="p-4 bg-white rounded-2xl shadow-sm">
                                    <AlertCircle className="w-10 h-10 text-red-500" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-serif font-black text-red-950">System Interruption</h3>
                                    <p className="text-red-700 text-lg font-medium">{error || result?.error}</p>
                                </div>
                            </div>
                        )}

                        {result && result.success && (
                            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                                {/* Metric Cards - Spacious & Elegant */}
                                <div className="grid sm:grid-cols-3 gap-10">
                                    <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between min-h-[280px]">
                                        <div className="flex justify-between items-start">
                                            <div className="p-4 bg-emerald-50 rounded-2xl">
                                                <Activity className="w-8 h-8 text-emerald-600" />
                                            </div>
                                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest border border-slate-100 px-4 py-2 rounded-full">Integrity Score</span>
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">State of Health</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-7xl font-serif font-black text-slate-900 tracking-tighter">{result.soh}</span>
                                                <span className="text-2xl font-bold text-slate-300">%</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between min-h-[280px]">
                                        <div className="flex justify-between items-start">
                                            <div className="p-4 bg-blue-50 rounded-2xl">
                                                <Clock className="w-8 h-8 text-blue-600" />
                                            </div>
                                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest border border-slate-100 px-4 py-2 rounded-full">Lifecycle Prediction</span>
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">Remaining Cycles</p>
                                            <div className="flex items-baseline gap-4">
                                                <span className="text-7xl font-serif font-black text-slate-900 tracking-tighter">{result.rul}</span>
                                                <span className="text-2xl font-bold text-slate-300">EST</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between min-h-[280px]">
                                        <div className="flex justify-between items-start">
                                            <div className="p-4 bg-amber-50 rounded-2xl">
                                                <ShieldCheck className="w-8 h-8 text-amber-600" />
                                            </div>
                                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest border border-slate-100 px-4 py-2 rounded-full">Battery Reliability</span>
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">Credit Score</p>
                                            {creditScore && creditScore.success ? (
                                                <div className="flex items-baseline gap-4">
                                                    <span className="text-7xl font-serif font-black text-slate-900 tracking-tighter">{creditScore.creditScore}</span>
                                                    <span className="text-2xl font-bold text-slate-300">/100</span>
                                                </div>
                                            ) : fetchingCredit ? (
                                                <p className="text-slate-400 text-sm italic">Loading...</p>
                                            ) : (
                                                <p className="text-slate-400 text-sm italic">N/A</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Use-Case Section - Premium Insight Area */}
                                <div className="bg-slate-900 rounded-[3.5rem] p-16 text-white relative overflow-hidden shadow-2xl">
                                    <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
                                    <div className="relative z-10 flex flex-col md:flex-row gap-16 items-center">
                                        <div className="flex-1 space-y-8">
                                            <div className="space-y-2">
                                                <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/10 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-white/10">
                                                    <LayoutGrid className="w-4 h-4 text-emerald-400" />
                                                    Classification
                                                </div>
                                                <h2 className="text-6xl font-serif font-black tracking-tight">{result.band}</h2>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="flex items-start gap-4">
                                                    <div className="p-3 bg-white/10 rounded-xl mt-1">
                                                        <Lightbulb className="w-6 h-6 text-amber-400" />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Target Deployment</p>
                                                        <p className="text-2xl font-medium leading-relaxed italic">
                                                            "{result.recommendation}"
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="w-full md:w-64 space-y-8 border-t md:border-t-0 md:border-l border-white/10 pt-16 md:pt-0 md:pl-16">
                                            <div className="space-y-1">
                                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Model Precision</p>
                                                <p className="text-2xl font-bold">98.4%</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Security</p>
                                                <p className="text-lg font-bold flex items-center gap-2">
                                                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                                    Locked
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Credit Score Section */}
                                {creditScore && creditScore.success && (
                                    <div className="bg-amber-50 border-2 border-amber-200 rounded-[3rem] p-12 flex items-center justify-between">
                                        <div className="flex items-center gap-8">
                                            <div className="p-6 bg-amber-500 rounded-2xl shadow-2xl shadow-amber-300">
                                                <ShieldCheck className="w-12 h-12 text-white" />
                                            </div>
                                            <div className="flex-1 space-y-4">
                                                <div>
                                                    <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-2">Battery Credit Rating</p>
                                                    <h3 className="text-4xl font-serif font-black text-amber-950 tracking-tight">{creditScore.grade}</h3>
                                                    <p className="text-amber-700 font-medium mt-2">{creditScore.riskLevel}</p>
                                                </div>
                                                <p className="text-amber-900/80 font-medium text-sm leading-relaxed border-l-2 border-amber-200 pl-4 py-1 italic">
                                                    {creditScore.summary}
                                                </p>
                                            </div>
                                            <div className="text-right flex flex-col justify-end">
                                                <p className="text-amber-950/60 text-[10px] font-black uppercase tracking-widest mb-1">Audit Basis</p>
                                                <p className="text-amber-950/60 text-xs font-bold max-w-[200px]">
                                                    Thermal stress, discharge stability, and capacity retention audit.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Footer Disclaimer */}
                                <div className="text-center px-20">
                                    <p className="text-slate-400 text-sm leading-relaxed font-medium">
                                        Diagnostic data is generated by a multi-variate LSTM model. For safety-critical deployments, manual electrolyte and cell-level balancing tests are recommended.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
