var WebApiRequest = class extends ApiRequest {
  constructor(uri, requestMethod, requiresSession = true) {
    super(requestMethod, uri);
    this._requiresSession = requiresSession;
  }
  static {
    __name(this, "WebApiRequest");
  }
  get requiresSession() {
    return this._requiresSession;
  }
};
