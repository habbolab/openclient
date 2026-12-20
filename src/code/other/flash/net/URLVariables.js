var URLVariables = class {
  static {
    __name(this, "URLVariables");
  }
  toString() {
    let urlSearchParams = new URLSearchParams();
    for (let [key, value] of Object.entries(this))
      if (!(typeof value == "function" || value == null)) {
        if (typeof value == "object") {
          urlSearchParams.set(key, JSON.stringify(value));
        } else {
          urlSearchParams.set(key, String(value));
        }
      }
    return urlSearchParams.toString();
  }
};
