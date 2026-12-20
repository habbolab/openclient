function cloneXmlListItem(item) {
  return item instanceof XML ? item.clone() : String(item);
}
__name(cloneXmlListItem, "cloneXmlListItem");
