var NineSplitSprite = class NineSplitSprite {
  constructor(bitmapData, widths, heights) {
    this._bitmapData = bitmapData;
    this._widths = widths;
    this._heights = heights;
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
  render(width, height) {
    let bitmap = new Bitmap(new BitmapData(width, height, true, 16777215));
    this.renderOn(bitmap, new FlashRectangle(0, 0, width, height));
    return bitmap;
  }
  renderOn(bitmap, bounds) {
    let left = bounds.x;
    let top = bounds.y;
    let width = bounds.width;
    let height = bounds.height;
    let sourceXs = [0, this._widths[0], this._widths[0] + this._widths[1]];
    let sourceYs = [0, this._heights[0], this._heights[0] + this._heights[1]];
    let widths = this._widths;
    let heights = this._heights;
    let targetXs = [left, left + this._widths[0], left + width - this._widths[2]];
    let targetYs = [top, top + this._heights[0], top + height - this._heights[2]];
    let targetWidths = [this._widths[0], width - this._widths[0] - this._widths[2], this._widths[2]];
    let targetHeights = [this._heights[0], height - this._heights[0] - this._heights[2], this._heights[2]];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        if (targetWidths[i] < 1 || targetHeights[j] < 1 || widths[i] < 1 || heights[j] < 1) continue;
        let flashRectangle = new FlashRectangle(sourceXs[i], sourceYs[j], widths[i], heights[j]);
        if (i !== 1 && j !== 1)
          bitmap.bitmapData?.copyPixels(this._bitmapData, flashRectangle, new FlashPoint(targetXs[i], targetYs[j]));
        else {
          let targetRectangle = new FlashRectangle(targetXs[i], targetYs[j], targetWidths[i], targetHeights[j]);
          bitmap.bitmapData?.draw(
            this._bitmapData,
            MathUtil.rectangleTransformMatrix(flashRectangle, targetRectangle),
            null,
            null,
            targetRectangle,
            false,
          );
        }
      }
  }
  get bitmapData() {
    return this._bitmapData;
  }
};
