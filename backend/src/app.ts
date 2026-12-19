import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import routes from "./routes";
import { errorHandler } from "./middlewares/error.middleware";

const app = express();

// Сервер стоит за прокси (Vercel → Render): доверяем X-Forwarded-For,
// чтобы лимиты считались по настоящему IP клиента, а не по IP прокси.
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));
app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use("/api", routes);
app.use((_req, res) => {
  res.status(404).json({ message: "Не найдено" });
});
app.use(errorHandler);

export default app;
