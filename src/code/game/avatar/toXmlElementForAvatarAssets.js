function toXmlElementForAvatarAssets(content) {
  return content instanceof Element
    ? content
    : content != null && typeof content == "object" && "toDomElement" in content
      ? content.toDomElement()
      : typeof content == "string"
        ? xmlFactory(content).toDomElement()
        : null;
}
__name(toXmlElementForAvatarAssets, "toXmlElementForAvatarAssets");
