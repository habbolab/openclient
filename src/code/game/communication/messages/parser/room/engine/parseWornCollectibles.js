function parseWornCollectibles(wrapper) {
  let wornFigure = wrapper.readString();
  let count = wrapper.readInteger();
  let wornCollectibles = [];
  for (let i = 0; i < count; i++)
    wornCollectibles.push({
      collectibleSetId: wrapper.readInteger(),
      collectibleSerialNumber: wrapper.readInteger(),
      collectibleSeriesSize: wrapper.readInteger(),
    });
  return { wornFigure, wornCollectibles };
}
__name(parseWornCollectibles, "parseWornCollectibles");
nameFunctionHelper(parseWornCollectibles, "parseWornCollectibles");
