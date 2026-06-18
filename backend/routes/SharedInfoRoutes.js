const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authenticateToken");

const {
  storeSharedInfo,
  getAllSharedInfo,
  notifyRecipients,
} = require("../controllers/SharedInfoController");

// POST to store shared info
router.post("/store-share-info", authenticateToken, storeSharedInfo);

// GET to fetch all shared info (optional)
router.get("/shared-info", authenticateToken, getAllSharedInfo);

router.post("/notify-recipients", authenticateToken, notifyRecipients);

module.exports = router;
