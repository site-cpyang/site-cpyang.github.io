/* Everything the site says lives in this file. After editing it, run `npm run build` (or `node src/build.js`)
   and commit the regenerated pages.

   - Text may contain simple HTML: <b>, <i>, <a href="...">.
   - Links to this site are written from the site root, without a leading slash: "publications/#progress",
     "uploads/CV_20261216.pdf", "assets/logos/yale.png". The build rewrites them for each page.
   - Dates are "YYYY-MM", or "YYYY" when the month doesn't matter. An `end` of null means "now". */
export default {
  name: "Chao Péter Yang",
  url: "https://site-cpyang.github.io/",
  role: "Machine Learning Researcher",
  location: "New Haven, CT, United States",
  email: "chaopeter.yang@gmail.com",
  photo: "assets/portrait.jpg",
  cv: "uploads/CV_20261216.pdf",
  github: "https://github.com/cpyang123",
  linkedin: "https://www.linkedin.com/in/chao-peter-yang/",

  // Search engines and link previews show this under the name
  description: "Chao Péter Yang is a machine learning researcher working on LLM alignment, agentic systems, and structure-aware generative modeling, and a Research M.S. student in Computer Science at Yale University.",

  // The lines under the name on the home page
  headline: [
    'Research M.S. student in Computer Science, <a href="https://cpsc.yale.edu/">Yale University</a>',
    'Advised by Prof.\u00a0Rex Ying and Prof.\u00a0Arman Cohan',
    'Member of the <a href="https://graph-and-geometric-learning.github.io/people">Graph and Geometric Learning Lab</a>',
    'Also with the <a href="https://users.cs.duke.edu/~cynthia/lab.html">Duke Interpretable Machine Learning Lab</a>'
  ],

  // Current and past institutions, for search engines (structured data on the home page)
  affiliation: { name: "Yale University", url: "https://www.yale.edu/" },
  alumniOf: [{ name: "Duke University", url: "https://duke.edu/" }, { name: "University of Michigan", url: "https://umich.edu/" }],

  statement: "My research focuses on LLM alignment, agentic systems, and structure-aware generative modeling. I build preference-aligned language models, reliable <span class='nw'>multi-agent</span> systems, and symbolic music generation models, and aim to bridge theory and practice to create both scientific and real-world impact.",

  bio: [
    "Chao Péter Yang is a machine learning researcher working on LLM alignment, agentic systems, and structure-aware generative modeling. He is a Research M.S. student in Computer Science at Yale University, advised by <b>Prof.\u00a0Rex Ying</b> and <b>Prof.\u00a0Arman Cohan</b>, and holds an M.S. in Data Science from Duke University, where he was advised by <b>Prof.\u00a0Cynthia Rudin</b>, <b>Prof.\u00a0Stephen Ni-Hahn</b>, and <b>Prof.\u00a0Brandon Fain</b>. He is a first author at <b>NeurIPS 2025</b> for ProGress, a structured symbolic music generator combining discrete diffusion with hierarchical music analysis, and at <b>NeurIPS 2026</b> for Getting Motif-ated, which composes from injected motif prompts. His recent work audits and mitigates sycophancy and agreement bias in preference-aligned language models.",
    "Previously, he was a Data Scientist Intern at <b>Amazon Robotics</b>, where he built an AI agent for warehouse root-cause investigation, and spent three years deploying production ML in financial analytics at Curinos, Inc., most recently as a Senior Data Science Analyst. He graduated with Highest Honors in Data Science from the University of Michigan and has served as a reviewer for NeurIPS, KDD, and ACM FAccT."
  ],

  interests: [
    "LLM Alignment (DPO / RLHF)",
    "Sycophancy & Agreement Bias",
    "Agentic & Multi-Agent Systems",
    "AI Agent Safety",
    "Structure-Aware Generative Modeling",
    "Symbolic Music Generation",
    "Graph Neural Networks",
    "Interpretable Machine Learning"
  ],

  // Research threads; each paper has one. They become the filters on the Publications page.
  themes: {
    align: "LLM alignment",
    agents: "Agentic systems",
    music: "Structured generation"
  },

  /* News, newest first: concrete milestones only (acceptances, awards, positions). Preprints, reviewing and
     teaching live on the Publications and Experience pages. The home page shows the first `newsShown` items and
     puts any others behind a button. An item with an `end` date shows as a span of years, e.g. 2021–2024. */
  newsShown: 9,
  news: [
    { date: "2026-12", text: '<a href="publications/#stepsafe">StepSafe</a> accepted to ICLR 2027.' },
    { date: "2026-09", text: "Started the Research M.S. in Computer Science at Yale, advised by Prof.\u00a0Rex Ying and Prof.\u00a0Arman Cohan, on a full scholarship and stipend." },
    { date: "2026", text: '<a href="publications/#motifated"><i>Getting Motif-ated</i></a> accepted to the NeurIPS 2026 Creative AI Track.' },
    { date: "2025-12", text: '<a href="projects/#clearpath">ClearPath Agent</a> received Duke’s Outstanding Capstone Award, one of two projects selected.' },
    { date: "2025", text: '<a href="publications/#progress">ProGress</a> (co-first author) accepted to the NeurIPS 2025 Creative AI Track.' },
    { date: "2025-05", text: 'Joined <a href="experience/#amazon">Amazon Robotics</a> as a Data Scientist Intern and built an AI agent that cut average warehouse troubleshooting time from several days to 2.5 minutes.' },
    { date: "2025-05", text: "Received the Dean’s Research Award at Duke." },
    { date: "2021-08", end: "2024-06", text: 'Data Science Analyst at <a href="experience/#curinos">Curinos, Inc.</a>, promoted to Senior Data Science Analyst; built <span class="nw">price-elasticity</span> models for major US banks.' },
    { date: "2021-05", text: 'Graduated with Highest Honors in Data Science and Mathematics from the <a class="nw" href="education/#umich">University of Michigan</a>.' }
  ],

  /* Publications. `selected: true` puts a paper on the home page, in the order listed here.
     `arxiv` adds PDF and arXiv links and a BibTeX entry. `tldr` is one sentence taken from the abstract.
     `status` is one of: Accepted, Under review, In preparation, Thesis. */
  publications: [
    {
      id: "dont-blame", selected: true,
      title: "Don’t Blame the Preferences: Examining the Emergence of Sycophancy in LLM Training",
      authors: ["Chao Péter Yang", "Catherine Zehr", "Pranav Bijith", "Brandon Fain"],
      venue: "FAccT 2027",
      venueLong: "arXiv preprint arXiv:2611.10045. Submitted to the ACM Conference on Fairness, Accountability, and Transparency (FAccT 2027)",
      status: "Under review",
      year: 2026, date: "2026-11",
      theme: "align",
      arxiv: "2611.10045",
      links: [],
      tldr: "We find that sycophancy is largely established by the end of supervised fine-tuning (SFT), rather than introduced by preference alignment.",
      abstract: "AI sycophancy, the tendency of large language models (LLMs) to flatter users and affirm their beliefs, can undermine accuracy and contribute to misinformation, dependence, and overconfidence. Although prior work has benchmarked sycophancy in released models and proposed mitigations, its origins during training remain poorly understood. Preference alignment methods such as RLHF and DPO are often blamed, but their effects are rarely compared with earlier training stages. We investigate sycophancy across the training pipelines of three model families and three benchmarks. We find that sycophancy is largely established by the end of supervised fine-tuning (SFT), rather than introduced by preference alignment. Across all nine model benchmark combinations, SFT checkpoints attain at least 92% of preference aligned models' sycophancy scores and at least 85% of final models' scores; on average, they are about as sycophantic as final models. Preference alignment increases sycophancy in only four of nine cases, by an average of 4.2 percentage points when it does. To probe the underlying causes, we isolate model representations associated with sycophancy using mechanistic interpretability and measure their activation on training datasets from each stage. SFT datasets show roughly the same average activation as other training data but contribute substantially more examples, and the highest-scoring individual datasets all come from SFT. Our findings suggest that addressing sycophancy requires interventions throughout the training pipeline, particularly in data selection and augmentation for pre-training and SFT."
    },
    {
      id: "motifated", selected: true,
      title: "Getting Motif-ated: Controllable AI Compositions from Injected Motif Prompts",
      authors: ["Chao Péter Yang", "Cynthia Rudin", "Yue Jiang", "Simon Mak", "Stephen Ni-Hahn"],
      venue: "NeurIPS 2026",
      venueLong: "Proceedings of the 40th Conference on Neural Information Processing Systems (NeurIPS 2026), Creative AI Track",
      status: "Accepted",
      year: 2026, date: "2026-05",
      theme: "music",
      arxiv: "2609.32788",
      links: [{ label: "Samples", url: "https://motigen-site.github.io/" }],
      tldr: "We therefore present MotiGen, a recipe for retrofitting pretrained symbolic music models to use new instruction prompts.",
      abstract: 'Deep learning has transformed symbolic music generation by borrowing the training paradigms of large language models, with systems such as NotaGen now producing complete, stylistically convincing classical scores from a short prompt. These systems could become powerful creative partners, helping musicians generate endless possibilities. However, current systems expose almost no control handles on the music itself. In principle, control handles could be built into a foundation model trained from scratch, but this is rarely practical without massive amounts of quality annotated data and compute resources. We therefore present MotiGen, a recipe for retrofitting pretrained symbolic music models to use new instruction prompts. MotiGen injects a musical motif as a structured prompt line, reinforces it with a scalar attention bias toward the motif tokens, and learns the association with a two-phase curriculum. First, it learns from focused excerpts cropped around motif occurrences in the training data, then full scores including the motifs. Our experiments show that our model composes with the prompted motif in over 92.3% of generated pieces. Generated pieces using a variety of motifs are included in our sample site: <a href="https://motigen-site.github.io/">https://motigen-site.github.io/</a>.'
    },
    {
      id: "progress", selected: true,
      title: "ProGress: Structured Music Generation via Graph Diffusion and Hierarchical Music Analysis",
      authors: ["Stephen Ni-Hahn*", "Chao Péter Yang*", "Mingchen Ma", "Cynthia Rudin", "Simon Mak", "Yue Jiang"],
      note: "* Equal contribution",
      venue: "NeurIPS 2025",
      venueLong: "Thirty-Ninth Conference on Neural Information Processing Systems (NeurIPS 2025), Creative AI Track",
      status: "Accepted",
      year: 2025, date: "2025-09",
      theme: "music",
      arxiv: "2510.10249",
      links: [{ label: "Code", url: "https://github.com/stephenHahn88/ProGress_Supplement" }],
      tldr: "ProGress (Prolongation-enhanced DiGress) is a novel symbolic music generation framework that integrates Schenkerian analysis with discrete graph diffusion models.",
      abstract: "ProGress (Prolongation-enhanced DiGress) is a novel symbolic music generation framework that integrates Schenkerian analysis with discrete graph diffusion models. Unlike existing black-box generative systems, ProGress emphasizes musical interpretability and structural cohesion. It adapts the DiGress discrete diffusion model for symbolic phrase generation, introduces a Schenkerian-inspired phrase fusion methodology, and allows controllable generation of harmonically and melodically coherent compositions. Through blinded human subject experiments, ProGress significantly outperforms prior state-of-the-art models and even surpasses Bach chorales in enjoyability metrics, despite using orders of magnitude fewer parameters (~3M vs. 500M+)."
    },
    {
      id: "stepsafe", selected: true,
      title: "StepSafe: Learning Timely Intervention with Context-Aware Safety Reasoning",
      authors: ["Siyi Gu", "Kunhan Gao", "Chao Péter Yang", "Sukanta Ganguly", "Rex Ying", "Arman Cohan"],
      venue: "ICLR 2027",
      venueLong: "The Fifteenth International Conference on Learning Representations (ICLR 2027)",
      status: "Accepted",
      year: 2026, date: "2026-10",
      theme: "agents",
      arxiv: "2610.20960",
      links: [],
      tldr: "We propose Adaptive Stage-Aligned Policy Optimization (ASPO): a training framework for step-level timely intervention.",
      abstract: "Safety in agentic systems is inherently sequential: whether an action is safe depends on prior actions, tool outputs, information disclosures, and interactions among agents. Recent work has shifted agent safety guardrails from post-hoc trajectory-level assessment toward step-level action diagnosis and proactive risk prediction, yet existing training objectives provide limited supervision for how step evidence accumulates over time and when it becomes sufficient to justify intervention. We propose Adaptive Stage-Aligned Policy Optimization (ASPO): a training framework for step-level timely intervention. Pre-fix level stage alignment allows crediting each decision at its own step: it compares each response with the other responses sampled at the same prefix and rewards the action that fits the stage, continuing before the risk is visible, asking while clarification can still avert harm, and stopping before harm is irreversible. Adaptive feedback self-distillation further credits the reasoning behind each decision, with the model itself as a teacher that sees the step annotations on intervention steps and rules mined from its own false alarms on safe steps. Its training data carry a violation taxonomy and an intervention window at every step and are extended through self-evolving multi-agent red-teaming. Finally we present StepSafe, a step-level reasoning guardrail with timely intervention, that achieves the state-of-the-art performance among open-source guardrails across five agent-safety benchmarks on safety-utility pareto curve with Youden's <i>J</i> of 53.0 (4B) against 46.2."
    },
    {
      id: "fincom",
      title: "FinCom: A Financial Multi-Agent Demo with Disagree-or-Commit Deliberation",
      authors: ["Chao Péter Yang", "Zixiao Tan", "Kaisen Yao", "Ziyu Zhou", "Eleanor Jiang", "Michael Wu"],
      venue: "TMLR",
      venueLong: "arXiv preprint arXiv:2606.00939. Submitted to Transactions on Machine Learning Research (TMLR)",
      status: "Under review",
      year: 2026, date: "2026-05",
      theme: "agents",
      arxiv: "2606.00939",
      links: [],
      tldr: "We introduce FinCom (Financial Committee), a governed multi-agent framework and interactive system that operationalizes the Disagree-or-Commit (DoC) protocol to embed structured dissent into financial AI committees.",
      abstract: "Multi-agent systems powered by large language models (LLMs) are increasingly used for financial analysis and decision support. However, existing coordination schemes, especially those emphasizing consensus or debate, are vulnerable to sycophancy: agents conform to peer reasoning instead of evidence, leading to premature agreement and degraded outcomes. We introduce FinCom (Financial Committee), a governed multi-agent framework and interactive system that operationalizes the Disagree-or-Commit (DoC) protocol to embed structured dissent into financial AI committees. A central Supervisor orchestrates three ReAct-enabled specialist agents: Research, Quantitative, and Risk. Each agent is equipped with role-specific tools for retrieval, computation, and stress testing. During deliberation, agents must either explicitly critique or commit to their peers' reasoning before converging on a unified recommendation. Evaluated across the most recent financial agent benchmark, in addition to 90 internal handcrafted financial tasks using an LLM-as-a-Judge protocol, DoC improves reasoning accuracy and risk awareness significantly over a consensus-seeking baseline on both an in-house and external evaluation set. By reframing disagreement as a governance primitive rather than noise, FinCom offers a lightweight, prompt-only recipe for improving accountability, transparency, and epistemic robustness in agentic financial systems."
    },
    {
      id: "schenkerlink",
      title: "SchenkerLink: Human-in-the-Loop Hierarchical Music Analysis with Uncertainty-Aware Graph Link Prediction",
      authors: ["Stephen Ni-Hahn", "Jerry Zhu", "Chao Péter Yang", "Cynthia Rudin", "Simon Mak", "Yue Jiang"],
      venue: "KDD 2027",
      venueLong: "Resubmitted to the ACM SIGKDD International Conference on Knowledge Discovery and Data Mining (KDD 2027)",
      status: "Under review",
      year: 2026, date: "2026-02",
      theme: "music",
      links: [],
      tldr: "SchenkerLink is a human-in-the-loop framework for hierarchical music analysis that leverages uncertainty-aware graph link prediction to model voice-leading and prolongational structures in symbolic music.",
      abstract: "SchenkerLink is a human-in-the-loop framework for hierarchical music analysis that leverages uncertainty-aware graph link prediction to model voice-leading and prolongational structures in symbolic music. Unlike prior systems that rely on fixed heuristics or fully automated approaches, SchenkerLink combines the strengths of machine learning and expert feedback to improve interpretability and robustness in music-theoretic analysis. By incorporating uncertainty quantification into the link-prediction process, the system guides analysts toward ambiguous or structurally significant passages, making the analytical process more efficient and musically meaningful. Results demonstrate that SchenkerLink not only improves predictive performance but also supports deeper collaboration between computational models and human music theorists."
    },
    {
      id: "thesis",
      title: "The Classical-Romantic Dichotomy: A Machine Learning Approach",
      authors: ["Chao Péter Yang"],
      venue: "Honors Thesis",
      venueLong: "Honors Bachelor's Thesis, University of Michigan – Ann Arbor",
      status: "Thesis",
      year: 2021, date: "2021-04",
      theme: "music",
      links: [{ label: "PDF", url: "https://ionides.github.io/students/cpyang_honors_thesis.pdf" }],
      bibtex: "@mastersthesis{yang2021classical,\n  title  = {The Classical-Romantic Dichotomy: A Machine Learning Approach},\n  author = {Chao Peter Yang},\n  year   = 2021,\n  note   = {Available at https://ionides.github.io/students/cpyang\\_honors\\_thesis.pdf},\n  school = {University of Michigan - Ann Arbor},\n  type   = {Honors Bachelor's Thesis}\n}",
      tldr: "Using MATLAB's MIDI-Tools package, we aimed to classify between Classical and Romantic music using Support Vector Machines (SVMs) and Long Short Term Memory (LSTM) networks.",
      abstract: "Amidst the rise of audio media subscription services, the demand for automated Music Information Retrieval (MIR) and musical classification grows. Traditional methods, like the Mel-Frequency Cepstral Coefficients (MFCC), focus on low-level sound details. This study turns to Musical Instrument Digital Interface (MIDI) files to tap into mid-level musical nuances. Using MATLAB's MIDI-Tools package, we aimed to classify between Classical and Romantic music using Support Vector Machines (SVMs) and Long Short Term Memory (LSTM) networks. Despite achieving 82% accuracy with LSTM and 72% with SVM, the model's extensibility to more categories remains unproven. Incorporating advancements from Convolutional Neural Networks might enhance the model. A fusion of MIDI-based mid-level details with sound spectrum analysis and SVMs could further improve future classifiers."
    }
  ],

  service: [
    { venue: "NeurIPS", items: ["AI4Music Workshop 2025", "AI4Music Workshop 2026", "Creative AI Track 2026"] },
    { venue: "KDD", items: ["AI4Sciences Track 2026", "AI4Sciences Track 2027"] },
    { venue: "ACM FAccT", items: ["2027"] }
  ],

  // Sections of the Experience page, in order; each entry below names one as its `kind`
  experienceKinds: { research: "Research", teaching: "Teaching", industry: "Industry" },

  experience: [
    {
      kind: "research",
      id: "duke-cs", logo: "assets/logos/duke.png", org: "Duke University", unit: "Department of Computer Science", url: "https://cs.duke.edu/",
      location: "Durham, NC",
      advisors: "Prof.\u00a0Brandon Fain",
      roles: [{
        title: "Research Assistant", start: "2025-08", end: null,
        bullets: [
          "Audited <b>sycophancy at every post-training stage</b> of open-recipe LLMs (OLMo 3, Tülu 3, SmolLM3), showing it is largely introduced by SFT rather than DPO; first-author draft targeting <b>FAccT 2027</b>.",
          "Built <b>sycotrace</b>, an interpretability pipeline that extracts and steers a sycophancy direction in activation space (persona vectors, CAA) and scores training data along it; found the direction already present in a pretraining-only 3B model.",
          "Developed <b>PrefAug</b>, an audited preference-data augmentation pipeline, with controlled TRL DPO/LoRA ablations on OLMo-3 and Qwen3.5-9B; engineered the full PyTorch/SLURM stack with LLM-judge evaluation and W&amp;B logging."
        ]
      }]
    },
    {
      kind: "research",
      id: "duke-iml", logo: "assets/logos/duke.png", org: "Duke University", unit: "Interpretable Machine Learning Lab", url: "https://users.cs.duke.edu/~cynthia/",
      location: "Durham, NC",
      advisors: "Prof.\u00a0Cynthia Rudin and Prof.\u00a0Stephen Ni-Hahn",
      roles: [{
        title: "Research Assistant", start: "2024-08", end: null,
        bullets: [
          "Built <b>ProGress</b>, a structured symbolic music generator combining discrete diffusion with a knowledge-based probabilistic model; a 45-subject study beat baselines on quality with only ~3M parameters. Accepted to <b>NeurIPS 2025</b>.",
          "Implemented a custom <b>DiffPool</b> for a heterogeneous GNN used in musical analysis (PyTorch), reducing validation cross-entropy loss by 60% via architecture and hyperparameter tuning.",
          "Developed a <b>Group Relative Policy Optimization (GRPO)</b> algorithm over a Graph Neural Network to bring RLHF to automated, personalized musical analysis."
        ]
      }]
    },
    {
      kind: "research",
      id: "umich-research", logo: "assets/logos/umich.png", org: "University of Michigan – Ann Arbor", unit: "Honors research", url: "https://umich.edu/",
      location: "Ann Arbor, MI",
      advisors: "Prof.\u00a0Edward Ionides and Prof.\u00a0Daniel Forger",
      roles: [{
        title: "Honors Student Researcher", start: "2020-05", end: "2021-04",
        bullets: [
          "Researched content-based music classification with neural networks.",
          "Developed new music classification methods using MIDI and LSTM networks, reaching 82% accuracy, more than 10% above conventional ML methods.",
          "Received the <b>Highest Honors</b> distinction in Data Science, one of only two awarded in 2021."
        ]
      }]
    },
    {
      kind: "teaching",
      id: "yale-tf", logo: "assets/logos/yale.png", org: "Yale University", unit: "Department of Computer Science", url: "https://cpsc.yale.edu/",
      location: "New Haven, CT",
      instructor: "Prof.\u00a0Xiuye ‘Sue’ Chen",
      roles: [{
        title: "Head Teaching Fellow, CPSC 1710: Introduction to AI Applications", start: "2026-09", end: "2026-12", when: "Fall 2026",
        bullets: [
          "Served as Head Teaching Fellow, coordinating the teaching team and serving as the main point of contact between Prof.\u00a0Chen and the teaching staff on grading, office hours, and final exam arrangements.",
          "Held weekly office hours and supported students one on one, including students from non-CS backgrounds and the Yale School of Management, on AI concepts, homework, and final projects.",
          "Graded homework and the midterm exam, handled regrade requests and extension questions in Gradescope and Canvas, and gave written feedback on final project proposals.",
          "Managed the teaching staff project feedback tracker and recorded proposal grades for 38 of 40 final projects from the course gradebook.",
          "Coordinated final exam logistics for 7 students, including SAS accommodations, alternative exam times, and a remote final, working closely with Prof.\u00a0Chen and the teaching team.",
          "Supported final project presentations and the end-of-term showcase, including student project feedback and presentation logistics."
        ]
      }]
    },
    {
      kind: "teaching",
      id: "leetcode", logo: "assets/logos/duke.png", org: "Duke University", unit: "LeetCode Club", url: "",
      location: "Durham, NC",
      roles: [{
        title: "President", start: "2024", end: "2026",
        bullets: [
          "Coordinated weekly LeetCode sessions, planning topics, problems, and schedules for the club.",
          "Conducted presentations on algorithms, data structures, and problem-solving strategies.",
          "Helped students one on one with problem solving, debugging, and interview preparation."
        ]
      }]
    },
    {
      kind: "teaching",
      id: "capstone", logo: "assets/logos/duke.png", org: "Duke University", unit: "Capstone Project", url: "",
      location: "Durham, NC",
      roles: [{
        title: 'Team Lead, <a href="projects/#clearpath">ClearPath Agent</a>', start: "2025-08", end: "2025-12", when: "Fall 2025",
        bullets: [
          "Led a 6-member team across architecture, a 120-task evaluation, and paper authorship; awarded <b>Outstanding Capstone</b> (1 of 2).",
          "Mentored teammates on multi-agent design and evaluation, and coordinated weekly work across research, quantitative, and risk roles."
        ]
      }]
    },
    {
      kind: "industry",
      id: "amazon", logo: "assets/logos/amazon.png", org: "Amazon Robotics", unit: "Amazon.com, Inc.", url: "https://www.amazonrobotics.com",
      location: "Boston, MA",
      roles: [{
        title: "Data Scientist Intern", start: "2025-05", end: "2025-08",
        bullets: [
          "Researched and built an <b>AI agent</b> for warehouse root-cause investigation that integrates multiple data sources and MCP servers, cutting average troubleshooting time from several days to <b>2.5 minutes</b> at a <b>75% success rate</b>.",
          "Built a reusable agentic framework on <b>LangGraph</b> and <b>Amazon Bedrock</b> that standardized internal agent development and shortened the path from prototype to deployment.",
          "Engineered a production evaluation pipeline for large-scale agent benchmarking using <b>LLM-as-a-Judge</b> with Langfuse, enabling rapid, repeatable performance measurement."
        ]
      }]
    },
    {
      kind: "industry",
      id: "curinos", logo: "assets/logos/curinos.jpg", org: "Curinos, Inc.", unit: "Informa PLC subsidiary · Banking Consulting", url: "",
      location: "Chicago, IL",
      roles: [
        {
          title: "Senior Data Science Analyst, Modeling Research", start: "2023-09", end: "2024-06",
          bullets: [
            "Researched and developed novel, industry-grade <b>nonlinear elasticity models</b> for Asset–Liability Management (ALM), improving out-of-sample R² over legacy models by ≈12% across bank and credit-union portfolios.",
            "Created automated ad-hoc regression notebooks with PySpark for creating, testing, and validating models with different configurations, reducing the time to build proof-of-concept models by half."
          ]
        },
        {
          title: "Data Science Analyst II, Modeling Research", start: "2022-04", end: "2023-09",
          bullets: [
            "Led an ML-engineering team migrating the legacy modeling pipeline from Cloudera to <b>Databricks</b>, coordinating testing, promotion, and release across teams, saving <b>$100k+ annually</b> and cutting average data-processing time by <b>30%</b>; recognized at a company-wide town hall.",
            "Tuned hierarchical nonlinear price-elasticity models en masse for major US banks (10,000+ segments each), improving AIC and R² with markedly higher convergence rates.",
            "Installed and managed more than 10,000 price elasticity models per client bank to predict and optimize their deposit portfolio across a wide range of interest rates, with precise Model Risk Management documentation."
          ]
        },
        {
          title: "Data Science Analyst, Modeling Research", start: "2021-08", end: "2022-04",
          bullets: [
            "Converted the local, single-threaded legacy modeling pipeline to use SparkR and Cloudera, reducing run time for model fitting by up to 30x.",
            "Performed Exploratory Data Analysis (EDA) for client banks to tune and reconfigure their models and data segments, leading to better-performing price elasticity models in terms of MAPE, R², and rate of convergence.",
            "Set up and automated custom SQL procedures to clean, wrangle, map, and transform client data feeds for the modeling pipeline, partially eliminating the need for manual model data refreshes."
          ]
        }
      ]
    }
  ],

  // Shown at the end of the Experience page
  skills: [
    { area: "Programming", items: "Python, R, SQL, Rust, Scala, C++, JavaScript" },
    { area: "ML methods", items: "LLMs, Transformers, Diffusion, GNNs, Reinforcement Learning, RLHF, DPO, GRPO" },
    { area: "ML frameworks", items: "PyTorch, Hugging Face (Transformers, TRL, PEFT/LoRA), scikit-learn, NumPy, Pandas, PySpark" },
    { area: "Gen AI & agents", items: "LangGraph, ReAct and Multi-Agent Systems, Retrieval-Augmented Generation (RAG), Model Context Protocol (MCP), Amazon Bedrock" },
    { area: "Data & cloud", items: "Apache Spark, Databricks, AWS, PostgreSQL, MongoDB" },
    { area: "Teaching tools", items: "Canvas, Gradescope, Google Sheets, Zoom" }
  ],

  education: [
    {
      id: "yale", logo: "assets/logos/yale.png", school: "Yale University", degree: "Research M.S. in Computer Science (Thesis Track)",
      start: 2026, end: 2028, url: "https://cpsc.yale.edu/",
      advisors: "Prof.\u00a0Rex Ying and Prof.\u00a0Arman Cohan",
      honors: [{ title: "Full Scholarship + Stipend", date: "Sep 2026" }, { title: "GRE 340/340" }]
    },
    {
      id: "duke", logo: "assets/logos/duke.png", school: "Duke University", degree: "M.S. in Data Science",
      start: 2024, end: 2026, url: "https://datascience.duke.edu/",
      advisors: "Prof.\u00a0Cynthia Rudin, Prof.\u00a0Stephen Ni-Hahn, and Prof.\u00a0Brandon Fain",
      honors: [
        { title: "Outstanding Capstone Award", date: "Dec 2025", detail: "ClearPath Agent capstone selected as 1 of 2 outstanding projects for bridging industry and academia" },
        { title: "Dean's Research Award", date: "May 2025" },
        { title: "MIDS Merit Scholarship", date: "Aug 2024", detail: "70% merit scholarship, M.S. in Data Science" }
      ]
    },
    {
      id: "umich", logo: "assets/logos/umich.png", school: "University of Michigan – Ann Arbor", degree: "B.S. (Hon.) in Data Science and Mathematics, Minor in Music",
      start: 2018, end: 2021, url: "https://umich.edu/",
      advisors: "Prof.\u00a0Edward Ionides and Prof.\u00a0Daniel Forger",
      honors: [{ title: "Highest Honors in Data Science", date: "May 2021", detail: "One of two awarded in the department; University Honors (2019, 2021)" }]
    }
  ],

  certificates: [
    { title: "Generative AI with Large Language Models", org: "Coursera", logo: "assets/logos/coursera.png", date: "Jul 2023", url: "https://www.coursera.org/account/accomplishments/verify/PLCXDYMX6ZEN", course: "https://www.coursera.org/learn/generative-ai-with-llms", detail: "Gain foundational knowledge, practical skills, and a functional understanding of how generative AI works" },
    { title: "Introduction to Scala", org: "DataCamp", logo: "assets/logos/datacamp.png", date: "Nov 2022", url: "https://www.datacamp.com/statement-of-accomplishment/course/65ef6205a61d2cb3f05380a54d2f45590bea4398?raw=1" },
    { title: "Deep Learning Specialization", org: "Coursera", logo: "assets/logos/coursera.png", date: "May 2021", url: "https://www.coursera.org/account/accomplishments/certificate/5UMX54DWMZCU" },
    { title: "Share Data Through the Art of Visualization", org: "Coursera", logo: "assets/logos/coursera.png", date: "May 2021", url: "https://www.coursera.org/account/accomplishments/certificate/6JD2JQX25DPC" }
  ],

  projects: [
    {
      id: "clearpath",
      title: "ClearPath Agent", subtitle: "Multi-Agent Investment Committee",
      date: "Dec 2025",
      award: "Outstanding Capstone (1 of 2)",
      image: "assets/clearpath.png",
      summary: "A multi-agent system that replicates human investment committees with a Supervisor coordinating Research, Quant, and Risk agents via ReAct, improving reasoning accuracy and risk awareness by up to +16% over consensus baselines.",
      details: [
        "ClearPath Agent is a multi-agent system designed to replicate the deliberation of a human investment committee. A Supervisor agent coordinates specialized Research, Quant, and Risk agents through ReAct-style reasoning, so that each recommendation is grounded in evidence, quantitative analysis, and an explicit risk assessment rather than a single model's opinion.",
        "Across a 120-task evaluation, the committee structure improved reasoning accuracy and risk awareness by up to <b>+16%</b> over consensus baselines. The project was built as my Duke M.S. capstone in Fall 2025, where I led a 6-member team across system architecture, the evaluation suite, and paper authorship. It was awarded <b>Outstanding Capstone</b> (1 of 2) for bridging industry and academia, and the coordination protocol was developed further in the FinCom paper."
      ],
      tags: ["Multi-Agent Systems", "LLM", "ReAct", "Finance", "Evaluation"],
      links: [{ label: "Website", url: "https://www.clearpathcapstone.com/" }]
    },
    {
      id: "sanassist",
      title: "SanAssist", subtitle: "LLM-Powered Healthcare Data Dashboard",
      date: "May 2024",
      summary: "A healthcare data dashboard integrated with a fine-tuned LLM-powered chatbot, enabling dynamic querying, interactive visualizations, and scalable cloud deployment.",
      details: [
        "SanAssist is an innovative web application that empowers healthcare professionals with seamless data analysis and natural language querying. The platform combines interactive dashboards built with the Squirrels library and a fine-tuned GPT-2 model (via LoRA) to deliver context-aware insights from patient datasets.",
        "The system includes a complete ETL pipeline (Databricks + Pandas) for data ingestion, transformation, and storage, connected to a lightweight Python microservice. Healthcare professionals can upload datasets, explore interactive charts and tables, and query the integrated chatbot for insights like <i>“Which patients are at the highest risk for sepsis?”</i>.",
        "SanAssist is fully containerized with Docker, deployed on AWS Elastic Container Registry (ECR) and App Runner, and automated via GitHub Actions CI/CD pipelines. Load tests with 10,000 concurrent users confirmed scalability, with peak throughput of 602 RPS. The fine-tuned model achieved a perplexity score of <b>3.32</b>, outperforming general-purpose medical LLMs such as Med-PaLM in domain-specific accuracy.",
        "With a robust data pipeline, secure deployment, and intuitive interface, SanAssist demonstrates how LLMs can transform healthcare analytics, bridging the gap between raw data and actionable clinical insights."
      ],
      tags: ["Healthcare", "LLM", "Data Engineering", "Dashboard", "AWS", "Docker", "CI/CD"],
      links: [{ label: "Repo", url: "https://github.com/cpyang123/SanAssist" }]
    },
    {
      id: "profmatch",
      title: "Duke ProfMatch", subtitle: "AI-Powered Research Collaboration Tool",
      date: "Feb 2024",
      summary: "An AI-powered platform that helps Duke students find professors whose research aligns with their interests, using natural language queries and graph-based exploration.",
      details: [
        "Duke ProfMatch is an AI-powered platform designed to connect students with professors whose research aligns with their interests. Inspired by the difficulty students face in identifying potential collaborators, the tool uses natural language queries to return curated lists of professors along with details on their research, publications, and contact information.",
        "Built with Graph Retrieval-Augmented Generation (Graph RAG), Neo4j, and OpenAI models, ProfMatch features a visual graph of Duke's academic network, allowing users to explore connections across departments, schools, and research areas. The system was created by transforming Scholars@Duke data into a graph database, integrating prompt-engineered retrieval pipelines, and deploying a Streamlit frontend.",
        "ProfMatch makes academic networking more accessible and engaging, with future plans to expand to other universities and add advanced features such as keyword alerts, collaboration suggestions, and improved AI-driven matching."
      ],
      tags: ["Graph RAG", "Academic Networking", "Neo4j", "OpenAI", "Streamlit", "LLM"],
      links: [{ label: "Repo", url: "https://github.com/cpyang123/duke-hackathon-2024-v2" }]
    },
    {
      id: "muscribe",
      title: "Muscribe", subtitle: "Transcribing Music to Scores",
      date: "Jul 2023",
      summary: "A research project into developing a model that can create scores from pieces of music.",
      details: ["The Muscribe research project is a joint effort between me and Yifan Zhao, PhD candidate at UIUC, to create a model that is capable of transcribing pieces of music to musical scores."],
      tags: ["Deep Learning"],
      links: [{ label: "Repo", url: "https://github.com/ViSonic-NN/muscribe" }]
    },
    {
      id: "squirrels",
      title: "Squirrels API", subtitle: "Use Case Development and Documentation",
      date: "Apr 2023",
      summary: "Developing use cases and documentation for the Squirrels API.",
      details: [],
      tags: ["API"],
      links: [
        { label: "Docs", url: "https://squirrels-nest.github.io/squirrels-docs/" },
        { label: "Repo", url: "https://github.com/orgs/squirrels-nest/repositories" },
        { label: "YouTube", url: "https://www.youtube.com/@Squirrels-hk7rj" }
      ]
    },
    {
      id: "houseprice",
      title: "California House Price Prediction", subtitle: "Kaggle data",
      date: "Apr 2023",
      summary: "Performed EDA and a simple XGBoost model to predict house prices in California in a single Jupyter notebook: a simple data project to showcase how I'd approach a relatively straightforward modeling task.",
      details: [],
      tags: ["EDA", "XGBoost"],
      links: [{ label: "Repo", url: "https://github.com/cpyang123/house-price-pred" }]
    }
  ],

  /* Hobbies page. While `underConstruction` is true, a banner under the title says the page is still being built.
     Each group gets a margin label; each item a name and an optional note (HTML allowed).
     STARTER, taken from the hobbies, awards and activities listed in older CVs. */
  hobbies: {
    underConstruction: true,
    groups: [
      { label: "Arts", items: [
        { name: "Violin", note: "Gold medalist, Rados Dezső Violin Competition. Kroó György Community Orchestra, 2015–2018; volunteer with the Budapest Festival Orchestra, 2017." },
        { name: "Calligraphy" }
      ] },
      { label: "Sports", items: [
        { name: "Tennis", note: "High-school varsity: doubles gold at the Danube Valley Athletic Conference and doubles silver at CEESA. UMich Club Tennis, 2019–2020." },
        { name: "Fencing" },
        { name: "Badminton" }
      ] }
    ]
  },

  contactNote: "Feel free to leave me a message and I'll get back to you as soon as possible!",
  license: { label: "CC BY-NC-ND 4.0", url: "https://creativecommons.org/licenses/by-nc-nd/4.0/" },

  // Old addresses from the previous (Hugo) site that should keep working: old path -> new location
  redirects: {
    "publication/": "publications/",
    "publication/agreement-bias/": "publications/#dont-blame",
    "publication/progress/": "publications/#progress",
    "publication/motifated/": "publications/#motifated",
    "publication/fincom/": "publications/#fincom",
    "publication/schenkerlink/": "publications/#schenkerlink",
    "publication/journal-article/": "publications/#thesis",
    "project/": "projects/",
    "project/clearpath/": "projects/#clearpath",
    "project/sanassist/": "projects/#sanassist",
    "project/profmatch/": "projects/#profmatch",
    "project/example/": "projects/#muscribe",
    "project/external-project/": "projects/#squirrels",
    "project/eda-project/": "projects/#houseprice"
  }
};
