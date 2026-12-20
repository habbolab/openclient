function parseFurnitureNameTranslations(text) {
  let map = new Map();
  let wallMap = new Map();
  if (text.startsWith("{")) {
    let json = JSON.parse(text);
    addFurniNamesFromJson(json.roomitemtypes, map);
    addFurniNamesFromJson(json.wallitemtypes, wallMap);
  } else {
    let root = xmlFactory(text);
    addFurniNamesFromXml(root, "roomitemtypes", map);
    addFurniNamesFromXml(root, "wallitemtypes", wallMap);
  }
  if (map.size === 0 && wallMap.size === 0) throw new Error("Furniture data contains no translated names");
  return { floor: map, wall: wallMap };
}
__name(parseFurnitureNameTranslations, "parseFurnitureNameTranslations");
