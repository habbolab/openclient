var Exception = class Exception extends Error {
  static {
    __name(this, "Exception");
  }
  _id;
  _cause;
  constructor(e, t = 0, r = null) {
    super(e);
    this.name = getQualifiedClassName(this);
    this._id = t;
    this._cause = r;
  }
  get id() {
    return this._id;
  }
  get cause() {
    return this._cause;
  }
  toString() {
    let e = `${getQualifiedClassName(this)}: ${this.message}`;
    if (this._cause != null) {
      e += ", caused by ";
      e += this._cause.toString();
    }
    return e;
  }
  static getChainedStackTrace(e) {
    let t = null;
    for (; e != null;) {
      let r = e.getStackTrace?.() ?? e.stack ?? null;
      if (r != null) {
        if (t == null) {
          t = r;
        } else {
          t += `
caused by `;
          t += r;
        }
      }
      e = e instanceof Exception ? e.cause : null;
    }
    return t;
  }
};
