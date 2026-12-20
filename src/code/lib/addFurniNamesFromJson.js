function addFurniNamesFromJson(i, e) {
  let furnitype = i?.furnitype;
  for (let r of Array.isArray(furnitype) ? furnitype : furnitype == null ? [] : [furnitype])
    addName_(e, r.classname, r.name);
}
__name(addFurniNamesFromJson, "addFurniNamesFromJson");
