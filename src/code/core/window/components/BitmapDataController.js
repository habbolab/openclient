var BitmapDataController = class extends WindowController {
  static {
    __name(this, "BitmapDataController");
  }
  _bitmapData = null;
  _pivot = PivotPoint.CENTER;
  _stretchedX = false;
  _stretchedY = false;
  _zoomX = 1;
  _zoomY = 1;
  _greyscale = false;
  _etchingColor = 0;
  _etchingPoint = new FlashPoint(0, -1);
  _fitSizeToContents = false;
  _flipX = false;
  _flipY = false;
  _wrapX = false;
  _wrapY = false;
  _rotation = 0;
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    let propertyDefaults = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    let p = PivotPoint.pivotFromName(String(propertyDefaults.get(PropertyKeys.PIVOT_POINT).value));
    let m = !!propertyDefaults.get(PropertyKeys.STRETCHED_X).value;
    let v = !!propertyDefaults.get(PropertyKeys.STRETCHED_Y).value;
    let w = Number(propertyDefaults.get(PropertyKeys.ZOOM_X).value);
    let I = Number(propertyDefaults.get(PropertyKeys.ZOOM_Y).value);
    let C = !!propertyDefaults.get(PropertyKeys.WRAP_X).value;
    let W = !!propertyDefaults.get(PropertyKeys.WRAP_Y).value;
    let T = !!propertyDefaults.get(PropertyKeys.FLIP_X).value;
    let k = !!propertyDefaults.get(PropertyKeys.FLIP_Y).value;
    let S = Number(propertyDefaults.get(PropertyKeys.ROTATION).value);
    this._bitmapData = null;
    this._pivot = p;
    this._stretchedX = m;
    this._stretchedY = v;
    this._zoomX = w;
    this._zoomY = I;
    this._greyscale = false;
    this._etchingColor = 0;
    this._etchingPoint = new FlashPoint(0, -1);
    this._fitSizeToContents = false;
    this._flipX = T;
    this._flipY = k;
    this._wrapX = C;
    this._wrapY = W;
    this._rotation = S;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  dispose() {
    this._bitmapData = null;
    super.dispose();
  }
  get bitmapData() {
    return this._bitmapData;
  }
  get pivotPoint() {
    return this._pivot;
  }
  set pivotPoint(pivot) {
    this._pivot = pivot;
  }
  get stretchedX() {
    return this._stretchedX;
  }
  set stretchedX(stretchedX) {
    this._stretchedX = stretchedX;
  }
  get stretchedY() {
    return this._stretchedY;
  }
  set stretchedY(stretchedY) {
    this._stretchedY = stretchedY;
  }
  get zoomX() {
    return this._zoomX;
  }
  set zoomX(zoomX) {
    this._zoomX = zoomX;
    this.fitSize();
  }
  get zoomY() {
    return this._zoomY;
  }
  set zoomY(zoomY) {
    this._zoomY = zoomY;
    this.fitSize();
  }
  get greyscale() {
    return this._greyscale;
  }
  set greyscale(greyscale) {
    this._greyscale = greyscale;
  }
  get etchingColor() {
    return this._etchingColor;
  }
  set etchingColor(etchingColor) {
    this._etchingColor = etchingColor;
  }
  get fitSizeToContents() {
    return this._fitSizeToContents;
  }
  set fitSizeToContents(fitSizeToContents) {
    this._fitSizeToContents = fitSizeToContents;
    this.fitSize();
  }
  get etchingPoint() {
    return this._etchingPoint ?? (this._etchingPoint = new FlashPoint(0, -1));
  }
  set etching(e) {
    this.etchingColor = Number(e[0] ?? 0);
    this._etchingPoint = new FlashPoint(Number(e[1] ?? 0), Number(e[2] ?? 0));
  }
  get wrapX() {
    return this._wrapX;
  }
  set wrapX(wrapX) {
    this._wrapX = wrapX;
  }
  get wrapY() {
    return this._wrapY;
  }
  set wrapY(wrapY) {
    this._wrapY = wrapY;
  }
  get flipX() {
    return this._flipX;
  }
  set flipX(flipX) {
    this._flipX = flipX;
  }
  get flipY() {
    return this._flipY;
  }
  set flipY(flipY) {
    this._flipY = flipY;
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(rotation) {
    this._rotation = rotation;
  }
  fitSize() {
    if (this._fitSizeToContents && this._bitmapData != null) {
      this.width = Math.abs(this._bitmapData.width * this._zoomX);
      this.height = Math.abs(this._bitmapData.height * this._zoomY);
    }
  }
  get properties() {
    let e = [...super.properties];
    e.push(this.createProperty(PropertyKeys.PIVOT_POINT, PivotPoint.PIVOT_NAMES[this._pivot]));
    e.push(this.createProperty(PropertyKeys.STRETCHED_X, this._stretchedX));
    e.push(this.createProperty(PropertyKeys.STRETCHED_Y, this._stretchedY));
    e.push(this.createProperty(PropertyKeys.WRAP_X, this._wrapX));
    e.push(this.createProperty(PropertyKeys.WRAP_Y, this._wrapY));
    e.push(this.createProperty(PropertyKeys.FLIP_X, this._flipX));
    e.push(this.createProperty(PropertyKeys.FLIP_Y, this._flipY));
    e.push(this.createProperty(PropertyKeys.ZOOM_X, this._zoomX));
    e.push(this.createProperty(PropertyKeys.ZOOM_Y, this._zoomY));
    e.push(this.createProperty(PropertyKeys.GREYSCALE, this._greyscale));
    e.push(this.createProperty(PropertyKeys.ETCHING_COLOR, this._etchingColor));
    e.push(this.createProperty(PropertyKeys.FIT_SIZE_TO_CONTENTS, this._fitSizeToContents));
    e.push(this.createProperty(PropertyKeys.ROTATION, this._rotation));
    return e;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.PIVOT_POINT:
          this._pivot = PivotPoint.pivotFromName(String(t.value));
          break;
        case PropertyKeys.STRETCHED_X:
          this._stretchedX = !!t.value;
          break;
        case PropertyKeys.STRETCHED_Y:
          this._stretchedY = !!t.value;
          break;
        case PropertyKeys.ZOOM_X:
          this._zoomX = Number(t.value);
          break;
        case PropertyKeys.ZOOM_Y:
          this._zoomY = Number(t.value);
          break;
        case PropertyKeys.WRAP_X:
          this._wrapX = !!t.value;
          break;
        case PropertyKeys.WRAP_Y:
          this._wrapY = !!t.value;
          break;
        case PropertyKeys.FLIP_X:
          this._flipX = !!t.value;
          break;
        case PropertyKeys.FLIP_Y:
          this._flipY = !!t.value;
          break;
        case PropertyKeys.GREYSCALE:
          this._greyscale = !!t.value;
          break;
        case PropertyKeys.ETCHING_COLOR:
          this._etchingColor = Number(t.value);
          break;
        case PropertyKeys.FIT_SIZE_TO_CONTENTS:
          this.fitSizeToContents = t.value;
          break;
        case PropertyKeys.ROTATION:
          this._rotation = Number(t.value);
          break;
      }
    super.properties = e;
  }
};
