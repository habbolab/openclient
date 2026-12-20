function parseSVGFloatAttribute(element, attributeName, fallback) {
  let attribute = element.getAttribute(attributeName);
  return attribute ? Number(attribute) : fallback;
}
var initParseSVGFloatAttribute = __esm(() => {
  "use strict";

  __name(parseSVGFloatAttribute, "parseSVGFloatAttribute");
});
