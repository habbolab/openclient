function parseFurnitureNameTranslations(i) {
  let map = new Map();
  let map2 = new Map();
  if (i.startsWith("{")) {
    let r = JSON.parse(i);
    addFurniNamesFromJson(r.roomitemtypes, map);
    addFurniNamesFromJson(r.wallitemtypes, map2);
  } else {
    let r = xmlFactory(i);
    addFurniNamesFromXml(r, "roomitemtypes", map);
    addFurniNamesFromXml(r, "wallitemtypes", map2);
  }
  if (map.size === 0 && map2.size === 0) throw new Error("Furniture data contains no translated names");
  return { floor: map, wall: map2 };
}
__name(parseFurnitureNameTranslations, "parseFurnitureNameTranslations");
