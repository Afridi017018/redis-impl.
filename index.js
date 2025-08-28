const express = require("express");
const { createClient } = require("redis");

const app = express();
app.use(express.json());

// Redis client (only ONE instance)
const client = createClient({ url: "redis://127.0.0.1:6379" });


client.on("error", (err) => console.error("Redis Client Error", err));

(async () => {
  await client.connect();
  console.log("Connected to Redis ✅");
})();

// Routes
app.get("/", (req, res) => {
  res.send("Express + Redis CRUD API is running 🚀");
});


app.get("/users/:id", async (req, res) => {
  const id = req.params.id;
  const user = await client.hGetAll(`user:${id}`);

  if (!user || Object.keys(user).length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({ id, ...user });
});


app.post("/users", async (req, res) => {
  const { id, name, email } = req.body;
  if (!id || !name || !email) {
    return res.status(400).json({ error: "id, name, and email are required" });
  }

  await client.hSet(`user:${id}`, { name, email });
  res.status(201).json({ message: "User created", id });
});


app.put("/users/:id", async (req, res) => {
  const id = req.params.id;
  const { name, email } = req.body;

  const exists = await client.exists(`user:${id}`);
  if (!exists) {
    return res.status(404).json({ error: "User not found" });
  }

  await client.hSet(`user:${id}`, { name, email });
  res.json({ message: "User updated", id });
});


app.delete("/users/:id", async (req, res) => {
  const id = req.params.id;
  const result = await client.del(`user:${id}`);

  if (result === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({ message: "User deleted", id });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
