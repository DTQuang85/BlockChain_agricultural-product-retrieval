import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { getContract, getProvider } from '../utils/web3';
import ContractABI from '../contracts/AgriTrace.json';
import TransactionResult from './TransactionResult';
import './AddEvent.css';

const initialForm = {
  batchId: '',
  stage: 'Thu hoạch',
  actor: 'Nông dân Trần Văn B',
  action: 'Thu hoạch rau muống',
  location: 'Sóc Sơn, Hà Nội',
  temperature: '25',
  humidity: '70',
  notes: 'Thu hoạch lúc sáng sớm, chất lượng tốt',
};

const stages = ['Trồng', 'Chăm sóc', 'Thu hoạch', 'Đóng gói', 'Vận chuyển', 'Nhập kho', 'Bán lẻ'];

const AddEvent = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [message, setMessage] = useState(null);
  const [transaction, setTransaction] = useState(null);
  const [batchIds, setBatchIds] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    const loadBatches = async () => {
      try {
        const contract = await getContract(ContractABI);
        setBatchIds((await contract.getAllBatchIds()) || []);
      } catch {
        setMessage({ type: 'error', text: 'Không thể tải danh sách lô hàng.' });
      } finally {
        setLoadingBatches(false);
      }
    };
    loadBatches();
  }, []);

  const handleInputChange = ({ target: { name, value } }) => {
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setTransaction(null);

    try {
      if (!formData.batchId) throw new Error('Vui lòng chọn mã lô');
      if (!formData.stage || !formData.actor || !formData.action) {
        throw new Error('Vui lòng điền các trường bắt buộc');
      }

      const contract = await getContract(ContractABI);
      const tx = await contract.addEvent(
        formData.batchId,
        formData.stage,
        formData.actor,
        formData.action,
        formData.location,
        formData.temperature,
        formData.humidity,
        formData.notes,
        []
      );

      setMessage({ type: 'pending', text: 'Đang chờ xác nhận giao dịch...' });
      const receipt = await tx.wait();
      if (receipt) {
        const provider = getProvider();
        const block = await provider.getBlock(receipt.blockNumber);
        const confirmations = await receipt.confirmations();
        const fee = receipt.fee ?? receipt.gasUsed * (receipt.gasPrice ?? 0n);
        setTransaction({
          blockNumber: receipt.blockNumber,
          hash: receipt.hash,
          timestamp: new Date(Number(block.timestamp) * 1000).toLocaleString('vi-VN'),
          gasFee: ethers.formatEther(fee),
          confirmations,
          validator: block.miner,
        });
        setMessage({ type: 'success', text: 'Thêm sự kiện thành công.' });
        setFormData(initialForm);
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Không thể thêm sự kiện' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-heading">
        <h1>Thêm sự kiện</h1>
        <p>Cập nhật một mốc mới trong hành trình của lô hàng.</p>
      </div>

      {message && <div key={`${message.type}-${message.text}`} className={`form-message fade-in ${message.type}`}>{message.text}</div>}
      <TransactionResult transaction={transaction} />

      <form onSubmit={handleSubmit} className="stacked-form">
        <label className="field-group">
          <span>Mã lô</span>
          <select name="batchId" value={formData.batchId} onChange={handleInputChange} disabled={loadingBatches} required>
            <option value="">{loadingBatches ? 'Đang tải danh sách...' : 'Chọn lô hàng'}</option>
            {batchIds.map((id) => <option key={id} value={id}>{id}</option>)}
          </select>
          {!loadingBatches && batchIds.length === 0 && <small className="field-note">Chưa có lô hàng nào để cập nhật.</small>}
        </label>

        <label className="field-group">
          <span>Giai đoạn</span>
          <select name="stage" value={formData.stage} onChange={handleInputChange}>
            {stages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
          </select>
        </label>
        <label className="field-group">
          <span>Người thực hiện</span>
          <input type="text" name="actor" placeholder="Nhập tên người thực hiện" value={formData.actor} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Hành động</span>
          <input type="text" name="action" placeholder="Mô tả hành động đã thực hiện" value={formData.action} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Địa điểm</span>
          <input type="text" name="location" placeholder="Nhập địa điểm" value={formData.location} onChange={handleInputChange} />
        </label>
        <label className="field-group">
          <span>Nhiệt độ (°C)</span>
          <input type="text" name="temperature" placeholder="Ví dụ: 25" value={formData.temperature} onChange={handleInputChange} />
        </label>
        <label className="field-group">
          <span>Độ ẩm (%)</span>
          <input type="text" name="humidity" placeholder="Ví dụ: 70" value={formData.humidity} onChange={handleInputChange} />
        </label>
        <label className="field-group">
          <span>Ghi chú</span>
          <textarea name="notes" placeholder="Thông tin bổ sung về sự kiện" value={formData.notes} onChange={handleInputChange} />
        </label>

        <button type="submit" className="primary-submit" disabled={loading || loadingBatches || batchIds.length === 0}>
          {loading ? (
            <span className="button-content">
              <span className="button-spinner" aria-hidden="true" />
              Đang xử lý...
            </span>
          ) : 'Thêm sự kiện'}
        </button>
        {transaction && (
          <button type="button" className="form-link-button" onClick={() => onSuccess?.()}>
            Chuyển đến truy xuất
          </button>
        )}
      </form>
    </div>
  );
};

export default AddEvent;
