// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title RelayerPool
 * @notice Relayer registry for gasless withdrawals in HeshMix v2
 * @notice Relayers pay gas fees for users and receive a small fee
 * @notice Fully immutable - no owner, no pause, no blacklist
 */
interface IWithdrawPool {
    function withdrawViaRelayer(
        address payable stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs,
        bytes calldata userSignature
    ) external;
}

contract RelayerPool {
    /// @notice Emitted when relayer is registered
    event RelayerRegistered(address indexed relayer, uint256 timestamp);
    
    /// @notice Emitted when relayer is unregistered
    event RelayerUnregistered(address indexed relayer, uint256 timestamp);

    /// @notice Mapping of registered relayers
    mapping(address => bool) public relayers;
    
    /// @notice Minimum stake required to become a relayer (0.1 ETH)
    uint256 public constant MIN_STAKE = 0.1 ether;
    
    /// @notice Relayer stakes
    mapping(address => uint256) public stakes;
    
    /// @notice WithdrawPool contract address
    address public immutable withdrawPool;

    /**
     * @notice Constructor
     * @param _withdrawPool Address of WithdrawPool contract
     */
    constructor(address _withdrawPool) {
        require(_withdrawPool != address(0), "HeshMix: invalid withdraw pool");
        withdrawPool = _withdrawPool;
    }

    /**
     * @notice Register as relayer (requires stake)
     */
    function registerRelayer() external payable {
        require(msg.value >= MIN_STAKE, "HeshMix: insufficient stake");
        require(!relayers[msg.sender], "HeshMix: already registered");
        
        stakes[msg.sender] = msg.value;
        relayers[msg.sender] = true;
        
        emit RelayerRegistered(msg.sender, block.timestamp);
    }

    /**
     * @notice Unregister relayer and withdraw stake
     */
    function unregisterRelayer() external {
        require(relayers[msg.sender], "HeshMix: not registered");
        
        uint256 stake = stakes[msg.sender];
        stakes[msg.sender] = 0;
        relayers[msg.sender] = false;
        
        (bool success, ) = payable(msg.sender).call{value: stake}("");
        require(success, "HeshMix: withdrawal failed");
        
        emit RelayerUnregistered(msg.sender, block.timestamp);
    }

    /**
     * @notice Execute withdrawal via relayer
     * @param stealthRecipient User's stealth address
     * @param amount Amount to withdraw
     * @param nullifierHash Nullifier hash
     * @param flatProof PLONK proof
     * @param publicInputs Public inputs
     * @param userSignature User's signature authorizing withdrawal
     */
    function relayWithdrawal(
        address payable stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs,
        bytes calldata userSignature
    ) external {
        require(relayers[msg.sender], "HeshMix: not a relayer");
        
        IWithdrawPool(withdrawPool).withdrawViaRelayer(
            stealthRecipient,
            amount,
            nullifierHash,
            flatProof,
            publicInputs,
            userSignature
        );
    }

    /**
     * @notice Check if address is a registered relayer
     */
    function isRelayer(address relayer) external view returns (bool) {
        return relayers[relayer];
    }
}

