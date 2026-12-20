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
  set text(text) {
    this._text = text;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get icon() {
    return this._icon;
  }
  set icon(icon) {
    this._icon = icon;
  }
  get modal() {
    return this._modal;
  }
  set modal(modal) {
    this._modal = modal;
  }
};
