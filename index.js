import express from "express";
import * as files from "./utils/files.js";

const app = express();
const desiredPort = process.env.PORT ?? 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.post("/create/py", (req, res) => {
  const { code, imageName } = req.body;

  if (!code || !imageName) {
    return res.status(400).json({ error: "Code and imagename are required" });
  }

  const serviceDir = files.createMicroserviceFile(code, imageName);

  files
    .buildDockerImage(serviceDir, imageName)
    .then((output) => {
      res.json({ success: true, output });
    })
    .catch((error) => {
      res.status(500).json({ Error: error });
    });
});

app.get("/run/py", (req, res) => {
  const { imageName } = req.query;

  if (!imageName) {
    return res.status(400).json({ error: "Imagename required" });
  }

  files
    .runDockerContainer(imageName)
    .then((output) => {
      res.json({ success: true, output });
    })
    .catch((error) => {
      res.status(500).json({ Error: error });
    });
});

app.listen(desiredPort, () => {
  console.log(`Server is running on http://localhost:${desiredPort}`);
});
