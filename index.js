import express from "express";
import { createContainer } from "./services/dockerService.js";

const app = express();
const desiredPort = process.env.PORT ?? 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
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
