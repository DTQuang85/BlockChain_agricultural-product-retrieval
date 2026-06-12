# 🚀 Hướng Dẫn Cài Đặt Chi Tiết - BlockFarm Trace

## 📌 Mục Lục

1. [Chuẩn Bị Môi Trường](#1-chuẩn-bị-môi-trường)
2. [Cài Đặt MetaMask](#2-cài-đặt-metamask)
3. [Deploy Smart Contract](#3-deploy-smart-contract)
4. [Chạy Frontend](#4-chạy-frontend)
5. [Xử Lý Sự Cố](#5-xử-lý-sự-cố)

---

## 1. Chuẩn Bị Môi Trường

### 1.1 Cài Node.js

**Trên Windows:**

1. Truy cập https://nodejs.org/
2. Download bản **LTS** (Long Term Support)
3. Chạy installer và click **Next** cho đến hết
4. Mở **PowerShell** và kiểm tra:

```powershell
node --version
npm --version
```

**Kết quả:**
```
v18.17.0
9.6.7
```

### 1.2 Cài Git

1. Truy cập https://git-scm.com/
2. Download và cài đặt
3. Kiểm tra:

```powershell
git --version
```

### 1.3 Cài VSCode (Tùy Chọn)

- Truy cập https://code.visualstudio.com/
- Download và cài đặt
- Extensions hữu ích:
  - Solidity (Juan Blanco)
  - Thunder Client (test API)

---

## 2. Cài Đặt MetaMask

### 2.1 Cài Extension MetaMask

1. Truy cập https://metamask.io/
2. Click **Download**
3. Chọn trình duyệt (Chrome, Firefox, Edge...)
4. Click **Add to [Browser]**
5. Xác nhận cài đặt

### 2.2 Tạo Ví

1. Mở MetaMask → Click **"Get started"**
2. Chọn **"Create a new wallet"**
3. Đồng ý điều khoản → **"Create"**
4. Tạo password mạnh (ghi nhớ!)
5. **Backup Secret Recovery Phrase** (GỌI LÀ SEED PHRASE):
   - ⚠️ **KHÔNG bao giờ chia sẻ seed phrase này**
   - Lưu nó ở nơi an toàn (chẳng hạn sổ tay)
   - Nếu mất seed phrase thì không thể khôi phục ví
6. Click **"Keep it safe"**

### 2.3 Chuyển Sang Sepolia Network

1. Mở MetaMask
2. Click **"Mainnet"** ở phía trên
3. Kéo xuống, click **"Show test networks"**
4. Chọn **"Sepolia"**

**Kết quả:** MetaMask sẽ hiển thị "Sepolia"

### 2.4 Lấy Test ETH

1. Truy cập https://sepolia-faucet.pk910.de/
2. Sao chép địa chỉ MetaMask (click copy icon):
   ```
   0x1234567890123456789012345678901234567890
   ```
3. Dán vào ô input
4. Click **"Send me 1 Sepolia ETH"**
5. Chờ 1-2 phút
6. Check MetaMask → Sẽ thấy **1 ETH**

---

## 3. Deploy Smart Contract

### 3.1 Mở PowerShell

```powershell
# Đi vào thư mục
cd d:\PJ_BLOCKCHAIN\blockfarm-trace\smart-contract

# Kiểm tra thư mục
ls

# Kết quả phải có:
# - contracts/AgriTrace.sol
# - scripts/deploy.js
# - hardhat.config.js
# - package.json
```

### 3.2 Cài Dependencies

```powershell
npm install
```

**Chờ khoảng 2-3 phút cho đến khi hoàn thành**

### 3.3 Lấy Infura Key

**Cách 1: Sử dụng Infura**

1. Truy cập https://www.infura.io/
2. Đăng ký tài khoản (miễn phí)
3. Tạo project → Chọn **"Ethereum"**
4. Chọn **"Sepolia"**
5. Copy **RPC URL**:
   ```
   https://sepolia.infura.io/v3/YOUR_KEY
   ```

**Cách 2: Sử dụng Alchemy** (dễ hơn)

1. Truy cập https://www.alchemy.com/
2. Đăng ký tài khoản
3. Tạo app → Chọn **"Sepolia"**
4. Copy **RPC URL**:
   ```
   https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
   ```

### 3.4 Tạo File .env

1. Mở PowerShell ở folder `smart-contract`
2. Tạo file:

```powershell
# Windows
copy .env.example .env

# Hoặc dùng VSCode: Chuột phải → New File → .env
```

3. Mở file `.env` với editor (VSCode hoặc Notepad)
4. Chỉnh sửa:

```env
# RPC URL từ bước 3.3
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Private Key từ MetaMask:
# - Mở MetaMask
# - Click avatar → Settings → Security & Privacy
# - Click "Reveal Private Key"
# - Copy key (không có 0x ở đầu)
PRIVATE_KEY=your_private_key_without_0x_prefix

# Etherscan API (tùy chọn, để trống cũng được)
ETHERSCAN_API_KEY=
```

⚠️ **QUAN TRỌNG: Không bao giờ commit file .env lên Git!**

### 3.5 Deploy Contract

```powershell
npm run deploy:sepolia
```

**Chờ 1-2 phút, sẽ thấy:**

```
🚀 Bắt đầu deploy AgriTrace contract...

📍 Deploying from account: 0x1234567890...
💰 Account balance: 0.99 ETH

⏳ Đang deploy contract...
✅ AgriTrace deployed at: 0x7A06c...abc123...

📋 DEPLOYMENT INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Contract Address: 0x7A06c...abc123...
Network: sepolia
Deployer: 0x1234567890...
Chain ID: 11155111
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💾 Save this contract address for your frontend .env file:
VITE_CONTRACT_ADDRESS=0x7A06c...abc123...
```

**✅ Ghi nhớ Contract Address này!**

---

## 4. Chạy Frontend

### 4.1 Mở PowerShell Mới

```powershell
# Đi vào folder frontend
cd d:\PJ_BLOCKCHAIN\blockfarm-trace\frontend

# Kiểm tra
ls

# Phải có:
# - src/
# - package.json
# - vite.config.js
```

### 4.2 Cài Dependencies

```powershell
npm install
```

**Chờ 2-3 phút**

### 4.3 Tạo File .env

```powershell
copy .env.example .env
```

### 4.4 Chỉnh Sửa .env

Mở file `.env` với editor:

```env
# Từ contract address bước 3.5
VITE_CONTRACT_ADDRESS=0x7A06c...abc123...

# RPC URL (giống smart contract)
VITE_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

VITE_NETWORK_NAME=sepolia
VITE_CHAIN_ID=11155111
```

### 4.5 Chạy Dev Server

```powershell
npm run dev
```

**Sẽ thấy:**

```
  VITE v5.0.0  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 4.6 Mở Trình Duyệt

- Truy cập http://localhost:5173/
- Nên thấy giao diện BlockFarm Trace

---

## 5. Xử Lý Sự Cố

### ❌ Lỗi: "MetaMask không được cài đặt"

**Giải pháp:**
1. Cài đặt MetaMask từ https://metamask.io/
2. Refresh trang
3. Reload extension MetaMask

### ❌ Lỗi: "Sai network"

**Giải pháp:**
```
1. Mở MetaMask
2. Click dropdown network ở phía trên
3. Chọn "Show test networks" (nếu chưa thấy Sepolia)
4. Chọn "Sepolia"
5. Refresh trang
```

### ❌ Lỗi: "Không đủ gas"

**Giải pháp:**
1. Lấy thêm test ETH từ https://sepolia-faucet.pk910.de/
2. Hoặc dùng https://www.infura.io/faucet/sepolia
3. Đợi 5-10 phút

### ❌ Lỗi: "npm: command not found"

**Giải pháp:**
1. Kiểm tra cài Node.js: `node --version`
2. Nếu chưa cài, download từ https://nodejs.org/
3. Restart PowerShell sau khi cài
4. Chạy `npm install` lại

### ❌ Lỗi: "Contract address không hợp lệ"

**Giải pháp:**
1. Mở file `.env` trong folder `frontend`
2. Kiểm tra `VITE_CONTRACT_ADDRESS`
3. Phải là: `0x` + 40 ký tự hex (0-9, a-f)
4. Không được có khoảng trống
5. Copy từ output deploy (bước 3.5) để chắc chắn

### ❌ Lỗi: "Transaction thất bại"

**Giải pháp:**
1. Kiểm tra gas fee (tăng gas limit lên 300000)
2. Kiểm tra MetaMask balance > 0.1 ETH
3. Kiểm tra input data có lỗi không
4. Xem chi tiết lỗi trong MetaMask

### ❌ Frontend không load

**Giải pháp:**
```powershell
# Dừng dev server (Ctrl+C)
# Xóa cache
rm -r node_modules
npm cache clean --force

# Cài lại
npm install
npm run dev
```

---

## ✅ Danh Sách Kiểm Tra

- [ ] Node.js cài đặt (v16+)
- [ ] Git cài đặt
- [ ] MetaMask cài đặt
- [ ] MetaMask ở Sepolia network
- [ ] MetaMask có test ETH (> 0.1 ETH)
- [ ] Infura/Alchemy account tạo
- [ ] Smart contract deploy thành công
- [ ] Contract address lưu trong .env (frontend)
- [ ] Frontend .env cấu hình đúng
- [ ] Frontend chạy ở http://localhost:5173

---

## 🎯 Test Thành Công

1. ✅ Trang load được
2. ✅ Click "Kết nối MetaMask" thành công
3. ✅ Hiện wallet address ở navbar
4. ✅ Nhấn tab "Tạo Lô" → form hiện
5. ✅ Nhập dữ liệu → click "Tạo Lô Hàng"
6. ✅ MetaMask popup → click "Confirm"
7. ✅ Thấy "✅ Tạo lô hàng thành công"
8. ✅ Tab "Truy Xuất" → nhập mã lô → xem được timeline

---

## 💡 Mẹo Hữu Ích

- 🔗 **Kiểm tra transaction**: Vào https://sepolia.etherscan.io/, dán tx hash
- 💰 **Gas optimization**: Sử dụng gas tracker trước khi deploy
- 🔑 **Backup Private Key**: Lưu vào safe-deposit box (không phải máy tính)
- 📱 **Mobile MetaMask**: Dùng in-app browser trong MetaMask mobile app
- ⏱️ **Timeout contract calls**: Deploy nếu timeout lâu, có thể do RPC chậm

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề:

1. Kiểm tra README.md phần "Xử Lý Sự Cố"
2. Xem console browser (F12 → Console)
3. Xem MetaMask error message
4. Check Etherscan https://sepolia.etherscan.io/

---

**Chúc mừng! 🎉 Bạn đã setup thành công BlockFarm Trace**
