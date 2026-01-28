const express = require('express');
const router = express.Router();
const StorageService = require('../services/storage.service');
const BlockchainService = require('../services/blockchain.service');

// 1. List available Second-Life batteries
router.get('/list', async (req, res) => {
    try {
        const batteries = await StorageService.listSecondLifeBatteries();
        res.json(batteries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Buy a battery
router.post('/buy/:batteryId', async (req, res) => {
    try {
        const { batteryId } = req.params;
        const { buyerName, buyerContact } = req.body;

        if (!buyerName || !buyerContact) {
            return res.status(400).json({ error: "Buyer name and contact are required." });
        }

        const battery = await StorageService.loadReport(batteryId);
        if (!battery) return res.status(404).json({ error: "Battery not found" });

        if (battery.lifecycleState !== "SecondLife") {
            return res.status(400).json({ error: "Battery is not in Second-Life phase." });
        }

        if (battery.isSold) {
            return res.status(400).json({ error: "Battery is already sold." });
        }

        const tId = await StorageService.getTokenId(batteryId);
        if (tId === null) return res.status(404).json({ error: "Battery not found on blockchain." });

        // 1. Log PURCHASE event on blockchain
        const purchaseData = {
            buyerName,
            buyerContact,
            purchaseDate: new Date().toISOString()
        };
        const eventId = `purchase-${Date.now()}`;
        const { hash } = await StorageService.saveReport(eventId, purchaseData);

        console.log(`[MARKETPLACE] Logging purchase for ${batteryId} (Token ${tId})`);
        await BlockchainService.addEvent(tId, 'PURCHASE', hash, "OEM");

        // 2. Mark as Sold in metadata
        battery.isSold = true;
        battery.buyerInfo = { buyerName, buyerContact, purchaseDate: purchaseData.purchaseDate };
        await StorageService.saveReport(batteryId, battery);

        res.json({ message: "Purchase successful! Battery is now locked.", batteryId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
