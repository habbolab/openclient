var WebApiRequest = class extends ApiRequest {
  constructor(t, r, a = true) {
    super(r, t);
    this._requiresSession = a;
  }
  static {
    __name(this, "WebApiRequest");
  }
  get requiresSession() {
    return this._requiresSession;
  }
};
