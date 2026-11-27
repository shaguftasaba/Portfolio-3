const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
};

http
  .createServer((request, response) => {
    const pathname = decodeURIComponent(
      new URL(request.url, "http://127.0.0.1").pathname,
    );
    const requestedPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.resolve(root, `.${requestedPath}`);

    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      response.writeHead(403).end();
      return;
    }

    fs.stat(filePath, (error, stats) => {
      if (error || !stats.isFile()) {
        response.writeHead(404).end();
        return;
      }

      const ext = path.extname(filePath);
      const headers = {
        "Content-Length": stats.size,
        "Content-Type":
          contentTypes[ext] || "application/octet-stream",
      };

      if (ext === ".png") {
        headers["Cache-Control"] = "public, max-age=31536000, immutable";
      } else {
        headers["Cache-Control"] = "no-cache";
      }

      response.writeHead(200, headers);

      const stream = fs.createReadStream(filePath);
      stream.on("error", () => response.destroy());
      stream.pipe(response);
    });
  })
  .listen(8000, "127.0.0.1", () => {
    console.log("Preview ready at http://127.0.0.1:8000");
  });
