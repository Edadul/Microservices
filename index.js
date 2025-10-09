import "dotenv/config";
import express from "express";
import { createContainer } from "./services/dockerService.js";
import { login, logout, register, verifyToken } from "./services/auth.js";
import { createTable, deleteFromTable, insert } from "./services/database.js";

const app = express();
const desiredPort = process.env.PORT ?? 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.post("/signup", async (req, res) => {
  const userData = req.body;

  try {
    const response = await register(userData);
    res.status(200).json(response.data);
  } catch (err) {
    console.error("Error in signup:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/login", async (req, res) => {
  const userData = req.body;

  try {
    console.log(userData);
    const response = await login(userData);

    res.status(200).json({
      message: `Welcome, ${response?.data.user.name}`,
      userData: response?.data,
    });
  } catch (err) {
    console.error("Error in login:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/logout", async (req, res) => {
  const { accessToken } = req.body;

  try {
    console.log(accessToken);
    const response = await logout(accessToken);

    res.status(200).json({ message: "Logout successfull" });
  } catch (err) {
    console.error("Error in login:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.get("/verifyToken", async (req, res) => {
  const { token } = req.query;

  try {
    const response = await verifyToken(token);

    res.status(200).json({ message: response?.data });
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/db/create", async (req, res) => {
  const { dbConfig, accessToken } = req.body;

  try {
    const response = await createTable(dbConfig, accessToken);

    res.status(201).json({ message: response?.data });
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/db/insert", async (req, res) => {
  const { tableName, records, accessToken } = req.body;

  try {
    const response = await insert(tableName, records, accessToken);

    res
      .status(200)
      .json({ message: "Inserted successfully", data: response?.data });
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/db/delete", async (req, res) => {
  const { tableName, idColumn, idValue, accessToken } = req.body;

  try {
    const response = await deleteFromTable(
      tableName,
      idColumn,
      idValue,
      accessToken
    );

    res
      .status(200)
      .json({ message: "Deleted Successfully", data: response?.data });
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);

    res.status(err.response?.status || 500).json({
      message: err.message,
      status: err.response?.status,
      data: err.response?.data || null,
    });
  }
});

app.post("/deploy", async (req, res) => {
  try {
    const { name, code } = req.body;
    if (!name || !code)
      return res
        .status(400)
        .json({ error: "Fields: name and code are required" });

    const serviceInfo = await createContainer(name, code);
    res.json({
      message: "Microservice created successfully",
      ...serviceInfo,
    });
  } catch (error) {
    console.error("error:", error);
    res.status(500).json({
      error: { message: "Error deploying microservice", details: error },
    });
  }
});

app.listen(desiredPort, () => {
  console.log(`Server is running on http://localhost:${desiredPort}`);
});
