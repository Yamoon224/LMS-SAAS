// Proxy HTTPS de développement : termine le TLS (certificat auto-signé) et relaie vers le serveur Next.js en HTTP.
// Usage : node scripts-dev-https-proxy.mjs [portHttps=3443] [portNext=3000]
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const httpsPort = Number(process.argv[2] ?? 3443);
const nextPort = Number(process.argv[3] ?? 3000);
const dir = process.env.LMS_DEV_CERT_DIR ?? path.join(os.homedir(), ".lms-dev");
const options = { key: fs.readFileSync(path.join(dir, "dev.key")), cert: fs.readFileSync(path.join(dir, "dev.crt")) };

const server = https.createServer(options, (req, res) => {
  const upstream = http.request(
    { host: "127.0.0.1", port: nextPort, method: req.method, path: req.url, headers: { ...req.headers, "x-forwarded-proto": "https" } },
    (response) => {
      res.writeHead(response.statusCode ?? 502, response.headers);
      response.pipe(res);
    },
  );
  upstream.on("error", () => {
    res.writeHead(502, { "content-type": "text/plain" });
    res.end("Serveur admin injoignable (est-il lancé sur le port " + nextPort + " ?)");
  });
  req.pipe(upstream);
});

// WebSocket (rechargement à chaud de Next) : tunnel brut vers le serveur Next.
server.on("upgrade", (req, socket, head) => {
  const upstream = net.connect(nextPort, "127.0.0.1", () => {
    const headers = Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join("\r\n");
    upstream.write(`${req.method} ${req.url} HTTP/1.1\r\n${headers}\r\n\r\n`);
    if (head?.length) upstream.write(head);
    socket.pipe(upstream).pipe(socket);
  });
  upstream.on("error", () => socket.destroy());
  socket.on("error", () => upstream.destroy());
});

server.listen(httpsPort, "0.0.0.0", () => console.log(`HTTPS → http://127.0.0.1:${nextPort} sur le port ${httpsPort}`));
