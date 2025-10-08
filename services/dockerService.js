import fs from "fs";
import getPort, { portNumbers } from "get-port";
import { exec } from "child_process";

const dockerFile = `FROM python:3.14-slim\nWORKDIR /app\nCOPY main.py .\nRUN pip install flask\nEXPOSE 5000\nCMD ["python", "main.py"]`;

export async function createContainer(name, code) {
  const id = crypto.randomUUID().slice(0, 8);
  const path = `./temp/${name}_${id}`;
  const port = await getPort({ port: portNumbers(5000, 8000) });

  if (!fs.existsSync(path)) {
    await fs.promises.mkdir(path, { recursive: true });
  }

  await fs.promises.writeFile(`${path}/main.py`, code);
  await fs.promises.writeFile(`${path}/Dockerfile`, dockerFile);

  const imageName = `${name}_${id}`;

  await execPromise(`docker build -t ${imageName} ${path}`);

  await execPromise(
    `docker run -d -p ${port}:5000 --name ${imageName}_c ${imageName}`
  );

  return {
    name,
    id,
    port,
    url: `http://localhost:${port}`,
  };
}

function execPromise(cmd) {
  return new Promise((res, rej) => {
    exec(cmd, (error, stdout, stderr) => {
      if (error) return rej(stderr);
      res(stdout);
    });
  });
}
