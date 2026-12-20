var HabboMallOffer = class {
  static {
    __name(this, "HabboMallOffer");
  }
  _targetedOfferId = 0;
  _identifier = "";
  _title = "";
  _highlight = "";
  _description = "";
  _imageUrl = "";
  _smallImageUrl = "";
  _trackingState = 0;
  constructor(data) {
    this._targetedOfferId = Number(data.targetedOfferId ?? 0);
    this._identifier = String(data.identifier ?? "");
    this._title = String(data.header ?? "");
    this._highlight = String(data.highlight ?? "");
    this._description = String(data.description ?? "");
    this._imageUrl = String(data.imageUrl ?? "");
    this._smallImageUrl = String(data.smallImageUrl ?? "");
    this._trackingState = Number(data.trackingStateCode ?? 0);
  }
  get targetedOfferId() {
    return this._targetedOfferId;
  }
  get identifier() {
    return this._identifier;
  }
  get title() {
    return this._title;
  }
  get highlight() {
    return this._highlight;
  }
  get description() {
    return this._description;
  }
  get imageUrl() {
    return this._imageUrl;
  }
  get smallImageUrl() {
    return this._smallImageUrl;
  }
  get trackingState() {
    return this._trackingState;
  }
};
