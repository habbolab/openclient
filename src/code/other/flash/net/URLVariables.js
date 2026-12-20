var URLVariables = class {
  static {
    __name(this, "URLVariables");
  }
  toString() {
    let urlSearchParams = new URLSearchParams();
    for (let [t, r] of Object.entries(this))
      if (!(typeof r == "function" || r == null)) {
        if (typeof r == "object") {
          urlSearchParams.set(t, JSON.stringify(r));
        } else {
          urlSearchParams.set(t, String(r));
        }
      }
    return urlSearchParams.toString();
  }
};
