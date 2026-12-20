var defineNameProperty = Object.defineProperty;
var nameFunctionHelper = __name((i, value) => defineNameProperty(i, "name", { value, configurable: true }), "__name");
