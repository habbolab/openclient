function extractAttributesFromGlProgram(i, e, t = false) {
  let r = {};
  let programParameter = e.getProgramParameter(i, e.ACTIVE_ATTRIBUTES);
  for (let o = 0; o < programParameter; o++) {
    let activeAttrib = e.getActiveAttrib(i, o);
    if (activeAttrib.name.startsWith("gl_")) continue;
    let c = mapGlToVertexFormat(e, activeAttrib.type);
    r[activeAttrib.name] = {
      location: 0,
      format: c,
      stride: getAttributeInfoFromFormat(c).stride,
      offset: 0,
      instance: false,
      start: 0,
    };
  }
  let s = Object.keys(r);
  if (t) {
    s.sort((o, d) => (o > d ? 1 : -1));
    for (let o = 0; o < s.length; o++) {
      r[s[o]].location = o;
      e.bindAttribLocation(i, o, s[o]);
    }
    e.linkProgram(i);
  } else for (let o = 0; o < s.length; o++) r[s[o]].location = e.getAttribLocation(i, s[o]);
  return r;
}
var ___Xe = __esm(() => {
  "use strict";

  initGetAttributeInfoFromFormat();
  initMapType();
  __name(extractAttributesFromGlProgram, "extractAttributesFromGlProgram");
});
