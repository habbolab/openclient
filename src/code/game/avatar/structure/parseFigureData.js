function parseFigureData(data) {
  let trimmed = data.trimStart();
  return trimmed.startsWith("{")
    ? figureDataJsonToXml(trimmed)
    : new DOMParser().parseFromString(data, "text/xml").documentElement;
}
__name(parseFigureData, "parseFigureData");
