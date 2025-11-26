import { ethers } from "hardhat";

async function main() {
  // USDT contract address on Polygon Mumbai testnet
  // For mainnet, use: 0xc2132D05D31c914a87C6611C10748AEb04B58e8F
  const USDT_ADDRESS_MUMBAI = "0x0FA8781a83E46826621b3BC094Ea2A0212e71B23"; // Testnet USDT
  
  // Backend address (will be set during deployment)
  const BACKEND_ADDRESS = process.env.BACKEND_ADDRESS || ethers.ZeroAddress;

  console.log("Deploying DramaBoxRewards contract...");
  console.log("USDT Address:", USDT_ADDRESS_MUMBAI);
  console.log("Backend Address:", BACKEND_ADDRESS);

  const DramaBoxRewards = await ethers.getContractFactory("DramaBoxRewards");
  const rewards = await DramaBoxRewards.deploy(
    USDT_ADDRESS_MUMBAI,
    BACKEND_ADDRESS
  );

  await rewards.waitForDeployment();

  const address = await rewards.getAddress();
  console.log("DramaBoxRewards deployed to:", address);
  console.log("\nNext steps:");
  console.log("1. Fund the contract with USDT");
  console.log("2. Update BACKEND_ADDRESS in .env");
  console.log("3. Call updateBackendAddress() with the correct backend address");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

