"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ethers } from "ethers";

declare global {
    interface Window {
        ethereum?: any;
    }
}

interface WalletContextType {
    account: string | null;
    roles: string[];
    chainId: number | null;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    switchAccount: () => Promise<void>;
    switchNetwork: () => Promise<void>;
    hasRole: (role: string) => boolean;
    loading: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const ABI = [
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
    "function MANUFACTURER_ROLE() view returns (bytes32)",
    "function SERVICE_PROVIDER_ROLE() view returns (bytes32)",
    "function RECYCLER_ROLE() view returns (bytes32)"
];

const ROLE_HASHES = {
    ADMIN: "0x0000000000000000000000000000000000000000000000000000000000000000",
    MANUFACTURER: ethers.keccak256(ethers.toUtf8Bytes("MANUFACTURER_ROLE")),
    SERVICE: ethers.keccak256(ethers.toUtf8Bytes("SERVICE_PROVIDER_ROLE")),
    RECYCLER: ethers.keccak256(ethers.toUtf8Bytes("RECYCLER_ROLE"))
};

export const WalletProvider = ({ children }: { children: ReactNode }) => {
    const [account, setAccount] = useState<string | null>(null);
    const [roles, setRoles] = useState<string[]>([]);
    const [chainId, setChainId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    const checkRoles = async (addr: string) => {
        if (!window.ethereum) return;
        const provider = new ethers.BrowserProvider(window.ethereum);

        try {
            const network = await provider.getNetwork();
            const currentChainId = Number(network.chainId);
            setChainId(currentChainId);
            const code = await provider.getCode(CONTRACT_ADDRESS);

            console.log(`[WalletContext] Connected to Chain ID: ${currentChainId}`);

            if (code === "0x") {
                console.warn(`[WalletContext] No contract found at ${CONTRACT_ADDRESS} on Chain ${chainId}.`);
                console.warn(`[WalletContext] FIX: Ensure MetaMask is on "Localhost 8545" and you have run the deploy script.`);
                setRoles([]);
                return;
            }

            const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
            const activeRoles = [];

            if (await contract.hasRole(ROLE_HASHES.ADMIN, addr)) activeRoles.push("ADMIN");
            if (await contract.hasRole(ROLE_HASHES.MANUFACTURER, addr)) activeRoles.push("MANUFACTURER");
            if (await contract.hasRole(ROLE_HASHES.SERVICE, addr)) activeRoles.push("SERVICE");
            if (await contract.hasRole(ROLE_HASHES.RECYCLER, addr)) activeRoles.push("RECYCLER");

            setRoles(activeRoles);
        } catch (e) {
            console.error("[WalletContext] Failed to fetch roles:", e);
            setRoles([]);
        }
    };

    const connectWallet = async () => {
        if (typeof window.ethereum !== "undefined") {
            try {
                // Force account selection by requesting permissions
                await window.ethereum.request({
                    method: "wallet_requestPermissions",
                    params: [{ eth_accounts: {} }],
                });

                const provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                setAccount(accounts[0]);
                await checkRoles(accounts[0]);
                localStorage.setItem("wallet_connected", "true");
            } catch (error: any) {
                // User might have cancelled the request
                if (error.code !== 4001) {
                    console.error("Connect error:", error);
                }
            }
        } else {
            alert("Please install MetaMask!");
        }
    };

    const switchAccount = async () => {
        if (window.ethereum) {
            try {
                // This forces MetaMask to show the account selection screen
                await window.ethereum.request({
                    method: "wallet_requestPermissions",
                    params: [{ eth_accounts: {} }],
                });
                const provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await provider.send("eth_requestAccounts", []);
                setAccount(accounts[0]);
                await checkRoles(accounts[0]);
            } catch (error) {
                console.error("Switch account error:", error);
            }
        }
    };

    const disconnectWallet = () => {
        setAccount(null);
        setRoles([]);
        setChainId(null);
        // Set flag to false so we don't auto-connect on next reload
        localStorage.setItem("wallet_connected", "false");

        // Redirect to home page
        window.location.href = "/";
    };

    const switchNetwork = async () => {
        if (window.ethereum) {
            try {
                await window.ethereum.request({
                    method: "wallet_switchEthereumChain",
                    params: [{ chainId: "0x7A69" }], // 31337 in hex
                });
            } catch (switchError: any) {
                // If the network is not added to MetaMask, add it
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: "wallet_addEthereumChain",
                            params: [{
                                chainId: "0x7A69",
                                chainName: "Hardhat Local",
                                nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
                                rpcUrls: ["http://127.0.0.1:8545"],
                            }],
                        });
                    } catch (addError) {
                        console.error("Failed to add network:", addError);
                    }
                }
            }
        }
    };

    const hasRole = (role: string) => roles.includes(role) || roles.includes("ADMIN");

    useEffect(() => {
        const init = async () => {
            const wasConnected = localStorage.getItem("wallet_connected") === "true";

            if (window.ethereum && wasConnected) {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const accounts = await provider.listAccounts();
                if (accounts.length > 0) {
                    setAccount(accounts[0].address);
                    await checkRoles(accounts[0].address);
                }
            }
            setLoading(false);
        };
        init();

        if (window.ethereum) {
            window.ethereum.on("accountsChanged", (accounts: string[]) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    checkRoles(accounts[0]);
                    localStorage.setItem("wallet_connected", "true");
                } else {
                    setAccount(null);
                    setRoles([]);
                    localStorage.setItem("wallet_connected", "false");
                }
            });

            window.ethereum.on("chainChanged", () => {
                window.location.reload();
            });
        }
    }, []);

    return (
        <WalletContext.Provider value={{ account, roles, chainId, connectWallet, disconnectWallet, switchAccount, switchNetwork, hasRole, loading }}>
            {children}
        </WalletContext.Provider>
    );
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (context === undefined) {
        throw new Error("useWallet must be used within a WalletProvider");
    }
    return context;
};
