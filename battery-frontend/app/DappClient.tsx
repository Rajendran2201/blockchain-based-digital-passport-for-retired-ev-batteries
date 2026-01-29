"use client";

import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318";

const ABI = [
  "function createPassport(bytes32 batteryId)",
  "function addLifecycleEvent(bytes32 batteryId, string ipfsHash)",
  "function getEvents(bytes32 batteryId) view returns (tuple(uint256 timestamp, string ipfsHash)[])"
];

export default function DappClient() {
  const [account, setAccount] = useState<string | null>(null);
  const [batteryId, setBatteryId] = useState("");
  const [events, setEvents] = useState<any[]>([]);

  async function connectWallet() {
    if (!window.ethereum) {
      alert("MetaMask not detected");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0]);
  }

  function hashId(id: string) {
    return ethers.keccak256(ethers.toUtf8Bytes(id));
  }

  async function getContract() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  }

  async function createPassport() {
    const contract = await getContract();
    const tx = await contract.createPassport(hashId(batteryId));
    await tx.wait();
    alert("Passport created");
  }

  async function addEvent() {
    const contract = await getContract();
    const tx = await contract.addLifecycleEvent(
      hashId(batteryId),
      "ipfs://dummy-event"
    );
    await tx.wait();
    alert("Event added");
  }

  async function fetchEvents() {
    const contract = await getContract();
    const data = await contract.getEvents(hashId(batteryId));
    setEvents(data);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-slate-100 flex items-center justify-center">
      <div className="w-full max-w-xl bg-slate-900/80 backdrop-blur rounded-2xl shadow-xl p-8 space-y-6">

        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Battery Passport
          </h1>
          <p className="text-slate-400 text-sm">
            Immutable lifecycle tracking for EV batteries
          </p>
        </header>

        <div className="border border-slate-700 rounded-xl p-4 space-y-3">
          {!account ? (
            <button
              onClick={connectWallet}
              suppressHydrationWarning
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition font-medium"
            >
              Connect Wallet
            </button>
          ) : (
            <div className="text-sm text-slate-300">
              Connected as
              <div className="font-mono text-xs mt-1 text-slate-400 break-all">
                {account}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm text-slate-400">
            Battery Identifier
          </label>
          <input
            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. BATTERY-001"
            value={batteryId}
            onChange={(e) => setBatteryId(e.target.value)}
            suppressHydrationWarning
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={createPassport}
            suppressHydrationWarning
            className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 transition text-sm font-medium"
          >
            Create
          </button>
          <button
            onClick={addEvent}
            suppressHydrationWarning
            className="py-2 rounded-lg bg-sky-600 hover:bg-sky-500 transition text-sm font-medium"
          >
            Add Event
          </button>
          <button
            onClick={fetchEvents}
            suppressHydrationWarning
            className="py-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition text-sm font-medium"
          >
            Fetch
          </button>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-medium text-slate-300">
            Lifecycle Events
          </h2>

          {events.length === 0 ? (
            <p className="text-xs text-slate-500">
              No events recorded yet.
            </p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {events.map((e, i) => (
                <li
                  key={i}
                  className="text-xs bg-slate-800 border border-slate-700 rounded-lg p-3"
                >
                  <div className="text-slate-400">
                    {new Date(Number(e.timestamp) * 1000).toLocaleString()}
                  </div>
                  <div className="font-mono break-all text-slate-300 mt-1">
                    {e.ipfsHash}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );

}
