// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title DepositPool v3
 * @notice Immutable deposit pool for HeshMix v3 privacy mixer
 * @notice Accepts ETH and USDT deposits (ANY amount from 0.0001 to 1000), burns 0.25% fee to address(0)
 * @notice Fully immutable - no owner, no pause, no blacklist, no upgrade
 * @notice Features commit-reveal scheme for front-running protection
 * @dev HeshMix v3 - The most powerful cross-chain privacy mixer (2025-2026)
 */
interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
}

contract DepositPool {
    /// @notice Emitted when deposit commitment is made
    event DepositCommitment(
        bytes32 indexed commitmentHash,
        address indexed depositor,
        uint256 blockNumber
    );
    
    /// @notice Emitted when deposit is revealed and completed
    event DepositRevealed(
        bytes32 indexed commitment,
        uint256 amount,
        uint256 fee,
        address indexed depositor,
        uint256 blockNumber
    );
    
    /// @notice Emitted when USDT deposit is made (direct, no commit-reveal for tokens)
    event DepositToken(
        address indexed token,
        bytes32 indexed commitment,
        uint256 amount,
        uint256 fee,
        address indexed depositor,
        uint256 blockNumber
    );

    /// @notice Basis points denominator (10000 = 100%)
    uint256 private constant BPS = 10_000;
    
    /// @notice Fee in basis points (25 = 0.25%)
    uint256 private constant FEE_BPS = 25;

    /// @notice Minimum deposit: 0.0001 ETH or USDT equivalent
    uint256 private constant MIN_DEPOSIT = 0.0001 ether; // 100000000000000 wei
    
    /// @notice Maximum deposit: 1000 ETH or USDT equivalent
    uint256 private constant MAX_DEPOSIT = 1000 ether;

    /// @notice Deposit step size: 0.0001 ETH (1e14 wei)
    uint256 public constant DEPOSIT_STEP = 0.0001 ether;

    /// @notice Burn address for fees (address(0) - permanently burned)
    address public constant feeBurnAddress = address(0);
    
    /// @notice USDT token address on zkSync Era
    address public immutable usdt;
    
    /// @notice Commit-reveal window (blocks)
    uint256 public constant COMMIT_WINDOW = 100;
    
    /// @notice Maximum commitment age (blocks) - prevents storage bloat
    uint256 public constant MAX_COMMITMENT_AGE = 10000;
    
    /// @notice Mapping of commitment hashes to block numbers (commit-reveal scheme)
    mapping(bytes32 => uint256) public commitments;
    
    /// @notice Mapping of revealed commitments (prevent double reveal)
    mapping(bytes32 => bool) public revealedCommitments;

    /**
     * @notice Constructor - sets immutable parameters
     * @param _usdt USDT token address on zkSync Era mainnet
     */
    constructor(address _usdt) {
        require(_usdt != address(0), "HeshMix: invalid USDT");
        usdt = _usdt;
    }

    /**
     * @notice Reject direct ETH transfers
     */
    receive() external payable {
        revert("HeshMix: use commitDeposit() or depositETH()");
    }

    /**
     * @notice Reject fallback calls
     */
    fallback() external payable {
        revert("HeshMix: function not found");
    }

    /**
     * @notice Commit to deposit (commit-reveal scheme for front-running protection)
     * @param commitmentHash Hash of (commitment, amount, depositor, nonce)
     * @dev User commits first, then reveals after some blocks to prevent front-running
     */
    function commitDeposit(bytes32 commitmentHash) external payable {
        require(commitmentHash != bytes32(0), "HeshMix: invalid commitment hash");
        require(msg.value == 0, "HeshMix: use depositETH() for direct deposits");
        
        commitments[commitmentHash] = block.number;
        emit DepositCommitment(commitmentHash, msg.sender, block.number);
    }

    /**
     * @notice Reveal and complete deposit (commit-reveal scheme)
     * @param commitment Poseidon hash of (secret, nullifier) - generated client-side
     * @param amount Deposit amount (must match commitment)
     * @param nonce Random nonce used in commitment hash
     * @dev Can only reveal after COMMIT_WINDOW blocks from commit
     */
    function revealDeposit(
        bytes32 commitment,
        uint256 amount,
        bytes32 nonce
    ) external payable {
        require(commitment != bytes32(0), "HeshMix: invalid commitment");
        require(!revealedCommitments[commitment], "HeshMix: already revealed");
        require(amount >= MIN_DEPOSIT && amount <= MAX_DEPOSIT, "HeshMix: invalid amount");
        require(amount % DEPOSIT_STEP == 0, "HeshMix: invalid step size");
        require(msg.value == amount, "HeshMix: amount mismatch");

        // Verify commitment hash (using abi.encode to prevent collisions)
        bytes32 commitmentHash = keccak256(abi.encode(
            commitment,
            amount,
            msg.sender,
            nonce
        ));
        
        uint256 commitBlock = commitments[commitmentHash];
        require(commitBlock != 0, "HeshMix: commitment not found");
        require(block.number >= commitBlock + COMMIT_WINDOW, "HeshMix: reveal too early");
        require(block.number <= commitBlock + MAX_COMMITMENT_AGE, "HeshMix: commitment expired");
        
        // Mark as revealed
        revealedCommitments[commitment] = true;
        delete commitments[commitmentHash];

        uint256 fee = (amount * FEE_BPS) / BPS;
        uint256 netAmount = amount - fee;

        // Burn fee to address(0) - permanently destroyed
        (bool burnOk, ) = feeBurnAddress.call{value: fee}("");
        require(burnOk, "HeshMix: burn failed");

        emit DepositRevealed(commitment, netAmount, fee, msg.sender, block.number);
    }

    /**
     * @notice Deposit ETH with commitment (direct deposit, no commit-reveal)
     * @param commitment Poseidon hash of (secret, nullifier) - generated client-side
     * @dev For users who don't need commit-reveal protection
     */
    function depositETH(bytes32 commitment) external payable {
        require(commitment != bytes32(0), "HeshMix: invalid commitment");
        require(msg.value >= MIN_DEPOSIT && msg.value <= MAX_DEPOSIT, "HeshMix: invalid amount");
        require(msg.value % DEPOSIT_STEP == 0, "HeshMix: invalid step size");

        uint256 fee = (msg.value * FEE_BPS) / BPS;
        uint256 netAmount = msg.value - fee;

        // Burn fee to address(0) - permanently destroyed
        (bool burnOk, ) = feeBurnAddress.call{value: fee}("");
        require(burnOk, "HeshMix: burn failed");

        emit DepositRevealed(commitment, netAmount, fee, msg.sender, block.number);
    }

    /**
     * @notice Deposit USDT with commitment (direct deposit)
     * @param commitment Poseidon hash of (secret, nullifier) - generated client-side
     * @param amount USDT amount (6 decimals, must be >= 100 = 0.0001 USDT, <= 1000000000 = 1000 USDT)
     * @dev Amount must be multiple of 100 (0.0001 USDT with 6 decimals)
     */
    function depositUSDT(bytes32 commitment, uint256 amount) external {
        require(commitment != bytes32(0), "HeshMix: invalid commitment");
        
        // USDT has 6 decimals, so 0.0001 USDT = 100
        uint256 minUSDT = 100; // 0.0001 USDT
        uint256 maxUSDT = 1_000_000_000; // 1000 USDT (6 decimals)
        uint256 stepUSDT = 100; // 0.0001 USDT step
        
        require(amount >= minUSDT && amount <= maxUSDT, "HeshMix: invalid amount");
        require(amount % stepUSDT == 0, "HeshMix: invalid step size");

        uint256 fee = (amount * FEE_BPS) / BPS;
        uint256 netAmount = amount - fee;

        // Burn fee to address(0)
        require(IERC20(usdt).transferFrom(msg.sender, feeBurnAddress, fee), "HeshMix: burn failed");
        
        // Deposit net amount to pool
        require(IERC20(usdt).transferFrom(msg.sender, address(this), netAmount), "HeshMix: transfer failed");

        emit DepositToken(usdt, commitment, netAmount, fee, msg.sender, block.number);
    }
}

