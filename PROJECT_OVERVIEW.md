# 📋 Tóm Tắt Project BlockFarm Trace

## 🎯 Tổng Quan

BlockFarm Trace là ứng dụng **blockchain hoàn chỉnh** gồm 2 phần chính:

```
┌─────────────────────────────────────────────────┐
│                   BLOCKFARM TRACE                │
├─────────────────────────────────────────────────┤
│                                                   │
│  📦 SMART CONTRACT (Sepolia Blockchain)          │
│  ├─ File: smart-contract/contracts/AgriTrace.sol│
│  ├─ Công dụng: Lưu trữ lô hàng & sự kiện        │
│  └─ Deploy: npm run deploy:sepolia               │
│                                                   │
│  💻 FRONTEND (React + Vite)                      │
│  ├─ File: frontend/src/**                        │
│  ├─ Công dụng: Giao diện người dùng              │
│  └─ Chạy: npm run dev                            │
│                                                   │
└─────────────────────────────────────────────────┘
```

## 🗂️ Cấu Trúc File

### Smart Contract

```
smart-contract/
├── contracts/
│   └── AgriTrace.sol              # ⭐ Smart contract chính
│       ├── Struct Batch            - Thông tin lô hàng
│       ├── Struct TraceEvent       - Sự kiện trong hành trình
│       └── Functions               - createBatch, addEvent, traceProduct...
│
├── scripts/
│   └── deploy.js                   # Deploy script
│
├── hardhat.config.js               # Cấu hình Hardhat
├── package.json                    # Dependencies
└── .env.example                    # Template .env
```

### Frontend

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx              # ⭐ Thanh trên cùng
│   │   │   └── Kết nối MetaMask, hiển thị balance
│   │   ├── CreateBatch.jsx         # ⭐ Form tạo lô
│   │   │   └── Input tất cả field của Batch
│   │   ├── AddEvent.jsx            # ⭐ Form thêm sự kiện
│   │   │   └── Chọn lô → Nhập event → Submit
│   │   ├── TraceProduct.jsx        # ⭐ Truy xuất lô
│   │   │   └── Nhập mã lô → Xem timeline
│   │   └── BlockchainStatus.jsx    # ⭐ Thông tin blockchain
│   │       └── Stats + Verify + Quick links
│   │
│   ├── utils/
│   │   └── web3.js                 # ⭐ Web3 utilities
│   │       ├── connectWallet()     - Kết nối MetaMask
│   │       ├── getContract()       - Lấy contract instance
│   │       ├── checkNetwork()      - Kiểm tra Sepolia
│   │       └── Hàm tiện ích khác
│   │
│   ├── contracts/
│   │   └── AgriTrace.json          # Contract ABI
│   │
│   ├── App.jsx                     # ⭐ Main component
│   │   └── Quản lý state + routing
│   ├── App.css                     # Global styles
│   ├── index.css                   # Base styles
│   └── main.jsx                    # Entry point
│
├── index.html                      # HTML template
├── package.json                    # Dependencies
├── vite.config.js                  # Vite config
└── .env.example                    # Template .env
```

## 🔄 Luồng Dữ Liệu

```
┌─────────────────────────────────────────────────┐
│         User (React App)                         │
├─────────────────────────────────────────────────┤
│                                                   │
│  1. Click nút → Gọi hàm contract                 │
│     (ví dụ: createBatch())                       │
│                 │                                │
│                 ▼                                │
│  2. web3.js → Ký transaction bằng MetaMask      │
│                 │                                │
│                 ▼                                │
│  3. MetaMask → Gửi transaction lên Sepolia     │
│                 │                                │
│                 ▼                                │
│  4. Sepolia → Xử lý & lưu vào blockchain       │
│                 │                                │
│                 ▼                                │
│  5. Contract → Emit event (BatchCreated)        │
│                 │                                │
│                 ▼                                │
│  6. Frontend ← Nhận phản hồi & update UI        │
│                                                   │
└─────────────────────────────────────────────────┘
```

## 📱 Chức Năng Chính

| Tab | Chức Năng | Input | Output |
|-----|-----------|-------|--------|
| 🔍 Truy Xuất | Xem lô hàng | Mã lô | Timeline sự kiện |
| 📦 Tạo Lô | Tạo lô mới | Thông tin batch | Mã lô mới |
| 📍 Thêm Sự Kiện | Thêm event | Mã lô + event data | Sự kiện ghi lên chain |
| ⛓️ Trạng Thái | Xem stats | (không) | Tổng số lô, event |

## 🔐 Bảo Mật

- ✅ Dữ liệu lưu trên blockchain = **không thể sửa được**
- ✅ Chỉ chủ sở hữu mới có thể thêm event
- ✅ Private key chỉ ở MetaMask = **không bao giờ gửi server**
- ⚠️ Smart contract không có ủy quyền admin phức tạp

## 💾 Dữ Liệu

### Batch (Lô hàng)

- Cơ bản: batchId, productName, variety
- Trang trại: farmName, farmAddress, certificate
- Thời gian: plantingDate, harvestDate, expiryDate
- Sản xuất: quantity, unit, inspector, qualityRating
- Blockchain: owner, isActive, history[]

### TraceEvent (Sự kiện)

- Cơ bản: timestamp, stage, actor, action
- Môi trường: location, temperature, humidity
- Ghi chú: notes, imageHashes[]

## 📊 Gas Estimation

| Hành Động | Gas | Ether (Sepolia) |
|----------|-----|-----------------|
| createBatch | ~150,000 | ~0.003-0.005 ETH |
| addEvent | ~80,000 | ~0.001-0.002 ETH |
| traceProduct (read) | 0 | 0 (miễn phí) |

## 🚀 Quick Start

```bash
# 1. Deploy contract
cd smart-contract
npm install
npm run deploy:sepolia

# 2. Chạy frontend
cd ../frontend
npm install
npm run dev

# 3. Browser
# http://localhost:5173
```

## ⚡ Key Technologies

| Công Nghệ | Vai Trò |
|-----------|--------|
| Solidity | Viết smart contract |
| Hardhat | Compile & deploy contract |
| Ethers.js | Gọi contract từ frontend |
| React | Build giao diện |
| Vite | Bundle & serve frontend |
| MetaMask | Ký transaction & manage account |
| Ethereum Sepolia | Testnet blockchain |

## 🎓 Học Tập

**Để hiểu sâu hơn:**

1. 📖 Solidity docs: https://docs.soliditylang.org/
2. 📖 Ethers.js: https://docs.ethers.org/v6/
3. 📖 React docs: https://react.dev/
4. 📖 Hardhat: https://hardhat.org/

## 📈 Roadmap Tiếp Theo

- [ ] Upload ảnh lên IPFS
- [ ] Add qr-code generate
- [ ] Multi-chain support (Polygon, BSC)
- [ ] Backend database (optional)
- [ ] Dashboard analytics
- [ ] Email notifications
- [ ] Mobile app (React Native)

---

**Chúc bạn thành công! 🌱🚀**
