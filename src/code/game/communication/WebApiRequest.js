var WebApiRequest = class extends ApiRequest {
  constructor(t, r, requiresSession = true) {
    super(r, t);
    this._requiresSession = requiresSession;
  }
  static {
    __name(this, "WebApiRequest");
  }
  get requiresSession() {
    return this._requiresSession;
  }
};
