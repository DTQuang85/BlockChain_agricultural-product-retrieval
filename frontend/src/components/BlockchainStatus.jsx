import React, { useEffect, useState } from 'react';
import { getContract, getContractAddress } from '../utils/web3';
import ContractABI from '../contracts/AgriTrace.json';
import './BlockchainStatus.css';

const shorten = (value) => value ? `${value.slice(0, 12)}...${value.slice(-9)}` : 'Chưa có dữ liệu';

const BlockchainStatus = ({ walletBalance }) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    contractAddress: getContractAddress(),
    chainId: '11155111',
    network: 'Sepolia Testnet',
    totalTransactions: 0,
    latestBlock: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const contract = await getContract(ContractABI);
        const provider = contract.runner.provider;
        const batchIds = await contract.getAllBatchIds();
        const eventCounts = await Promise.all(batchIds.map((id) => contract.getEventCount(id)));
        const totalEvents = eventCounts.reduce((total, count) => total + Number(count), 0);
        const network = await provider.getNetwork();
        const latestBlock = await provider.getBlockNumber();

        setData({
          contractAddress: getContractAddress(),
          chainId: network.chainId.toString(),
          network: network.chainId === 11155111n ? 'Sepolia Testnet' : network.name,
          totalTransactions: batchIds.length + totalEvents,
          latestBlock,
        });
      } catch (loadError) {
        setError(loadError.message || 'Không thể tải thông tin blockchain.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const copyAddress = async () => {
    await navigator.clipboard.writeText(data.contractAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="form-card blockchain-card">
      <div className="form-heading">
        <h1>Thông tin blockchain</h1>
        <p>Thông tin mạng và smart contract đang được dApp sử dụng.</p>
      </div>

      {loading && <div className="blockchain-loading">Đang tải dữ liệu blockchain...</div>}
      {error && <div className="form-message error">{error}</div>}

      {!loading && !error && (
        <section className="chain-panel">
          <div className="chain-panel-header">
            <span>Sepolia blockchain</span>
            <span className="network-state">Đang hoạt động</span>
          </div>
          <dl className="chain-details">
            <div className="chain-address-row">
              <dt>Contract address</dt>
              <dd title={data.contractAddress}>{shorten(data.contractAddress)}</dd>
            </div>
            <div><dt>Network</dt><dd>{data.network}</dd></div>
            <div><dt>Chain ID</dt><dd>{data.chainId}</dd></div>
            <div><dt>ETH balance</dt><dd>{Number(walletBalance || 0).toFixed(4)} ETH</dd></div>
            <div><dt>Tổng giao dịch</dt><dd>{data.totalTransactions}</dd></div>
            <div><dt>Block hiện tại</dt><dd>{data.latestBlock}</dd></div>
          </dl>
          <button type="button" className="secondary-action" onClick={copyAddress}>
            {copied ? 'Đã sao chép' : 'Sao chép địa chỉ'}
          </button>
        </section>
      )}
    </div>
  );
};

export default BlockchainStatus;
