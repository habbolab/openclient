function* iterateChildElementsByTag(xml, tagName) {
  for (let element = xml.toDomElement()?.firstElementChild; element != null; element = element.nextElementSibling)
    if (element.tagName === tagName) {
      yield new XML(element);
    }
}
__name(iterateChildElementsByTag, "iterateChildElementsByTag");
