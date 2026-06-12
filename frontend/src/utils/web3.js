/**
 * Web3 Utilities
 * Quản lý kết nối MetaMask, provider, signer và contract instance
 */

import { ethers } from 'ethers';

// Contract ABI import placeholder (sẽ được import từ file ABI)
let contractABI = null;

// Global state
let provider = null;
let signer = null;
let contract = null;
let userAddress = null;
let userBalance = null;

/**
 * Kiểm tra MetaMask có được cài đặt không
 */
export const isMetaMaskInstalled = () => {
  return typeof window !== 'undefined' && window.ethereum !== undefined;
};

/**
 * Kết nối ví MetaMask
 */
export const connectWallet = async () => {
  try {
    if (!isMetaMaskInstalled()) {
      throw new Error('MetaMask chưa được cài đặt. Vui lòng cài đặt MetaMask extension.');
    }

    // Request account access
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });

    if (!accounts || accounts.length === 0) {
      throw new Error('Vui lòng kết nối ví MetaMask');
    }

    userAddress = accounts[0];

    // Create provider
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();

    // Check network
    await checkNetwork();

    // Get balance
    userBalance = await provider.getBalance(userAddress);

    return {
      address: userAddress,
      balance: ethers.formatEther(userBalance),
      provider,
      signer,
    };
  } catch (error) {
    console.error('Lỗi kết nối ví:', error);
    throw error;
  }
};

/**
 * Ngắt kết nối ví
 */
export const disconnectWallet = async () => {
  provider = null;
  signer = null;
  contract = null;
  userAddress = null;
  userBalance = null;
};

/**
 * Lấy provider hiện tại
 */
export const getProvider = () => {
  if (!provider) {
    provider = new ethers.BrowserProvider(window.ethereum);
  }
  return provider;
};

/**
 * Lấy signer hiện tại
 */
export const getSigner = async () => {
  if (!signer) {
    if (!provider) {
      provider = new ethers.BrowserProvider(window.ethereum);
    }
    signer = await provider.getSigner();
  }
  return signer;
};

/**
 * Lấy contract instance
 */
export const getContract = async (abi) => {
  if (contract) return contract;

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
  if (!contractAddress) {
    throw new Error('VITE_CONTRACT_ADDRESS chưa được set trong .env');
  }

  if (!signer) {
    await connectWallet();
  }

  // Handle both artifact object and pure ABI array
  const finalABI = Array.isArray(abi) ? abi : (abi?.abi || abi);
  
  contractABI = finalABI;
  contract = new ethers.Contract(contractAddress, finalABI, signer);
  return contract;
};

/**
 * Lấy địa chỉ contract
 */
export const getContractAddress = () => {
  return import.meta.env.VITE_CONTRACT_ADDRESS;
};

/**
 * Lấy số dư ETH của ví
 */
export const getBalance = async (address) => {
  try {
    const _provider = getProvider();
    const balance = await _provider.getBalance(address || userAddress);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error('Lỗi lấy số dư:', error);
    return '0';
  }
};

/**
 * Kiểm tra network có phải Sepolia không
 */
export const checkNetwork = async () => {
  try {
    const _provider = getProvider();
    
    // Lấy chainId từ provider bằng cách gọi RPC trực tiếp
    const chainIdHex = await _provider.send('eth_chainId', []);
    const chainId = parseInt(chainIdHex, 16);
    const expectedChainId = 11155111;

    if (chainId !== expectedChainId) {
      throw new Error(
        `Đang ở network sai (Chain ID: ${chainId}). Vui lòng chuyển sang Sepolia testnet (Chain ID: ${expectedChainId})`
      );
    }

    return { chainId };
  } catch (error) {
    console.error('Lỗi kiểm tra network:', error);
    throw error;
  }
};

/**
 * Hướng dẫn chuyển đến Sepolia
 */
export const switchToSepolia = async () => {
  try {
    const sepoliaRpcUrl = import.meta.env.VITE_SEPOLIA_RPC_URL || 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY';

    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0xaa36a7' }], // Sepolia chain ID in hex
    });
  } catch (error) {
    if (error.code === 4902) {
      // Chain not added, try to add it
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0xaa36a7',
              chainName: 'Sepolia testnet',
              nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18,
              },
              rpcUrls: [sepoliaRpcUrl],
              blockExplorerUrls: ['https://sepolia.etherscan.io'],
            },
          ],
        });
      } catch (addError) {
        throw new Error('Không thể thêm Sepolia network');
      }
    } else {
      throw error;
    }
  }
};

/**
 * Lấy user address hiện tại
 */
export const getUserAddress = () => {
  return userAddress;
};

/**
 * Watch for account changes
 */
export const watchAccountChanges = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('accountsChanged', (accounts) => {
      if (accounts.length === 0) {
        userAddress = null;
        contract = null;
      } else {
        userAddress = accounts[0];
        callback(accounts[0]);
      }
    });
  }
};

/**
 * Watch for chain changes
 */
export const watchChainChanges = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', (chainId) => {
      callback(chainId);
      // Reload page để đảm bảo state đồng bộ
      window.location.reload();
    });
  }
};

/**
 * Format địa chỉ (0x1234...5678)
 */
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

/**
 * Format số tiền
 */
export const formatBalance = (balance, decimals = 4) => {
  try {
    return parseFloat(balance).toFixed(decimals);
  } catch {
    return '0';
  }
};

/**
 * Chuyển đổi timestamp thành ngày
 */
export const formatDate = (timestamp) => {
  return new Date(parseInt(timestamp) * 1000).toLocaleString('vi-VN');
};

/**
 * Lấy link Etherscan cho transaction
 */
export const getEtherscanTxLink = (txHash) => {
  return `https://sepolia.etherscan.io/tx/${txHash}`;
};

/**
 * Lấy link Etherscan cho address
 */
export const getEtherscanAddressLink = (address) => {
  return `https://sepolia.etherscan.io/address/${address}`;
};

/**
 * Kiểm tra transaction status
 */
export const checkTransactionStatus = async (txHash) => {
  try {
    const _provider = getProvider();
    const receipt = await _provider.getTransactionReceipt(txHash);

    if (!receipt) {
      return { status: 'pending', message: 'Transaction đang được xử lý' };
    }

    if (receipt.status === 1) {
      return { status: 'success', message: 'Transaction thành công' };
    } else {
      return { status: 'failed', message: 'Transaction thất bại' };
    }
  } catch (error) {
    return { status: 'error', message: error.message };
  }
};
