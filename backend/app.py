from __future__ import annotations

import json
import time
from typing import Dict, List, Optional, Set

from fastapi import FastAPI, Request, Response, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


class LiveUpdate(BaseModel):
    timestamp: float = Field(default_factory=time.time)
    exercise: str = "UNKNOWN"
    rep_count: int = 0
    feedback: str = ""
    angles: Dict[str, float] = {}
    robot_pose: Optional[Dict[str, float]] = None
    source: str = "sim"
    pose_landmarks: Optional[List[List[float]]] = None


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_connections: Set[WebSocket] = set()
_last_state: LiveUpdate = LiveUpdate()
_last_frame: Optional[bytes] = None


async def _broadcast(update: LiveUpdate) -> None:
    payload = update.model_dump()
    for ws in list(_connections):
        try:
            await ws.send_json(payload)
        except Exception:
            _connections.discard(ws)


@app.get("/state")
async def get_state() -> LiveUpdate:
    return _last_state


@app.post("/update")
async def post_update(update: LiveUpdate) -> Dict[str, bool]:
    global _last_state
    _last_state = update
    await _broadcast(update)
    return {"ok": True}


@app.post("/frame")
async def post_frame(request: Request) -> Dict[str, bool]:
    global _last_frame
    _last_frame = await request.body()
    return {"ok": True}


@app.get("/frame")
async def get_frame() -> Response:
    if not _last_frame:
        return Response(status_code=404)
    return Response(content=_last_frame, media_type="image/jpeg")


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    await ws.accept()
    _connections.add(ws)
    await ws.send_json(_last_state.model_dump())
    try:
        while True:
            raw = await ws.receive_text()
            try:
                data = json.loads(raw)
                update = LiveUpdate(**data)
                await post_update(update)
            except Exception:
                await ws.send_json({"error": "invalid payload"})
    except WebSocketDisconnect:
        _connections.discard(ws)
