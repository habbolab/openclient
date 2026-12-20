function ensureAttributes(geometry, shaderAttributes) {
  for (let name in geometry.attributes) {
    let attribute = geometry.attributes[name];
    let shaderAttribute = shaderAttributes[name];
    if (shaderAttribute) {
      attribute.format ?? (attribute.format = shaderAttribute.format);
      attribute.offset ?? (attribute.offset = shaderAttribute.offset);
      attribute.instance ?? (attribute.instance = shaderAttribute.instance);
    } else {
      if (!attribute.format) {
        warn(
          `Attribute ${name} is not present in the shader, but is present in the geometry. Unable to infer attribute details.`,
        );
      }
    }
  }
  ensureStartAndStride(geometry);
}
function ensureStartAndStride(geometry) {
  let { buffers, attributes } = geometry;
  let r = {};
  let a = {};
  for (let s in buffers) {
    let o = buffers[s];
    r[o.uid] = 0;
    a[o.uid] = 0;
  }
  for (let s in attributes) {
    let o = attributes[s];
    r[o.buffer.uid] += getAttributeInfoFromFormat(o.format).stride;
  }
  for (let s in attributes) {
    let o = attributes[s];
    o.stride ?? (o.stride = r[o.buffer.uid]);
    o.start ?? (o.start = a[o.buffer.uid]);
    a[o.buffer.uid] += getAttributeInfoFromFormat(o.format).stride;
  }
}
var initEnsureAttributes = __esm(() => {
  "use strict";

  initWarn();
  initGetAttributeInfoFromFormat();
  __name(ensureAttributes, "ensureAttributes");
  __name(ensureStartAndStride, "ensureStartAndStride");
});
