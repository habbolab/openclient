function loadFurnitureNameTranslations(i, e) {
  return new Promise((t, r) => {
    let urlLoader = new URLLoader();
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, r);
    urlLoader.addEventListener(FlashEvent.COMPLETE, () => {
      try {
        e?.throwIfAborted();
        t(parseFurnitureNameTranslations(String(urlLoader.data ?? "").trim()));
      } catch (error) {
        r(error);
      }
    });
    urlLoader.load(new URLRequest(i), e);
  });
}
__name(loadFurnitureNameTranslations, "loadFurnitureNameTranslations");
