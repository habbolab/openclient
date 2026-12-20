function parseSVGFloatAttribute(i, e, t) {
  let attribute = i.getAttribute(e);
  return attribute ? Number(attribute) : t;
}
var initParseSVGFloatAttribute = __esm(() => {
  "use strict";

  __name(parseSVGFloatAttribute, "parseSVGFloatAttribute");
});
