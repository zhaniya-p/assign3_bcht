// MyToken dApp JS (Sepolia)

const tokenAddress = "0x4904d133dF8eCC076d912355d9Bb7764F1f28F62"; // Your deployed token
const tokenABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

let provider;
let signer;
let tokenContract;

const connectBtn = document.getElementById("connectBtn");
const userAddressSpan = document.getElementById("userAddress");
const balanceSpan = document.getElementById("balance");
const recipientInput = document.getElementById("recipient");
const amountInput = document.getElementById("amount");
const transferBtn = document.getElementById("transferBtn");
const statusP = document.getElementById("status");

// Connect Wallet
connectBtn.onclick = async () => {
  try {
    if (!window.ethereum) {
      alert("MetaMask not detected!");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    const userAddress = await signer.getAddress();
    userAddressSpan.textContent = userAddress;

    tokenContract = new ethers.Contract(tokenAddress, tokenABI, signer);

    // Load initial balance
    await updateBalance();

    // Listen for Transfer events to update balance
    tokenContract.on("Transfer", async (from, to, value) => {
      await updateBalance();
    });

    statusP.textContent = "Wallet connected!";
  } catch (err) {
    console.error(err);
    statusP.textContent = "Connection failed: " + err.message;
  }
};

// Update balance
async function updateBalance() {
  try {
    if (!signer || !tokenContract) return;
    const address = await signer.getAddress();
    const balance = await tokenContract.balanceOf(address);
    balanceSpan.textContent = ethers.formatUnits(balance, 18);
  } catch (err) {
    console.error(err);
    balanceSpan.textContent = "Error";
  }
}

// Transfer tokens
transferBtn.onclick = async () => {
  try {
    if (!tokenContract || !signer) {
      alert("Connect wallet first!");
      return;
    }

    const to = recipientInput.value.trim();
    if (!ethers.isAddress(to)) {
      alert("Enter a valid recipient address!");
      return;
    }

    const from = await signer.getAddress();
    if (to.toLowerCase() === from.toLowerCase()) {
      alert("Cannot send tokens to yourself!");
      return;
    }

    const amountStr = amountInput.value.trim();
    if (!amountStr || isNaN(amountStr) || Number(amountStr) <= 0) {
      alert("Enter a valid token amount!");
      return;
    }

    const amount = ethers.parseUnits(amountStr, 18);

    statusP.textContent = "Sending transaction...";
    const tx = await tokenContract.transfer(to, amount);
    await tx.wait();

    statusP.textContent = `Transfer successful! Sent ${amountStr} MTK to ${to}`;
    recipientInput.value = "";
    amountInput.value = "";
    await updateBalance();
  } catch (err) {
    console.error(err);
    statusP.textContent = "Transfer failed: " + (err?.reason || err.message || err);
  }
};
