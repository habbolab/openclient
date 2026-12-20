var ColorButton = class extends Button {
  static {
    __name(this, "ColorButton");
  }
  _index = 0;
  _club = false;
  _color = -1;
  _colorBmd;
  constructor(x, y, callback, glowColour = 16777215, color = 16777215) {
    super("", new FlashRectangle(x, y, 44, 46), false, callback, glowColour);
    this._colorBmd = getLoaderUiBitmapData("button_color_inside_png");
    this._color = color;
    if (color > 0) {
      this.setColor(color);
    }
  }
  setColor(color) {
    this._color = color;
    let loaderUiBitmapData = getLoaderUiBitmapData("button_color_inside_png");
    let colorTransform = new ColorTransform();
    colorTransform.color = color;
    loaderUiBitmapData.colorTransform(
      new FlashRectangle(0, 0, loaderUiBitmapData.width, loaderUiBitmapData.height),
      colorTransform,
    );
    this._colorBmd = loaderUiBitmapData;
  }
  set index(index) {
    this._index = index;
  }
  get index() {
    return this._index;
  }
  set club(club) {
    this._club = club;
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
