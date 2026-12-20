function addFurniNamesFromXml(xml, groupTag, names) {
  for (let group of iterateChildElementsByTag(xml, groupTag))
    for (let furniType of iterateChildElementsByTag(group, "furnitype"))
      addName_(names, furniType.attribute("classname").toString(), furniType.child("name").toString());
}
__name(addFurniNamesFromXml, "addFurniNamesFromXml");
