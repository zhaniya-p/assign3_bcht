import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.9.2/dist/ethers.min.js";

export default class TokenContract {
    constructor(contractAddress, abi) {
        this.contractAddress = contractAddress;
        this.abi = abi;
        this.provider = null;
        this.signer = null;
        this.contract = null;
        this.userAddress = null;
    }

    async connectWallet() {
        if (!window.ethereum) throw new Error("MetaMask not installed");
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        this.provider = new ethers.BrowserProvider(window.ethereum);
        this.signer = await this.provider.getSigner();
        this.userAddress = await this.signer.getAddress();
        this.contract = new ethers.Contract(this.contractAddress, this.abi, this.signer);
        return this.userAddress;
    }

    async getBalance() {
        if (!this.contract || !this.userAddress) return 0;
        try {
            const balance = await this.contract.myValue(); // BigInt
            return Number(ethers.formatUnits(balance, 18));
        } catch {
            return 0;
        }
    }

    async transfer(to, amount) {
        try {
            const amountWei = ethers.parseUnits(amount.toString(), 18);
            const balance = await this.contract.myValue(); // BigInt
            if (balance < amountWei) throw new Error("Insufficient token balance");
            const tx = await this.contract.transfer(to, amountWei);
            await tx.wait();
            return { success: true, tx };
        } catch (err) {
            return { success: false, error: err };
        }
    }

    listenTransfers(callback) {
        if (!this.contract) return;
        this.contract.on("Transfer", (from, to, value) => {
            callback({ from, to, value: Number(ethers.formatUnits(value, 18)) });
        });
    }

    async estimateGas(to, amount) {
        try {
            const amountWei = ethers.parseUnits(amount.toString(), 18);
            const gas = await this.contract.estimateGas.transfer(to, amountWei);
            return gas.toString();
        } catch (err) {
            return `Error estimating gas: ${err.message}`;
        }
    }
}
