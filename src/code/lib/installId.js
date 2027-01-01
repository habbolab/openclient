function installId(i) {
  let e = _i9b2d00ade8df72();
  try {
    let item = localStorage.getItem(i);
    if (item && /^[a-f0-9]{32}$/.test(item)) return item;
    localStorage.setItem(i, e);
  } catch {}
  return e;
}
__name(installId, "installId");
