var WiredUserHighlightMessageParser = class {
  static {
    __name(this, "WiredUserHighlightMessageParser");
  }
  _roomIndices = null;
  _highlightType = 0;
  _strength = 0;
  _color = 0;
  _animationMode = 0;
  _easingMode = 0;
  flush() {
    this._roomIndices = [];
    this._highlightType = 0;
    this._strength = 0;
    this._color = 0;
    this._animationMode = 0;
    this._easingMode = 0;
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._roomIndices = [];
    for (let r = 0; r < t; r++) this._roomIndices.push(e.readInteger());
    this._highlightType = e.readInteger();
    this._strength = e.readInteger();
    this._color = e.readInteger();
    this._animationMode = e.readInteger();
    this._easingMode = e.readInteger();
    return true;
  }
  get roomIndices() {
    return this._roomIndices;
  }
  get highlightType() {
    return this._highlightType;
  }
  get strength() {
    return this._strength;
  }
  get color() {
    return this._color;
  }
  get animationMode() {
    return this._animationMode;
  }
  get easingMode() {
    return this._easingMode;
  }
};
