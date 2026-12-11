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
      "Embedded analytics case study for a multi-tenant health tech reporting platform. The delivery covered six reports across 50+ client organizations.",
    thesis:
      "A governed embedded analytics layer for clinic reporting, designed around reusable Power BI models, performance tuning, and automated delivery workflows.",
    role: "End-to-end Power BI delivery, semantic model design, DAX optimization, and workspace deployment automation.",
    executiveQuestion:
      "How can clinic-level reporting stay consistent across tenants while keeping latency low enough for operational decisions?",
    architecture:
      "Power BI Import and DirectQuery semantic models sit on client data sources, with Azure DevOps, PowerShell, and the Power BI REST API automating delivery across client workspaces. A Fabric telemetry pipeline monitors report latency, usage, and operational issues.",
    outcome:
      "The platform delivered six embedded reports across 50+ client organizations, reducing DirectQuery report load and query time from up to 12 seconds to around 1-3 seconds.",
    evidence: [
      { label: "Reports", value: "6", note: "Embedded Power BI reports delivered" },
      { label: "Organizations", value: "50+", note: "Client organizations served" },
      {
        label: "Load and query time",
        value: "1–3 sec",
        note: "Approximate DirectQuery report load and query time after tuning. Previously up to 12 seconds.",
      },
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
          "Client organizations needed embedded analytics that could deliver consistent reporting and responsive performance across multiple workspaces.",
      },
      {
        title: "Approach",
        body:
          "Designed semantic models and reports, optimized DAX and DirectQuery performance, then automated multi-client deployment with Azure DevOps, PowerShell, and the Power BI REST API.",
      },
      {
        title: "Outcome",
        body:
          "Delivered six reports for 50+ client organizations, reduced load and query time to around 1-3 seconds, and standardized 15+ KPIs across client databases.",
      },
    ],
  },
  "powerbi-admin-monitoring": {
    slug: "powerbi-admin-monitoring",
    overview:
      "Monitoring proof of concept for Power BI report latency, usage, and operational issues.",
    thesis:
      "A Fabric-based telemetry pipeline that turns operational signals into Power BI monitoring dashboards.",
    role: "Telemetry pipeline design, notebook and Dataflow implementation, and Power BI monitoring dashboard delivery.",
    executiveQuestion:
      "How can report latency, usage, and operational issues be made visible for ongoing embedded analytics delivery?",
    architecture:
      "Fabric notebooks and Dataflow combine Power BI REST API and Azure Analytics logs into telemetry that powers monitoring dashboards.",
    outcome:
      "The proof of concept created a reusable view of report latency, usage, and operational issues.",
    evidence: [
      { label: "Telemetry", value: "Operational", note: "Latency, usage, and issue signals" },
      { label: "Platform", value: "Fabric", note: "Notebooks and Dataflow" },
      { label: "Sources", value: "API + logs", note: "Power BI REST API and Azure Analytics logs" }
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
          "Embedded analytics delivery needed a clear way to monitor report performance, usage, and operational issues.",
      },
      {
        title: "Approach",
        body:
          "Built a Fabric telemetry pipeline with notebooks, Dataflow, the Power BI REST API, and Azure Analytics logs.",
      },
      {
        title: "Outcome",
        body:
          "The proof of concept provided monitoring dashboards for report latency, usage, and operational issue review.",
      },
    ],
  },
  "fashion-retail-analytics": {
    slug: "fashion-retail-analytics",
    overview:
      "Retail analytics platform case study for a legacy-to-cloud migration, including dbt test review, Dagster monitoring, and Snowflake reconciliation.",
    thesis:
      "A retail analytics migration effort that validated a cloud warehouse foundation and modeled sales KPIs for Power BI.",
    role: "dbt test review, Dagster pipeline monitoring, Snowflake data reconciliation, and Power BI dashboard delivery.",
    executiveQuestion:
      "How can sales reporting remain trusted while legacy data is cleaned, migrated, validated, and remodeled for cloud analytics?",
    architecture:
      "dbt tests and Dagster runs support the Snowflake migration, with SQL reconciliation across 40+ tables and Power BI dashboards for sales KPI reporting.",
    outcome:
      "The project validated a cloud warehouse migration by reconciling 40+ Snowflake tables, monitoring pipelines, and supporting enterprise retail reporting.",
    evidence: [
      { label: "Warehouse", value: "Snowflake", note: "Legacy-to-cloud migration target" },
      { label: "Reconciliation", value: "40+ tables", note: "Validated with SQL" },
      { label: "Validation", value: "dbt + Dagster", note: "Tests and pipeline monitoring" }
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
          "The migration needed trusted data validation before sales KPIs could be relied on for enterprise retail reporting.",
      },
      {
        title: "Approach",
        body:
          "Reviewed dbt tests, monitored Dagster runs, reconciled Snowflake tables with SQL, and supported Power BI dashboard delivery.",
      },
      {
        title: "Outcome",
        body:
          "Validated 40+ Snowflake tables and improved confidence in migrated datasets and sales KPI reporting.",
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
      "The system maintained 97%-103% headcount accuracy and contributed to a 10%-15% improvement in staffing efficiency.",
    evidence: [
      { label: "Accuracy", value: "97%-103%", note: "Headcount accuracy range" },
      { label: "Efficiency", value: "10%-15%", note: "Capacity planning improvement" },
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
};
