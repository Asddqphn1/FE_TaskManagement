import { cn } from "../../lib/utils";

// Principle: Contrast & Consistency (Visual status indicator)
export const Badge = ({ status }) => {
  const styles = {
    "To Do": "bg-slate-100 text-slate-700 border-slate-200",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
    Done: "bg-green-50 text-green-700 border-green-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none",
        styles[status] || styles["To Do"]
      )}
    >
      {status}
    </span>
  );
};
