const CATEGORY_DEPARTMENT_MAP = {
  Electricity: "Electricity",
  Water: "Water",
  Road: "Road",
  "Garbage/Sanitation": "Garbage/Sanitation",
  Streetlight: "Streetlight",
};

const DEFAULT_SLA_HOURS = {
  Electricity: 24,
  Water: 48,
  Road: 168, // 7 days
  "Garbage/Sanitation": 24,
  Streetlight: 72,
};

const CATEGORIES = Object.keys(CATEGORY_DEPARTMENT_MAP);
const DEPARTMENTS = Object.values(CATEGORY_DEPARTMENT_MAP);
const STATUSES = ["Open", "In Progress", "Resolved", "Overdue"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

module.exports = {
  CATEGORY_DEPARTMENT_MAP,
  DEFAULT_SLA_HOURS,
  CATEGORIES,
  DEPARTMENTS,
  STATUSES,
  PRIORITIES,
};
