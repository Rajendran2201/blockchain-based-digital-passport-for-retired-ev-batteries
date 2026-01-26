const express = require("express");
const { loadReport, getReportPath } = require("../services/storage.service");
const { hashFile } = require("../services/hash.service");
const { contractFor } = require("../services/blockchain.service");

const router = express.Router();

router.get("/:batteryId", async (req, res) => {
  const { batteryId } = req.params;

  try {
    const reportPath = await getReportPath(batteryId);
    const computedHash = hashFile(reportPath);

    const [onChainHash] = await contractFor("OEM").getBattery(batteryId);

    const report = await loadReport(batteryId);

    res.json({
      integrity: computedHash === onChainHash,
      onChainHash,
      computedHash,
      report,
    });
  } catch (err) {
    res.status(404).json({
      error: "Battery report not found off-chain",
      details: err.message,
    });
  }
});

module.exports = router;
