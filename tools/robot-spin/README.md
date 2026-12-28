# Robot animation

Makes the moving robot on the homepage: the chassis and wheels spin while the gimbal aims around. It renders a 3D model, draws each frame as line art, and saves these files to `images/`:

- `robot-chassis-720.webp`, `robot-gimbal-720.webp`: desktop animation
- `robot-chassis-480.webp`, `robot-gimbal-480.webp`: phone animation
- `robot-still.webp`: shown while the animation loads, and to visitors who turn off motion

The gimbal is a separate image laid over the chassis. The two loop on their own, which keeps the files about half the size of a single animation.

## Changing the motion

The targets the gimbal aims at are in `TARGETS` in `scene.html`. The loop lengths are `FRAMES` in `render.js`, at 20 frames per second.

## Changing the robot

You need Node.js and Python 3. Export the new robot as a `.glb` with its part names, then run this from `tools/robot-spin/`:

```sh
npm install
npx playwright install chromium
pip install -r requirements.txt

node render.js ../../models/YourRobot.glb
python draw.py
```

Leave out the model path to use `models/GeraldOptimized.glb`. Rendering takes about five minutes.

The new model will need a few changes in `scene.html`:

- `PARTS` holds the CAD names of the gimbal, its pitch assembly, the wheels and their rollers. Update them to match the new robot.
- The model is assumed to be Z-up with the gimbal facing -X, and centered on the axis the gimbal turns around.
- `WHEEL_TURNS` depends on the wheel size. It must be a whole number for the loop to be seamless.

Afterward:

- `draw.py` prints the still's `width` and `height`. If they changed, update both images in `.hero-robot` in `index.html`.
- Image names stay the same, so browsers may show the old robot for a while. Change the `?v=` value on the image paths in `index.html`, or add one, to avoid that.
