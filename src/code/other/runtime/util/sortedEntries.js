function sortedEntries(record) {
  return Object.entries(record).sort(([e], [t]) => compareNumericKeys(e, t));
}
__name(sortedEntries, "sortedEntries");
