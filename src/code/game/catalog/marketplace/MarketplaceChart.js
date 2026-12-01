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
    let r = new BitmapData(e, t, true, 16777215);
    if (!this.available) return r;
    this._yMax = 0;
    for (let l of this._y)
      if (l > this._yMax) {
        this._yMax = l;
      }
    let a = Math.pow(10, Math.max(this._yMax.toString().length - 1, 0));
    this._yMax = Math.ceil(this._yMax / a) * a;
    let s = new TextField();
    s.embedFonts = true;
    let o = new FlashTextFormat();
    o.font = "Volter";
    o.size = 9;
    s.defaultTextFormat = o;
    s.text = this._yMax.toString();
    r.draw(s);
    this._chartWidth = e - s.textWidth - 2;
    this._plotHeight = t - s.textHeight;
    let d = s.textWidth;
    s.text = "0";
    r.draw(s, { a: 1, b: 0, c: 0, d: 1, tx: d - s.textWidth + 1, ty: t - s.textHeight - 1 });
    let f = r.getSyncedSurfaceCanvas?.()?.getContext?.("2d") ?? null;
    if (f == null) return r;
    f.save();
    f.translate(e - this._chartWidth, (t - this._plotHeight) / 2);
    f.strokeStyle = "#cccccc";
    f.lineWidth = 1;
    f.beginPath();
    f.moveTo(0, 0);
    f.lineTo(0, this._plotHeight);
    for (let l = 0; l <= 5; l++) {
      let b = ((this._plotHeight - 1) / 5) * l;
      f.moveTo(0, b);
      f.lineTo(this._chartWidth - 1, b);
    }
    f.stroke();
    f.strokeStyle = "#0000ff";
    f.lineWidth = 2;
    f.beginPath();
    f.moveTo(this.getX(0), this.getY(0));
    for (let l = 1; l < this._x.length; l++) f.lineTo(this.getX(l), this.getY(l));
    f.stroke();
    f.restore();
    return r;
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
