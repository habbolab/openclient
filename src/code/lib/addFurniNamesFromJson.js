function addFurniNamesFromJson(i, e) {
  let t = i?.furnitype;
  for (let r of Array.isArray(t) ? t : t == null ? [] : [t]) addName_(e, r.classname, r.name);
}
__name(addFurniNamesFromJson, "addFurniNamesFromJson");
