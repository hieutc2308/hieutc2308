# Content curation

## Reviewed source material

- Main Notion page: TikTok - Moderations support
- Linked pages: Data Dictionary, Meeting note, and executive summaries for steps 2–6
- One synthetic CSV dataset attachment
- Inline course visuals, including class balance, EDA distributions, validation/test confusion matrices, and feature importance

## Published evidence

- Dataset: Notion's data dictionary states 19,383 rows; the published CSV parses to 19,382 records, 12 columns, and 19,084 labeled videos. The portfolio uses the parsed CSV count.
- Labeled mix: 9,608 claims and 9,476 opinions
- Median views: 501,555 for claims and 4,953 for opinions
- Validation errors: 10 for Random Forest and 26 for XGBoost
- Random Forest test confusion matrix: 1,926 / 2 / 3 / 1,886
- Claim recall: 0.995
- Highest-ranked signals: views, likes, shares, downloads, and comments

## Omitted material

- PACE prompts, course personas, boilerplate notebook code, and repeated executive summaries
- The verified-status hypothesis test and logistic-regression exercise, which do not answer the final claim-classification question
- Raw screenshots: the published case study uses accessible native visuals instead
- Raw CSV: synthetic but not needed by a portfolio visitor
