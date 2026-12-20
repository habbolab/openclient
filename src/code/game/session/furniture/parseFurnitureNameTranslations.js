function parseFurnitureNameTranslations(text) {
  let map = new Map();
  let map2 = new Map();
  if (text.startsWith("{")) {
    let r = JSON.parse(text);
    addFurniNamesFromJson(r.roomitemtypes, map);
    addFurniNamesFromJson(r.wallitemtypes, map2);
  } else {
    let r = xmlFactory(text);
    addFurniNamesFromXml(r, "roomitemtypes", map);
    addFurniNamesFromXml(r, "wallitemtypes", map2);
  }
  if (map.size === 0 && map2.size === 0) throw new Error("Furniture data contains no translated names");
  return { floor: map, wall: map2 };
}
__name(parseFurnitureNameTranslations, "parseFurnitureNameTranslations");
