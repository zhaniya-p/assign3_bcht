import TokenContract from "./blockchain.js";
import { showStatus } from "./utils.js";

const tokenAbi = [
    "function myValue() view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "event Transfer(address indexed from, address indexed to, uint256 value)"
];

const tokenAddress = "0x5F4EE76bBe266aA120337123625612caDFB34BCA";

const token = new TokenContract(tokenAddress, tokenAbi);

const connectBtn = document.getElementById("connectWallet");
const balanceEl = document.getElementById("balance");
const addressEl = document.getElementById("userAddress");
const transferBtn = document.getElementById("transferBtn");
const recipientInput = document.getElementById("recipient");
const amountInput = document.getElementById("amount");

connectBtn.addEventListener("click", async () => {
    try {
        const addr = await token.connectWallet();
        addressEl.innerText = addr;
        const bal = await token.getBalance();
        balanceEl.innerText = bal;
        showStatus("Wallet connected");
    } catch (err) {
        showStatus(err.message, true);
    }
});

transferBtn.addEventListener("click", async () => {
    const to = recipientInput.value;
    const amount = Number(amountInput.value);
    if (!to || amount <= 0) {
        showStatus("Invalid recipient or amount", true);
        return;
    }
    showStatus("Sending transaction...");
    const result = await token.transfer(to, amount);
    if (result.success) {
        showStatus("Transfer successful");
        const bal = await token.getBalance();
        balanceEl.innerText = bal;
    } else {
        const msg = result.error?.data?.message || result.error?.message || "Transaction failed";
        showStatus("Transfer failed: " + msg, true);
    }
});

token.listenTransfers(({ from, to, value }) => {
    if (from === token.userAddress || to === token.userAddress) {
        token.getBalance().then(bal => balanceEl.innerText = bal);
    }
});
