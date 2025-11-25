"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { DepositPanel } from "./components/DepositPanel";
import { WithdrawPanel } from "./components/WithdrawPanel";
import { Logo } from "./components/Logo";

export default function Home() {
  const { isConnected, address } = useAccount();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <Logo />
            <div>
              <h1 className="text-3xl font-bold">HeshMix</h1>
              <p className="text-sm text-gray-400">HPRO</p>
            </div>
          </div>
          <div>
            {isConnected ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
                <button
                  onClick={() => disconnect()}
                  className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                {connectors.map((connector) => (
                  <button
                    key={connector.uid}
                    onClick={() => connect({ connector })}
                    className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200"
                  >
                    Connect {connector.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Slogan */}
        <div className="text-center mb-16">
          <p className="text-xl font-light tracking-wider">
            Deposit once. Disappear forever.
          </p>
        </div>

        {/* Main Content */}
        {isConnected ? (
          <div className="grid md:grid-cols-2 gap-8">
            <DepositPanel />
            <WithdrawPanel />
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">
              Connect your wallet to start using HeshMix
            </p>
          </div>
        )}

        {/* Info Section */}
        <footer className="mt-20 pt-8 border-t border-gray-800">
          <div className="grid md:grid-cols-3 gap-8 text-sm text-gray-400">
            <div>
              <h3 className="text-white font-semibold mb-2">Immutable</h3>
              <p>No owner. No pause. No blacklist. Forever.</p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-2">Private</h3>
              <p>zk-SNARKs ensure complete anonymity.</p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-2">Deflationary</h3>
              <p>0.25% fee → 100% burned. HPRO gets scarcer.</p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}

