function cloneAssetContentForLoadingScreen(i) {
  return i instanceof xmlFactory
    ? xmlFactory(i.toXMLString())
    : typeof i == "string"
      ? i
      : i instanceof Uint8Array
        ? i.slice()
        : "clone" in Object(i) && typeof i.clone == "function"
          ? i.clone()
          : i;
}
__name(cloneAssetContentForLoadingScreen, "cloneAssetContent");
