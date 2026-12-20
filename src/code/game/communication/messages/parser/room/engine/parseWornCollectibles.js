function parseWornCollectibles(wrapper) {
  let e = wrapper.readString();
  let count = wrapper.readInteger();
  let r = [];
  for (let i = 0; i < count; i++)
    r.push({
      collectibleSetId: wrapper.readInteger(),
      collectibleSerialNumber: wrapper.readInteger(),
      collectibleSeriesSize: wrapper.readInteger(),
    });
  return { wornFigure: e, wornCollectibles: r };
}
__name(parseWornCollectibles, "parseWornCollectibles");
nameFunctionHelper(parseWornCollectibles, "parseWornCollectibles");
