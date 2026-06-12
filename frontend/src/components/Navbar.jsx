import React, { useEffect, useState } from 'react';
import {
  connectWallet,
  disconnectWallet,
  formatAddress,
  formatBalance,
  isMetaMaskInstalled,
} from '../utils/web3';
import './Navbar.css';

const Navbar = ({ onWalletConnect, onWalletDisconnect, walletAddress, walletBalance }) => {
  const [isConnected, setIsConnected] = useState(Boolean(walletAddress));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsConnected(Boolean(walletAddress));
  }, [walletAddress]);

  const handleConnect = async () => {
    try {
      setLoading(true);
      setError('');
      if (!isMetaMaskInstalled()) throw new Error('MetaMask chưa được cài đặt');
      onWalletConnect(await connectWallet());
    } catch (connectError) {
      setError(connectError.message || 'Không thể kết nối ví');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectWallet();
      onWalletDisconnect();
    } catch {
      setError('Không thể ngắt kết nối ví');
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">BlockFarm Trace</div>

        <div className="navbar-actions">
          {error && <span className="wallet-error">{error}</span>}
          {isConnected ? (
            <>
              <div className="wallet-meta">
                <span className="wallet-address">{formatAddress(walletAddress)}</span>
                <span className="wallet-balance">{formatBalance(walletBalance)} ETH</span>
              </div>
              <button type="button" className="wallet-button wallet-button-secondary" onClick={handleDisconnect}>
                Ngắt kết nối
              </button>
            </>
          ) : (
            <button type="button" className="wallet-button" onClick={handleConnect} disabled={loading}>
              {loading ? 'Đang kết nối...' : 'Kết nối ví'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
