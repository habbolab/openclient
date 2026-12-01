function resolveUrlAgainstDocumentBase(i) {
  return typeof document < "u" && document.baseURI.length > 0 ? new URL(i, document.baseURI).toString() : i;
}
__name(resolveUrlAgainstDocumentBase, "resolveUrlAgainstDocumentBase");
