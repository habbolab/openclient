function cloneXmlListItem(i) {
  return i instanceof XML ? i.clone() : String(i);
}
__name(cloneXmlListItem, "cloneXmlListItem");
