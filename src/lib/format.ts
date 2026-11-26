const timeFormat = new Intl.DateTimeFormat("th-TH", {
  hour: "2-digit",
  minute: "2-digit",
});
const fullFormat = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "medium",
  timeStyle: "short",
});
const dayFormat = new Intl.DateTimeFormat("th-TH", { dateStyle: "full" });

export const formatTime = (iso: string) => timeFormat.format(new Date(iso));
export const formatDateTime = (iso: string) => fullFormat.format(new Date(iso));

export function formatDay(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(date, today)) return "วันนี้";
  if (isSameDay(date, yesterday)) return "เมื่อวาน";
  return dayFormat.format(date);
}

export function isSameDay(a: Date | string, b: Date | string): boolean {
  const x = new Date(a);
  const y = new Date(b);
  return (
    x.getFullYear() === y.getFullYear() &&
    x.getMonth() === y.getMonth() &&
    x.getDate() === y.getDate()
  );
}

/** ตัวอักษรแรกของชื่อ (รองรับภาษาไทย/emoji ที่เป็นหลาย code unit) */
export function initials(name: string): string {
  const [first = "?"] = Array.from(name.trim());
  return first.toUpperCase();
}
