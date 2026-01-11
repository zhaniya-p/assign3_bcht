const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken Contract", function () {
  let Token, token, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2, _] = await ethers.getSigners();
    Token = await ethers.getContractFactory("MyToken");
    token = await Token.deploy(ethers.utils.parseUnits("1000", 18)); // initial supply 1000 tokens
    await token.deployed();
  });

  describe("Basic balance checks", function () {
    it("Owner should have total supply initially", async function () {
      const totalSupply = await token.totalSupply();
      const ownerBalance = await token.balanceOf(owner.address);
      expect(ownerBalance).to.equal(totalSupply);
    });

    it("Other accounts should start with 0 balance", async function () {
      const balance = await token.balanceOf(addr1.address);
      expect(balance).to.equal(0);
    });
  });

  describe("Transfer tests", function () {
    it("Should transfer tokens between accounts", async function () {
      await token.transfer(addr1.address, ethers.utils.parseUnits("100", 18));
      const addr1Balance = await token.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.utils.parseUnits("100", 18));
    });

    it("Should emit Transfer event on transfer", async function () {
      await expect(token.transfer(addr1.address, ethers.utils.parseUnits("50", 18)))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, addr1.address, ethers.utils.parseUnits("50", 18));
    });

    it("Should allow transferring to self without changing total balance", async function () {
      const initialBalance = await token.balanceOf(owner.address);
      await token.transfer(owner.address, ethers.utils.parseUnits("10", 18));
      const finalBalance = await token.balanceOf(owner.address);
      expect(finalBalance).to.equal(initialBalance);
    });
  });

  describe("Failing transfer tests / Negative tests", function () {
    it("Should revert if sender does not have enough balance", async function () {
      await expect(
        token.connect(addr1).transfer(addr2.address, ethers.utils.parseUnits("10", 18))
      ).to.be.revertedWith("ERC20: transfer amount exceeds balance");
    });

    it("Should revert on invalid recipient address", async function () {
      await expect(
        token.transfer(ethers.constants.AddressZero, ethers.utils.parseUnits("10", 18))
      ).to.be.revertedWith("ERC20: transfer to the zero address");
    });
  });

  describe("Gas estimation tests", function () {
    it("Should estimate gas for transfer", async function () {
      const gasEstimate = await token.estimateGas.transfer(addr1.address, ethers.utils.parseUnits("10", 18));
      console.log("Estimated gas for transfer:", gasEstimate.toString());
      expect(gasEstimate).to.be.a("object");
    });
  });

  describe("Storage verification", function () {
    it("Should correctly update balances after transfer", async function () {
      await token.transfer(addr1.address, ethers.utils.parseUnits("100", 18));
      const ownerBalance = await token.balanceOf(owner.address);
      const addr1Balance = await token.balanceOf(addr1.address);
      expect(ownerBalance).to.equal(ethers.utils.parseUnits("900", 18));
      expect(addr1Balance).to.equal(ethers.utils.parseUnits("100", 18));
    });
  });

  describe("Allowance and approval negative tests", function () {
    it("Should revert transferFrom if allowance is insufficient", async function () {
      await token.approve(addr1.address, ethers.utils.parseUnits("20", 18));
      await expect(
        token.connect(addr1).transferFrom(owner.address, addr2.address, ethers.utils.parseUnits("50", 18))
      ).to.be.revertedWith("ERC20: transfer amount exceeds allowance");
    });
  });
});
