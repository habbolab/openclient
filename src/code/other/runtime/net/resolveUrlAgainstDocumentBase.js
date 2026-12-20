function resolveUrlAgainstDocumentBase(url) {
  return typeof document < "u" && document.baseURI.length > 0 ? new URL(url, document.baseURI).toString() : url;
}
__name(resolveUrlAgainstDocumentBase, "resolveUrlAgainstDocumentBase");
