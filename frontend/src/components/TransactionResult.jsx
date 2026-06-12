import React, { useState } from 'react';
import './TransactionResult.css';

const shorten = (value, start = 12, end = 8) => {
  if (!value) return 'Chưa có dữ liệu';
  return value.length > start + end ? `${value.slice(0, start)}...${value.slice(-end)}` : value;
};

const TransactionResult = ({ transaction }) => {
  const [copied, setCopied] = useState(false);
  if (!transaction) return null;

  const copyHash = async () => {
    await navigator.clipboard.writeText(transaction.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="transaction-result" aria-live="polite">
      <div className="transaction-result-header">
        <span>Giao dịch thành công</span>
        <span className="transaction-status">Đã ghi nhận</span>
      </div>
      <dl className="transaction-details">
        <div><dt>Block number</dt><dd>{transaction.blockNumber}</dd></div>
        <div><dt>Transaction hash</dt><dd title={transaction.hash}>{shorten(transaction.hash)}</dd></div>
        <div><dt>Thời gian</dt><dd>{transaction.timestamp}</dd></div>
        <div><dt>Phí gas</dt><dd>{transaction.gasFee} ETH</dd></div>
        <div><dt>Xác nhận</dt><dd>{transaction.confirmations} block confirmations</dd></div>
        <div><dt>Validator</dt><dd title={transaction.validator}>{shorten(transaction.validator)}</dd></div>
      </dl>
      <button type="button" className="secondary-action" onClick={copyHash}>
        {copied ? 'Đã sao chép' : 'Sao chép hash'}
      </button>
    </section>
  );
};

export default TransactionResult;
