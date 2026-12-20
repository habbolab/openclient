var URLRequest = class {
  constructor(url = "") {
    this.url = url;
  }
  static {
    __name(this, "URLRequest");
  }
  data = null;
  manageCookies = false;
  method = URLRequestMethod.GET;
  requestHeaders = [];
};
