---
abstract: >
  Large language models frequently agree with user claims regardless of their
  truth, a failure mode known as agreement bias or sycophancy. This work constructs
  contradictory-knowledge prompt triads, sets of prompts that assert, deny, or stay
  neutral on the same fact, and uses them both to measure agreement bias and to
  build reinforcement-training signals that reward truth-consistent responses over
  user-consistent ones. Building on an audit of open-recipe post-training pipelines
  (OLMo 3, Tülu 3, SmolLM3), we show that much of the bias is introduced during SFT
  rather than DPO and that targeted preference training can reduce it without
  degrading helpfulness.
authors:
- admin
date: "2026-09-01T00:00:00Z"
doi: ""
featured: false
publication: '*In preparation for the ACM Conference on Fairness, Accountability, and Transparency (FAccT)*'
publication_short: "ACM FAccT (in preparation)"
publication_types:
- "3"   # preprint / working paper
publishDate: "2026-09-01T00:00:00Z"
summary: >
  Measures and mitigates sycophancy in LLMs using contradictory-knowledge prompt
  triads and reinforcement training, building on a post-training-stage audit of
  open-recipe models. In preparation for ACM FAccT.
tags:
- LLM Alignment
- Sycophancy
- RLHF
- DPO
- Interpretability
title: "Mitigating Agreement Bias in LLMs via Contradictory-Knowledge Prompt Triads and Reinforcement Training"
url_code: ""
url_dataset: ""
url_pdf: ""
url_poster: ""
url_project: ""
url_slides: ""
url_source: ""
url_video: ""
---
