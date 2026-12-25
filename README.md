# GenIR Explorer

[**Try the live demo**](https://mikelmh025.github.io/Minghao-web-page/labs/genir-explorer/) · [Download ZIP](https://github.com/mikelmh025/genir-explorer/archive/refs/heads/main.zip)

Does a more convincing picture always retrieve the right photograph? Replay three runs from [GenIR](https://visual-generative-ir.github.io/), inspect the recorded feedback and see the nearest matches from a small gallery.

Open [index.html](index.html) in a modern browser. Keep all files together. The demo works offline without a server, GPU, API key or package installation.

## Three things to try

| Replay | Inspect |
| --- | --- |
| Giraffes | Compare the necks and heads in rounds 0 and 10. The target stays at rank 1 while the scene changes. |
| Suitcase | Step from round 0 to 1, then jump to 6. The search initially favors another cat, recovers, then slips again. |
| Railway | Select round 2 and compare the two higher-ranked train photos with the target. |

Use the image strip or slider to change rounds. **Feedback** shows the model comparison that informed the current query, starting in round 1. The generated comparisons can contain factual mistakes. Click a picture to inspect it at a larger size. Each round’s position in the rank strip is also clickable.

## What the numbers mean

The public dialogues contain images, captions and comparisons. This viewer adds a separate retrieval experiment. For each generated frame, it ranks 13 original photos by cosine similarity between normalized 512-dimensional features from ImageNet ResNet-18. All 429 similarities are stored locally, rounded to six decimals. The gallery intentionally includes several cats, trains and giraffes. It is small and hand-picked, so its ranks cannot be compared to the published full-corpus metrics. No benchmark scores are inferred from these examples.

## Open a local replay

Select **Import replay**. Drop one JSON file together with its images, or choose one sample folder with the layout below. A JSON file alone gives a text-only replay.

```text
image_000000560752/
  dialogue.json
  original.jpg
  generated_images/
    generated_0.jpg
    generated_1.jpg
```

The [example JSON](example.json) is a two-round excerpt. Select it alongside [the target](assets/560752.jpg), [round 0](assets/560752-0.jpg) and [round 1](assets/560752-1.jpg) to see the images.

- Each entry in `rounds` has a unique integer `round` from 0 to 100. Supported fields include `caption`, `comparison`, `generated_image_path` and optional 1-based `rank`. `original_image_path` is the top-level target path.
- Images resolve only against selected files by basename, with nested GenIR names as fallbacks. The browser never requests URLs supplied in the JSON. Use distinct names for JPEG, PNG or WebP files up to 16 MiB, and JSON up to 2 MiB.
- Gaps between rounds appear explicitly. Missing photos and absent rank data stay empty. The importer runs no encoder. It cannot know how many trailing rounds were intended.
- Imported data lives in this tab until replaced or closed. No files are uploaded.

## Reproducibility

Run the dependency-free checks with Node 18 or newer.

```sh
node --test test.cjs
```

To recompute and verify all similarities on CPU, run `python verify_scores.py` with PyTorch, torchvision and Pillow installed. Tested with torch 2.2.2 and torchvision 0.17.2. This optional script uses the official `ResNet18_Weights.IMAGENET1K_V1` transforms and weights. It downloads weights on first use if absent. The browser never runs it.

## Sources and credits

Diji Yang, Minghao Liu, Chung-Hsiang Lo, Yi Zhang and James Davis. [GenIR: Generative Visual Feedback for Mental Image Retrieval](https://arxiv.org/abs/2506.06220), NeurIPS 2025. [Research code](https://github.com/mikelmh025/generative_ir).

The bundled generated JPEGs and dialogue fields come from [dyang39/GenIR, revision 255d7154](https://huggingface.co/datasets/dyang39/GenIR/tree/255d7154f0728c18227289ab6e5e6bed4e9bc438). The dataset card lists MIT. See [data credits](CREDITS.md) for individual sources and the separate photo licenses.

## Citation

```bibtex
@inproceedings{yang2025genir,
 author = {Yang, Diji and Liu, Minghao and Lo, Chung-Hsiang and Zhang, Yi and Davis, James},
 booktitle = {Advances in Neural Information Processing Systems},
 doi = {10.52202/085713-4579},
 editor = {D. Belgrave and C. Zhang and H. Lin and R. Pascanu and P. Koniusz and M. Ghassemi and N. Chen},
 pages = {137210--137239},
 publisher = {Curran Associates, Inc.},
 title = {{GenIR}: Generative Visual Feedback for Mental Image Retrieval},
 url = {https://proceedings.neurips.cc/paper_files/paper/2025/file/c87da7d6ba0fb37236df181db9c2b8ff-Paper-Conference.pdf},
 volume = {38, Main Conference},
 year = {2025}
}
```

## License

Original code is available under the [MIT License](LICENSE). The dialogue, generated frames and gallery photos retain their separate terms. See the [dataset notice](GENIR-DATA.txt) and [image credits](CREDITS.md).
