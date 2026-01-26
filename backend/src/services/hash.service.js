const { keccak256 } = require("ethers");
const fs = require("fs");

function hashFile(path) {
  const data = fs.readFileSync(path);
  return keccak256(data);
}

module.exports = { hashFile };
