var XMLValidator = class XMLValidator {
  static {
    __name(this, "XMLValidator");
  }
  static checkRequiredAttributes(e, t) {
    if (e == null || t == null) return false;
    let r = XMLValidator.xmlSourceText(e);
    if (r != null) {
      let a = r.match(/<([A-Za-z_][^>\s/]*)\s+([^>]*)>/);
      if (a == null) return false;
      let s = a[2] ?? "";
      for (let o of t) {
        let d = String(o).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (!new RegExp(`\\b${d}\\s*=`, "u").test(s)) return false;
      }
      return true;
    }
    return Array.isArray(e) && e.length > 0 ? XMLValidator.checkRequiredAttributes(e[0], t) : false;
  }
  static xmlSourceText(e) {
    if (typeof e == "string") return e;
    if (e != null && typeof e == "object") {
      if ("toXMLString" in e && typeof e.toXMLString == "function") return String(e.toXMLString());
      if ("toString" in e && typeof e.toString == "function") return String(e.toString());
    }
    return null;
  }
};
