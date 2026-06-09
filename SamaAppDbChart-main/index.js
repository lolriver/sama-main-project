require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./src/routes/auth");
const analyticsRoutes = require("./src/routes/analytics");
const adminRoutes = require("./src/routes/admin");
const aiRoutes = require("./src/routes/ai");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginOpenerPolicy: { policy: "unsafe-none" },
  })
);

// CORS configuration
app.use(
  cors(
    {
    origin: ['http://localhost:5173', 'capacitor://localhost', 'http://localhost', 'http://10.42.171.14:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
)
);

// Request logging middleware
app.use((req, res, next) => {
  console.log("[Request]", {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    query: req.query,
    body: req.method === "POST" ? req.body : undefined,
    headers: {
      "content-type": req.get("content-type"),
      authorization: req.get("authorization") ? "Present" : "Missing",
    },
  });
  next();
});

// Custom error class
class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("Hello sir");
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req, res, next) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("[Error]", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  const statusCode = err.statusCode || 500;
  const response = {
    status: err.status || 'error',
    message: statusCode === 500 ? 'Internal server error' : err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    ...(err.details && { details: err.details })
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    response.status = 'fail';
    response.message = 'Validation error';
    response.details = err.details || err.message;
  } else if (err.name === 'JsonWebTokenError') {
    response.status = 'fail';
    response.message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    response.status = 'fail';
    response.message = 'Token expired';
  }

  res.status(statusCode).json(response);
});

app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT}`);
});
