/**
 * Deploy script for AgriTrace contract to Sepolia testnet
 * Usage: npx hardhat run scripts/deploy.js --network sepolia
 */

const hre = require("hardhat");

async function main() {
  console.log("🚀 Bắt đầu deploy AgriTrace contract...\n");

  try {
    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log(`📍 Deploying from account: ${deployer.address}`);

    // Check balance
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log(`💰 Account balance: ${hre.ethers.formatEther(balance)} ETH\n`);

    // Deploy contract
    console.log("⏳ Đang deploy contract...");
    const AgriTrace = await hre.ethers.getContractFactory("AgriTrace");
    const agriTrace = await AgriTrace.deploy();
    await agriTrace.waitForDeployment();

    const contractAddress = await agriTrace.getAddress();
    console.log(`✅ AgriTrace deployed at: ${contractAddress}\n`);

    // Display deployment info
    console.log("📋 DEPLOYMENT INFORMATION:");
    console.log("━".repeat(60));
    console.log(`Contract Address: ${contractAddress}`);
    console.log(`Network: ${hre.network.name}`);
    console.log(`Deployer: ${deployer.address}`);
    console.log(`Chain ID: ${(await hre.ethers.provider.getNetwork()).chainId}`);
    console.log("━".repeat(60));

    // Try to verify on Etherscan (if API key is provided)
    if (process.env.ETHERSCAN_API_KEY && hre.network.name === "sepolia") {
      console.log("\n⏳ Attempting to verify on Etherscan...");
      try {
        await new Promise((resolve) => setTimeout(resolve, 30000)); // Wait 30s for indexing
        await hre.run("verify:verify", {
          address: contractAddress,
          constructorArguments: [],
        });
        console.log("✅ Contract verified on Etherscan!");
      } catch (error) {
        if (error.message.includes("Already Verified")) {
          console.log("ℹ️  Contract already verified on Etherscan");
        } else {
          console.log("⚠️  Etherscan verification failed (non-critical)");
          console.log(`   Error: ${error.message}`);
        }
      }
    }

    console.log("\n💾 Save this contract address for your frontend .env file:");
    console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);

    // Save to file
    const fs = require("fs");
    const deployInfo = {
      contractAddress: contractAddress,
      deployer: deployer.address,
      network: hre.network.name,
      timestamp: new Date().toISOString(),
      blockNumber: await hre.ethers.provider.getBlockNumber(),
    };

    fs.writeFileSync(
      "deployment.json",
      JSON.stringify(deployInfo, null, 2)
    );
    console.log("✅ Deployment info saved to deployment.json");
  } catch (error) {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
