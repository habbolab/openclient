var Mouse = class {
  static {
    __name(this, "Mouse");
  }
  static _visible = true;
  static cursor = MouseCursor.AUTO;
  static show() {
    this._visible = true;
  }
  static hide() {
    this._visible = false;
  }
  static get isVisible() {
    return this._visible;
  }
};
