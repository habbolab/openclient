var WiredFurniHighlightMessageParser = class {
  static {
    __name(this, "WiredFurniHighlightMessageParser");
  }
  _furniIds = null;
  _highlightType = 0;
  _strength = 0;
  _color = 0;
  _animationMode = 0;
  _easingMode = 0;
  flush() {
    this._furniIds = [];
    this._highlightType = 0;
    this._strength = 0;
    this._color = 0;
    this._animationMode = 0;
    this._easingMode = 0;
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._furniIds = [];
    for (let i = 0; i < count; i++) this._furniIds.push(wrapper.readInteger());
    this._highlightType = wrapper.readInteger();
    this._strength = wrapper.readInteger();
    this._color = wrapper.readInteger();
    this._animationMode = wrapper.readInteger();
    this._easingMode = wrapper.readInteger();
    return true;
  }
  get furniIds() {
    return this._furniIds;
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
