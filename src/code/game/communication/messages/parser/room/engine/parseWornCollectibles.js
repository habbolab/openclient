function parseWornCollectibles(i) {
  let e = i.readString();
  let t = i.readInteger();
  let r = [];
  for (let a = 0; a < t; a++)
    r.push({
      collectibleSetId: i.readInteger(),
      collectibleSerialNumber: i.readInteger(),
      collectibleSeriesSize: i.readInteger(),
    });
  return { wornFigure: e, wornCollectibles: r };
}
__name(parseWornCollectibles, "parseWornCollectibles");
nameFunctionHelper(parseWornCollectibles, "parseWornCollectibles");
