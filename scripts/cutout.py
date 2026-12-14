"""Cut the partners out of their photo backgrounds with rembg (run once; outputs are committed)."""
import sys
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

root = Path(__file__).resolve().parent.parent
session = new_session(sys.argv[1] if len(sys.argv) > 1 else "birefnet-portrait")
for name, src in [("darsh", "DARSH.jpeg"), ("ayush", "AYUSH.png")]:
    img = Image.open(root / "PHOTOS" / src).convert("RGB")
    out = remove(img, session=session, post_process_mask=True)
    out.save(root / "PHOTOS" / "cutout" / f"{name}.png")
    print(name, out.size)
