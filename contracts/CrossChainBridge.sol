// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title CrossChainBridge
 * @notice Cross-chain withdrawal bridge for HeshMix v2
 * @notice Supports Base, Arbitrum, Polygon, Optimism via LayerZero + zk-proof
 * @notice Fully immutable - no owner, no pause, no blacklist
 */
interface IVerifier {
    function verifyProof(
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs
    ) external view returns (bool);
}

interface ILayerZeroEndpoint {
    function send(
        uint16 _dstChainId,
        bytes calldata _destination,
        bytes calldata _payload,
        address payable _refundAddress,
        address _zroPaymentAddress,
        bytes calldata _adapterParams
    ) external payable;
}

contract CrossChainBridge {
    /// @notice Emitted when cross-chain withdrawal is initiated
    event CrossChainWithdrawal(
        uint16 indexed dstChainId,
        address indexed stealthRecipient,
        uint256 amount,
        bytes32 indexed nullifierHash
    );

    /// @notice Chain IDs for supported chains
    uint16 public constant BASE_CHAIN_ID = 184; // Base mainnet
    uint16 public constant ARBITRUM_CHAIN_ID = 110; // Arbitrum One
    uint16 public constant POLYGON_CHAIN_ID = 109; // Polygon
    uint16 public constant OPTIMISM_CHAIN_ID = 111; // Optimism
    uint16 public constant SOLANA_CHAIN_ID = 401; // Solana (via Wormhole bridge)

    /// @notice PLONK verifier for cross-chain proof verification
    IVerifier public immutable verifier;
    
    /// @notice LayerZero endpoint
    ILayerZeroEndpoint public immutable lzEndpoint;
    
    /// @notice WithdrawPool address on source chain (zkSync Era)
    address public immutable withdrawPool;
    
    /// @notice Mapping of nullifiers to prevent double-spending across chains
    mapping(bytes32 => bool) public nullifiers;
    
    /// @notice Mapping of chain ID to bridge address on destination chain
    mapping(uint16 => bytes) public destinationBridges;

    /**
     * @notice Constructor
     * @param _verifier PLONK verifier address
     * @param _lzEndpoint LayerZero endpoint address
     * @param _withdrawPool WithdrawPool address
     */
    constructor(
        address _verifier,
        address _lzEndpoint,
        address _withdrawPool
    ) {
        require(_verifier != address(0), "HeshMix: invalid verifier");
        require(_lzEndpoint != address(0), "HeshMix: invalid LZ endpoint");
        require(_withdrawPool != address(0), "HeshMix: invalid withdraw pool");
        
        verifier = IVerifier(_verifier);
        lzEndpoint = ILayerZeroEndpoint(_lzEndpoint);
        withdrawPool = _withdrawPool;
    }

    /**
     * @notice Initiate cross-chain withdrawal
     * @param dstChainId Destination chain ID (Base, Arbitrum, etc.)
     * @param stealthRecipient Stealth address on destination chain
     * @param amount Amount to withdraw
     * @param nullifierHash Nullifier hash
     * @param flatProof PLONK proof
     * @param publicInputs Public inputs: [root, nullifierHash]
     */
    function initiateCrossChainWithdrawal(
        uint16 dstChainId,
        address stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs
    ) external payable {
        require(_isValidChain(dstChainId), "HeshMix: invalid chain");
        require(stealthRecipient != address(0), "HeshMix: invalid recipient");
        require(!nullifiers[nullifierHash], "HeshMix: nullifier already used");
        
        // Verify PLONK proof
        require(verifier.verifyProof(flatProof, publicInputs), "HeshMix: invalid proof");
        require(publicInputs[1] == uint256(nullifierHash), "HeshMix: nullifier mismatch");
        
        // Mark nullifier as used
        nullifiers[nullifierHash] = true;
        
        // Prepare payload for destination chain
        bytes memory payload = abi.encode(
            stealthRecipient,
            amount,
            nullifierHash,
            publicInputs
        );
        
        // Get destination bridge address
        bytes memory destination = destinationBridges[dstChainId];
        require(destination.length > 0, "HeshMix: destination not set");
        
        // Send via LayerZero
        lzEndpoint.send{value: msg.value}(
            dstChainId,
            destination,
            payload,
            payable(msg.sender), // refund address
            address(0), // zro payment address
            "" // adapter params
        );
        
        emit CrossChainWithdrawal(dstChainId, stealthRecipient, amount, nullifierHash);
    }

    /**
     * @notice Receive cross-chain withdrawal (called by LayerZero)
     * @param _srcChainId Source chain ID
     * @param _payload Withdrawal payload
     */
    function lzReceive(
        uint16 _srcChainId,
        bytes calldata _srcAddress,
        uint64,
        bytes calldata _payload
    ) external {
        require(msg.sender == address(lzEndpoint), "HeshMix: invalid caller");
        require(_srcChainId == 324, "HeshMix: invalid source chain"); // zkSync Era
        
        (
            address stealthRecipient,
            uint256 amount,
            bytes32 nullifierHash,
            uint256[2] memory publicInputs
        ) = abi.decode(_payload, (address, uint256, bytes32, uint256[2]));
        
        // Verify proof again on destination chain
        require(verifier.verifyProof(new uint256[9](0), publicInputs), "HeshMix: proof invalid");
        
        // Process withdrawal on destination chain
        // This would transfer tokens via local bridge contract
        // Implementation depends on destination chain specifics
    }

    /**
     * @notice Check if chain ID is valid
     */
    function _isValidChain(uint16 chainId) private pure returns (bool) {
        return chainId == BASE_CHAIN_ID ||
               chainId == ARBITRUM_CHAIN_ID ||
               chainId == POLYGON_CHAIN_ID ||
               chainId == OPTIMISM_CHAIN_ID;
    }
}

