function* iterateChildElementsByTag(i, e) {
  for (let t = i.toDomElement()?.firstElementChild; t != null; t = t.nextElementSibling)
    if (t.tagName === e) {
      yield new XML(t);
    }
}
__name(iterateChildElementsByTag, "iterateChildElementsByTag");
