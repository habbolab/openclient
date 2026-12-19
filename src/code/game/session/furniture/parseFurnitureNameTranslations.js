function parseFurnitureNameTranslations(i) {
  let e = new Map();
  let t = new Map();
  if (i.startsWith("{")) {
    let r = JSON.parse(i);
    addFurniNamesFromJson(r.roomitemtypes, e);
    addFurniNamesFromJson(r.wallitemtypes, t);
  } else {
    let r = xmlFactory(i);
    addFurniNamesFromXml(r, "roomitemtypes", e);
    addFurniNamesFromXml(r, "wallitemtypes", t);
  }
  if (e.size === 0 && t.size === 0) throw new Error("Furniture data contains no translated names");
  return { floor: e, wall: t };
}
__name(parseFurnitureNameTranslations, "parseFurnitureNameTranslations");
