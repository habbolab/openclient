function formatReportStatusDate(i) {
  let date = new Date(i);
  let t = date.getDate().toString().padStart(2, "0");
  let r = (date.getMonth() + 1).toString().padStart(2, "0");
  let a = date.getFullYear().toString();
  return `${t}/${r}/${a}`;
}
__name(formatReportStatusDate, "formatReportDate");
