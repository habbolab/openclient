var ClassUtils = class {
  static {
    __name(this, "ClassUtils");
  }
  static asType(e, t) {
    return e instanceof t ? e : null;
  }
  static getParserAs(e, t) {
    if (e == null || typeof e != "object") return null;
    let getParser = e.getParser;
    return typeof getParser != "function" ? null : this.asType(getParser.call(e), t);
  }
  static implementsInterface(e, t) {
    let r = typeof e == "function" ? e.prototype : void 0;
    let a = typeof t == "function" ? t.name : "";
    if (!r || !a) return false;
    switch (a) {
      case "IMessageComposer":
        return typeof r.getMessageArray == "function";
      case "IMessageEvent":
        return typeof r.dispose == "function" && "parserClass" in r;
      case "IMessageParser":
        return typeof r.flush == "function" && typeof r.parse == "function";
      case "IPreEncryptionMessage":
        return true;
      default:
        return true;
    }
  }
  static getSimpleQualifiedClassName(e) {
    if (typeof e == "function") return e.name;
    if (e != null && typeof e == "object") {
      let t = e.constructor;
      if (t?.name) return t.name;
    }
    return typeof e;
  }
};
