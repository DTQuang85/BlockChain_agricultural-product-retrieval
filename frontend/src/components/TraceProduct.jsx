import React, { useState } from 'react';
import { getContract } from '../utils/web3';
import ContractABI from '../contracts/AgriTrace.json';
import './TraceProduct.css';

const normalizeEvent = (event) => ({
  timestamp: event?.timestamp ?? event?.[0] ?? 0n,
  stage: event?.stage ?? event?.[1] ?? '',
  actor: event?.actor ?? event?.[2] ?? '',
  action: event?.action ?? event?.[3] ?? '',
  location: event?.location ?? event?.[4] ?? '',
  temperature: event?.temperature ?? event?.[5] ?? '',
  humidity: event?.humidity ?? event?.[6] ?? '',
  notes: event?.notes ?? event?.[7] ?? '',
  blockNumber: null,
  transactionHash: '',
});

const normalizeBatch = (batch) => ({
  batchId: batch?.batchId ?? batch?.[0] ?? '',
  productName: batch?.productName ?? batch?.[1] ?? '',
  variety: batch?.variety ?? batch?.[2] ?? '',
  farmName: batch?.farmName ?? batch?.[3] ?? '',
  farmAddress: batch?.farmAddress ?? batch?.[4] ?? '',
  certificate: batch?.certificate ?? batch?.[5] ?? '',
  plantingDate: batch?.plantingDate ?? batch?.[6] ?? 0n,
  harvestDate: batch?.harvestDate ?? batch?.[7] ?? 0n,
  expiryDate: batch?.expiryDate ?? batch?.[8] ?? 0n,
  quantity: batch?.quantity ?? batch?.[9] ?? 0n,
  unit: batch?.unit ?? batch?.[10] ?? '',
  inspector: batch?.inspector ?? batch?.[11] ?? '',
  qualityRating: batch?.qualityRating ?? batch?.[12] ?? '',
  owner: batch?.owner ?? batch?.[13] ?? '0x0000000000000000000000000000000000000000',
  isActive: batch?.isActive ?? batch?.[14] ?? false,
  history: (batch?.history ?? batch?.[15] ?? []).map(normalizeEvent),
});

const formatTimestamp = (timestamp) => {
  const value = Number(timestamp);
  return value ? new Date(value * 1000).toLocaleString('vi-VN') : 'Chưa cập nhật';
};

const TraceProduct = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [batchId, setBatchId] = useState('');
  const [traceData, setTraceData] = useState(null);

  const handleTrace = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setTraceData(null);

    try {
      if (!batchId.trim()) throw new Error('Vui lòng nhập mã lô hàng');

      const contract = await getContract(ContractABI);
      const normalizedBatch = normalizeBatch(await contract.traceProduct(batchId.trim()));
      if (normalizedBatch.owner === '0x0000000000000000000000000000000000000000') {
        throw new Error('Không tìm thấy lô hàng này');
      }

      let history = normalizedBatch.history;
      try {
        const count = Number(await contract.getEventCount(batchId.trim()));
        history = await Promise.all(
          Array.from({ length: count }, async (_, index) => normalizeEvent(await contract.getEvent(batchId.trim(), index)))
        );
      } catch {
        history = normalizedBatch.history;
      }

      let verification = null;
      try {
        const provider = contract.runner.provider;
        const eventLogs = await contract.queryFilter(contract.filters.EventAdded(batchId.trim()));
        history = history.map((item, index) => ({
          ...item,
          blockNumber: eventLogs[index]?.blockNumber ?? null,
          transactionHash: eventLogs[index]?.transactionHash ?? '',
        }));

        const creationLogs = await contract.queryFilter(contract.filters.BatchCreated(batchId.trim()));
        const latestLog = eventLogs.at(-1) ?? creationLogs.at(-1);
        if (latestLog) {
          const [latestBlock, finalizedBlock] = await Promise.all([
            provider.getBlock(latestLog.blockNumber),
            provider.getBlock('finalized').catch(() => null),
          ]);
          verification = {
            blockNumber: latestLog.blockNumber,
            transactionHash: latestLog.transactionHash,
            validator: latestBlock?.miner || '',
            finalized: finalizedBlock ? latestLog.blockNumber <= finalizedBlock.number : false,
          };
        }
      } catch {
        verification = null;
      }

      setTraceData({ ...normalizedBatch, history, verification });
      setMessage({ type: 'success', text: `Đã tìm thấy ${history.length} sự kiện của lô hàng.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Không thể truy xuất sản phẩm' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card trace-card">
      <div className="form-heading">
        <h1>Truy xuất nguồn gốc</h1>
        <p>Nhập mã lô để xem thông tin sản phẩm và toàn bộ hành trình.</p>
      </div>

      <form onSubmit={handleTrace} className="trace-search">
        <label className="field-group">
          <span>Mã lô</span>
          <input
            type="text"
            placeholder="Ví dụ: RAU-HN-001"
            value={batchId}
            onChange={(event) => setBatchId(event.target.value)}
          />
        </label>
        <button type="submit" className="primary-submit" disabled={loading}>
          {loading ? 'Đang truy xuất...' : 'Truy xuất'}
        </button>
      </form>

      {message && <div className={`form-message trace-message ${message.type}`}>{message.text}</div>}

      {traceData && (
        <div className="trace-result">
          <section className="batch-summary">
            <div className="batch-summary-heading">
              <div>
                <span className="batch-label">Thông tin lô hàng</span>
                <h2>{traceData.productName}</h2>
                <p>{traceData.batchId}</p>
              </div>
              <span className="quality-rating">Loại {traceData.qualityRating}</span>
            </div>

            <dl className="batch-data">
              <div><dt>Giống</dt><dd>{traceData.variety || 'Chưa cập nhật'}</dd></div>
              <div><dt>Trang trại</dt><dd>{traceData.farmName || 'Chưa cập nhật'}</dd></div>
              <div><dt>Địa chỉ</dt><dd>{traceData.farmAddress || 'Chưa cập nhật'}</dd></div>
              <div><dt>Chứng chỉ</dt><dd>{traceData.certificate || 'Chưa cập nhật'}</dd></div>
              <div><dt>Số lượng</dt><dd>{traceData.quantity.toString()} {traceData.unit}</dd></div>
              <div><dt>Người kiểm định</dt><dd>{traceData.inspector || 'Chưa cập nhật'}</dd></div>
              <div><dt>Ngày trồng</dt><dd>{formatTimestamp(traceData.plantingDate)}</dd></div>
              <div><dt>Ngày thu hoạch</dt><dd>{formatTimestamp(traceData.harvestDate)}</dd></div>
              <div><dt>Ngày hết hạn</dt><dd>{formatTimestamp(traceData.expiryDate)}</dd></div>
            </dl>
          </section>

          <section className="timeline-section">
            <h2>Hành trình lô hàng</h2>
            {traceData.history.length > 0 ? (
              <div className="trace-timeline">
                {traceData.history.map((item, index) => (
                  <article
                    className="timeline-event"
                    key={`${item.timestamp}-${index}`}
                    style={{ '--timeline-delay': `${index * 0.05}s` }}
                  >
                    <span className="timeline-dot" aria-hidden="true" />
                    <div className="event-card">
                      <div className="event-heading">
                        <h3>{item.stage}</h3>
                        <time>{formatTimestamp(item.timestamp)}</time>
                      </div>
                      <p className="event-action">{item.action}</p>
                      {item.location && <p><span>Địa điểm</span>{item.location}</p>}
                      {item.actor && <p><span>Người thực hiện</span>{item.actor}</p>}
                      <p><span>Block</span>{item.blockNumber ?? 'Chưa có dữ liệu'}</p>
                      <p>
                        <span>Tx</span>
                        <code title={item.transactionHash}>
                          {item.transactionHash ? `${item.transactionHash.slice(0, 12)}...${item.transactionHash.slice(-8)}` : 'Chưa có dữ liệu'}
                        </code>
                      </p>
                      {(item.temperature || item.humidity) && (
                        <p><span>Điều kiện</span>{item.temperature && `${item.temperature}°C`}{item.temperature && item.humidity && ' · '}{item.humidity && `${item.humidity}% độ ẩm`}</p>
                      )}
                      {item.notes && <p><span>Ghi chú</span>{item.notes}</p>}
                      {item.transactionHash && (
                        <a
                          className="etherscan-link"
                          href={`https://sepolia.etherscan.io/tx/${item.transactionHash}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Xem trên Etherscan
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-timeline">Chưa có sự kiện nào được ghi nhận.</p>
            )}
          </section>

          <section className="verification-panel">
            <div className="verification-header">
              <h2>Xác thực nguồn gốc</h2>
              <span>{traceData.verification ? 'Đã xác thực' : 'Đang chờ dữ liệu'}</span>
            </div>
            <dl className="verification-data">
              <div>
                <dt>Trạng thái</dt>
                <dd>{traceData.verification ? 'Đã xác thực trên blockchain' : 'Không thể tải metadata của block'}</dd>
              </div>
              <div>
                <dt>Block cuối</dt>
                <dd>{traceData.verification?.blockNumber ?? 'Chưa có dữ liệu'}</dd>
              </div>
              <div>
                <dt>Tình trạng</dt>
                <dd>
                  {traceData.verification
                    ? (traceData.verification.finalized ? 'Finalized (đã hoàn tất)' : 'Confirmed (đang chờ finalized)')
                    : 'Chưa xác định'}
                </dd>
              </div>
              <div>
                <dt>Người xác nhận</dt>
                <dd title={traceData.verification?.validator}>
                  {traceData.verification?.validator
                    ? `${traceData.verification.validator.slice(0, 12)}...${traceData.verification.validator.slice(-8)}`
                    : 'Chưa có dữ liệu'}
                </dd>
              </div>
            </dl>
            {traceData.verification?.transactionHash && (
              <a
                className="etherscan-link verification-link"
                href={`https://sepolia.etherscan.io/tx/${traceData.verification.transactionHash}`}
                target="_blank"
                rel="noreferrer"
              >
                Xem chi tiết trên Etherscan
              </a>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default TraceProduct;
