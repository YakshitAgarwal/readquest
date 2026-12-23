require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");

const { paymentMiddleware, x402ResourceServer } = require("@x402/express");

const { ExactEvmScheme } = require("@x402/evm/exact/server");

const { HTTPFacilitatorClient } = require("@x402/core/server");

const { protect } = require("./middlewares/authorization");
const { validateUnlock } = require("./controllers/blogController");

const { UNLOCK_PRICE } = require("./config/pricing");

const app = express();
const PORT = process.env.PORT || 8000;

if (!process.env.WALLET_ADDRESS) {
  throw new Error("WALLET_ADDRESS is not defined in .env");
}

const facilitatorClient = new HTTPFacilitatorClient({
  url: "https://x402.org/facilitator",
});

connectDB();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "PAYMENT-SIGNATURE",
      "Access-Control-Expose-Headers",
    ],

    exposedHeaders: ["PAYMENT-REQUIRED", "PAYMENT-RESPONSE"],
  }),
);

app.use(express.json());

// Validate auth + blog state BEFORE the x402 payment middleware so users are
// never charged for a missing or already-unlocked blog.
app.post("/api/blogs/:id/unlock", protect, validateUnlock);

app.use(
  paymentMiddleware(
    {
      "POST /api/blogs/:id/unlock": {
        accepts: [
          {
            scheme: "exact",
            price: `$${UNLOCK_PRICE}`,
            network: "eip155:84532",
            payTo: process.env.WALLET_ADDRESS,
          },
        ],
        description: "Unlocking blog",
        mimeType: "application/json",
      },
    },

    new x402ResourceServer(facilitatorClient).register(
      "eip155:84532",
      new ExactEvmScheme(),
    ),
  ),
);

app.use("/api", require("./routes/main"));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = res.statusCode >= 400 ? res.statusCode : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Server started on PORT: ${PORT}`);
});
