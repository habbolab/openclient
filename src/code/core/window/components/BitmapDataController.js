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
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    let propertyDefaults = context.getWindowFactory().getThemeManager().getPropertyDefaults(style);
    let pivot = PivotPoint.pivotFromName(String(propertyDefaults.get(PropertyKeys.PIVOT_POINT).value));
    let stretchedX = !!propertyDefaults.get(PropertyKeys.STRETCHED_X).value;
    let stretchedY = !!propertyDefaults.get(PropertyKeys.STRETCHED_Y).value;
    let zoomX = Number(propertyDefaults.get(PropertyKeys.ZOOM_X).value);
    let zoomY = Number(propertyDefaults.get(PropertyKeys.ZOOM_Y).value);
    let wrapX = !!propertyDefaults.get(PropertyKeys.WRAP_X).value;
    let wrapY = !!propertyDefaults.get(PropertyKeys.WRAP_Y).value;
    let flipX = !!propertyDefaults.get(PropertyKeys.FLIP_X).value;
    let flipY = !!propertyDefaults.get(PropertyKeys.FLIP_Y).value;
    let rotation = Number(propertyDefaults.get(PropertyKeys.ROTATION).value);
    this._bitmapData = null;
    this._pivot = pivot;
    this._stretchedX = stretchedX;
    this._stretchedY = stretchedY;
    this._zoomX = zoomX;
    this._zoomY = zoomY;
    this._greyscale = false;
    this._etchingColor = 0;
    this._etchingPoint = new FlashPoint(0, -1);
    this._fitSizeToContents = false;
    this._flipX = flipX;
    this._flipY = flipY;
    this._wrapX = wrapX;
    this._wrapY = wrapY;
    this._rotation = rotation;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
  set etching(etching) {
    this.etchingColor = Number(etching[0] ?? 0);
    this._etchingPoint = new FlashPoint(Number(etching[1] ?? 0), Number(etching[2] ?? 0));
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
    let properties = [...super.properties];
    properties.push(this.createProperty(PropertyKeys.PIVOT_POINT, PivotPoint.PIVOT_NAMES[this._pivot]));
    properties.push(this.createProperty(PropertyKeys.STRETCHED_X, this._stretchedX));
    properties.push(this.createProperty(PropertyKeys.STRETCHED_Y, this._stretchedY));
    properties.push(this.createProperty(PropertyKeys.WRAP_X, this._wrapX));
    properties.push(this.createProperty(PropertyKeys.WRAP_Y, this._wrapY));
    properties.push(this.createProperty(PropertyKeys.FLIP_X, this._flipX));
    properties.push(this.createProperty(PropertyKeys.FLIP_Y, this._flipY));
    properties.push(this.createProperty(PropertyKeys.ZOOM_X, this._zoomX));
    properties.push(this.createProperty(PropertyKeys.ZOOM_Y, this._zoomY));
    properties.push(this.createProperty(PropertyKeys.GREYSCALE, this._greyscale));
    properties.push(this.createProperty(PropertyKeys.ETCHING_COLOR, this._etchingColor));
    properties.push(this.createProperty(PropertyKeys.FIT_SIZE_TO_CONTENTS, this._fitSizeToContents));
    properties.push(this.createProperty(PropertyKeys.ROTATION, this._rotation));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.PIVOT_POINT:
          this._pivot = PivotPoint.pivotFromName(String(property.value));
          break;
        case PropertyKeys.STRETCHED_X:
          this._stretchedX = !!property.value;
          break;
        case PropertyKeys.STRETCHED_Y:
          this._stretchedY = !!property.value;
          break;
        case PropertyKeys.ZOOM_X:
          this._zoomX = Number(property.value);
          break;
        case PropertyKeys.ZOOM_Y:
          this._zoomY = Number(property.value);
          break;
        case PropertyKeys.WRAP_X:
          this._wrapX = !!property.value;
          break;
        case PropertyKeys.WRAP_Y:
          this._wrapY = !!property.value;
          break;
        case PropertyKeys.FLIP_X:
          this._flipX = !!property.value;
          break;
        case PropertyKeys.FLIP_Y:
          this._flipY = !!property.value;
          break;
        case PropertyKeys.GREYSCALE:
          this._greyscale = !!property.value;
          break;
        case PropertyKeys.ETCHING_COLOR:
          this._etchingColor = Number(property.value);
          break;
        case PropertyKeys.FIT_SIZE_TO_CONTENTS:
          this.fitSizeToContents = property.value;
          break;
        case PropertyKeys.ROTATION:
          this._rotation = Number(property.value);
          break;
      }
    super.properties = properties;
  }
};
