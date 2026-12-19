function _i63b19932b8b388(i) {
  let e = new Map();
  let t = new Map();
  if (i.startsWith("{")) {
    let r = JSON.parse(i);
    _i2af6a187eb63f4(r.roomitemtypes, e);
    _i2af6a187eb63f4(r.wallitemtypes, t);
  } else {
    let r = xmlFactory(i);
    _i0c83b706954d3e(r, "roomitemtypes", e);
    _i0c83b706954d3e(r, "wallitemtypes", t);
  }
  if (e.size === 0 && t.size === 0) throw new Error("Furniture data contains no translated names");
  return { floor: e, wall: t };
}
__name(_i63b19932b8b388, "_i63b19932b8b388");
