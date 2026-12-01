function parseFigureData(i) {
  let e = i.trimStart();
  return e.startsWith("{") ? figureDataJsonToXml(e) : new DOMParser().parseFromString(i, "text/xml").documentElement;
}
__name(parseFigureData, "parseFigureData");
