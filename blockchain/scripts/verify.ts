import { run } from "hardhat";

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS;
  
  if (!contractAddress) {
    console.error("CONTRACT_ADDRESS not set in .env");
    process.exit(1);
  }

  console.log("Verifying contract at:", contractAddress);

  try {
    await run("verify:verify", {
      address: contractAddress,
      constructorArguments: [
        process.env.USDT_ADDRESS || "0x0FA8781a83E46826621b3BC094Ea2A0212e71B23",
        process.env.BACKEND_ADDRESS || ethers.ZeroAddress,
      ],
    });
    console.log("Contract verified successfully!");
  } catch (error: any) {
    if (error.message.includes("Already Verified")) {
      console.log("Contract already verified");
    } else {
      console.error("Verification error:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

