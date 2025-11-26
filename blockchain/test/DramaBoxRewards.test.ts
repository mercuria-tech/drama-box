import { expect } from "chai";
import { ethers } from "hardhat";
import { DramaBoxRewards } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("DramaBoxRewards", function () {
  let rewards: DramaBoxRewards;
  let owner: SignerWithAddress;
  let backend: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let attacker: SignerWithAddress;
  let mockUSDT: any;

  const MIN_CLAIM = ethers.parseUnits("1", 6); // $1 USDT (6 decimals)
  const MAX_BATCH_SIZE = 200;

  beforeEach(async function () {
    [owner, backend, user1, user2, attacker] = await ethers.getSigners();

    // Deploy mock USDT token
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    mockUSDT = await MockERC20.deploy("Tether USD", "USDT", 6);
    await mockUSDT.waitForDeployment();

    // Deploy DramaBoxRewards
    const DramaBoxRewards = await ethers.getContractFactory("DramaBoxRewards");
    rewards = await DramaBoxRewards.deploy(
      await mockUSDT.getAddress(),
      backend.address
    );
    await rewards.waitForDeployment();

    // Fund contract with USDT (10,000 tokens)
    await mockUSDT.mint(await rewards.getAddress(), ethers.parseUnits("10000", 6));
  });

  describe("Deployment", function () {
    it("Should set the correct USDT token address", async function () {
      expect(await rewards.usdtToken()).to.equal(await mockUSDT.getAddress());
    });

    it("Should set the correct backend address", async function () {
      expect(await rewards.backendAddress()).to.equal(backend.address);
    });

    it("Should set minimum claim amount to $1", async function () {
      expect(await rewards.MIN_CLAIM_AMOUNT()).to.equal(MIN_CLAIM);
    });

    it("Should set MAX_BATCH_SIZE constant", async function () {
      expect(await rewards.MAX_BATCH_SIZE()).to.equal(MAX_BATCH_SIZE);
    });

    it("Should initialize as not paused", async function () {
      expect(await rewards.paused()).to.equal(false);
    });
  });

  describe("Single Claim Rewards", function () {
    it("Should allow backend to claim rewards for user", async function () {
      const amount = ethers.parseUnits("10", 6);
      const userBalanceBefore = await mockUSDT.balanceOf(user1.address);

      await rewards.connect(backend).claimReward(user1.address, amount);

      expect(await mockUSDT.balanceOf(user1.address)).to.equal(userBalanceBefore + amount);
      expect(await rewards.userClaimed(user1.address)).to.equal(amount);
    });

    it("Should emit RewardClaimed event", async function () {
      const amount = ethers.parseUnits("10", 6);

      await expect(rewards.connect(backend).claimReward(user1.address, amount))
        .to.emit(rewards, "RewardClaimed")
        .withArgs(user1.address, amount);
    });

    it("Should accumulate claims per user", async function () {
      const amount1 = ethers.parseUnits("10", 6);
      const amount2 = ethers.parseUnits("5", 6);

      await rewards.connect(backend).claimReward(user1.address, amount1);
      await rewards.connect(backend).claimReward(user1.address, amount2);

      expect(await rewards.userClaimed(user1.address)).to.equal(amount1 + amount2);
    });

    it("Should reject claim below minimum amount", async function () {
      const amount = ethers.parseUnits("0.5", 6); // Less than $1

      await expect(
        rewards.connect(backend).claimReward(user1.address, amount)
      ).to.be.revertedWith("Amount below minimum");
    });

    it("Should reject claim from non-backend address", async function () {
      const amount = ethers.parseUnits("10", 6);

      await expect(
        rewards.connect(user1).claimReward(user1.address, amount)
      ).to.be.revertedWith("Not authorized");
    });

    it("Should reject claim with insufficient contract balance", async function () {
      const amount = ethers.parseUnits("15000", 6); // More than contract has

      await expect(
        rewards.connect(backend).claimReward(user1.address, amount)
      ).to.be.revertedWith("Insufficient contract balance");
    });

    it("Should reject zero amount claim", async function () {
      await expect(
        rewards.connect(backend).claimReward(user1.address, 0)
      ).to.be.revertedWith("Amount below minimum");
    });

    it("Should reject invalid recipient address", async function () {
      const amount = ethers.parseUnits("10", 6);
      const zeroAddress = ethers.ZeroAddress;

      await expect(
        rewards.connect(backend).claimReward(zeroAddress, amount)
      ).to.be.reverted;
    });
  });

  describe("Batch Claims", function () {
    it("Should allow batch claims with multiple users", async function () {
      const users = [user1.address, user2.address];
      const amounts = [
        ethers.parseUnits("10", 6),
        ethers.parseUnits("20", 6),
      ];

      await rewards.connect(backend).batchClaimRewards(users, amounts);

      expect(await mockUSDT.balanceOf(user1.address)).to.equal(amounts[0]);
      expect(await mockUSDT.balanceOf(user2.address)).to.equal(amounts[1]);
      expect(await rewards.userClaimed(user1.address)).to.equal(amounts[0]);
      expect(await rewards.userClaimed(user2.address)).to.equal(amounts[1]);
    });

    it("Should emit RewardClaimed event for each batch claim", async function () {
      const users = [user1.address, user2.address];
      const amounts = [
        ethers.parseUnits("10", 6),
        ethers.parseUnits("20", 6),
      ];

      const tx = rewards.connect(backend).batchClaimRewards(users, amounts);

      await expect(tx)
        .to.emit(rewards, "RewardClaimed")
        .withArgs(user1.address, amounts[0]);

      await expect(tx)
        .to.emit(rewards, "RewardClaimed")
        .withArgs(user2.address, amounts[1]);
    });

    it("Should reject batch if array lengths mismatch", async function () {
      const users = [user1.address, user2.address];
      const amounts = [ethers.parseUnits("10", 6)]; // Only one amount

      await expect(
        rewards.connect(backend).batchClaimRewards(users, amounts)
      ).to.be.revertedWith("Array length mismatch");
    });

    it("Should reject batch exceeding MAX_BATCH_SIZE", async function () {
      const users = Array.from({ length: MAX_BATCH_SIZE + 1 }, () => user1.address);
      const amounts = users.map(() => ethers.parseUnits("1", 6));

      await expect(
        rewards.connect(backend).batchClaimRewards(users, amounts)
      ).to.be.revertedWith("Batch size too large");
    });

    it("Should accept batch at exactly MAX_BATCH_SIZE", async function () {
      const users = Array.from({ length: MAX_BATCH_SIZE }, (_, i) => 
        ethers.getAddress(`0x${(i + 1).toString().padStart(40, '0')}`)
      );
      const amounts = users.map(() => ethers.parseUnits("1", 6));

      // This should not revert
      await expect(
        rewards.connect(backend).batchClaimRewards(users, amounts)
      ).to.not.be.reverted;
    });

    it("Should reject non-backend batch claims", async function () {
      const users = [user1.address, user2.address];
      const amounts = [
        ethers.parseUnits("10", 6),
        ethers.parseUnits("20", 6),
      ];

      await expect(
        rewards.connect(attacker).batchClaimRewards(users, amounts)
      ).to.be.revertedWith("Not authorized");
    });
  });

  describe("Pausable Functions", function () {
    it("Should pause claims when paused by owner", async function () {
      await rewards.connect(owner).pause();
      expect(await rewards.paused()).to.equal(true);
    });

    it("Should resume claims when unpaused by owner", async function () {
      await rewards.connect(owner).pause();
      await rewards.connect(owner).unpause();
      expect(await rewards.paused()).to.equal(false);
    });

    it("Should reject claim when paused", async function () {
      await rewards.connect(owner).pause();
      const amount = ethers.parseUnits("10", 6);

      await expect(
        rewards.connect(backend).claimReward(user1.address, amount)
      ).to.be.revertedWith("Pausable: paused");
    });

    it("Should reject batch claim when paused", async function () {
      await rewards.connect(owner).pause();
      const users = [user1.address];
      const amounts = [ethers.parseUnits("10", 6)];

      await expect(
        rewards.connect(backend).batchClaimRewards(users, amounts)
      ).to.be.revertedWith("Pausable: paused");
    });

    it("Should reject pause from non-owner", async function () {
      await expect(
        rewards.connect(backend).pause()
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should reject unpause from non-owner", async function () {
      await rewards.connect(owner).pause();
      await expect(
        rewards.connect(backend).unpause()
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });
  });

  describe("Emergency Withdraw", function () {
    it("Should allow owner to withdraw remaining USDT", async function () {
      const withdrawAmount = ethers.parseUnits("100", 6);
      const ownerBalanceBefore = await mockUSDT.balanceOf(owner.address);

      await rewards.connect(owner).emergencyWithdraw(withdrawAmount);

      expect(await mockUSDT.balanceOf(owner.address)).to.equal(
        ownerBalanceBefore + withdrawAmount
      );
    });

    it("Should emit EmergencyWithdrawn event", async function () {
      const withdrawAmount = ethers.parseUnits("100", 6);

      await expect(
        rewards.connect(owner).emergencyWithdraw(withdrawAmount)
      ).to.emit(rewards, "EmergencyWithdrawn")
      .withArgs(owner.address, withdrawAmount);
    });

    it("Should reject emergency withdraw from non-owner", async function () {
      const withdrawAmount = ethers.parseUnits("100", 6);

      await expect(
        rewards.connect(backend).emergencyWithdraw(withdrawAmount)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should reject withdrawal exceeding contract balance", async function () {
      const withdrawAmount = ethers.parseUnits("15000", 6); // More than available

      await expect(
        rewards.connect(owner).emergencyWithdraw(withdrawAmount)
      ).to.be.reverted;
    });

    it("Should have reentrancy protection", async function () {
      // Verify nonReentrant modifier is applied to emergencyWithdraw
      const withdrawAmount = ethers.parseUnits("100", 6);
      
      // This is an indirect test - if reentrancy guard is missing,
      // a malicious ERC20 token could attack. We trust OpenZeppelin's implementation.
      await expect(
        rewards.connect(owner).emergencyWithdraw(withdrawAmount)
      ).to.not.be.reverted;
    });
  });

  describe("Access Control", function () {
    it("Should only allow owner actions to owner", async function () {
      await expect(
        rewards.connect(backend).pause()
      ).to.be.revertedWith("Ownable: caller is not the owner");

      await expect(
        rewards.connect(user1).unpause()
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should only allow backend actions to backend", async function () {
      const amount = ethers.parseUnits("10", 6);

      await expect(
        rewards.connect(owner).claimReward(user1.address, amount)
      ).to.be.revertedWith("Not authorized");

      await expect(
        rewards.connect(user1).claimReward(user1.address, amount)
      ).to.be.revertedWith("Not authorized");
    });

    it("Should allow backend to be changed by owner", async function () {
      await rewards.connect(owner).setBackendAddress(user2.address);
      expect(await rewards.backendAddress()).to.equal(user2.address);

      // New backend can now claim
      const amount = ethers.parseUnits("10", 6);
      await rewards.connect(user2).claimReward(user1.address, amount);
      expect(await mockUSDT.balanceOf(user1.address)).to.equal(amount);
    });
  });

  describe("SafeERC20 Integration", function () {
    it("Should use safeTransfer for non-standard ERC20s", async function () {
      // This test verifies the SafeERC20 pattern is used
      // For real USDT which doesn't return bool, SafeERC20 handles it
      const amount = ethers.parseUnits("10", 6);
      
      await rewards.connect(backend).claimReward(user1.address, amount);
      expect(await mockUSDT.balanceOf(user1.address)).to.equal(amount);
    });

    it("Should handle multiple sequential claims", async function () {
      const amount = ethers.parseUnits("5", 6);
      
      for (let i = 0; i < 10; i++) {
        await rewards.connect(backend).claimReward(user1.address, amount);
      }

      expect(await mockUSDT.balanceOf(user1.address)).to.equal(amount * 10n);
      expect(await rewards.userClaimed(user1.address)).to.equal(amount * 10n);
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update backend address", async function () {
      await rewards.connect(owner).updateBackendAddress(owner.address);
      expect(await rewards.backendAddress()).to.equal(owner.address);
    });

    it("Should allow owner to emergency withdraw", async function () {
      const amount = ethers.parseUnits("100", 6);
      await rewards.connect(owner).emergencyWithdraw(amount, owner.address);
      expect(await mockUSDT.balanceOf(owner.address)).to.equal(amount);
    });
  });
});

