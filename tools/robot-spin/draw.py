"""Turns the passes in frames/ into line art and writes the homepage images.

Usage: python draw.py [output folder]   (default: ../../images)
"""

import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label, uniform_filter

HERE = Path(__file__).parent
FRAMES = HERE / "frames"
LAYERS = ("chassis", "gimbal")
WIDTHS = (720, 480)
STILL_WIDTH = 900
FRAME_MS = 50

INK, SHADE, GOLD, CLEAR = range(4)
# GOLD matches --gold in css/styles.css.
PALETTE = np.array(
    [[10, 10, 10, 255], [168, 146, 90, 255], [207, 184, 124, 255], [0, 0, 0, 0]],
    np.uint8,
)


def change(a):
    """Largest difference between each pixel and its right and lower neighbours."""
    out = np.zeros(a.shape[:2], np.int32)
    out[:, :-1] = np.abs(a[:, 1:] - a[:, :-1]).max(-1)
    out[:-1] = np.maximum(out[:-1], np.abs(a[1:] - a[:-1]).max(-1))
    return out


def draw(normal_path):
    """Returns one full-size frame as an array of palette indexes."""
    normal = np.asarray(Image.open(normal_path)).astype(np.int32)

    def other_pass(name):
        path = normal_path.with_name(normal_path.name.replace("normal", name))
        return np.asarray(Image.open(path)).astype(np.int32)

    depth = other_pass("depth")
    black = other_pass("black")[..., 0] > 127
    solid = normal[..., 3] > 127
    distance = (depth[..., 0] * 256 + depth[..., 1]) * solid

    # Lines go where the surface turns or steps back. Specks are dropped.
    edges = (change(normal[..., :3]) > 38) | (change(distance[..., None]) > 150)
    groups, _ = label(edges, np.ones((3, 3)))
    sizes = np.bincount(groups.ravel())
    sizes[0] = 0
    edges = (sizes > 70)[groups]
    ink = edges | np.roll(edges, 1, 0) | np.roll(edges, 1, 1)
    outline = change(solid[..., None].astype(np.int32)) > 0
    ink |= binary_dilation(outline, iterations=4)

    # One flat tone on surfaces facing away from a light at the upper left.
    facing = (normal[..., :3] / 127.5 - 1) @ np.array([-0.55, 0.62, 0.56])
    shade = solid & (facing < 0.12)
    shade = uniform_filter(shade.astype(np.float32), 7) > 0.5

    frame = np.full(solid.shape, CLEAR, np.uint8)
    frame[solid] = GOLD
    frame[solid & shade] = SHADE
    frame[ink | black] = INK
    return frame


def shrink(frame, width):
    """Scales a frame down with hard edges, which keeps the files small."""
    height = round(frame.shape[0] * width / frame.shape[1])

    def coverage(mask):
        image = Image.fromarray(mask.astype(np.uint8) * 255)
        return np.asarray(image.resize((width, height), Image.BOX))

    out = np.full((height, width), GOLD, np.uint8)
    out[coverage(frame == SHADE) > 110] = SHADE
    out[coverage(frame != CLEAR) < 128] = CLEAR
    out[coverage(frame == INK) > 105] = INK
    return Image.fromarray(PALETTE[out])


def main():
    output = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "../../images"
    paths = {layer: sorted(FRAMES.glob(f"{layer}-*-normal.png")) for layer in LAYERS}
    if not all(paths.values()):
        sys.exit("No frames found. Run `npm run render` first.")

    with Pool() as pool:
        frames = {layer: pool.map(draw, paths[layer], chunksize=1) for layer in LAYERS}

    # Crop every frame to the same box so the layers line up and don't jump around.
    drawn = np.any([frame != CLEAR for layer in LAYERS for frame in frames[layer]], axis=0)
    rows, columns = np.flatnonzero(drawn.any(1)), np.flatnonzero(drawn.any(0))
    crop = np.s_[rows[0] : rows[-1] + 1, columns[0] : columns[-1] + 1]

    for layer in LAYERS:
        for width in WIDTHS:
            images = [shrink(frame[crop], width) for frame in frames[layer]]
            images[0].save(
                output / f"robot-{layer}-{width}.webp",
                save_all=True,
                append_images=images[1:],
                duration=FRAME_MS,
                loop=0,
                lossless=True,
                quality=90,
                method=5,
            )

    still = shrink(frames["chassis"][0][crop], STILL_WIDTH)
    still.alpha_composite(shrink(frames["gimbal"][0][crop], STILL_WIDTH))
    still.save(output / "robot-still.webp", lossless=True, quality=100, method=6)
    print(f"width=\"{still.width}\" height=\"{still.height}\"")


if __name__ == "__main__":
    main()
