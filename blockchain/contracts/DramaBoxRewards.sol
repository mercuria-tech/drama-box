// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title DramaBoxRewards
 * @dev Smart contract for distributing USDT rewards to users
 * Minimum claim amount: $1 USDT (1e6 for USDT with 6 decimals)
 */
contract DramaBoxRewards is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // USDT token contract (Polygon)
    IERC20 public usdtToken;
    
    // Minimum claim amount: $1 USDT (1e6)
    uint256 public constant MIN_CLAIM_AMOUNT = 1e6;

    // Maximum batch size to avoid running out of gas
    uint256 public constant MAX_BATCH_SIZE = 200;
    
    // Backend address authorized to trigger claims
    address public backendAddress;
    
    // Mapping to track claimed amounts per user
    mapping(address => uint256) public totalClaimed;
    
    // Events
    event RewardClaimed(
        address indexed user,
        uint256 amount,
        uint256 timestamp
    );
    
    event BackendAddressUpdated(address indexed newBackend);
    
    event EmergencyWithdrawn(address indexed to, uint256 amount);
    
    /**
     * @dev Constructor
     * @param _usdtTokenAddress USDT token contract address on Polygon
     * @param _backendAddress Backend server address authorized to trigger claims
     */
    constructor(
        address _usdtTokenAddress,
        address _backendAddress
    ) {
        require(_usdtTokenAddress != address(0), "Invalid USDT address");
        require(_backendAddress != address(0), "Invalid backend address");
        
        usdtToken = IERC20(_usdtTokenAddress);
        backendAddress = _backendAddress;
    }
    
    /**
     * @dev Modifier to check if caller is backend
     */
    modifier onlyBackend() {
        require(msg.sender == backendAddress, "Not authorized");
        _;
    }
    
    /**
     * @dev Claim USDT rewards (called by backend after validation)
     * @param user User wallet address
     * @param amount Amount in USDT (6 decimals)
     */
    function claimReward(
        address user,
        uint256 amount
    ) external onlyBackend nonReentrant whenNotPaused {
        require(user != address(0), "Invalid user address");
        require(amount >= MIN_CLAIM_AMOUNT, "Amount below minimum");
        require(
            usdtToken.balanceOf(address(this)) >= amount,
            "Insufficient contract balance"
        );
        
        // Transfer USDT to user using SafeERC20
        usdtToken.safeTransfer(user, amount);
        
        // Update claimed amount
        totalClaimed[user] = totalClaimed[user] + amount;
        
        emit RewardClaimed(user, amount, block.timestamp);
    }
    
    /**
     * @dev Batch claim rewards for multiple users
     * @param users Array of user addresses
     * @param amounts Array of amounts (6 decimals)
     */
    function batchClaimRewards(
        address[] calldata users,
        uint256[] calldata amounts
    ) external onlyBackend nonReentrant whenNotPaused {
        require(users.length == amounts.length, "Arrays length mismatch");
        require(users.length > 0, "Empty arrays");
        require(users.length <= MAX_BATCH_SIZE, "Batch size too large");
        
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount = totalAmount + amounts[i];
        }
        
        require(
            usdtToken.balanceOf(address(this)) >= totalAmount,
            "Insufficient contract balance"
        );
        
        for (uint256 i = 0; i < users.length; i++) {
            require(users[i] != address(0), "Invalid user address");
            require(amounts[i] >= MIN_CLAIM_AMOUNT, "Amount below minimum");
            
            usdtToken.safeTransfer(users[i], amounts[i]);
            
            totalClaimed[users[i]] = totalClaimed[users[i]] + amounts[i];
            
            emit RewardClaimed(users[i], amounts[i], block.timestamp);
        }
    }
    
    /**
     * @dev Update backend address (only owner)
     * @param _newBackend New backend address
     */
    function updateBackendAddress(address _newBackend) external onlyOwner {
        require(_newBackend != address(0), "Invalid address");
        backendAddress = _newBackend;
        emit BackendAddressUpdated(_newBackend);
    }
    
    /**
     * @dev Withdraw USDT from contract (only owner, emergency use)
     * @param amount Amount to withdraw
     * @param to Recipient address
     */
    function emergencyWithdraw(uint256 amount, address to) external onlyOwner nonReentrant {
        require(to != address(0), "Invalid recipient");
        usdtToken.safeTransfer(to, amount);
        emit EmergencyWithdrawn(to, amount);
    }
    
    /**
     * @dev Pause contract (only owner)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract (only owner)
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Get contract USDT balance
     * @return Balance in USDT (6 decimals)
     */
    function getContractBalance() external view returns (uint256) {
        return usdtToken.balanceOf(address(this));
    }
    
    /**
     * @dev Get total claimed amount for a user
     * @param user User address
     * @return Total claimed amount
     */
    function getUserTotalClaimed(address user) external view returns (uint256) {
        return totalClaimed[user];
    }
}

