# BlockFarm Trace

BlockFarm Trace là ứng dụng truy xuất nguồn gốc nông sản bằng blockchain Ethereum. Người dùng có thể tạo lô hàng, ghi lại các sự kiện trong hành trình sản phẩm và kiểm tra dữ liệu đã lưu trên Sepolia Testnet.

Tài liệu này dành cho thành viên nhận source code để cài đặt, chạy và test demo trên laptop riêng.

## Trạng thái demo hiện tại

| Thành phần | Giá trị |
|---|---|
| Network | Ethereum Sepolia Testnet |
| Chain ID | `11155111` |
| Contract đã deploy | `0x4F033F47Fd113943EC51482734E8B80F24Ce6c75` |
| Etherscan | [Xem contract trên Sepolia Etherscan](https://sepolia.etherscan.io/address/0x4F033F47Fd113943EC51482734E8B80F24Ce6c75) |
| Frontend | React 18 + Vite |
| Smart contract | Solidity `0.8.19` + Hardhat |
| Web3 | ethers.js v6 + MetaMask |

Ứng dụng hiện chỉ hỗ trợ Sepolia. Không có backend hoặc database riêng; dữ liệu demo được đọc và ghi trực tiếp trên blockchain.

## Chức năng chính

- Kết nối ví MetaMask và kiểm tra đúng mạng Sepolia.
- Tạo lô hàng nông sản mới.
- Thêm sự kiện vào hành trình của lô hàng.
- Truy xuất thông tin và timeline theo mã lô.
- Xem transaction, block và trạng thái xác thực blockchain.
- Xem thông tin network, contract và số dư ví.

## Cấu trúc dự án

```text
blockfarm-trace/
|-- frontend/
|   |-- src/
|   |   |-- components/          # Các màn hình và component giao diện
|   |   |-- contracts/
|   |   |   `-- AgriTrace.json   # ABI dùng để gọi smart contract
|   |   |-- utils/web3.js        # Kết nối MetaMask và ethers.js
|   |   |-- App.jsx
|   |   `-- main.jsx
|   |-- .env.example
|   |-- package.json
|   `-- vite.config.js
|-- smart-contract/
|   |-- contracts/AgriTrace.sol  # Smart contract chính
|   |-- scripts/deploy.js        # Script deploy
|   |-- .env.example
|   |-- deployment.json          # Thông tin lần deploy gần nhất
|   |-- hardhat.config.js
|   `-- package.json
|-- PROJECT_OVERVIEW.md
|-- SETUP.md
`-- README.md
```

Các thư mục `node_modules`, `frontend/dist`, `smart-contract/artifacts` và `smart-contract/cache` không cần gửi cho thành viên khác. Chúng được tạo lại khi cài dependency, build hoặc compile.

## Chuẩn bị trước khi chạy

Cài đặt:

1. [Node.js LTS](https://nodejs.org/) phiên bản 18 trở lên.
2. [Git](https://git-scm.com/) nếu nhận code qua repository.
3. Trình duyệt Chrome, Edge hoặc Firefox.
4. Extension [MetaMask](https://metamask.io/).
5. Một ví test đã chuyển sang **Sepolia Testnet**.
6. Một ít Sepolia ETH nếu muốn tạo lô hoặc thêm sự kiện.

Kiểm tra Node.js và npm:

```powershell
node --version
npm.cmd --version
```

Trên macOS/Linux, dùng `npm` thay cho `npm.cmd`.

> Không sử dụng ví thật hoặc private key chứa tài sản thật cho dự án demo.

## Nhận source code

### Nếu nhận file ZIP

1. Giải nén source code.
2. Mở PowerShell tại thư mục vừa giải nén.
3. Đi vào thư mục gốc chứa `frontend` và `smart-contract`:

```powershell
cd blockfarm-trace
Get-ChildItem
```

### Nếu nhận qua Git

```powershell
git clone <URL_REPOSITORY>
cd blockfarm-trace
Get-ChildItem
```

Không gửi các file `.env` đang sử dụng. Mỗi thành viên tự tạo `.env` từ `.env.example` theo hướng dẫn bên dưới.

## Chạy demo nhanh bằng contract có sẵn

Đây là cách khuyến nghị cho thành viên chỉ cần test giao diện và chức năng. Không cần compile hoặc deploy smart contract mới.

### 1. Mở đúng thư mục dự án

Nếu đang đứng ở thư mục chứa `blockfarm-trace`:

```powershell
cd blockfarm-trace
```

Ví dụ trên máy hiện tại:

```powershell
cd D:\PJ_BLOCKCHAIN\blockfarm-trace
```

Kiểm tra vị trí. Kết quả phải thấy thư mục `frontend` và `smart-contract`:

```powershell
Get-ChildItem
```

### 2. Cấu hình frontend

```powershell
cd frontend
Copy-Item .env.example .env
```

Mở `frontend/.env` và đặt tối thiểu:

```env
VITE_CONTRACT_ADDRESS=0x4F033F47Fd113943EC51482734E8B80F24Ce6c75
VITE_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
VITE_NETWORK_NAME=sepolia
VITE_CHAIN_ID=11155111
```

`VITE_SEPOLIA_RPC_URL` có thể dùng RPC Sepolia của [Infura](https://www.infura.io/) hoặc [Alchemy](https://www.alchemy.com/). Frontend chủ yếu kết nối qua MetaMask, nhưng nên cấu hình RPC hợp lệ để thêm network khi cần.

### 3. Cài dependency và chạy frontend

```powershell
npm.cmd install
npm.cmd run dev
```

Vite sẽ mở trình duyệt hoặc hiển thị địa chỉ:

```text
http://localhost:5173/
```

Giữ cửa sổ terminal này đang chạy. Nhấn `Ctrl + C` để dừng frontend.

### 4. Kết nối MetaMask

1. Mở MetaMask.
2. Bật hiển thị test network và chọn **Sepolia**.
3. Mở `http://localhost:5173/`.
4. Nhấn **Kết nối MetaMask** và chấp thuận kết nối.
5. Xác nhận ứng dụng hiển thị địa chỉ ví và số dư Sepolia ETH.

## Kịch bản test demo

### Test 1: Tạo lô hàng

1. Chọn tab **Tạo Lô**.
2. Giữ dữ liệu mẫu hoặc chỉnh sửa theo nhu cầu.
3. Đổi mã lô thành một giá trị chưa từng tồn tại, ví dụ:

```text
RAU-DEMO-TEN_THANH_VIEN-001
```

4. Đảm bảo ngày trồng < ngày thu hoạch < ngày hết hạn.
5. Nhấn **Tạo lô hàng**.
6. Xác nhận transaction trong MetaMask.
7. Chờ thông báo giao dịch thành công.

Mã lô là duy nhất trên toàn contract. Nếu dùng lại `RAU-HN-001` hoặc mã đã tồn tại, transaction sẽ thất bại.

### Test 2: Thêm sự kiện

1. Giữ nguyên ví MetaMask đã dùng để tạo lô.
2. Chọn tab **Thêm Event**.
3. Chọn mã lô vừa tạo.
4. Nhập thông tin sự kiện và xác nhận transaction.

Chỉ địa chỉ ví đã tạo lô mới có quyền thêm sự kiện cho lô đó.

### Test 3: Truy xuất nguồn gốc

1. Chọn tab **Truy Xuất**.
2. Nhập mã lô vừa tạo.
3. Nhấn **Truy xuất**.
4. Kiểm tra thông tin lô, timeline, block và liên kết Etherscan.

### Test 4: Kiểm tra blockchain

Chọn tab **Thông Tin Blockchain** và kiểm tra:

- Network là `Sepolia Testnet`.
- Chain ID là `11155111`.
- Contract address đúng với contract demo.
- Block hiện tại và tổng số giao dịch được hiển thị.

## Compile smart contract

Chỉ cần thực hiện phần này khi muốn kiểm tra hoặc chỉnh sửa Solidity.

Mở terminal mới tại thư mục gốc `blockfarm-trace`:

```powershell
cd .\smart-contract
npm.cmd install
npm.cmd run compile
```

Compile thành công sẽ tạo lại thư mục `artifacts` và `cache`.

Sau khi thay đổi interface của contract, cập nhật ABI frontend:

```powershell
Copy-Item .\artifacts\contracts\AgriTrace.sol\AgriTrace.json ..\frontend\src\contracts\AgriTrace.json -Force
```

Sau đó build lại frontend để kiểm tra tương thích.

## Deploy contract Sepolia mới

Phần này dành cho developer muốn dùng contract riêng. Người chỉ test demo không cần thực hiện.

### 1. Cấu hình biến môi trường

```powershell
cd .\smart-contract
Copy-Item .env.example .env
```

Mở `smart-contract/.env`:

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=YOUR_TEST_WALLET_PRIVATE_KEY
ETHERSCAN_API_KEY=
NETWORK_NAME=sepolia
CHAIN_ID=11155111
```

Yêu cầu:

- `SEPOLIA_RPC_URL` phải là RPC Sepolia hợp lệ.
- Ví deploy phải có Sepolia ETH.
- Chỉ dùng private key của ví test.
- Không gửi hoặc commit file `.env`.

### 2. Compile và deploy

```powershell
npm.cmd install
npm.cmd run compile
npm.cmd run deploy:sepolia
```

Sau khi deploy:

1. Lấy `contractAddress` mới trong `smart-contract/deployment.json`.
2. Cập nhật `VITE_CONTRACT_ADDRESS` trong `frontend/.env`.
3. Nếu contract đã thay đổi interface, copy ABI mới sang frontend.
4. Khởi động lại Vite sau khi sửa `.env`.

```powershell
cd ..\frontend
npm.cmd run dev
```

## Build frontend để kiểm tra trước khi bàn giao

```powershell
cd .\frontend
npm.cmd install
npm.cmd run build
```

Build thành công sẽ tạo thư mục `frontend/dist`.

Có thể kiểm tra bản build:

```powershell
npm.cmd run preview
```

## Lệnh thường dùng

### Frontend

```powershell
cd .\frontend
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run preview
```

### Smart contract

```powershell
cd .\smart-contract
npm.cmd install
npm.cmd run compile
npm.cmd run deploy:sepolia
npm.cmd test
```

Hiện repository chưa có test case tự động trong thư mục `smart-contract/test`.

## Xử lý lỗi thường gặp

### `cd frontend` hoặc `cd smart-contract` báo không tìm thấy thư mục

Bạn đang đứng sai thư mục. Hai thư mục này nằm bên trong `blockfarm-trace`.

```powershell
cd D:\PJ_BLOCKCHAIN\blockfarm-trace
cd frontend
```

### npm báo `ENOENT ... package.json`

npm đang được chạy ngoài thư mục chứa `package.json`.

```powershell
cd D:\PJ_BLOCKCHAIN\blockfarm-trace\frontend
npm.cmd install
```

Hoặc với smart contract:

```powershell
cd D:\PJ_BLOCKCHAIN\blockfarm-trace\smart-contract
npm.cmd install
```

### PowerShell báo không thể chạy `npm.ps1`

Dùng `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

### Frontend báo thiếu `VITE_CONTRACT_ADDRESS`

Kiểm tra file `frontend/.env`, sau đó dừng và chạy lại Vite:

```powershell
npm.cmd run dev
```

### MetaMask báo sai network

Chuyển MetaMask sang Sepolia:

```text
Network: Sepolia
Chain ID: 11155111
Currency: ETH
Explorer: https://sepolia.etherscan.io
```

### Transaction bị từ chối hoặc không đủ gas

- Kiểm tra ví có Sepolia ETH.
- Xác nhận transaction trong MetaMask.
- Không dùng ETH thật trên Ethereum Mainnet.

### Tạo lô thất bại

- Mã lô phải chưa tồn tại.
- Số lượng phải lớn hơn `0`.
- Ngày trồng phải trước ngày thu hoạch.
- Ngày thu hoạch phải trước ngày hết hạn.

### Thêm sự kiện thất bại

- Phải dùng đúng ví đã tạo lô.
- Lô phải đang hoạt động.
- Các trường giai đoạn, người thực hiện và hành động không được để trống.

### Không đọc được contract hoặc không thấy dữ liệu

- Kiểm tra MetaMask đang ở Sepolia.
- Kiểm tra `VITE_CONTRACT_ADDRESS`.
- Kiểm tra kết nối internet và RPC.
- Mở Developer Tools bằng `F12` và xem tab **Console**.
- Tra cứu contract hoặc transaction trên [Sepolia Etherscan](https://sepolia.etherscan.io/).

## Checklist bàn giao cho thành viên test

- [ ] Gửi source code không kèm `node_modules`, `dist`, `artifacts`, `cache`.
- [ ] Không gửi `frontend/.env` hoặc `smart-contract/.env`; chỉ gửi `.env.example`.
- [ ] Thành viên đã cài Node.js, npm và MetaMask.
- [ ] Thành viên tạo `frontend/.env`.
- [ ] `VITE_CONTRACT_ADDRESS` trỏ đến contract demo hoặc contract mới.
- [ ] MetaMask đang dùng Sepolia và có test ETH.
- [ ] Frontend chạy tại `http://localhost:5173/`.
- [ ] Mỗi thành viên dùng mã lô riêng, không trùng nhau.
- [ ] Thành viên test tạo lô, thêm event, truy xuất và kiểm tra Etherscan.

## Quy tắc bảo mật

- Không commit hoặc chia sẻ private key, seed phrase và file `smart-contract/.env`.
- Chỉ sử dụng ví test và Sepolia ETH.
- Biến môi trường frontend bắt đầu bằng `VITE_` được đưa vào bundle trình duyệt, vì vậy không đặt secret trong `frontend/.env`.
- Dữ liệu ghi lên blockchain là công khai và khó xóa; không nhập dữ liệu cá nhân nhạy cảm.

## Tài liệu tham khảo

- [Ethereum Sepolia Etherscan](https://sepolia.etherscan.io/)
- [MetaMask](https://metamask.io/)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Hardhat Documentation](https://hardhat.org/)
- [ethers.js Documentation](https://docs.ethers.org/v6/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)

## License

MIT License.
