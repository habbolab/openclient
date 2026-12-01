function decodeFetchedContent(i, e, t) {
  return i.startsWith("text/") || i.includes("xml")
    ? sharedTextDecoder.decode(e)
    : i === "image/png"
      ? ((t.position = 0), new Bitmap(new PngBitmapDataDecoder().decode(t)))
      : ((t.position = 0), t);
}
__name(decodeFetchedContent, "decodeFetchedContent");
