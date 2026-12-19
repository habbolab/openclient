function addFurniNamesFromXml(i, e, t) {
  for (let r of iterateChildElementsByTag(i, e))
    for (let a of iterateChildElementsByTag(r, "furnitype"))
      addName_(t, a.attribute("classname").toString(), a.child("name").toString());
}
__name(addFurniNamesFromXml, "addFurniNamesFromXml");
