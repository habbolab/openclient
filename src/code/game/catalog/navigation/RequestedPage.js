var RequestedPage = class RequestedPage {
  static {
    __name(this, "RequestedPage");
  }
  static REQUEST_TYPE_NONE = 0;
  static REQUEST_TYPE_ID = 1;
  static REQUEST_TYPE_NAME = 2;
  _requestType = RequestedPage.REQUEST_TYPE_NONE;
  _requestId = 0;
  _requestedOfferId = -1;
  _requestName = "";
  set requestById(e) {
    this._requestType = RequestedPage.REQUEST_TYPE_ID;
    this._requestId = e;
  }
  set requestByName(e) {
    this._requestType = RequestedPage.REQUEST_TYPE_NAME;
    this._requestName = e;
  }
  resetRequest() {
    this._requestType = RequestedPage.REQUEST_TYPE_NONE;
    this._requestedOfferId = -1;
  }
  get requestType() {
    return this._requestType;
  }
  get requestId() {
    return this._requestId;
  }
  get requestedOfferId() {
    return this._requestedOfferId;
  }
  set requestedOfferId(e) {
    this._requestedOfferId = e;
  }
  get requestName() {
    return this._requestName;
  }
};
