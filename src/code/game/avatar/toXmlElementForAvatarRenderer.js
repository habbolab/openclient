function toXmlElementForAvatarRenderer(i) {
  return i instanceof Element
    ? i
    : i != null && typeof i == "object" && "toDomElement" in i
      ? i.toDomElement()
      : typeof i == "string"
        ? new DOMParser().parseFromString(i, "text/xml").documentElement
        : null;
}
__name(toXmlElementForAvatarRenderer, "toXmlElementForAvatarAssets");
