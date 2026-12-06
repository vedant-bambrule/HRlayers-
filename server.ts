import express from "express";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import type { VercelRequest, VercelResponse } from "@vercel/node";

dotenv.config({ path: ".env.local" });
dotenv.config();

const app = express();
app.use(express.json({ limit: "256kb" }));

async function runApiHandler(
  modulePath: string,
  req: express.Request,
  res: express.Response
) {
  try {
    const { default: handler } = await import(modulePath);
    await handler(req as unknown as VercelRequest, res as unknown as VercelResponse);
  } catch (error) {
    console.error(`Local API handler failed (${modulePath}):`, error);
    if (!res.headersSent) {
      res.status(500).json({
        error: "The API is not configured. Check the required values in .env.local.",
      });
    }
  }
}

app.all("/api/scan", (req, res) => runApiHandler("./api/scan", req, res));
app.all("/api/create-paypal-subscription", (req, res) =>
  runApiHandler("./api/create-paypal-subscription", req, res)
);
app.all("/api/paypal-webhook", (req, res) =>
  runApiHandler("./api/paypal-webhook", req, res)
);

app.use((error: { type?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request is too large. Keep the document under 20,000 characters." });
  }
  return next(error);
});

const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "spa",
});
app.use(vite.middlewares);

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`HRlayers local app running at http://localhost:${port}`);
});
