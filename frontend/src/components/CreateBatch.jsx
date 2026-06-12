import React, { useState } from 'react';
import { ethers } from 'ethers';
import { getContract, getProvider } from '../utils/web3';
import ContractABI from '../contracts/AgriTrace.json';
import TransactionResult from './TransactionResult';
import './CreateBatch.css';

const initialForm = {
  batchId: 'RAU-HN-001',
  productName: 'Rau muống',
  variety: 'Rau muống hạt dài',
  farmName: 'Trang trại Xanh sạch Hà Nội',
  farmAddress: 'Sóc Sơn, Hà Nội',
  certificate: 'VietGAP - VG2024-0842',
  plantingDate: '2026-03-01',
  harvestDate: '2026-05-10',
  expiryDate: '2026-05-20',
  quantity: '500',
  unit: 'kg',
  inspector: 'Nguyễn Văn A',
  qualityRating: 'A',
};

const fields = [
  ['batchId', 'Mã lô', 'Ví dụ: RAU-HN-001'],
  ['productName', 'Tên sản phẩm', 'Nhập tên nông sản'],
  ['variety', 'Giống / loại', 'Nhập giống hoặc loại sản phẩm'],
  ['farmName', 'Tên trang trại', 'Nhập tên trang trại'],
  ['farmAddress', 'Địa chỉ trang trại', 'Nhập địa chỉ sản xuất'],
  ['certificate', 'Chứng chỉ', 'Ví dụ: VietGAP'],
];

const CreateBatch = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [transaction, setTransaction] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const handleInputChange = ({ target: { name, value } }) => {
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const toTimestamp = (date) => Math.floor(new Date(date).getTime() / 1000);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setTransaction(null);

    try {
      if (Object.values(formData).some((value) => !value)) {
        throw new Error('Vui lòng điền tất cả các trường');
      }

      const planting = new Date(formData.plantingDate);
      const harvest = new Date(formData.harvestDate);
      const expiry = new Date(formData.expiryDate);
      if (planting >= harvest) throw new Error('Ngày trồng phải trước ngày thu hoạch');
      if (harvest >= expiry) throw new Error('Ngày thu hoạch phải trước ngày hết hạn');

      const contract = await getContract(ContractABI);
      const tx = await contract.createBatch(
        formData.batchId,
        formData.productName,
        formData.variety,
        formData.farmName,
        formData.farmAddress,
        formData.certificate,
        toTimestamp(formData.plantingDate),
        toTimestamp(formData.harvestDate),
        toTimestamp(formData.expiryDate),
        BigInt(formData.quantity),
        formData.unit,
        formData.inspector,
        formData.qualityRating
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
        setMessage({ type: 'success', text: 'Tạo lô hàng thành công.' });
        setFormData({ ...initialForm, batchId: `RAU-HN-${Math.floor(Math.random() * 1000)}` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Không thể tạo lô hàng' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-heading">
        <h1>Tạo lô hàng mới</h1>
        <p>Ghi nhận thông tin nguồn gốc và sản xuất của lô hàng lên blockchain.</p>
      </div>

      {message && <div key={`${message.type}-${message.text}`} className={`form-message fade-in ${message.type}`}>{message.text}</div>}
      <TransactionResult transaction={transaction} />

      <form onSubmit={handleSubmit} className="stacked-form">
        {fields.map(([name, label, placeholder]) => (
          <label className="field-group" key={name}>
            <span>{label}</span>
            <input
              type="text"
              name={name}
              placeholder={placeholder}
              value={formData[name]}
              onChange={handleInputChange}
              required
            />
          </label>
        ))}

        <label className="field-group">
          <span>Ngày trồng</span>
          <input type="date" name="plantingDate" value={formData.plantingDate} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Ngày thu hoạch</span>
          <input type="date" name="harvestDate" value={formData.harvestDate} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Ngày hết hạn</span>
          <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Số lượng</span>
          <input type="number" min="1" name="quantity" placeholder="Nhập số lượng" value={formData.quantity} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Đơn vị</span>
          <input type="text" name="unit" placeholder="Ví dụ: kg, tấn" value={formData.unit} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Người kiểm định</span>
          <input type="text" name="inspector" placeholder="Nhập tên người kiểm định" value={formData.inspector} onChange={handleInputChange} required />
        </label>
        <label className="field-group">
          <span>Xếp loại chất lượng</span>
          <select name="qualityRating" value={formData.qualityRating} onChange={handleInputChange}>
            <option value="A">Loại A</option>
            <option value="B">Loại B</option>
            <option value="C">Loại C</option>
          </select>
        </label>

        <button type="submit" className="primary-submit" disabled={loading}>
          {loading ? (
            <span className="button-content">
              <span className="button-spinner" aria-hidden="true" />
              Đang xử lý...
            </span>
          ) : 'Tạo lô hàng'}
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

export default CreateBatch;
