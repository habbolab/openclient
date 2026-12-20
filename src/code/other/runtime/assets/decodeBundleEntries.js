function decodeBundleEntries(entries) {
  return entries.map((entry) => {
    if (!(entry.bytes instanceof Uint8Array)) throw new Error(`HAB entry "${entry.name}" did not contain binary data.`);
    return {
      name: entry.name,
      mimeType: entry.mimeType,
      content: decodeBundleEntryContent(entry.mimeType, entry.bytes),
      params: entry.params,
    };
  });
}
__name(decodeBundleEntries, "decodeBundleEntries");
