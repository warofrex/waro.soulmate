from PIL import Image
from pathlib import Path

folder = Path("images")
output = folder / "thumbnails"
output.mkdir(exist_ok=True)

for file in folder.iterdir():
    if file.suffix.lower() in [".png", ".jpg", ".jpeg", ".webp"]:
        with Image.open(file) as img:
            width, height = img.size

            img = img.resize(
                (max(1, width // 2), max(1, height // 2)),
                Image.Resampling.LANCZOS
            )

            img.save(output / (file.stem + ".webp"), quality=85)

            print(f"Gotowe: {file.name}")