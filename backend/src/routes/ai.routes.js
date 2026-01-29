const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const path = require("path");

router.post("/analyze", async (req, res) => {
    const { batteryId, vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax } = req.body;

    // Check if all features are provided
    if ([vAvg, vMin, vMax, iAvg, tAvg, tMin, tMax].some(v => v === undefined)) {
        return res.status(400).json({ error: "Missing required telemetry data" });
    }

    const scriptPath = path.join(__dirname, "../../../RUL-SOH/inference.py");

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
            const result = JSON.parse(dataString);
            res.json(result);
        } catch (e) {
            res.status(500).json({ error: "Failed to parse AI response", details: dataString });
        }
    });
});

module.exports = router;
