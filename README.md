# The Last Set Demo (Gazebo + Raspberry Pi)

This repo starts the demo scaffold for a Gazebo-based TurtleBot simulation connected to the existing workout web app. The goal is to show a full end-to-end demo without physical robot hardware.

## Structure
- backend/: WebSocket + REST bridge for live updates.
- gazebo/: Gazebo world files.
- pipeline/: Webcam pose pipeline.
- ros2/: ROS 2 launch and bridge stubs.
- web/: Live dashboard (static HTML/CSS/JS).
- GAZEBO_RPI_PLAN.md: project plan and phases.

## Quick start (backend)
Install dependencies:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Run the backend:

```bash
uvicorn app:app --host 0.0.0.0 --port 8000
```

Send simulated updates (optional):

```bash
python3 sim_publisher.py
```

The web app can connect to:
- WebSocket: ws://<host>:8000/ws
- REST: http://<host>:8000/state

## Quick start (web app)

```bash
cd web
python3 -m http.server 5173
```

Open: http://localhost:5173

## Quick start (webcam pipeline)

```bash
cd pipeline
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 webcam_pose.py
```

This will also push JPEG frames to `/frame` for the web app camera panel.

## Quick start (Gazebo + adapter)

```bash
export GZ_SIM_RESOURCE_PATH=$PWD/gazebo/models
gz sim gazebo/worlds/gym.world
```

In another terminal:

```bash
cd gazebo
python3 gymbot_adapter.py
```

## Quick start (ROS 2 camera bridge)

Make sure ROS 2 Jazzy and ros_gz packages are installed (see ros2/requirements.md), then:

```bash
ros2 launch ros2/gz_sim_bridge.launch.py
```

This bridges the Gazebo camera topic `/camera` into ROS 2.

## Quick start (ROS 2 camera pose node)

```bash
python3 ros2/camera_pose_node.py
```

This streams `/camera` into the backend `/frame` endpoint and (if MediaPipe is installed)
publishes pose updates to `/update`.

## Gazebo visualization (standalone)
If you only want the 3D scene:

```bash
gz sim gazebo/worlds/gym.world
```

## Notes
- The Gazebo world is a minimal placeholder. Add gym props or obstacles as needed.
- The backend accepts JSON updates with fields like exercise, rep_count, angles, and feedback.
