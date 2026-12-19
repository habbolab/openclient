function loadFurnitureNameTranslations(i, e) {
  return new Promise((t, r) => {
    let a = new URLLoader();
    a.addEventListener(IOErrorEvent.IO_ERROR, r);
    a.addEventListener(FlashEvent.COMPLETE, () => {
      try {
        e?.throwIfAborted();
        t(parseFurnitureNameTranslations(String(a.data ?? "").trim()));
      } catch (s) {
        r(s);
      }
    });
    a.load(new URLRequest(i), e);
  });
}
__name(loadFurnitureNameTranslations, "loadFurnitureNameTranslations");
