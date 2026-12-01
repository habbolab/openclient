var ExternalInterface = class ExternalInterface {
  static {
    __name(this, "ExternalInterface");
  }
  static get available() {
    return typeof globalThis.window < "u";
  }
  static addCallback(e, t) {
    return ExternalInterface.available
      ? t == null
        ? Reflect.deleteProperty(globalThis, e)
          ? (externalInterfaceRegisteredCallbacks.delete(e), true)
          : false
        : Reflect.set(globalThis, e, t)
          ? (externalInterfaceRegisteredCallbacks.add(e), true)
          : false
      : false;
  }
  static call(e, ...t) {
    if (
      !ExternalInterface.available ||
      !(externalInterfaceAllowedCalls.has(e) || externalInterfaceRegisteredCallbacks.has(e))
    )
      return null;
    let r;
    let a = globalThis;
    for (let s of e.split(".")) {
      if (a == null) return null;
      r = a;
      a = Reflect.get(Object(a), s);
    }
    return typeof a == "function" ? a.apply(r, t) : null;
  }
};
