import express from "express";
import mongoose from "mongoose";
import "dotenv/config";

const app = express();
const PORT = 3000;

app.use(express.json());

// Модель клиента
const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  }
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

// Создание клиента
app.post("/api/clients", async (req, res) => {
  const name = req.body?.name;

  if (typeof name !== "string" || name.trim() === "") {
    res.status(400).json({
      error: "Имя клиента должно быть непустой строкой"
    });
    return;
  }

  try {
    const newClient = await ClientModel.create({
      name: name.trim()
    });

    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({
      error: "Ошибка сохранения клиента"
    });
  }
});

// Подключение MongoDB и запуск сервера
async function startServer() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI not found");
    }

    await mongoose.connect(uri);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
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

startServer();