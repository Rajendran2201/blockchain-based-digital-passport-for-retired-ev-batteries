const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const path = require("path");
const BlockchainService = require("../services/blockchain.service");
const StorageService = require("../services/storage.service");

// Internal helper to get latest telemetry from ledger
async function getLatestTelemetry(batteryId) {
    try {
        const tId = await StorageService.getTokenId(batteryId);
        if (tId === null) return null;

        const count = await BlockchainService.getEventCount(tId);
        let latestUsage = null;
        let latestRepair = null;
        let manufactureData = null;

        // Iterate through history to find the best data
        for (let i = 0; i < count; i++) {
            const evt = await BlockchainService.readLifecycleEvent(tId, i);
            const data = await StorageService.loadReport(evt.dataHash);

            if (!data || !data.telemetry) continue;

            const type = evt.eventType; // USAGE or MAINTENANCE or MINT? 
            // Note: MINT is usually event 0, but evt.eventType for mint might be different or empty depending on how addEvent was called.
            // Actually, in passportRoutes.js, mint doesn't call addEvent, it just mints. 
            // So events are only Usage, Repair, etc.

            if (type === 'MAINTENANCE') {
                latestRepair = data.telemetry;
            } else if (type === 'USAGE') {
                latestUsage = data.telemetry;
            }
        }

        // Fallback to Manufacture data if no events have telemetry
        const mainReport = await StorageService.loadReport(batteryId);
        if (mainReport && mainReport.telemetry) {
            manufactureData = mainReport.telemetry;
        }

        // Priority logic: Repair > Usage > Manufacture
        return latestRepair || latestUsage || manufactureData;
    } catch (e) {
        console.error("Telemetry aggregation error:", e);
        return null;
    }
}

router.get("/latest-telemetry/:batteryId", async (req, res) => {
    const data = await getLatestTelemetry(req.params.batteryId);
    if (!data) return res.status(404).json({ error: "No telemetry found on chain for this asset." });
    res.json(data);
});

router.post("/analyze", async (req, res) => {
    let { batteryId, vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax } = req.body;

    // Automated mode: Fetch from ledger if batteryId is provided and features are missing
    if (batteryId && [vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax].some(v => v === undefined)) {
        const telemetry = await getLatestTelemetry(batteryId);
        if (!telemetry) {
            return res.status(404).json({ error: "No telemetry records found on ledger to perform analysis." });
        }
        vAvg = telemetry.vAvg;
        vMin = telemetry.vMin;
        vMax = telemetry.vMax;
        iAvg = telemetry.iAvg;
        tAvg = telemetry.tAvg;
        tMin = telemetry.tMin;
        tMax = telemetry.tMax;
    }

    // Check if all features are now present
    if ([vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax].some(v => v === undefined)) {
        return res.status(400).json({ error: "Missing required telemetry data" });
    }

    const scriptPath = path.join(__dirname, "../../../USECASE/inference.py");

    // Execute python script
    const pythonProcess = spawn("python", [
        scriptPath,
        vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax
    ]);

    let dataString = "";

    pythonProcess.stdout.on("data", (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
        console.error(`AI Python Error: ${data}`);
    });

    pythonProcess.on("close", (code) => {
        if (code !== 0) {
            return res.status(500).json({ error: "AI Processing Failed" });
        }
        try {
            // Find the JSON part in the output (in case there are logs)
            const jsonStart = dataString.indexOf('{');
            const jsonEnd = dataString.lastIndexOf('}');
            if (jsonStart === -1 || jsonEnd === -1) {
                throw new Error("No JSON found in output");
            }
            const jsonString = dataString.slice(jsonStart, jsonEnd + 1);
            const result = JSON.parse(jsonString);
            res.json(result);
        } catch (e) {
            res.status(500).json({ error: "Failed to parse AI response", details: dataString });
        }
    });
});

module.exports = router;
