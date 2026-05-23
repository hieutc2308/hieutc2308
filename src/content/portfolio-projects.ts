export type ProjectDocument = {
  label: string;
  type: string;
  href?: string;
  note?: string;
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
};
