function loadFurnitureNameTranslations(url, signal) {
  return new Promise((resolve, reject) => {
    let urlLoader = new URLLoader();
    urlLoader.addEventListener(IOErrorEvent.IO_ERROR, reject);
    urlLoader.addEventListener(FlashEvent.COMPLETE, () => {
      try {
        signal?.throwIfAborted();
        resolve(parseFurnitureNameTranslations(String(urlLoader.data ?? "").trim()));
      } catch (error) {
        reject(error);
      }
    });
    urlLoader.load(new URLRequest(url), signal);
  });
}
__name(loadFurnitureNameTranslations, "loadFurnitureNameTranslations");
