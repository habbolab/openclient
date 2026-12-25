function extractAttributesFromGlProgram(program, gl, sortAttributes = false) {
  let attributes = {};
  let programParameter = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);
  for (let i = 0; i < programParameter; i++) {
    let activeAttrib = gl.getActiveAttrib(program, i);
    if (activeAttrib.name.startsWith("gl_")) continue;
    let vertexFormat = mapGlToVertexFormat(gl, activeAttrib.type);
    attributes[activeAttrib.name] = {
      location: 0,
      format: vertexFormat,
      stride: getAttributeInfoFromFormat(vertexFormat).stride,
      offset: 0,
      instance: false,
      start: 0,
    };
  }
  let attributeNames = Object.keys(attributes);
  if (sortAttributes) {
    attributeNames.sort((nameA, nameB) => (nameA > nameB ? 1 : -1));
    for (let i = 0; i < attributeNames.length; i++) {
      attributes[attributeNames[i]].location = i;
      gl.bindAttribLocation(program, i, attributeNames[i]);
    }
    gl.linkProgram(program);
  } else
    for (let i = 0; i < attributeNames.length; i++)
      attributes[attributeNames[i]].location = gl.getAttribLocation(program, attributeNames[i]);
  return attributes;
}
var initExtractAttributesFromGlProgram = __esm(() => {
  "use strict";

  initGetAttributeInfoFromFormat();
  initMapType();
  __name(extractAttributesFromGlProgram, "extractAttributesFromGlProgram");
});
