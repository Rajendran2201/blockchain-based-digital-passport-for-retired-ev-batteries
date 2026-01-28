const express = require("express");
const { loadReport, getReportPath } = require("../services/storage.service");
const { hashFile } = require("../services/hash.service");
const { readLifecycleEvent, getEventCount, isDecommissioned } = require("../services/blockchain.service");

const router = express.Router();

router.get("/:batteryId", async (req, res) => {
  const { batteryId } = req.params;

  try {
    const reportPath = await getReportPath(batteryId);
    const computedHash = hashFile(reportPath);

    // Check the first event (MANUFACTURING) at index 0
    // Try converting batteryId to integer explicitly if it's "0"
    const tId = await require("../services/storage.service").getTokenId(batteryId);
    console.log(`[VERIFY-PATH-EXEC] BatteryId: ${batteryId}, TokenId: ${tId}`);

    if (tId === null) {
      return res.status(404).json({
        error: "Battery not found",
        details: `ID ${batteryId} not mapped to any blockchain token.`
      });
    }

    // Check if events exist / Token exists
    try {
      const count = await getEventCount(tId);
      if (count == 0) {
        return res.status(404).json({
          error: "Blockchain Sync Issue",
          details: `Token ID ${tId} exists in local storage but has 0 events on-chain. The blockchain state may have been reset.`
        });
      }

      const decommissioned = await isDecommissioned(tId);
      const event = await readLifecycleEvent(tId, 0);
      const onChainHash = event.dataHash;
      const report = await loadReport(batteryId);

      if (!report) {
        return res.status(404).json({
          error: "Data Missing",
          details: `Blockchain record for Token ${tId} found, but local JSON report is missing.`
        });
      }

      res.json({
        integrity: computedHash === onChainHash,
        onChainHash,
        computedHash,
        report,
        isDecommissioned: decommissioned
      });
    } catch (bcError) {
      console.error("[VerifyRoutes] Blockchain Error:", bcError.message);
      return res.status(404).json({
        error: "Token Not Found",
        details: `Blockchain record for Token ${tId} could not be retrieved. It may not exist on this network instance.`
      });
    }
  } catch (err) {
    console.error("[VerifyRoutes] Internal Error:", err.message);
    res.status(404).json({
      error: "Battery not found",
      details: err.message,
    });
  }
});

module.exports = router;
