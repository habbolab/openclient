function decodeFetchedContent(mimeType, bytes, byteArray) {
  return mimeType.startsWith("text/") || mimeType.includes("xml")
    ? sharedTextDecoder.decode(bytes)
    : mimeType === "image/png"
      ? ((byteArray.position = 0), new Bitmap(new PngBitmapDataDecoder().decode(byteArray)))
      : ((byteArray.position = 0), byteArray);
}
__name(decodeFetchedContent, "decodeFetchedContent");
