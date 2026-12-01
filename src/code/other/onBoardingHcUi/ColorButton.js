var ColorButton = class extends Button {
  static {
    __name(this, "ColorButton");
  }
  _index = 0;
  _club = false;
  _color = -1;
  _colorBmd;
  constructor(e, t, r, a = 16777215, s = 16777215) {
    super("", new FlashRectangle(e, t, 44, 46), false, r, a);
    this._colorBmd = getLoaderUiBitmapData("button_color_inside_png");
    this._color = s;
    if (s > 0) {
      this.setColor(s);
    }
  }
  setColor(e) {
    this._color = e;
    let t = getLoaderUiBitmapData("button_color_inside_png");
    let r = new ColorTransform();
    r.color = e;
    t.colorTransform(new FlashRectangle(0, 0, t.width, t.height), r);
    this._colorBmd = t;
  }
  set index(e) {
    this._index = e;
  }
  get index() {
    return this._index;
  }
  set club(e) {
    this._club = e;
  }
  get club() {
    return this._club;
  }
  get defaultBackground() {
    return createColorButtonBitmap(this._colorBmd, getLoaderUiBitmapData("button_coloritem_png"), this._color);
  }
  get pressedBackground() {
    return createColorButtonBitmap(this._colorBmd, getLoaderUiBitmapData("button_color_selected_png"), this._color);
  }
  get inactiveBackground() {
    return createColorButtonBitmap(this._colorBmd, getLoaderUiBitmapData("button_coloritem_png"), this._color);
  }
  get rolloverBackground() {
    return createColorButtonBitmap(this._colorBmd, getLoaderUiBitmapData("button_color_hover_png"), this._color);
  }
};
