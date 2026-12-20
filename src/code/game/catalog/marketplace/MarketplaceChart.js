var MarketplaceChart = class {
  constructor(e, t) {
    this._x = e;
    this._y = t;
    this._x = e.slice();
    this._y = t.slice();
  }
  static {
    __name(this, "MarketplaceChart");
  }
  _chartWidth = 0;
  _plotHeight = 0;
  _xMin = -30;
  _yMax = 0;
  draw(e, t) {
    let bitmapData = new BitmapData(e, t, true, 16777215);
    if (!this.available) return bitmapData;
    this._yMax = 0;
    for (let l of this._y)
      if (l > this._yMax) {
        this._yMax = l;
      }
    let a = Math.pow(10, Math.max(this._yMax.toString().length - 1, 0));
    this._yMax = Math.ceil(this._yMax / a) * a;
    let textField = new TextField();
    textField.embedFonts = true;
    let flashTextFormat = new FlashTextFormat();
    flashTextFormat.font = "Volter";
    flashTextFormat.size = 9;
    textField.defaultTextFormat = flashTextFormat;
    textField.text = this._yMax.toString();
    bitmapData.draw(textField);
    this._chartWidth = e - textField.textWidth - 2;
    this._plotHeight = t - textField.textHeight;
    let textWidth = textField.textWidth;
    textField.text = "0";
    bitmapData.draw(textField, {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      tx: textWidth - textField.textWidth + 1,
      ty: t - textField.textHeight - 1,
    });
    let context = bitmapData.getSyncedSurfaceCanvas?.()?.getContext?.("2d") ?? null;
    if (context == null) return bitmapData;
    context.save();
    context.translate(e - this._chartWidth, (t - this._plotHeight) / 2);
    context.strokeStyle = "#cccccc";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, this._plotHeight);
    for (let i = 0; i <= 5; i++) {
      let b = ((this._plotHeight - 1) / 5) * i;
      context.moveTo(0, b);
      context.lineTo(this._chartWidth - 1, b);
    }
    context.stroke();
    context.strokeStyle = "#0000ff";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(this.getX(0), this.getY(0));
    for (let i = 1; i < this._x.length; i++) context.lineTo(this.getX(i), this.getY(i));
    context.stroke();
    context.restore();
    return bitmapData;
  }
  get available() {
    return this._x != null && this._y != null && this._x.length > 1;
  }
  getX(e) {
    return this._chartWidth + (this._chartWidth / -this._xMin) * this._x[e];
  }
  getY(e) {
    return this._plotHeight - (this._plotHeight / this._yMax) * this._y[e];
  }
};
