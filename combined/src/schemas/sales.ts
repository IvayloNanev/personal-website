import type { Drawing } from "./types";

// Sales Report Assistant, drawn from IvayloNanev/sales-coordinator-project (main, December 2026).

export const salesFlow: Drawing = {
  id: "sales-flow",
  plate: "tav. I · files in, one report out",
  kind: "flow",
  construction: [[10, 190, 790, 190], [480, 10, 480, 460]],
  steps: ["files", "parse", "merge", "validate", "valid", "invalid", "duplicates", "report", "print"],
  nodes: [
    // source: sales-coordinator-project/lib/sales.js:15-17 (maxFiles 20, 25 MB, 100_000 rows), :376-380 formats
    { id: "files", label: "Files", x: 14, y: 30, w: 156, shape: "plate", cols: ["csv tsv psv xlsx json pdf", "20 files · 25 MB", "100k rows"],
      caption: "stores' files, read in the browser. The data never leaves it." },
    // source: sales-coordinator-project/lib/sales.js:264 parseCsvText, :359 file dispatch by extension
    { id: "parse", label: "Parse", x: 200, y: 46, w: 92, cols: ["per file"],
      caption: "each file is read into rows; unreadable files are reported, not skipped silently." },
    // source: sales-coordinator-project/app/page.jsx:47 (parsed.flatMap((file) => file.records))
    { id: "merge", label: "Merge", x: 326, y: 46, w: 92, cols: ["one list"],
      caption: "rows from every file go into one list before they are checked, so duplicates across files are found." },
    // source: sales-coordinator-project/lib/sales.js:397 validateRecords, :435-436 date, :449 quantity, :450 revenue, :461 discount warning
    { id: "validate", label: "Validate", x: 490, y: 20, w: 262, h: 150, shape: "sieve", cols: ["date: YYYY-MM-DD or MM/DD/YYYY", "quantity > 0, whole", "revenue ≥ 0", "discount 0–1 (else a warning)"],
      caption: "every row passes through the same rules. A bad discount is only a warning; a bad date, quantity or revenue rejects the row." },
    { id: "valid", label: "valid", x: 470, y: 236, w: 92, shape: "bin", caption: "rows that passed, used for the report." },
    // source: sales-coordinator-project/app/components/ValidationResults.jsx (each invalid row listed with file, row, order, issue)
    { id: "invalid", label: "invalid", x: 590, y: 236, w: 92, shape: "bin", caption: "rejected rows, listed for the person with file, row and reason. Nothing is fixed silently." },
    // source: sales-coordinator-project/lib/sales.js:478-479 ("first valid occurrence kept")
    { id: "duplicates", label: "duplicates", x: 704, y: 236, w: 86, shape: "bin", caption: "repeated rows or line items: the first valid one is kept." },
    // source: sales-coordinator-project/lib/sales.js:668 calculateReport, :706 discountImpact, :718 averageOrderValue,
    // :814 flagUnderperformers, :864 previousPeriod, :890 performanceChange
    { id: "report", label: "Report", x: 190, y: 250, w: 230, cols: ["totals", "average order value", "discounted vs not", "underperformers", "period comparison"],
      caption: "totals, average order value, discounted against full-price sales, underperformers and the change from the previous period." },
    // source: sales-coordinator-project/app/components/ReportDashboard.jsx:627 (window.print(), "Print / Save PDF")
    { id: "print", label: "Print / PDF", x: 20, y: 270, w: 120, cols: ["browser print"],
      caption: "the report prints, or saves as PDF, from the browser." },
  ],
  edges: [
    { from: "files", to: "parse", kind: "flow" },
    { from: "parse", to: "merge", kind: "flow" },
    { from: "merge", to: "validate", kind: "flow" },
    { from: "validate", to: "valid", kind: "flow", pts: [[530, 196]] },
    { from: "validate", to: "invalid", kind: "flow" },
    { from: "validate", to: "duplicates", kind: "flow", pts: [[720, 196]] },
    { from: "valid", to: "report", kind: "flow" },
    { from: "report", to: "print", kind: "flow" },
  ],
  notes: [
    { x: 636, y: 298, text: "reported, not fixed", for: "invalid", anchor: "middle" },
    { x: 747, y: 298, text: "first kept", for: "duplicates", anchor: "middle" },
    // source: sales-coordinator-project/sales_data_manager.py:11 (class SalesDataManager, pandas); scripts/validate_sales_data_manager.py
    { x: 20, y: 440, text: "pandas twin: sales_data_manager.py" },
    // source: sales-coordinator-project/README.md:5 ("processed only in browser memory")
    { x: 14, y: 150, text: "processed only in browser memory" },
  ],
};
