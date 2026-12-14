---
date: "2024-05-12T00:00:00Z"
external_link: ""
image:
  caption: Healthcare dashboard mockup
  focal_point: Smart
links:
- icon: github
  icon_pack: fab
  name: Repo
  url: https://github.com/cpyang123/SanAssist
summary: A healthcare data dashboard integrated with a fine-tuned LLM-powered chatbot, enabling dynamic querying, interactive visualizations, and scalable cloud deployment.
tags:
- Healthcare
- LLM
- Data Engineering
- Dashboard
- AWS
- Docker
- CI/CD
title: "SanAssist: LLM-Powered Healthcare Data Dashboard"
# url_code: "https://github.com/cpyang123/SanAssist"
# url_pdf: ""
# url_slides: ""
# url_video: "SanAssist Demo"
---

SanAssist is an innovative web application that empowers healthcare professionals with seamless data analysis and natural language querying. The platform combines interactive dashboards built with the Squirrels library and a fine-tuned GPT-2 model (via LoRA) to deliver context-aware insights from patient datasets.  

The system includes a complete ETL pipeline (Databricks + Pandas) for data ingestion, transformation, and storage, connected to a lightweight Python microservice. Healthcare professionals can upload datasets, explore interactive charts and tables, and query the integrated chatbot for insights like *“Which patients are at the highest risk for sepsis?”*.  

SanAssist is fully containerized with Docker, deployed on AWS Elastic Container Registry (ECR) and App Runner, and automated via GitHub Actions CI/CD pipelines. Load tests with 10,000 concurrent users confirmed scalability, with peak throughput of 602 RPS. The fine-tuned model achieved a perplexity score of **3.32**, outperforming general-purpose medical LLMs such as Med-PaLM in domain-specific accuracy.  

With a robust data pipeline, secure deployment, and intuitive interface, SanAssist demonstrates how LLMs can transform healthcare analytics, bridging the gap between raw data and actionable clinical insights.

---

