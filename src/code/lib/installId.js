function installId(storageKey) {
  let newId = generateRandomId();
  try {
    let item = localStorage.getItem(storageKey);
    if (item && /^[a-f0-9]{32}$/.test(item)) return item;
    localStorage.setItem(storageKey, newId);
  } catch {}
  return newId;
}
__name(installId, "installId");
