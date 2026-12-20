function sortedEntries(record) {
  return Object.entries(record).sort(([keyA], [keyB]) => compareNumericKeys(keyA, keyB));
}
__name(sortedEntries, "sortedEntries");
