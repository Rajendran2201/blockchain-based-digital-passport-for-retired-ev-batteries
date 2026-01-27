async function main() {
  const [deployer, service, recycler] = await ethers.getSigners();

  const Registry = await ethers.getContractFactory("BatteryPassport");
  const registry = await Registry.deploy();

  await registry.waitForDeployment();
  const address = await registry.getAddress();
  console.log("BatteryPassport deployed to:", address);

  // Grant roles
  const SERVICE_PROVIDER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("SERVICE_PROVIDER_ROLE"));
  const RECYCLER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("RECYCLER_ROLE"));

  await registry.grantRole(SERVICE_PROVIDER_ROLE, service.address);
  await registry.grantRole(RECYCLER_ROLE, recycler.address);

  console.log("Granted SERVICE_PROVIDER_ROLE to:", service.address);
  console.log("Granted RECYCLER_ROLE to:", recycler.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
