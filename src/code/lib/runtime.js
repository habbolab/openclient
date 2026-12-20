globalThis.__DEBUG__ = false;
var createObject = Object.create;
var defProp = Object.defineProperty;
var getOwnPropDesc = Object.getOwnPropertyDescriptor;
var getOwnPropNames = Object.getOwnPropertyNames;
var getProtoOf = Object.getPrototypeOf;
var hasOwnProp = Object.prototype.hasOwnProperty;
// patch 058-extensions
var __ocNamed = new Map();
var __name = (namedFunction, name) => (
  __ocNamed.has(name) || __ocNamed.set(name, namedFunction),
  defProp(namedFunction, "name", { value: name, configurable: true })
);
// end patch 058-extensions
var __esm = (init, result) => () => {
  if (init) {
    result = init((init = 0));
  }
  return result;
};
var __commonJS = (factory, mod) => () => {
  if (!mod) {
    factory((mod = { exports: {} }).exports, mod);
  }
  return mod.exports;
};
var exportAll = (target, all) => {
  for (var key in all) defProp(target, key, { get: all[key], enumerable: true });
};
var copyProps = (target, source, except, descriptor) => {
  if ((source && typeof source == "object") || typeof source == "function")
    for (let key of getOwnPropNames(source))
      if (!hasOwnProp.call(target, key) && key !== except) {
        defProp(target, key, {
          get: () => source[key],
          enumerable: !(descriptor = getOwnPropDesc(source, key)) || descriptor.enumerable,
        });
      }
  return target;
};
var toESM = (mod, isNodeMode, target) => {
  target = mod != null ? createObject(getProtoOf(mod)) : {};
  return copyProps(
    isNodeMode || !mod || !mod.__esModule ? defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod,
  );
};
