
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const tripRoutes = require("./routes/tripRoutes");
const documentRoutes = require("./routes/documentRoutes");
const assistantRoutes = require("./routes/assistantRoutes");

const { notFound, errorHandler } = require("./middleware/errors");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "TravelMate backend is running",
    timestamp: new Date()
  });
});

app.use("/api/trips", tripRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api", assistantRoutes);

app.use("/uploads", express.static("uploads"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`TravelMate server running on port ${PORT}`);
  });
};

startServer();
