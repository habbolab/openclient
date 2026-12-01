var HelpBubbleItem = class {
  static {
    __name(this, "HelpBubbleItem");
  }
  _name = "";
  _text = "";
  _icon = "";
  _modal = false;
  get text() {
    return this._text;
  }
  set text(e) {
    this._text = e;
  }
  get name() {
    return this._name;
  }
  set name(e) {
    this._name = e;
  }
  get icon() {
    return this._icon;
  }
  set icon(e) {
    this._icon = e;
  }
  get modal() {
    return this._modal;
  }
  set modal(e) {
    this._modal = e;
  }
};
