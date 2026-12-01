var NineSplitSprite = class NineSplitSprite {
  constructor(e, t, r) {
    this._bitmapData = e;
    this._widths = t;
    this._heights = r;
  }
  static {
    __name(this, "NineSplitSprite");
  }
  static _balloonHighlighted = null;
  static _balloonShaded = null;
  static _borderSunk = null;
  static _darkPopup = null;
  static _divider = null;
  static _frame = null;
  static _inputCorrected = null;
  static _inputError = null;
  static _inputField = null;
  static _inputCorrectedHitch = null;
  static _inputErrorHitch = null;
  static _inputFieldHitch = null;
  static _darkBalloon = null;
  static get BALLOON_HIGHLIGHTED() {
    return (NineSplitSprite._balloonHighlighted ??= new NineSplitSprite(
      getLoaderUiBitmapData("white_balloon_png"),
      [5, 4, 5],
      [11, 1, 5],
    ));
  }
  static get BALLOON_SHADED() {
    return (NineSplitSprite._balloonShaded ??= new NineSplitSprite(
      getLoaderUiBitmapData("white_balloon_png"),
      [5, 4, 5],
      [5, 1, 11],
    ));
  }
  static get BORDER_SUNK() {
    return (NineSplitSprite._borderSunk ??= new NineSplitSprite(
      getLoaderUiBitmapData("border_sunk_png"),
      [12, 2, 6],
      [14, 2, 4],
    ));
  }
  static get DARK_POPUP() {
    return (NineSplitSprite._darkPopup ??= new NineSplitSprite(
      getLoaderUiBitmapData("dark_popup_png"),
      [5, 5, 5],
      [5, 12, 5],
    ));
  }
  static get DIVIDER() {
    return (NineSplitSprite._divider ??= new NineSplitSprite(
      getLoaderUiBitmapData("divider_png"),
      [2, 2, 2],
      [8, 0, 0],
    ));
  }
  static get FRAME() {
    return (NineSplitSprite._frame ??= new NineSplitSprite(getLoaderUiBitmapData("frame_png"), [4, 3, 4], [5, 1, 7]));
  }
  static get INPUT_CORRECTED() {
    return (NineSplitSprite._inputCorrected ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_corrected_png"),
      [5, 2, 5],
      [5, 2, 6],
    ));
  }
  static get INPUT_ERROR() {
    return (NineSplitSprite._inputError ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_error_png"),
      [5, 2, 5],
      [5, 2, 6],
    ));
  }
  static get INPUT_FIELD() {
    return (NineSplitSprite._inputField ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_field_png"),
      [5, 4, 5],
      [7, 2, 5],
    ));
  }
  static get INPUT_CORRECTED_HITCH() {
    return (NineSplitSprite._inputCorrectedHitch ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_field_hitch_png"),
      [10, 310, 10],
      [5, 21, 5],
    ));
  }
  static get INPUT_ERROR_HITCH() {
    return (NineSplitSprite._inputErrorHitch ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_error_hitch_png"),
      [10, 310, 10],
      [5, 21, 5],
    ));
  }
  static get INPUT_FIELD_HITCH() {
    return (NineSplitSprite._inputFieldHitch ??= new NineSplitSprite(
      getLoaderUiBitmapData("input_field_hitch_png"),
      [10, 310, 10],
      [5, 21, 5],
    ));
  }
  static get DARK_BALLOON() {
    return (NineSplitSprite._darkBalloon ??= new NineSplitSprite(
      getLoaderUiBitmapData("block_dark_base_png"),
      [5, 4, 5],
      [11, 1, 5],
    ));
  }
  render(e, t) {
    let r = new Bitmap(new BitmapData(e, t, true, 16777215));
    this.renderOn(r, new FlashRectangle(0, 0, e, t));
    return r;
  }
  renderOn(e, t) {
    let r = t.x;
    let a = t.y;
    let s = t.width;
    let o = t.height;
    let d = [0, this._widths[0], this._widths[0] + this._widths[1]];
    let c = [0, this._heights[0], this._heights[0] + this._heights[1]];
    let f = this._widths;
    let l = this._heights;
    let b = [r, r + this._widths[0], r + s - this._widths[2]];
    let _ = [a, a + this._heights[0], a + o - this._heights[2]];
    let u = [this._widths[0], s - this._widths[0] - this._widths[2], this._widths[2]];
    let p = [this._heights[0], o - this._heights[0] - this._heights[2], this._heights[2]];
    for (let m = 0; m < 3; m++)
      for (let v = 0; v < 3; v++) {
        if (u[m] < 1 || p[v] < 1 || f[m] < 1 || l[v] < 1) continue;
        let w = new FlashRectangle(d[m], c[v], f[m], l[v]);
        if (m !== 1 && v !== 1) e.bitmapData?.copyPixels(this._bitmapData, w, new FlashPoint(b[m], _[v]));
        else {
          let I = new FlashRectangle(b[m], _[v], u[m], p[v]);
          e.bitmapData?.draw(this._bitmapData, MathUtil.rectangleTransformMatrix(w, I), null, null, I, false);
        }
      }
  }
  get bitmapData() {
    return this._bitmapData;
  }
};
