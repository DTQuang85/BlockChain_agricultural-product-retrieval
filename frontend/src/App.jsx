import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import CreateBatch from './components/CreateBatch';
import AddEvent from './components/AddEvent';
import TraceProduct from './components/TraceProduct';
import BlockchainStatus from './components/BlockchainStatus';
import './App.css';
import { isMetaMaskInstalled, watchAccountChanges, watchChainChanges } from './utils/web3';

const tabs = [
  { id: 'create', label: 'Tạo Lô' },
  { id: 'event', label: 'Thêm Event' },
  { id: 'trace', label: 'Truy Xuất' },
  { id: 'blockchain', label: 'Thông Tin Blockchain' },
];

function App() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletBalance, setWalletBalance] = useState('0');
  const [activeTab, setActiveTab] = useState('trace');
  const [metaMaskWarning, setMetaMaskWarning] = useState(false);

  useEffect(() => {
    setMetaMaskWarning(!isMetaMaskInstalled());
    watchAccountChanges(setWalletAddress);
    watchChainChanges(() => setWalletAddress(null));
  }, []);

  const handleWalletConnect = (wallet) => {
    setWalletAddress(wallet.address);
    setWalletBalance(wallet.balance);
    setMetaMaskWarning(false);
  };

  const handleWalletDisconnect = () => {
    setWalletAddress(null);
    setWalletBalance('0');
  };

  return (
    <div className="app">
      <Navbar
        onWalletConnect={handleWalletConnect}
        onWalletDisconnect={handleWalletDisconnect}
        walletAddress={walletAddress}
        walletBalance={walletBalance}
      />

      <main className="app-main">
        {metaMaskWarning && (
          <div className="app-alert app-alert-warning">
            MetaMask chưa được cài đặt hoặc chưa kích hoạt. Vui lòng cài đặt MetaMask để kết nối ví.
          </div>
        )}

        <nav className="tabs-navigation" aria-label="Chức năng chính">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <section className="tabs-content">
          {!walletAddress ? (
            <div className="connect-prompt">
              <h2>Kết nối ví để bắt đầu</h2>
              <p>Kết nối MetaMask bằng nút ở góc trên để tạo lô, thêm sự kiện hoặc truy xuất dữ liệu.</p>
            </div>
          ) : (
            <>
              {activeTab === 'create' && <CreateBatch onSuccess={() => setActiveTab('trace')} />}
              {activeTab === 'event' && <AddEvent onSuccess={() => setActiveTab('trace')} />}
              {activeTab === 'trace' && <TraceProduct />}
              {activeTab === 'blockchain' && <BlockchainStatus walletBalance={walletBalance} />}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
