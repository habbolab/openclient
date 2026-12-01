function toXmlElementForAvatarAssets(i) {
  return i instanceof Element
    ? i
    : i != null && typeof i == "object" && "toDomElement" in i
      ? i.toDomElement()
      : typeof i == "string"
        ? xmlFactory(i).toDomElement()
        : null;
}
__name(toXmlElementForAvatarAssets, "toXmlElementForAvatarAssets");
