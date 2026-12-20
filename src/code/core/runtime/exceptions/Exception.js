var Exception = class Exception extends Error {
  static {
    __name(this, "Exception");
  }
  _id;
  _cause;
  constructor(e, t = 0, cause = null) {
    super(e);
    this.name = getQualifiedClassName(this);
    this._id = t;
    this._cause = cause;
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
  static getChainedStackTrace(error) {
    let t = null;
    for (; error != null;) {
      let stackTrace = error.getStackTrace?.() ?? error.stack ?? null;
      if (stackTrace != null) {
        if (t == null) {
          t = stackTrace;
        } else {
          t += `
caused by `;
          t += stackTrace;
        }
      }
      error = error instanceof Exception ? error.cause : null;
    }
    return t;
  }
};
