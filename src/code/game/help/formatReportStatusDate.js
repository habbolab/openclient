function formatReportStatusDate(i) {
  let e = new Date(i);
  let t = e.getDate().toString().padStart(2, "0");
  let r = (e.getMonth() + 1).toString().padStart(2, "0");
  let a = e.getFullYear().toString();
  return `${t}/${r}/${a}`;
}
__name(formatReportStatusDate, "formatReportDate");
