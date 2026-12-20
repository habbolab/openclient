var Exception = class Exception extends Error {
  static {
    __name(this, "Exception");
  }
  _id;
  _cause;
  constructor(message, id = 0, cause = null) {
    super(message);
    this.name = getQualifiedClassName(this);
    this._id = id;
    this._cause = cause;
  }
  get id() {
    return this._id;
  }
  get cause() {
    return this._cause;
  }
  toString() {
    let text = `${getQualifiedClassName(this)}: ${this.message}`;
    if (this._cause != null) {
      text += ", caused by ";
      text += this._cause.toString();
    }
    return text;
  }
  static getChainedStackTrace(error) {
    let chained = null;
    for (; error != null;) {
      let stackTrace = error.getStackTrace?.() ?? error.stack ?? null;
      if (stackTrace != null) {
        if (chained == null) {
          chained = stackTrace;
        } else {
          chained += `
caused by `;
          chained += stackTrace;
        }
      }
      error = error instanceof Exception ? error.cause : null;
    }
    return chained;
  }
};
