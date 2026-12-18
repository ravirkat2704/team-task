const http = require("http");

const PORT = process.env.PORT || 5000;

// In-memory store so anyone can run this without setting up a database first.
let tasks = [
  { id: 1, title: "Set up GitHub repository", author: "Dev A", done: true },
  { id: 2, title: "Build frontend UI", author: "Dev A", done: false },
  { id: 3, title: "Connect backend API", author: "Dev B", done: false },
  { id: 4, title: "git test", author: "Dev B", done: false }
];
let nextId = Math.max(...tasks.map((task) => task.id), 0) + 1;

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { status: "ok", timestamp: new Date().toISOString() });
  }

  if (url.pathname === "/api/login" && req.method === "POST") {
    try {
      const { email, password } = await readBody(req);
      if (!email || !email.trim()) {
        return sendJson(res, 400, { error: "Email is required" });
      }
      if (!password) {
        return sendJson(res, 400, { error: "Password is required" });
      }

      return sendJson(res, 200, {
        authenticated: true,
        user: {
          email: email.trim(),
          name: email.trim().split("@")[0] || "Team Member"
        }
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (url.pathname === "/api/tasks" && req.method === "GET") {
    return sendJson(res, 200, tasks);
  }

  if (url.pathname === "/api/tasks" && req.method === "POST") {
    try {
      const { title, author } = await readBody(req);
      if (!title || !title.trim()) {
        return sendJson(res, 400, { error: "Task title is required" });
      }
      const newTask = {
        id: nextId++,
        title: title.trim(),
        author: (author && author.trim()) || "Anonymous",
        done: false
      };
      tasks.push(newTask);
      return sendJson(res, 201, newTask);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const taskMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch) {
    const id = Number(taskMatch[1]);
    const taskIndex = tasks.findIndex((t) => t.id === id);

    if (taskIndex === -1) {
      return sendJson(res, 404, { error: "Task not found" });
    }

    if (req.method === "PATCH") {
      try {
        const body = await readBody(req);
        if (typeof body.done === "boolean") {
          tasks[taskIndex].done = body.done;
        }
        if (typeof body.title === "string" && body.title.trim()) {
          tasks[taskIndex].title = body.title.trim();
        }
        return sendJson(res, 200, tasks[taskIndex]);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "DELETE") {
      const deleted = tasks.splice(taskIndex, 1)[0];
      return sendJson(res, 200, deleted);
    }
  }

  return sendJson(res, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
