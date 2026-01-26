async function main() {
  const Registry = await ethers.getContractFactory("BatteryPassportRegistry");
  const registry = await Registry.deploy();

  await registry.waitForDeployment();

  console.log("BatteryPassportRegistry deployed to:", await registry.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
