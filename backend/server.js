const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_URL;
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Simulated KI AI output: a real version would call a KI AI model here
app.post("/api/analyse", (req, res) => {
  const { url, need } = req.body;
  if (!url?.startsWith("https://") || !need)
    return res.status(400).json({ error: "Enter an https docs URL and the data you need" });
  res.json({
    "Auth": "Bearer token (personal access token or OAuth)",
    "Calls (all read-only GET)": "/users/me, /organization_memberships, /scheduled_events",
    "Pagination": "page_token cursor, 100 per page",
    "Rate limit": "on 429, wait for reset",
    "Usage means": "meetings per user (assumption, please confirm)",
  });
});

app.get("/api/code", (req, res) => {
  const file = path.join(__dirname, "sample", "calendly_client.py");
  res.json({ code: fs.readFileSync(file, "utf8") });
});

// Simulated sandbox results
app.post("/api/test", (req, res) => {
  res.json({ results: [
    "secret scan: no hard-coded token",
    "only GET requests, only api.calendly.com",
    "pagination: 250 mock users over 3 pages",
    "429 then retry succeeds",
    "401 stops with a clear error",
  ] });
});

const port = process.env.PORT || 5000;
app.listen(port, "0.0.0.0", () => console.log(`API on port ${port}`));
