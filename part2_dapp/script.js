import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.9.2/dist/ethers.min.js";

let provider;
let signer;
let contract;

// Адрес твоего контракта
const contractAddress = "0x5F4EE76bBe266aA120337123625612caDFB34BCA";

const init = async () => {
  // Загружаем ABI из abi.json
  const abi = await fetch("abi.json").then(res => res.json());

  // Кнопка подключения MetaMask
  document.getElementById("connectButton").onclick = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();

        const account = await signer.getAddress();
        document.getElementById("account").innerText = account;

        // Создаём контракт
        contract = new ethers.Contract(contractAddress, abi, signer);
        console.log("Contract connected!");
      } catch (err) {
        console.error("Error connecting:", err);
        alert("Не удалось подключить MetaMask");
      }
    } else {
      alert("MetaMask не найден!");
    }
  };

  // Кнопка чтения значения контракта
  document.getElementById("readButton").onclick = async () => {
    if (!contract) {
      alert("Сначала подключи MetaMask!");
      return;
    }
    try {
      const value = await contract.myValue();
      document.getElementById("value").innerText = value.toString();
    } catch (err) {
      console.error("Error reading contract:", err);
      alert("Не удалось прочитать контракт");
    }
  };
};

// запускаем init()
init();
