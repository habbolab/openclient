function ensureAttributes(i, e) {
  for (let t in i.attributes) {
    let r = i.attributes[t];
    let a = e[t];
    if (a) {
      r.format ?? (r.format = a.format);
      r.offset ?? (r.offset = a.offset);
      r.instance ?? (r.instance = a.instance);
    } else {
      if (!r.format) {
        warn(
          `Attribute ${t} is not present in the shader, but is present in the geometry. Unable to infer attribute details.`,
        );
      }
    }
  }
  ensureStartAndStride(i);
}
function ensureStartAndStride(i) {
  let { buffers: e, attributes: t } = i;
  let r = {};
  let a = {};
  for (let s in e) {
    let o = e[s];
    r[o.uid] = 0;
    a[o.uid] = 0;
  }
  for (let s in t) {
    let o = t[s];
    r[o.buffer.uid] += getAttributeInfoFromFormat(o.format).stride;
  }
  for (let s in t) {
    let o = t[s];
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
