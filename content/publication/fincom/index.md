---
abstract: >
  Multi-agent systems powered by large language models (LLMs) are increasingly used
  for financial analysis and decision support. However, existing coordination schemes,
  especially those emphasizing consensus or debate, are vulnerable to sycophancy:
  agents conform to peer reasoning instead of evidence, leading to premature agreement
  and degraded outcomes. We introduce FinCom (Financial Committee), a governed
  multi-agent framework and interactive system that operationalizes the
  Disagree-or-Commit (DoC) protocol to embed structured dissent into financial AI
  committees. A central Supervisor orchestrates three ReAct-enabled specialist agents:
  Research, Quantitative, and Risk. Each agent is equipped with role-specific tools for
  retrieval, computation, and stress testing. During deliberation, agents must either
  explicitly critique or commit to their peers' reasoning before converging on a
  unified recommendation. Evaluated across the most recent financial agent benchmark,
  in addition to 90 internal handcrafted financial tasks using an LLM-as-a-Judge
  protocol, DoC improves reasoning accuracy and risk awareness significantly over a
  consensus-seeking baseline on both an in-house and external evaluation set. By
  reframing disagreement as a governance primitive rather than noise, FinCom offers a
  lightweight, prompt-only recipe for improving accountability, transparency, and
  epistemic robustness in agentic financial systems.
authors:
- admin
- Zixiao Tan
- Kaisen Yao
- Ziyu Zhou
- Eleanor Jiang
- Michael Wu
date: "2026-05-31T00:00:00Z"
doi: ""
featured: false
publication: '*arXiv preprint arXiv:2606.00939. Submitted to Transactions on Machine Learning Research (TMLR)*'
publication_short: "arXiv 2026 · TMLR (under review)"
publication_types:
- "3"   # preprint
publishDate: "2026-05-31T00:00:00Z"
summary: >
  A governed multi-agent framework that embeds structured dissent into financial AI
  committees via the Disagree-or-Commit protocol, improving reasoning accuracy and
  risk awareness over consensus-seeking baselines. Submitted to TMLR.
tags:
- Multi-Agent Systems
- LLM Agents
- Finance
- Agentic AI
- Sycophancy
title: "FinCom: A Financial Multi-Agent Demo with Disagree-or-Commit Deliberation"
url_code: ""
url_dataset: ""
url_pdf: "https://arxiv.org/pdf/2606.00939"
url_poster: ""
url_project: ""
url_slides: ""
url_source: "https://arxiv.org/abs/2606.00939"
url_video: ""
---
