function sortedEntries(i) {
  return Object.entries(i).sort(([e], [t]) => compareNumericKeys(e, t));
}
__name(sortedEntries, "sortedEntries");
