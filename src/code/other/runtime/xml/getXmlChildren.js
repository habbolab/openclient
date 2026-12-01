function getXmlChildren(i, e) {
  let t = toXmlElement(i);
  if (t == null) return [];
  let r = Array.from(t.children);
  return e == null ? r : r.filter((a) => a.tagName === e);
}
__name(getXmlChildren, "getXmlChildren");
