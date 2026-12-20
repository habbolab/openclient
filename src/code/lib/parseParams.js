function parseParams(i) {
  let e = [];
  let t = /<param\b([^>]*)\/>/gi;
  let r;
  for (; (r = t.exec(i)) != null;) {
    let a = parseAttributes(r[1] ?? "");
    let s = a.get("key");
    let o = a.get("value");
    if (s != null && o != null) {
      e.push({ key: s, value: o });
    }
  }
  return e;
}
__name(parseParams, "parseParams");
function parseAttributes(i) {
  let map = new Map();
  let t = /(\w+)=(?:"([^"]*)"|'([^']*)')/g;
  let r;
  for (; (r = t.exec(i)) != null;) map.set(r[1], r[2] ?? r[3] ?? "");
  return map;
}
__name(parseAttributes, "parseAttributes");
function stripFileExtension(i) {
  let e = i.lastIndexOf(".");
  return e >= 0 ? i.slice(0, e) : i;
}
__name(stripFileExtension, "stripExtension");
