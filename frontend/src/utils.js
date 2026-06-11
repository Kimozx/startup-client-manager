// Turns a status like "In progress" into a CSS class suffix like "in-progress"
export function badgeClass(status) {
  return "badge badge-" + String(status).toLowerCase().replace(/\s+/g, "-");
}

export function formatCurrency(value) {
  const num = Number(value) || 0;
  return num.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export function formatDate(value) {
  if (!value) return "-";
  return value;
}
