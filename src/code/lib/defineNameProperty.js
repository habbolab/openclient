var defineNameProperty = Object.defineProperty;
var nameFunctionHelper = __name(
  (target, value) => defineNameProperty(target, "name", { value, configurable: true }),
  "__name",
);
