"""Register the new tangue poses to the game's 64 px frame and ground line."""
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "source"
OUTPUT = ROOT / "public" / "assets" / "tangue"
FRAME = 64
GROUND = 62


def read_rows(name, rows):
    with Image.open(SOURCE / name) as source:
        sheet = source.convert("RGBA")
    sheet.putalpha(sheet.getchannel("A").point(lambda alpha: 255 if alpha >= 200 else 0))
    width = sheet.width / 4
    height = sheet.height / rows
    return [
        [
            sheet.crop((round(x * width), round(y * height),
                        round((x + 1) * width), round((y + 1) * height)))
            for x in range(4)
        ]
        for y in range(rows)
    ]


def register(cell, scale, center=None, ground=None):
    box = cell.getbbox()
    if box is None:
        raise ValueError("Empty source pose")
    left, top, right, bottom = box
    center = (left + right) / 2 if center is None else center
    ground = bottom if ground is None else ground
    sprite = cell.crop(box).resize(
        (round((right - left) * scale), round((bottom - top) * scale)),
        Image.Resampling.NEAREST,
    )
    x = FRAME // 2 + round((left - center) * scale)
    y = GROUND - sprite.height + round((bottom - ground) * scale)
    if x < 0 or y < 0 or x + sprite.width > FRAME or y + sprite.height > FRAME:
        raise ValueError("Pose exceeds its frame")
    pose = Image.new("RGBA", (FRAME, FRAME))
    pose.paste(sprite, (x, y))
    return pose


def export(name, poses):
    if len({pose.tobytes() for pose in poses}) != len(poses):
        raise ValueError(f"Duplicate frames in {name}")
    atlas = Image.new("RGBA", (FRAME * len(poses), FRAME))
    for i, pose in enumerate(poses):
        atlas.paste(pose, (i * FRAME, 0))
    atlas.save(OUTPUT / f"{name}-pixel.png", optimize=True)


near, far, roll, standing = read_rows("tangue-pixel.png", 4)
jump, greeting = read_rows("tangue-pixel-gestures.png", 2)
export("run-cycle", [register(cell, 0.225, center=155, ground=281) for cell in near + far])
export("extras", [register(cell, 0.225) for cell in roll]
       + [register(cell, 0.225, center=155) for cell in standing])
# The old animation controller expects a standing pose at index zero,
# followed by take-off, apex, unfolding and landing preparation.
export("jump", [register(standing[0], 0.225, center=155)]
       + [register(jump[i], 0.15, center=240, ground=384) for i in (0, 2, 1, 3)])
export("title-wave", [register(cell, 0.16, center=224, ground=386) for cell in greeting])
