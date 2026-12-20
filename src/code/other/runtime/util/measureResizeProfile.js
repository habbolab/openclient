function measureResizeProfile(name, work, groupName, itemName) {
  if (getResizeProfile() == null) return work();
  let startTime = globalThis.performance?.now?.() ?? Date.now();
  try {
    return work();
  } finally {
    let endTime = globalThis.performance?.now?.() ?? Date.now();
    recordResizeProfileSample(name, endTime - startTime, groupName, itemName);
  }
}
__name(measureResizeProfile, "measureResizeProfile");
