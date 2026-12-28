# Robot spin

Makes the spinning robot on the homepage. It renders a 3D model from 72 angles, draws each one as line art, and saves these files to `images/`:

- `robot-spin-720.webp`: desktop animation
- `robot-spin-480.webp`: phone animation
- `robot-still.webp`: shown while the animation loads, and to visitors who turn off motion

## Changing the robot

You need Node.js and Python 3. Export the new robot as a `.glb`, then run this from `tools/robot-spin/`:

```sh
npm install
npx playwright install chromium
pip install -r requirements.txt

node render.js ../../models/YourRobot.glb
python draw.py
```

Leave out the model path to use `models/GeraldOptimized.glb`.

Afterward:

- If the image proportions changed, update `width` and `height` on `.hero-robot` in `index.html`.
- Image names stay the same, so browsers may show the old robot for a while. Add `?v=` and a new value to the three image paths in `index.html` to avoid that.

The model is assumed to be Z-up, as CAD exports usually are. If yours comes out on its side, change `model.rotation.x` in `scene.html`.
