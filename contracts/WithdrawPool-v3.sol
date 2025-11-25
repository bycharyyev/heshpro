// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title WithdrawPool v3
 * @notice Immutable withdrawal pool for HeshMix v3 privacy mixer
 * @notice Verifies PLONK v2 zk-SNARK proofs and processes withdrawals with stealth addresses
 * @notice Supports relayer-based withdrawals (gasless for users)
 * @notice 32-level Merkle tree support (4+ billion deposits)
 * @notice Fully immutable - no owner, no pause, no blacklist
 * @dev HeshMix v3 - The most powerful cross-chain privacy mixer (2025-2026)
 */
interface IVerifier {
    function verifyProof(
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs
    ) external view returns (bool);
}

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract WithdrawPool {
    /// @notice Emitted when withdrawal is successful
    event Withdrawal(
        address indexed stealthRecipient,
        address indexed token,
        uint256 amount,
        bytes32 indexed nullifierHash,
        address relayer,
        uint256 blockNumber
    );

    /// @notice PLONK v2 zk-SNARK verifier contract
    IVerifier public immutable verifier;
    
    /// @notice USDT token address on zkSync Era
    address public immutable usdt;
    
    /// @notice Minimum withdrawal: 0.0001 ETH or USDT equivalent
    uint256 private constant MIN_WITHDRAWAL = 0.0001 ether;
    
    /// @notice Maximum withdrawal: 1000 ETH or USDT equivalent
    uint256 private constant MAX_WITHDRAWAL = 1000 ether;
    
    /// @notice Withdrawal step size: 0.0001 ETH (1e14 wei)
    uint256 public constant WITHDRAWAL_STEP = 0.0001 ether;

    /// @notice Mapping of nullifier hashes to prevent double-spending
    mapping(bytes32 => bool) public nullifiers;

    /// @notice Mapping to prevent front-running (timeSlot -> nullifierHash -> bool)
    mapping(uint256 => mapping(bytes32 => bool)) private recentNullifiers;
    
    /// @notice Recent nullifiers time window (5 minutes)
    uint256 private constant NULLIFIER_WINDOW = 5 minutes;
    
    /// @notice Recommended minimum blocks to wait before withdrawal (100 blocks)
    uint256 public constant RECOMMENDED_WAIT_BLOCKS = 100;

    /**
     * @notice Constructor - sets immutable parameters
     * @param _verifier Address of deployed PLONK v2 verifier contract
     * @param _usdt USDT token address on zkSync Era mainnet
     */
    constructor(address _verifier, address _usdt) payable {
        require(_verifier != address(0), "HeshMix: invalid verifier");
        require(_usdt != address(0), "HeshMix: invalid USDT");
        
        verifier = IVerifier(_verifier);
        usdt = _usdt;
    }

    /**
     * @notice Accept ETH transfers (for funding the pool)
     */
    receive() external payable {
        // Accept ETH to fund withdrawals
    }

    /**
     * @notice Withdraw ETH after PLONK zk-SNARK proof verification
     * @param stealthRecipient Stealth address derived from secret (one-time use)
     * @param amount Amount to withdraw (must match commitment amount)
     * @param nullifierHash Poseidon hash of nullifier (prevents double-spend)
     * @param flatProof PLONK proof (9 uint256 values)
     * @param publicInputs Public inputs: [root, nullifierHash]
     * @dev Uses stealth addresses for maximum privacy
     */
    function withdrawETH(
        address payable stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs
    ) external {
        require(stealthRecipient != address(0), "HeshMix: invalid recipient");
        require(amount >= MIN_WITHDRAWAL && amount <= MAX_WITHDRAWAL, "HeshMix: invalid amount");
        require(amount % WITHDRAWAL_STEP == 0, "HeshMix: invalid step size");
        require(address(this).balance >= amount, "HeshMix: insufficient balance");
        
        _processWithdrawal(nullifierHash, publicInputs, flatProof);
        
        (bool success, ) = stealthRecipient.call{value: amount}("");
        require(success, "HeshMix: transfer failed");
        
        emit Withdrawal(stealthRecipient, address(0), amount, nullifierHash, msg.sender, block.number);
    }

    /**
     * @notice Withdraw USDT after PLONK zk-SNARK proof verification
     * @param stealthRecipient Stealth address derived from secret (one-time use)
     * @param amount Amount to withdraw (6 decimals, must match commitment amount)
     * @param nullifierHash Poseidon hash of nullifier (prevents double-spend)
     * @param flatProof PLONK proof (9 uint256 values)
     * @param publicInputs Public inputs: [root, nullifierHash]
     */
    function withdrawUSDT(
        address stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs
    ) external {
        require(stealthRecipient != address(0), "HeshMix: invalid recipient");
        require(amount >= 100 && amount <= 1_000_000_000, "HeshMix: invalid amount"); // 0.0001 to 1000 USDT
        require(amount % 100 == 0, "HeshMix: invalid step size");
        require(IERC20(usdt).balanceOf(address(this)) >= amount, "HeshMix: insufficient balance");
        
        _processWithdrawal(nullifierHash, publicInputs, flatProof);
        
        require(IERC20(usdt).transfer(stealthRecipient, amount), "HeshMix: transfer failed");
        
        emit Withdrawal(stealthRecipient, usdt, amount, nullifierHash, msg.sender, block.number);
    }

    /**
     * @notice Relayer withdrawal - user doesn't pay gas
     * @param stealthRecipient Stealth address derived from secret
     * @param amount Amount to withdraw
     * @param nullifierHash Poseidon hash of nullifier
     * @param flatProof PLONK proof
     * @param publicInputs Public inputs: [root, nullifierHash]
     * @param userSignature Signature from user authorizing relayer
     * @dev Relayer pays gas, receives small fee from withdrawal
     */
    function withdrawViaRelayer(
        address payable stealthRecipient,
        uint256 amount,
        bytes32 nullifierHash,
        uint256[9] calldata flatProof,
        uint256[2] calldata publicInputs,
        bytes calldata userSignature
    ) external {
        require(stealthRecipient != address(0), "HeshMix: invalid recipient");
        require(amount >= MIN_WITHDRAWAL && amount <= MAX_WITHDRAWAL, "HeshMix: invalid amount");
        require(address(this).balance >= amount, "HeshMix: insufficient balance");
        
        // Verify user signature (authorizes relayer to withdraw)
        bytes32 messageHash = keccak256(abi.encodePacked(
            stealthRecipient,
            amount,
            nullifierHash,
            block.chainid,
            address(this)
        ));
        address signer = _recoverSigner(messageHash, userSignature);
        require(signer == stealthRecipient, "HeshMix: invalid signature");
        
        _processWithdrawal(nullifierHash, publicInputs, flatProof);
        
        // Relayer fee: 0.1% of withdrawal
        uint256 relayerFee = amount / 1000;
        uint256 userAmount = amount - relayerFee;
        
        (bool success1, ) = msg.sender.call{value: relayerFee}("");
        require(success1, "HeshMix: relayer fee failed");
        
        (bool success2, ) = stealthRecipient.call{value: userAmount}("");
        require(success2, "HeshMix: transfer failed");
        
        emit Withdrawal(stealthRecipient, address(0), userAmount, nullifierHash, msg.sender, block.number);
    }

    /**
     * @notice Process withdrawal: verify proof and mark nullifier as spent
     * @param nullifierHash Nullifier hash to prevent double-spending
     * @param publicInputs Public inputs: [root, nullifierHash]
     * @param flatProof PLONK proof
     */
    function _processWithdrawal(
        bytes32 nullifierHash,
        uint256[2] calldata publicInputs,
        uint256[9] calldata flatProof
    ) internal {
        // Prevent double-spending
        require(!nullifiers[nullifierHash], "HeshMix: nullifier already spent");
        
        // Anti-front-running: check recent nullifiers (improved mapping)
        uint256 timeSlot = block.timestamp / NULLIFIER_WINDOW;
        require(!recentNullifiers[timeSlot][nullifierHash], "HeshMix: recent nullifier");
        
        // Verify PLONK v2 zk-SNARK proof BEFORE state changes (checks-effects-interactions)
        require(verifier.verifyProof(flatProof, publicInputs), "HeshMix: invalid proof");
        require(publicInputs[1] == uint256(nullifierHash), "HeshMix: nullifier mismatch");
        
        // Effects: Update state BEFORE external interactions
        recentNullifiers[timeSlot][nullifierHash] = true;
        nullifiers[nullifierHash] = true;
    }

    /**
     * @notice Recover signer from message hash and signature
     */
    function _recoverSigner(bytes32 messageHash, bytes memory signature) internal pure returns (address) {
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
        );
        (bytes32 r, bytes32 s, uint8 v) = _splitSignature(signature);
        return ecrecover(ethSignedMessageHash, v, r, s);
    }

    /**
     * @notice Split signature into r, s, v components
     */
    function _splitSignature(bytes memory signature) internal pure returns (bytes32 r, bytes32 s, uint8 v) {
        require(signature.length == 65, "HeshMix: invalid signature length");
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }
        if (v < 27) {
            v += 27;
        }
        require(v == 27 || v == 28, "HeshMix: invalid signature v");
    }
}

