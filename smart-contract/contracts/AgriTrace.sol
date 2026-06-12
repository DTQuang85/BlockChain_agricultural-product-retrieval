// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AgriTrace
 * @dev Hệ thống truy xuất nguồn gốc nông sản trên blockchain
 * Cho phép ghi lại toàn bộ hành trình từ trang trại đến người tiêu dùng
 */

contract AgriTrace {
    // ============ STRUCTS ============
    
    /**
     * @dev Cấu trúc lưu trữ sự kiện trong hành trình truy xuất
     */
    struct TraceEvent {
        uint256 timestamp;
        string stage;           // Trồng/Chăm sóc/Thu hoạch/Đóng gói/Vận chuyển/Nhập kho/Bán lẻ
        string actor;           // Người thực hiện
        string action;          // Hành động chi tiết
        string location;        // Địa điểm
        string temperature;     // Nhiệt độ
        string humidity;        // Độ ẩm
        string notes;           // Ghi chú
        string[] imageHashes;   // IPFS hashes
    }

    /**
     * @dev Cấu trúc lưu trữ thông tin lô hàng
     */
    struct Batch {
        // Identity
        string batchId;
        string productName;
        string variety;

        // Farm info
        string farmName;
        string farmAddress;
        string certificate;

        // Timeline
        uint256 plantingDate;
        uint256 harvestDate;
        uint256 expiryDate;

        // Production
        uint256 quantity;
        string unit;

        // Inspection
        string inspector;
        string qualityRating;

        // Blockchain data
        address owner;
        bool isActive;
        TraceEvent[] history;
        uint256 createdAt;
    }

    // ============ STATE VARIABLES ============
    
    mapping(string => Batch) public batches;
    string[] public batchIds;
    address public admin;

    // ============ EVENTS ============
    
    event BatchCreated(
        string indexed batchId,
        string productName,
        address indexed owner,
        uint256 timestamp
    );

    event EventAdded(
        string indexed batchId,
        string stage,
        string actor,
        uint256 timestamp
    );

    event BatchDeactivated(
        string indexed batchId,
        uint256 timestamp
    );

    // ============ MODIFIERS ============
    
    modifier onlyBatchOwner(string memory _batchId) {
        require(
            batches[_batchId].owner == msg.sender,
            "Only batch owner can perform this action"
        );
        _;
    }

    modifier onlyActiveBatch(string memory _batchId) {
        require(
            batches[_batchId].isActive,
            "Batch is not active or does not exist"
        );
        _;
    }

    modifier batchExists(string memory _batchId) {
        require(
            batches[_batchId].owner != address(0),
            "Batch does not exist"
        );
        _;
    }

    // ============ CONSTRUCTOR ============
    
    constructor() {
        admin = msg.sender;
    }

    // ============ MAIN FUNCTIONS ============
    
    /**
     * @dev Tạo lô hàng mới với đầy đủ thông tin
     */
    function createBatch(
        string memory _batchId,
        string memory _productName,
        string memory _variety,
        string memory _farmName,
        string memory _farmAddress,
        string memory _certificate,
        uint256 _plantingDate,
        uint256 _harvestDate,
        uint256 _expiryDate,
        uint256 _quantity,
        string memory _unit,
        string memory _inspector,
        string memory _qualityRating
    ) external {
        // Validate inputs
        require(bytes(_batchId).length > 0, "Batch ID cannot be empty");
        require(bytes(_productName).length > 0, "Product name cannot be empty");
        require(_quantity > 0, "Quantity must be greater than 0");
        require(_plantingDate > 0, "Planting date must be valid");
        require(_harvestDate > _plantingDate, "Harvest date must be after planting date");
        require(_expiryDate > _harvestDate, "Expiry date must be after harvest date");
        require(batches[_batchId].owner == address(0), "Batch ID already exists");

        // Create batch
        Batch storage newBatch = batches[_batchId];
        newBatch.batchId = _batchId;
        newBatch.productName = _productName;
        newBatch.variety = _variety;
        newBatch.farmName = _farmName;
        newBatch.farmAddress = _farmAddress;
        newBatch.certificate = _certificate;
        newBatch.plantingDate = _plantingDate;
        newBatch.harvestDate = _harvestDate;
        newBatch.expiryDate = _expiryDate;
        newBatch.quantity = _quantity;
        newBatch.unit = _unit;
        newBatch.inspector = _inspector;
        newBatch.qualityRating = _qualityRating;
        newBatch.owner = msg.sender;
        newBatch.isActive = true;
        newBatch.createdAt = block.timestamp;

        // Add to list
        batchIds.push(_batchId);

        // Emit event
        emit BatchCreated(_batchId, _productName, msg.sender, block.timestamp);
    }

    /**
     * @dev Thêm sự kiện vào lô hàng
     */
    function addEvent(
        string memory _batchId,
        string memory _stage,
        string memory _actor,
        string memory _action,
        string memory _location,
        string memory _temperature,
        string memory _humidity,
        string memory _notes,
        string[] memory _imageHashes
    ) external onlyBatchOwner(_batchId) onlyActiveBatch(_batchId) {
        // Validate inputs
        require(bytes(_stage).length > 0, "Stage cannot be empty");
        require(bytes(_actor).length > 0, "Actor name cannot be empty");
        require(bytes(_action).length > 0, "Action cannot be empty");

        // Create event
        TraceEvent memory newEvent = TraceEvent({
            timestamp: block.timestamp,
            stage: _stage,
            actor: _actor,
            action: _action,
            location: _location,
            temperature: _temperature,
            humidity: _humidity,
            notes: _notes,
            imageHashes: _imageHashes
        });

        // Add event to batch
        batches[_batchId].history.push(newEvent);

        // Emit event
        emit EventAdded(_batchId, _stage, _actor, block.timestamp);
    }

    /**
     * @dev Truy xuất toàn bộ lịch sử của lô hàng
     */
    function traceProduct(string memory _batchId)
        external
        view
        batchExists(_batchId)
        returns (Batch memory)
    {
        return batches[_batchId];
    }

    /**
     * @dev Lấy thông tin tóm tắt lô hàng
     */
    function getBatchSummary(string memory _batchId)
        external
        view
        batchExists(_batchId)
        returns (
            string memory batchId,
            string memory productName,
            string memory farmName,
            uint256 quantity,
            string memory unit,
            string memory qualityRating,
            uint256 eventCount,
            bool isActive
        )
    {
        Batch storage batch = batches[_batchId];
        return (
            batch.batchId,
            batch.productName,
            batch.farmName,
            batch.quantity,
            batch.unit,
            batch.qualityRating,
            batch.history.length,
            batch.isActive
        );
    }

    /**
     * @dev Lấy danh sách tất cả mã lô
     */
    function getAllBatchIds()
        external
        view
        returns (string[] memory)
    {
        return batchIds;
    }

    /**
     * @dev Đếm số sự kiện của lô
     */
    function getEventCount(string memory _batchId)
        external
        view
        batchExists(_batchId)
        returns (uint256)
    {
        return batches[_batchId].history.length;
    }

    /**
     * @dev Lấy sự kiện cụ thể của lô theo index
     */
    function getEvent(string memory _batchId, uint256 _eventIndex)
        external
        view
        batchExists(_batchId)
        returns (TraceEvent memory)
    {
        require(
            _eventIndex < batches[_batchId].history.length,
            "Event index is invalid"
        );
        return batches[_batchId].history[_eventIndex];
    }

    /**
     * @dev Deactivate batch (chỉ chủ sở hữu)
     */
    function deactivateBatch(string memory _batchId)
        external
        onlyBatchOwner(_batchId)
        onlyActiveBatch(_batchId)
    {
        batches[_batchId].isActive = false;
        emit BatchDeactivated(_batchId, block.timestamp);
    }

    /**
     * @dev Lấy tổng số lô hàng
     */
    function getTotalBatches() external view returns (uint256) {
        return batchIds.length;
    }
}
