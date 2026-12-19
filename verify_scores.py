"""Optional CPU check of every saved demonstration score using torchvision."""
import json
from pathlib import Path

import torch
from PIL import Image
from torch.nn.functional import normalize
from torchvision.models import ResNet18_Weights, resnet18


ROOT = Path(__file__).resolve().parent


def main():
    raw = (ROOT / "samples.js").read_text(encoding="utf-8").strip()
    data = json.loads(raw.removeprefix("const GenIRData = ").removesuffix(";"))

    weights = ResNet18_Weights.IMAGENET1K_V1
    model = resnet18(weights=weights).eval()
    model.fc = torch.nn.Identity()
    preprocess = weights.transforms()

    @torch.inference_mode()
    def encode(rows):
        tensors = []
        for row in rows:
            with Image.open(ROOT / row["file"]) as image:
                tensors.append(preprocess(image.convert("RGB")))
        return normalize(model(torch.stack(tensors)))

    ids = list(data["gallery"])
    gallery = encode(data["gallery"].values())
    for sample in data["cases"]:
        scores = encode(sample["rounds"]) @ gallery.T
        expected = torch.tensor([
            [row["scores"][id_] for id_ in ids] for row in sample["rounds"]
        ])
        torch.testing.assert_close(scores, expected, rtol=0, atol=1e-5)
        print(sample["name"], scores.numel(), "scores verified")


if __name__ == "__main__":
    main()
