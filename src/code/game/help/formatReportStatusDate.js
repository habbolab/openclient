function formatReportStatusDate(timestamp) {
  let date = new Date(timestamp);
  let day = date.getDate().toString().padStart(2, "0");
  let month = (date.getMonth() + 1).toString().padStart(2, "0");
  let year = date.getFullYear().toString();
  return `${day}/${month}/${year}`;
}
__name(formatReportStatusDate, "formatReportDate");
