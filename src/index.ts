import express from "express";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import "dotenv/config";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

// Reuse the MongoDB connection across requests in a warm Vercel function.
let connection: Promise<typeof mongoose> | null = null;
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found");
  if (!connection) {
    connection = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((error) => {
      connection = null;
      throw error;
    });
  }
  await connection;
}

app.use("/api", async (_req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("MongoDB connection failed:", error instanceof Error ? error.name : "Unknown error");
    res.status(503).json({ error: "Database unavailable" });
  }
});

// Модель клиента
const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  company: { type: String, trim: true, maxlength: 120 },
  position: { type: String, trim: true, maxlength: 120 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 40 },
  potentialAmount: { type: Number, min: 0, max: Number.MAX_SAFE_INTEGER }
});

const ClientModel = mongoose.model("Client", clientSchema);

// Проверка сервера
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Получение клиентов
app.get("/api/clients", async (req, res) => {
  try {
    const clients = await ClientModel.find();
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({
      error: "Ошибка получения клиентов"
    });
  }
});

// Создание и редактирование клиента
async function saveClient(req: Request, res: Response) {
  const id = req.params.id;
  if (req.method === "PUT" && (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id))) {
    res.status(400).json({ error: "Некорректный ID клиента" });
    return;
  }
  const name = req.body?.name;

  if (typeof name !== "string" || name.trim() === "" || name.trim().length > 120) {
    res.status(400).json({
      error: "Введите имя клиента (до 120 символов)"
    });
    return;
  }

  const fields = { company: 120, position: 120, email: 254, phone: 40 } as const;
  const details: Record<string, string> = {};
  for (const [field, limit] of Object.entries(fields)) {
    const value = req.body?.[field];
    if (value === undefined || value === "") continue;
    if (typeof value !== "string" || value.trim().length > limit) {
      res.status(400).json({ error: `Некорректное поле: ${field}` });
      return;
    }
    if (value.trim()) details[field] = value.trim();
  }
  if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
    res.status(400).json({ error: "Введите корректную электронную почту" });
    return;
  }
  const potentialAmount = req.body?.potentialAmount;
  if (potentialAmount !== undefined && (typeof potentialAmount !== "number" || !Number.isFinite(potentialAmount) || potentialAmount < 0 || potentialAmount > Number.MAX_SAFE_INTEGER)) {
    res.status(400).json({ error: "Введите корректную неотрицательную сумму" });
    return;
  }

  try {
    if (req.method === "PUT") {
      const set: Record<string, string | number> = { name: name.trim(), ...details };
      const unset: Record<string, 1> = {};
      for (const field of Object.keys(fields)) {
        if (!(field in details)) unset[field] = 1;
      }
      if (potentialAmount === undefined) unset.potentialAmount = 1;
      else set.potentialAmount = potentialAmount;
      const client = await ClientModel.findByIdAndUpdate(id, { $set: set, $unset: unset }, { returnDocument: "after", runValidators: true });
      if (!client) {
        res.status(404).json({ error: "Клиент не найден" });
        return;
      }
      res.status(200).json(client);
      return;
    }
    const newClient = await ClientModel.create({
      name: name.trim(), ...details, potentialAmount
    });

    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({
      error: "Ошибка сохранения клиента"
    });
  }
}
app.post("/api/clients", saveClient);
app.put("/api/clients/:id", saveClient);

// Подключение MongoDB и запуск сервера
async function startServer() {
  try {
    await connectDatabase();

    console.log("MongoDB connected successfully");

    app.listen(PORT, "127.0.0.1", () => {
      console.log(`Server is running: http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    process.exit(1);
  }
}

// Vercel invokes the exported Express app; local runs start an HTTP server.
if (process.env.VERCEL !== "1") {
  void startServer();
}

export default app;
