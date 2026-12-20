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
  let strideByBuffer = {};
  let startByBuffer = {};
  for (let bufferName in buffers) {
    let buffer = buffers[bufferName];
    strideByBuffer[buffer.uid] = 0;
    startByBuffer[buffer.uid] = 0;
  }
  for (let attributeName in attributes) {
    let attribute = attributes[attributeName];
    strideByBuffer[attribute.buffer.uid] += getAttributeInfoFromFormat(attribute.format).stride;
  }
  for (let attributeName in attributes) {
    let attribute = attributes[attributeName];
    attribute.stride ?? (attribute.stride = strideByBuffer[attribute.buffer.uid]);
    attribute.start ?? (attribute.start = startByBuffer[attribute.buffer.uid]);
    startByBuffer[attribute.buffer.uid] += getAttributeInfoFromFormat(attribute.format).stride;
  }
}
var initEnsureAttributes = __esm(() => {
  "use strict";

  initWarn();
  initGetAttributeInfoFromFormat();
  __name(ensureAttributes, "ensureAttributes");
  __name(ensureStartAndStride, "ensureStartAndStride");
});
