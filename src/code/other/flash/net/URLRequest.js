var URLRequest = class {
  constructor(e = "") {
    this.url = e;
  }
  static {
    __name(this, "URLRequest");
  }
  data = null;
  manageCookies = false;
  method = URLRequestMethod.GET;
  requestHeaders = [];
};
