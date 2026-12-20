import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

interface Client {
  id: number;
  name: string;
}

const clients: Client[] = [
  { id: 1, name: "Алия" }
];

let nextId = 2;

// Проверка работоспособности сервера
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok"
  });
});

// Получение списка клиентов
app.get("/api/clients", (req, res) => {
  res.status(200).json(clients);
});

// Добавление нового клиента
app.post("/api/clients", (req, res) => {
  const name = req.body?.name;

  if (typeof name !== "string" || name.trim() === "") {
    res.status(400).json({
      error: "Имя клиента должно быть непустой строкой"
    });
    return;
  }

  const newClient: Client = {
    id: nextId++,
    name: name.trim()
  };

  clients.push(newClient);

  res.status(201).json(newClient);
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Server is running: http://localhost:${PORT}`);
});