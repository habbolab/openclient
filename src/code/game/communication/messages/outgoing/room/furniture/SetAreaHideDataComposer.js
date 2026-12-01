var SetAreaHideDataComposer = class {
  static {
    __name(this, "SetAreaHideDataComposer");
  }
  constructor(e, t, r, a, s, o, d, c) {
    this._furniId = e;
    this._rootX = t;
    this._rootY = r;
    this._width = a;
    this._length = s;
    this._invisibilityEnabled = o;
    this._wallItemsEnabled = d;
    this._invert = c;
  }
  getMessageArray() {
    return [
      this._furniId,
      this._rootX,
      this._rootY,
      this._width,
      this._length,
      this._invisibilityEnabled,
      this._wallItemsEnabled,
      this._invert,
    ];
  }
  dispose() {}
};
