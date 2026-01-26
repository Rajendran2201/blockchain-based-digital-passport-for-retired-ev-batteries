const fs = require("fs-extra");
const path = require("path");

// SINGLE authoritative storage directory
const STORAGE_DIR = path.resolve(__dirname, "../../storage");

async function saveReport(batteryId, data) {
  await fs.ensureDir(STORAGE_DIR);
  const filePath = path.join(STORAGE_DIR, `${batteryId}.json`);
  await fs.writeJson(filePath, data, { spaces: 2 });
  return filePath;
}

async function getReportPath(batteryId) {
  return path.join(STORAGE_DIR, `${batteryId}.json`);
}

async function loadReport(batteryId) {
  const filePath = path.join(STORAGE_DIR, `${batteryId}.json`);
  return fs.readJson(filePath);
}

module.exports = {
  saveReport,
  loadReport,
  getReportPath,
};
