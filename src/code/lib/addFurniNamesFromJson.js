function addFurniNamesFromJson(data, names) {
  let furnitype = data?.furnitype;
  for (let entry of Array.isArray(furnitype) ? furnitype : furnitype == null ? [] : [furnitype])
    addName_(names, entry.classname, entry.name);
}
__name(addFurniNamesFromJson, "addFurniNamesFromJson");
