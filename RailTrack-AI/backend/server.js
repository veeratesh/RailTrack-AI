const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const { router: authRouter } = require("./routes/auth");
const assetsRouter = require("./routes/assets");
const qrRouter = require("./routes/qr");
const scansRouter = require("./routes/scans");
const usersRouter = require("./routes/users");
const analyticsRouter = require("./routes/analytics");
const activityRouter = require("./routes/activity");

const app = express();
app.use(cors());
app.use(express.json({ limit: "8mb" })); // 8mb to allow base64 item photos
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "railtrack-backend" }));

app.use("/api/auth", authRouter);
app.use("/api/assets", assetsRouter);
app.use("/api/qr", qrRouter);
app.use("/api/scans", scansRouter);
app.use("/api/users", usersRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/activity", activityRouter);

app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`RailTrack API listening on http://localhost:${PORT}`));
