var URLVariables = class {
  static {
    __name(this, "URLVariables");
  }
  toString() {
    let e = new URLSearchParams();
    for (let [t, r] of Object.entries(this))
      if (!(typeof r == "function" || r == null)) {
        if (typeof r == "object") {
          e.set(t, JSON.stringify(r));
        } else {
          e.set(t, String(r));
        }
      }
    return e.toString();
  }
};
