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
  constructor(e) {
    this._targetedOfferId = Number(e.targetedOfferId ?? 0);
    this._identifier = String(e.identifier ?? "");
    this._title = String(e.header ?? "");
    this._highlight = String(e.highlight ?? "");
    this._description = String(e.description ?? "");
    this._imageUrl = String(e.imageUrl ?? "");
    this._smallImageUrl = String(e.smallImageUrl ?? "");
    this._trackingState = Number(e.trackingStateCode ?? 0);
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
