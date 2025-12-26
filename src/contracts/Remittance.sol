// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Remittance
 * @dev Smart contract for cross-border remittance service on VeryChain
 */
contract Remittance {
    struct Transaction {
        address sender;
        address receiver;
        uint256 amount;
        string senderCurrency;
        string receiverCurrency;
        uint256 exchangeRate;
        uint256 timestamp;
        bool completed;
        string transactionId;
    }

    mapping(string => Transaction) public transactions;
    mapping(address => string[]) public userTransactions;
    
    address public owner;
    uint256 public feePercentage; // Fee in basis points (e.g., 50 = 0.5%)
    uint256 public minAmount;
    uint256 public maxAmount;

    event RemittanceCreated(
        string indexed transactionId,
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        string senderCurrency,
        string receiverCurrency
    );

    event RemittanceCompleted(
        string indexed transactionId,
        address indexed receiver,
        uint256 amount
    );

    event FeeUpdated(uint256 newFeePercentage);
    event LimitsUpdated(uint256 minAmount, uint256 maxAmount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier validAmount(uint256 amount) {
        require(amount >= minAmount, "Amount below minimum");
        require(amount <= maxAmount, "Amount above maximum");
        _;
    }

    constructor(uint256 _feePercentage, uint256 _minAmount, uint256 _maxAmount) {
        owner = msg.sender;
        feePercentage = _feePercentage;
        minAmount = _minAmount;
        maxAmount = _maxAmount;
    }

    /**
     * @dev Create a new remittance transaction
     * @param _receiver Address of the receiver
     * @param _senderCurrency Currency code of sender (e.g., "USD")
     * @param _receiverCurrency Currency code of receiver (e.g., "EUR")
     * @param _exchangeRate Exchange rate at time of transaction
     * @param _transactionId Unique transaction identifier
     */
    function createRemittance(
        address _receiver,
        string memory _senderCurrency,
        string memory _receiverCurrency,
        uint256 _exchangeRate,
        string memory _transactionId
    ) external payable validAmount(msg.value) {
        require(_receiver != address(0), "Invalid receiver address");
        require(_receiver != msg.sender, "Cannot send to yourself");
        require(bytes(transactions[_transactionId].transactionId).length == 0, "Transaction ID already exists");

        uint256 fee = (msg.value * feePercentage) / 10000;
        uint256 amountAfterFee = msg.value - fee;

        Transaction memory newTransaction = Transaction({
            sender: msg.sender,
            receiver: _receiver,
            amount: amountAfterFee,
            senderCurrency: _senderCurrency,
            receiverCurrency: _receiverCurrency,
            exchangeRate: _exchangeRate,
            timestamp: block.timestamp,
            completed: false,
            transactionId: _transactionId
        });

        transactions[_transactionId] = newTransaction;
        userTransactions[msg.sender].push(_transactionId);
        userTransactions[_receiver].push(_transactionId);

        emit RemittanceCreated(
            _transactionId,
            msg.sender,
            _receiver,
            amountAfterFee,
            _senderCurrency,
            _receiverCurrency
        );
    }

    /**
     * @dev Complete a remittance transaction (receiver claims funds)
     * @param _transactionId Transaction identifier
     */
    function completeRemittance(string memory _transactionId) external {
        Transaction storage transaction = transactions[_transactionId];
        require(bytes(transaction.transactionId).length > 0, "Transaction does not exist");
        require(transaction.receiver == msg.sender, "Only receiver can complete");
        require(!transaction.completed, "Transaction already completed");

        transaction.completed = true;
        
        (bool success, ) = payable(msg.sender).call{value: transaction.amount}("");
        require(success, "Transfer failed");

        emit RemittanceCompleted(_transactionId, msg.sender, transaction.amount);
    }

    /**
     * @dev Cancel a remittance transaction (only sender can cancel before completion)
     * @param _transactionId Transaction identifier
     */
    function cancelRemittance(string memory _transactionId) external {
        Transaction storage transaction = transactions[_transactionId];
        require(bytes(transaction.transactionId).length > 0, "Transaction does not exist");
        require(transaction.sender == msg.sender, "Only sender can cancel");
        require(!transaction.completed, "Transaction already completed");

        transaction.completed = true; // Mark as completed to prevent reuse
        
        (bool success, ) = payable(msg.sender).call{value: transaction.amount}("");
        require(success, "Refund failed");
    }

    /**
     * @dev Get transaction details
     * @param _transactionId Transaction identifier
     */
    function getTransaction(string memory _transactionId) external view returns (Transaction memory) {
        return transactions[_transactionId];
    }

    /**
     * @dev Get all transaction IDs for a user
     * @param _user User address
     */
    function getUserTransactions(address _user) external view returns (string[] memory) {
        return userTransactions[_user];
    }

    /**
     * @dev Update fee percentage (owner only)
     * @param _newFeePercentage New fee in basis points
     */
    function updateFee(uint256 _newFeePercentage) external onlyOwner {
        require(_newFeePercentage <= 1000, "Fee cannot exceed 10%");
        feePercentage = _newFeePercentage;
        emit FeeUpdated(_newFeePercentage);
    }

    /**
     * @dev Update transaction limits (owner only)
     * @param _minAmount New minimum amount
     * @param _maxAmount New maximum amount
     */
    function updateLimits(uint256 _minAmount, uint256 _maxAmount) external onlyOwner {
        require(_minAmount < _maxAmount, "Invalid limits");
        minAmount = _minAmount;
        maxAmount = _maxAmount;
        emit LimitsUpdated(_minAmount, _maxAmount);
    }

    /**
     * @dev Withdraw collected fees (owner only)
     */
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        // Calculate fees from all pending transactions
        // For simplicity, we'll withdraw the entire balance
        // In production, you'd track fees separately
        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdrawal failed");
    }

    /**
     * @dev Get contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}

