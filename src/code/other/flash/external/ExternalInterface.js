var ExternalInterface = class ExternalInterface {
  static {
    __name(this, "ExternalInterface");
  }
  static get available() {
    return typeof globalThis.window < "u";
  }
  static addCallback(name, callback) {
    return ExternalInterface.available
      ? callback == null
        ? Reflect.deleteProperty(globalThis, name)
          ? (externalInterfaceRegisteredCallbacks.delete(name), true)
          : false
        : Reflect.set(globalThis, name, callback)
          ? (externalInterfaceRegisteredCallbacks.add(name), true)
          : false
      : false;
  }
  static call(path, ...args) {
    if (
      !ExternalInterface.available ||
      !(externalInterfaceAllowedCalls.has(path) || externalInterfaceRegisteredCallbacks.has(path))
    )
      return null;
    let receiver;
    let target = globalThis;
    for (let segment of path.split(".")) {
      if (target == null) return null;
      receiver = target;
      target = Reflect.get(Object(target), segment);
    }
    return typeof target == "function" ? target.apply(receiver, args) : null;
  }
};
