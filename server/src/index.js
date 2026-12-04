const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./routes/auth");
const problemRoutes = require("./routes/problemRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const initBattleSocket = require("./socket/battleSocket");

dotenv.config();

const app = express();
const server = http.createServer(app);
const allowedOrigins = [
  "http://localhost:8080",
  "http://localhost:5173",
];

const corsOrigin = (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }
  return callback(null, origin);
};

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "";
const MONGO_RETRY_MS = 5000;
let isMongoConnected = false;
let mongoRetryTimer = null;

app.use(cors({
  origin: corsOrigin,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));
app.use(express.json());

const scheduleMongoRetry = () => {
  if (mongoRetryTimer || !MONGO_URI) return;
  mongoRetryTimer = setTimeout(() => {
    mongoRetryTimer = null;
    connectToMongo();
  }, MONGO_RETRY_MS);
};

const connectToMongo = async () => {
  if (!MONGO_URI) {
    console.warn("MONGO_URI not set. Running without database connection.");
    return;
  }
  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return;
  }
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    isMongoConnected = true;
    console.log("MongoDB connected successfully.");
  } catch (error) {
    isMongoConnected = false;
    console.error("MongoDB connection failed:", error.message);
    scheduleMongoRetry();
  }
};

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    message: "CodeBattle Arena API is running.",
    serverTime: new Date().toISOString(),
    dbConnected: isMongoConnected,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/dashboard", dashboardRoutes);

mongoose.connection.on("connected", () => {
  isMongoConnected = true;
});
mongoose.connection.on("disconnected", () => {
  isMongoConnected = false;
  console.warn("MongoDB disconnected. Retrying...");
  scheduleMongoRetry();
});
mongoose.connection.on("error", () => {
  isMongoConnected = false;
});

initBattleSocket(io);

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  connectToMongo();
});