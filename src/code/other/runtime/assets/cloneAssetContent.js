function cloneAssetContent(content) {
  return content instanceof xmlFactory
    ? xmlFactory(content.toXMLString())
    : typeof content == "string"
      ? content
      : content instanceof Uint8Array
        ? content.slice()
        : "clone" in Object(content) && typeof content.clone == "function"
          ? content.clone()
          : content;
}
__name(cloneAssetContent, "cloneAssetContent");
