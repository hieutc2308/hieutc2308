export type ProjectDocument = {
  label: string;
  type: string;
  href?: string;
  note?: string;
};

type CaseStudyVisual =
  | {
      kind: "split-bar";
      label: string;
      totalLabel: string;
      values: { label: string; value: number; display: string; tone: "blue" | "zinc" }[];
      note: string;
    }
  | {
      kind: "comparison";
      label: string;
      items: { label: string; value: number; display: string }[];
      note: string;
    }
  | {
      kind: "confusion-matrix";
      labels: { negative: string; positive: string };
      values: [[number, number], [number, number]];
      note: string;
    }
  | {
      kind: "ranked-list";
      label: string;
      items: string[];
      note: string;
    }
  | {
      kind: "finding-grid";
      label: string;
      findings: { label: string; value: string; detail: string }[];
      note: string;
    };

type CaseStudySection = {
  id: string;
  eyebrow?: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  visual?: CaseStudyVisual;
};

type RichCaseStudy = {
  badge: string;
  disclosure: string;
  implementationUrl?: string;
  profile: { label: string; value: string }[];
  sections: CaseStudySection[];
  limitations: string[];
};

export type PortfolioProject = {
  slug: string;
  overview: string;
  thesis: string;
  role: string;
  executiveQuestion: string;
  architecture: string;
  outcome: string;
  evidence: {
    label: string;
    value: string;
    note?: string;
  }[];
  repoUrl?: string;
  folderPath: string;
  documents: ProjectDocument[];
  sections: {
    title: string;
    body: string;
  }[];
  caseStudy?: RichCaseStudy;
};

export const portfolioProjects: Record<string, PortfolioProject> = {
  "healthtech-clinic-analytics": {
    slug: "healthtech-clinic-analytics",
    overview:
      "Embedded analytics case study for a multi-tenant health tech reporting platform. Use this page to collect architecture notes, dashboard screenshots, data model decisions, and delivery evidence.",
    thesis:
      "A governed embedded analytics layer for clinic reporting, designed around reusable Power BI models and automated delivery workflows.",
    role: "BI model design, dashboard delivery, DAX optimization, and workspace automation support.",
    executiveQuestion:
      "How can clinic-level reporting stay consistent across tenants while keeping latency low enough for operational decisions?",
    architecture:
      "Power BI semantic models sit on curated transformations, with DirectQuery paths for near real-time reporting and Azure DevOps plus PowerShell automation for workspace delivery and refresh monitoring.",
    outcome:
      "The platform supported multi-tenant reporting with governed models, optimized DAX, and near real-time latency for clinic analytics.",
    evidence: [
      { label: "Delivery model", value: "Multi-tenant", note: "Built for multiple client workspaces" },
      { label: "Latency target", value: "Near real-time", note: "DirectQuery integrated with Spark" },
      { label: "Governance", value: "Automated", note: "Workspace creation and refresh alerting" }
    ],
    folderPath: "content/projects/healthtech-clinic-analytics",
    documents: [
      {
        label: "Project workspace",
        type: "Folder",
        note: "Use this repo folder for briefs, exported visuals, diagrams, and implementation notes.",
      },
      {
        label: "Repository link",
        type: "Repo",
        note: "Add the source or sanitized reference repository URL when available.",
      },
      {
        label: "Case study draft",
        type: "Document",
        note: "Draft the narrative in the project workspace before promoting final content here.",
      },
    ],
    sections: [
      {
        title: "Context",
        body:
          "Summarize the business problem, user groups, source systems, reporting cadence, and constraints around embedded Power BI delivery.",
      },
      {
        title: "Approach",
        body:
          "Document the semantic model, DirectQuery or import decisions, dbt transformations, deployment workflow, and governance controls.",
      },
      {
        title: "Outcome",
        body:
          "Capture measurable improvements such as reduced latency, workspace automation, dashboard adoption, performance gains, and stakeholder impact.",
      },
    ],
  },
  "powerbi-admin-monitoring": {
    slug: "powerbi-admin-monitoring",
    overview:
      "Governance and usage monitoring case study for Power BI administration. Use this page to organize telemetry design, Fabric pipeline notes, and dashboard evidence.",
    thesis:
      "A historical governance layer for Power BI administration, extending default workspace views with durable telemetry and audit analytics.",
    role: "Pipeline design, Fabric lakehouse setup, notebook transformation, and Power BI monitoring dashboard delivery.",
    executiveQuestion:
      "How can admins see workspace and user activity trends over time instead of relying on short-lived operational views?",
    architecture:
      "Admin API telemetry is captured into Fabric storage, transformed with Fabric notebooks and Dataflow Gen 2, and modeled for daily user activity, workspace metrics, and audit-log review.",
    outcome:
      "The monitoring model created historical visibility into usage and governance patterns for Power BI administration.",
    evidence: [
      { label: "Telemetry", value: "Historical", note: "Admin API activity retained for trend analysis" },
      { label: "Platform", value: "Fabric", note: "Notebook, Dataflow, and Lakehouse pipeline" },
      { label: "Coverage", value: "Workspace + user", note: "Activity and workspace-level metrics" }
    ],
    folderPath: "content/projects/powerbi-admin-monitoring",
    documents: [
      {
        label: "Project workspace",
        type: "Folder",
        note: "Store Fabric notes, data model sketches, screenshots, and API references here.",
      },
      {
        label: "Repository link",
        type: "Repo",
        note: "Add the repo URL or sanitized notebook export when ready.",
      },
      {
        label: "Admin API notes",
        type: "Document",
        note: "Track endpoint usage, refresh cadence, and governance metrics.",
      },
    ],
    sections: [
      {
        title: "Context",
        body:
          "Explain the admin visibility gap, historical logging need, and target governance questions for workspace and user activity.",
      },
      {
        title: "Approach",
        body:
          "Describe the Fabric pipeline, lakehouse storage, notebook transformations, and Power BI model used to analyze audit activity.",
      },
      {
        title: "Outcome",
        body:
          "Add examples of improved monitoring, historical trend analysis, faster audits, and reduced manual admin checks.",
      },
    ],
  },
  "fashion-retail-analytics": {
    slug: "fashion-retail-analytics",
    overview:
      "Retail analytics platform case study for a legacy-to-cloud migration. Use this page for migration notes, dashboard screenshots, and modeling decisions.",
    thesis:
      "A retail analytics migration effort that moved reporting toward a cloud warehouse foundation and modeled executive sales KPIs for Power BI.",
    role: "Data cleaning, dbt transformation support, Dagster validation, star-schema modeling, and Power BI dashboard delivery.",
    executiveQuestion:
      "How can sales reporting remain trusted while legacy data is cleaned, migrated, validated, and remodeled for cloud analytics?",
    architecture:
      "dbt transformations and Dagster checks support the Snowflake migration, with star-schema modeling and Power BI dashboards layered on top for sales KPI reporting.",
    outcome:
      "The platform supported cloud reporting reliability through migration validation, modeled sales KPIs, and refresh automation.",
    evidence: [
      { label: "Warehouse", value: "Snowflake", note: "Legacy-to-cloud migration target" },
      { label: "Validation", value: "Dagster", note: "Pipeline monitoring and migrated dataset checks" },
      { label: "Reporting", value: "Power BI", note: "Sales KPI dashboards" }
    ],
    folderPath: "content/projects/fashion-retail-analytics",
    documents: [
      {
        label: "Project workspace",
        type: "Folder",
        note: "Keep migration notes, metric definitions, and dashboard exports here.",
      },
      {
        label: "Repository link",
        type: "Repo",
        note: "Add a source, demo, or sanitized transformation repository URL when available.",
      },
      {
        label: "Metric catalog",
        type: "Document",
        note: "Track sales, inventory, refresh, and executive KPI definitions.",
      },
    ],
    sections: [
      {
        title: "Context",
        body:
          "Summarize the retailer's migration goals, legacy data quality issues, and reporting expectations across sales stakeholders.",
      },
      {
        title: "Approach",
        body:
          "Document dbt transformations, Snowflake modeling, Dagster validation, Power BI semantic models, and refresh automation.",
      },
      {
        title: "Outcome",
        body:
          "Capture performance improvements, reporting reliability, stakeholder adoption, and migration quality checks.",
      },
    ],
  },
  "bpo-workforce-analytics": {
    slug: "bpo-workforce-analytics",
    overview:
      "Workforce analytics case study for headcount, attendance, compliance, and performance monitoring in a BPO environment.",
    thesis:
      "An operational workforce analytics system for headcount accuracy, capacity planning, and service-level decision support.",
    role: "Data modeling, SQL Server pipeline design, Power BI dashboard delivery, and workforce KPI validation.",
    executiveQuestion:
      "How can staffing decisions rely on consistent headcount, attendance, compliance, and performance metrics?",
    architecture:
      "SQL Server sources and Excel inputs are modeled into Power BI measures and dashboards covering workforce headcount, attendance, compliance, and performance monitoring.",
    outcome:
      "The system maintained 97%–103% headcount accuracy and contributed to a 10–15% improvement in staffing efficiency.",
    evidence: [
      { label: "Accuracy", value: "97%–103%", note: "Headcount accuracy range" },
      { label: "Efficiency", value: "10–15%", note: "Capacity planning improvement" },
      { label: "Domain", value: "BPO workforce", note: "Headcount, attendance, compliance, and performance KPIs" }
    ],
    folderPath: "content/projects/bpo-workforce-analytics",
    documents: [
      {
        label: "Project workspace",
        type: "Folder",
        note: "Store capacity planning notes, dashboard screenshots, and KPI definitions here.",
      },
      {
        label: "Repository link",
        type: "Repo",
        note: "Add a private or sanitized repository reference when available.",
      },
      {
        label: "Planning artifacts",
        type: "Document",
        note: "Collect headcount logic, staffing rules, and SLA calculation notes.",
      },
    ],
    sections: [
      {
        title: "Context",
        body:
          "Explain the operational reporting problem, staffing decisions supported, and accuracy requirements for workforce planning.",
      },
      {
        title: "Approach",
        body:
          "Describe the data model, SQL Server sources, Excel inputs, Power BI measures, and validation routines.",
      },
      {
        title: "Outcome",
        body:
          "Add staffing efficiency improvements, headcount accuracy, compliance visibility, and reporting cycle reductions.",
      },
    ],
  },
  "employee-turnover-analysis": {
    slug: "employee-turnover-analysis",
    overview:
      "Predictive analytics case study for employee turnover drivers, exploratory analysis, model design, and visualization.",
    thesis:
      "A people analytics project that used exploratory analysis, sentiment analysis, and modeling to identify turnover drivers.",
    role: "Data cleaning, exploratory analysis, sentiment analysis, regression modeling, and Tableau visualization.",
    executiveQuestion:
      "Which signals best explain employee resignation risk, and how can those drivers be communicated for action?",
    architecture:
      "Python, Pandas, and Matplotlib support cleaning and exploratory analysis, with sentiment analysis and a regression model feeding Tableau visual storytelling.",
    outcome:
      "The analysis identified primary turnover drivers and produced a predictive model with 82% accuracy.",
    evidence: [
      { label: "Records", value: "5,000", note: "Turnover records analyzed" },
      { label: "Accuracy", value: "82%", note: "Regression model prediction accuracy" },
      { label: "Output", value: "Tableau", note: "Visualized key findings" }
    ],
    folderPath: "content/projects/employee-turnover-analysis",
    documents: [
      {
        label: "Project workspace",
        type: "Folder",
        note: "Store notebook exports, chart images, and model notes here.",
      },
      {
        label: "Repository link",
        type: "Repo",
        note: "Add a notebook, demo repository, or sanitized analysis link when ready.",
      },
      {
        label: "Model notes",
        type: "Document",
        note: "Capture features, assumptions, validation results, and limitations.",
      },
    ],
    sections: [
      {
        title: "Context",
        body:
          "Summarize the turnover problem, dataset shape, business questions, and expected decision support.",
      },
      {
        title: "Approach",
        body:
          "Document cleaning steps, EDA, sentiment analysis, model selection, validation, and Tableau reporting.",
      },
      {
        title: "Outcome",
        body:
          "Add driver insights, model performance, recommended actions, and dashboard examples.",
      },
    ],
  },
  "tiktok-content-moderation-ml": {
    slug: "tiktok-content-moderation-ml",
    overview:
      "A guided Google Advanced Data Analytics capstone that evaluates how exploratory analysis and machine learning could prioritize reported TikTok videos for moderation review.",
    thesis:
      "A claim-versus-opinion classification simulation that treats recall as the key moderation-prioritization metric while keeping human review in the decision loop.",
    role:
      "Individual capstone delivery: data inspection, exploratory analysis, feature preparation, model comparison, evaluation, and stakeholder-ready communication.",
    executiveQuestion:
      "How can a moderation team prioritize reported videos that are more likely to contain a claim without replacing policy review by human moderators?",
    architecture:
      "A Python workflow prepared the synthetic dataset, split it into train, validation, and test sets, and compared Random Forest with XGBoost. The champion was selected by claim recall, then evaluated once on the held-out test set.",
    outcome:
      "Random Forest was selected as the champion with 0.995 claim recall; it made five errors across the 3,817-record test holdout.",
    evidence: [
      { label: "Dataset", value: "19,382", note: "Synthetic published-video records" },
      { label: "Claim recall", value: "0.995", note: "Champion Random Forest model" },
      { label: "Test errors", value: "5 / 3,817", note: "Held-out evaluation set" },
    ],
    folderPath: "content/projects/tiktok-content-moderation-ml",
    documents: [],
    sections: [],
    caseStudy: {
      badge: "Capstone simulation",
      disclosure: "Guided coursework using a synthetic TikTok dataset - not a production deployment or direct client engagement.",
      implementationUrl: "https://github.com/hieutc2308/portfolio-projects/tree/main/tiktok-content-moderation-ml",
      profile: [
        { label: "Programme", value: "Google Advanced Data Analytics" },
        { label: "Period", value: "Oct–Dec 2024" },
        { label: "Method", value: "EDA · hypothesis testing · ML evaluation" },
        { label: "Dataset", value: "Synthetic · 19,382 videos · 12 columns" },
      ],
      sections: [
        {
          id: "problem",
          eyebrow: "01 - Problem framing",
          title: "Prioritize review without automating moderation decisions.",
          paragraphs: [
            "Reported videos create a review backlog that cannot be handled entirely by human moderators. The exercise asked whether a model could identify videos that present claims, so those reports could be reviewed earlier.",
            "The classification target is claim versus opinion. It is not a judgement of truthfulness, policy violation, or user intent; human moderation remains the final decision-maker.",
          ],
        },
        {
          id: "dataset",
          eyebrow: "02 - Dataset audit",
          title: "The labeled target was nearly balanced before modeling.",
          paragraphs: [
            "The dataset contains 19,382 synthetic published-video records across 12 fields. A claim is unsourced or unverified information; an opinion is a personal or group belief. That distinction is the model target, not a judgement of truthfulness or policy compliance.",
            "The inputs cover transcript text, video duration, verification and author status, plus five engagement measures. Only 19,084 rows had a claim-status label, so missingness in the target and engagement fields was treated as a modeling consideration rather than silently discarded.",
          ],
          visual: {
            kind: "split-bar",
            label: "Labeled video mix",
            totalLabel: "19,084 labeled videos",
            values: [
              { label: "Claims", value: 9608, display: "9,608 · 50.3%", tone: "blue" },
              { label: "Opinions", value: 9476, display: "9,476 · 49.7%", tone: "zinc" },
            ],
            note: "298 records had no claim-status label and were excluded from supervised evaluation.",
          },
        },
        {
          id: "eda",
          eyebrow: "03 - EDA",
          title: "The audit surfaced data-quality, distribution, and modeling constraints.",
          paragraphs: [
            "Missing values appeared across seven fields. The target remained close to balanced after inspection, so class rebalancing was not the primary modeling lever.",
            "Boxplots and histograms showed that every engagement count was heavily right-skewed. Video duration was the exception: it was uniformly distributed from five to 60 seconds. The audit combined text, duration, categorical account status, and behavioral signals - not views alone.",
          ],
          visual: {
            kind: "finding-grid",
            label: "EDA evidence",
            findings: [
              { label: "Data quality", value: "7 fields", detail: "contained missing values; 298 rows without a claim label were excluded from supervised evaluation" },
              { label: "Target balance", value: "50.3% / 49.7%", detail: "claims versus opinions in the labeled dataset" },
              { label: "Distribution", value: "Right-skewed", detail: "views, likes, and comments concentrated at the low end for opinion videos" },
            ],
            note: "The EDA guided feature preparation and model evaluation rather than treating the dataset as complete or normally distributed.",
          },
        },
        {
          id: "distribution",
          eyebrow: "04 - Distributions & outliers",
          title: "High-engagement records were rare, but meaningful - not data errors.",
          paragraphs: [
            "More than half of videos had fewer than 100,000 views; most had fewer than 100 comments, 10,000 shares, and 500 downloads. The long upper tails match the expected viral-content pattern, so they were retained rather than removed.",
            "An IQR-based audit quantified the tail across each engagement measure. This matters because an apparently exceptional classifier can simply be exploiting an extreme, synthetic engagement split.",
          ],
          visual: {
            kind: "finding-grid",
            label: "IQR outlier audit",
            findings: [
              { label: "Views", value: "2,343", detail: "records above median + 1.5 × IQR" },
              { label: "Likes", value: "3,468", detail: "records above median + 1.5 × IQR" },
              { label: "Other engagement", value: "3,732–3,882", detail: "shares, downloads, and comments respectively" },
            ],
            note: "The notebook contains the full boxplot and histogram set for duration, views, likes, comments, shares, and downloads.",
          },
        },
        {
          id: "segments",
          eyebrow: "05 - Audience segments",
          title: "Account status added context to the engagement pattern.",
          paragraphs: [
            "Verified accounts were much less common, but were more likely to post opinions. In contrast, claim videos had a larger share of authors under review or banned; those non-active authors also had substantially higher median views than active authors.",
            "The target classes were nearly balanced, yet total video views were dominated by claims. The segmentation checks therefore supported account-status features while making clear that engagement was the dominant signal.",
          ],
          visual: {
            kind: "finding-grid",
            label: "Segmentation findings",
            findings: [
              { label: "Verification", value: "Opinion-skewed", detail: "verified users were fewer but more likely to post opinions" },
              { label: "Author status", value: "Claims elevated", detail: "claim authors were more often under review or banned" },
              { label: "Total views", value: "Claim-dominated", detail: "despite the near-even class mix" },
            ],
            note: "The notebook preserves the verification, author-status, median-view, and total-view charts behind these findings.",
          },
        },
        {
          id: "engagement-gap",
          eyebrow: "06 - Engagement signal",
          title: "Mean and median views both separated the two classes by about 101×.",
          paragraphs: [
            "Claims averaged 501,029 views with a median of 501,555. Opinions averaged 4,956 views with a median of 4,953. Because both statistics show the same scale of gap, the finding is not explained only by a small number of viral videos.",
            "This separation informed the tree-based approach, but it also became a central deployment caveat: engagement may be unstable or unavailable when a report first arrives.",
          ],
          visual: {
            kind: "comparison",
            label: "Median video views",
            items: [
              { label: "Claims", value: 501555, display: "501,555" },
              { label: "Opinions", value: 4953, display: "4,953" },
            ],
            note: "Claims received about 101× the median views of opinions in this synthetic sample.",
          },
        },
        {
          id: "engagement-map",
          eyebrow: "07 - Scatterplot evidence",
          title: "Views and likes formed a visibly separated engagement map.",
          paragraphs: [
            "The full and opinion-only view-versus-like scatterplots show opinions concentrated at the low-engagement end, while claims extend across the high-engagement range. No opinion video in this synthetic sample exceeded 10,000 views.",
            "That separation explains both the strong classifier and the core risk: a model may learn downstream engagement patterns rather than the semantic content of a claim.",
          ],
          visual: {
            kind: "finding-grid",
            label: "Scatterplot reading",
            findings: [
              { label: "Opinion cluster", value: "Low engagement", detail: "views and likes concentrate near the origin" },
              { label: "Claim range", value: "Higher engagement", detail: "the class occupies the upper range of both axes" },
              { label: "Deployment risk", value: "Timing", detail: "engagement may not exist when a report first arrives" },
            ],
            note: "The raw scatterplots and their reproducible code are available in the linked notebook.",
          },
        },
        {
          id: "feature-preparation",
          eyebrow: "08 - Feature preparation",
          title: "The workflow combined metadata with a compact text representation.",
          paragraphs: [
            "Complete cases were used for supervised modeling; identifier columns were removed, transcript length was added, and account categories were one-hot encoded. The transcript itself was represented with 15 English 2–3 gram features.",
            "This makes the model input legible without exposing notebook implementation detail: structured video and account context flows alongside a small text signal into two tree-based classifiers.",
          ],
          visual: {
            kind: "ranked-list",
            label: "Feature pipeline",
            items: ["Structured metadata and engagement measures", "Transcript length and 2–3 gram features", "One-hot account-status categories", "Random Forest and XGBoost comparison"],
            note: "Data-cleaning, encoding, vectorization, and parameter-grid code stays in the notebook.",
          },
        },
        {
          id: "modeling",
          eyebrow: "09 - Model selection",
          title: "Recall determined the champion model.",
          paragraphs: [
            "The workflow used a 60/20/20 train-validation-test split. Both candidates were tuned with five-fold cross-validation on the training data, compared on the validation set, and evaluated only once on the untouched test holdout.",
            "Because a missed claim could delay moderation prioritization, claim recall was the deciding metric. Random Forest made 10 validation errors versus 26 for XGBoost and was selected as champion.",
          ],
        },
        {
          id: "results",
          eyebrow: "10 - Holdout result",
          title: "The selected model made five test-set errors.",
          paragraphs: [
            "On the final 3,817-record holdout, Random Forest achieved 0.995 recall for claims. The result is strong in this simulation, but should not be interpreted as a production-performance guarantee.",
          ],
          visual: {
            kind: "confusion-matrix",
            labels: { negative: "Opinion", positive: "Claim" },
            values: [[1926, 2], [3, 1886]],
            note: "Rows are actual labels and columns are model predictions. The three false negatives are the principal moderation-prioritization risk.",
          },
        },
        {
          id: "signals",
          eyebrow: "11 - Interpretation",
          title: "The champion relied primarily on engagement signals.",
          paragraphs: [
            "Feature importance concentrated around video views, likes, shares, downloads, and comments. This aligned with the exploratory findings rather than indicating that the model understood claim semantics from content alone.",
          ],
          visual: {
            kind: "ranked-list",
            label: "Highest-ranked predictive signals",
            items: ["Video view count", "Video like count", "Video share count", "Video download count", "Video comment count"],
            note: "The course source provides a ranked feature-importance chart, not auditable exact weights; the portfolio therefore presents only the verified ranking.",
          },
        },
        {
          id: "productionisation",
          eyebrow: "12 - Productionisation",
          title: "A useful triage prototype still needs operational evidence.",
          paragraphs: [
            "Before deployment, the model would need evaluation across additional cohorts and time-based holdouts, with monitoring for engagement-distribution drift and false negatives. Its near-perfect synthetic result is a reason to validate more rigorously, not to automate enforcement.",
            "Two useful next features are a video's report count and an author's historical report volume - signals that may help prioritize a review queue without treating engagement as the sole proxy for risk.",
          ],
        },
      ],
      limitations: [
        "The dataset is synthetic, and its near-perfect engagement separation is unlikely to transfer directly to a live moderation environment.",
        "Engagement metrics can change after publication and may not exist early enough to support immediate report triage.",
        "A claim label is not a policy-violation or misinformation label; policy review and human moderation remain required.",
        "A production evaluation would add time-based holdouts, drift monitoring, false-negative monitoring, and report-history features.",
      ],
    },
  },
};
