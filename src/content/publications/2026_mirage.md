---
title: "MIRAGE: Unlocking Proactive Video Understanding from Image Streams"
paperurl: "https://arxiv.org/abs/2612.11602"
code: "https://github.com/kyutai-labs/mirage"
demo: "https://mirage.kyutai.org/"
project: "https://kyutai.org/blog/2026-12-08-mirage/"
year: 2026
date: 2026-12-07
selected: true
teaser: "thumbs/papers/mirage.webp"
authors: 'Moritz Böhle*, Hedi Ben Younes*, Hala Chafik, <span class="first_author">Amélie Royer</span>'
venue: "arXiv preprint"
short: "arXiv"
---

A streaming video assistant has to know when to speak and remember what it saw, without its memory growing with every frame. MIRAGE tackles the first with two synthetic data pipelines: one turns image-text datasets into image streams with exact reply times, the other writes multi-turn dialogues over full-length real videos. It tackles the second by converting existing vision-language models to cross-attention, so frames are attended one at a time and never stored in the KV cache.
