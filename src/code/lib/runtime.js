globalThis.__DEBUG__ = false;
var createObject = Object.create;
var defProp = Object.defineProperty;
var getOwnPropDesc = Object.getOwnPropertyDescriptor;
var getOwnPropNames = Object.getOwnPropertyNames;
var getProtoOf = Object.getPrototypeOf;
var hasOwnProp = Object.prototype.hasOwnProperty;
// patch 058-extensions
var __ocNamed = new Map();
var __name = (a, e) => (__ocNamed.has(e) || __ocNamed.set(e, a), defProp(a, "name", { value: e, configurable: true }));
// end patch 058-extensions
var __esm = (a, e) => () => {
  if (a) {
    e = a((a = 0));
  }
  return e;
};
var __commonJS = (a, e) => () => {
  if (!e) {
    a((e = { exports: {} }).exports, e);
  }
  return e.exports;
};
var exportAll = (a, e) => {
  for (var r in e) defProp(a, r, { get: e[r], enumerable: true });
};
var copyProps = (a, e, r, t) => {
  if ((e && typeof e == "object") || typeof e == "function")
    for (let i of getOwnPropNames(e))
      if (!hasOwnProp.call(a, i) && i !== r) {
        defProp(a, i, { get: () => e[i], enumerable: !(t = getOwnPropDesc(e, i)) || t.enumerable });
      }
  return a;
};
var toESM = (a, e, r) => {
  r = a != null ? createObject(getProtoOf(a)) : {};
  return copyProps(e || !a || !a.__esModule ? defProp(r, "default", { value: a, enumerable: true }) : r, a);
};
