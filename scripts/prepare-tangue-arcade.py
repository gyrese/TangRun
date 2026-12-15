"""Pack the arcade tangue artwork into transparent 64 × 64 game frames."""
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "source"
OUTPUT = ROOT / "public" / "assets" / "tangue"
FRAME_SIZE = 64
BASELINE = 62


def read_grid(name, rows, bottom=None):
    with Image.open(SOURCE / name) as source:
        sheet = source.convert("RGBA")
    sheet.putalpha(sheet.getchannel("A").point(lambda value: 255 if value >= 200 else 0))
    row_height = sheet.height / rows
    column_width = sheet.width / 4
    frames = []
    for row in range(rows):
        for column in range(4):
            frame = sheet.crop((
                round(column * column_width), round(row * row_height),
                round((column + 1) * column_width), bottom or round((row + 1) * row_height),
            ))
            box = frame.getbbox()
            if box is None:
                raise ValueError(f"Empty sprite in {name}, row {row + 1}, column {column + 1}")
            frames.append((frame.crop(box), box))
    return frames


def pack(name, frames, scale, ground_lines=None):
    atlas = Image.new("RGBA", (FRAME_SIZE * len(frames), FRAME_SIZE))
    for index, (frame, box) in enumerate(frames):
        size = (round(frame.width * scale), round(frame.height * scale))
        sprite = frame.resize(size, Image.Resampling.NEAREST)
        x = (FRAME_SIZE - sprite.width) // 2
        lift = round((ground_lines[index] - box[3]) * scale) if ground_lines else 0
        y = BASELINE - sprite.height - lift
        if not (0 <= x and x + sprite.width <= FRAME_SIZE and 0 <= y):
            raise ValueError(f"Sprite {index} does not fit in {name}")
        atlas.paste(sprite, (index * FRAME_SIZE + x, y))
    return atlas


poses = read_grid("tangue-arcade.png", 4)
# The transparent jump sheet includes a stray mark below the sprite row.
jumps = read_grid("tangue-arcade-jump.png", 1, bottom=580)
pack("run cycle", poses[:8], 0.22, [287] * 4 + [283] * 4).save(
    OUTPUT / "run-cycle-arcade.png", optimize=True,
)
pack("extras", poses[8:], 0.22).save(OUTPUT / "extras-arcade.png", optimize=True)

# Frame zero is the standing pose used when the game first creates the sprite.
jump_atlas = Image.new("RGBA", (FRAME_SIZE * 5, FRAME_SIZE))
jump_atlas.paste(pack("standing pose", [poses[12]], 0.22), (0, 0))
jump_atlas.paste(pack("jump", jumps, 0.145, [530] * 4), (FRAME_SIZE, 0))
jump_atlas.save(OUTPUT / "jump-arcade.png", optimize=True)
