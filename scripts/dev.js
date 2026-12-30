const { spawn } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const children = [];
let stopping = false;

function start(label, cwd, args) {
    const child = spawn(npm, args, {
        cwd: path.join(root, cwd),
        stdio: "inherit",
        shell: process.platform === "win32"
    });
    children.push(child);
    child.on("error", error => {
        console.error(`[${label}] Could not start: ${error.message}`);
        shutdown(1);
    });
    child.on("exit", (code, signal) => {
        if (!stopping && code !== 0) {
            console.error(`[${label}] stopped (${signal || code}). Stopping the other process.`);
            shutdown(code || 1);
        }
    });
}

function shutdown(code = 0) {
    if (stopping) return;
    stopping = true;
    for (const child of children) {
        if (!child.killed) child.kill("SIGTERM");
    }
    process.exitCode = code;
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

console.log("Starting GST Invoice backend and frontend in this terminal…");
console.log("Backend:  http://localhost:5000");
console.log("Frontend: http://localhost:5173");
console.log("Press Ctrl+C once to stop both servers.\n");

start("BACKEND", "server", ["run", "dev"]);
start("FRONTEND", "client", ["run", "dev", "--", "--host", "127.0.0.1"]);
