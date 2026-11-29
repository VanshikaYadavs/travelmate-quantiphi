const express = require("express");

const router = express.Router();

router.all("/assistant", (req, res) => {
  res.status(501).json({ status: "error", message: "Assistant endpoint is not implemented yet." });
});

module.exports = router;
