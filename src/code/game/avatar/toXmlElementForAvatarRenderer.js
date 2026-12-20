function toXmlElementForAvatarRenderer(content) {
  return content instanceof Element
    ? content
    : content != null && typeof content == "object" && "toDomElement" in content
      ? content.toDomElement()
      : typeof content == "string"
        ? new DOMParser().parseFromString(content, "text/xml").documentElement
        : null;
}
__name(toXmlElementForAvatarRenderer, "toXmlElementForAvatarAssets");
