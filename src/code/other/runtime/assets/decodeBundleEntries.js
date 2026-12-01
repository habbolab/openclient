function decodeBundleEntries(i) {
  return i.map((e) => {
    if (!(e.bytes instanceof Uint8Array)) throw new Error(`HAB entry "${e.name}" did not contain binary data.`);
    return {
      name: e.name,
      mimeType: e.mimeType,
      content: decodeBundleEntryContent(e.mimeType, e.bytes),
      params: e.params,
    };
  });
}
__name(decodeBundleEntries, "decodeBundleEntries");
