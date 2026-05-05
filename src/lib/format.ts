const priceFormatter = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR",
});

export function formatPrice(cents: number) {
  return priceFormatter.format(cents / 100);
}

const dateFormatter = new Intl.DateTimeFormat("pt-PT", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateFormatter.format(date);
}

export function formatDateRange(
  from: string | Date,
  to: string | Date | null | undefined,
) {
  if (!to) return formatDate(from);
  return `${formatDate(from)} – ${formatDate(to)}`;
}
