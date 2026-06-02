const statusEl = document.getElementById("status");
const exerciseEl = document.getElementById("exercise");
const repsEl = document.getElementById("reps");
const feedbackEl = document.getElementById("feedback");
const updatedEl = document.getElementById("updated");
const anglesEl = document.getElementById("angles");
const robotEl = document.getElementById("robot");
const cameraEl = document.getElementById("cameraFrame");
const wsInput = document.getElementById("wsUrl");
const connectBtn = document.getElementById("connectBtn");

let socket = null;
let cameraTimer = null;

function setStatus(text, variant = "") {
  statusEl.textContent = text;
  statusEl.className = `status ${variant}`.trim();
}

function renderAngles(angles = {}) {
  anglesEl.innerHTML = "";
  Object.entries(angles).forEach(([key, value]) => {
    const chip = document.createElement("div");
    chip.className = "angle-chip";
    chip.textContent = `${key}: ${Number(value).toFixed(1)}°`;
    anglesEl.appendChild(chip);
  });
}

function renderRobot(pose = {}) {
  const x = pose.x ?? 0;
  const y = pose.y ?? 0;
  const scale = 20;
  const cx = 50 + x * scale;
  const cy = 50 - y * scale;
  robotEl.style.left = `${Math.min(95, Math.max(5, cx))}%`;
  robotEl.style.top = `${Math.min(95, Math.max(5, cy))}%`;
}

function handleUpdate(data) {
  exerciseEl.textContent = data.exercise ?? "--";
  repsEl.textContent = data.rep_count ?? 0;
  feedbackEl.textContent = data.feedback ?? "--";
  updatedEl.textContent = new Date((data.timestamp || Date.now()) * 1000).toLocaleTimeString();
  renderAngles(data.angles || {});
  renderRobot(data.robot_pose || {});
}

function wsToHttp(wsUrl) {
  if (wsUrl.startsWith("wss://")) return wsUrl.replace("wss://", "https://").replace(/\/ws$/, "");
  if (wsUrl.startsWith("ws://")) return wsUrl.replace("ws://", "http://").replace(/\/ws$/, "");
  return wsUrl;
}

function startCameraPoll(httpBase) {
  if (cameraTimer) {
    clearInterval(cameraTimer);
  }
  cameraTimer = setInterval(() => {
    if (!cameraEl) return;
    cameraEl.src = `${httpBase}/frame?ts=${Date.now()}`;
  }, 500);
}

function connect() {
  if (socket) {
    socket.close();
  }
  const url = wsInput.value.trim();
  if (!url) return;

  setStatus("Connecting...");
  socket = new WebSocket(url);

  socket.addEventListener("open", () => {
    setStatus("Connected", "connected");
    startCameraPoll(wsToHttp(url));
  });
  socket.addEventListener("close", () => setStatus("Disconnected", "error"));
  socket.addEventListener("error", () => setStatus("Error", "error"));
  socket.addEventListener("message", (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (!payload.error) {
        handleUpdate(payload);
      }
    } catch (err) {
      console.warn("Invalid payload", err);
    }
  });
}

connectBtn.addEventListener("click", connect);

setStatus("Disconnected");
renderRobot({ x: 0, y: 0 });
