var ColorTransitioner = class {
  static {
    __name(this, "ColorTransitioner");
  }
  _color = 16777215;
  _light = 255;
  _originalColor = 16777215;
  _startLight = 255;
  _targetColor = 16777215;
  _targetLight = 255;
  _colorChangedTime = 0;
  _colorTransitionLength = 0;
  constructor(e = 16777215, t = 255) {
    this._color = e;
    this._light = t;
    this._originalColor = e;
    this._startLight = t;
    this._targetColor = e;
    this._targetLight = t;
  }
  startTransition(targetColor, targetLight, colorChangedTime, colorTransitionLength = 1500) {
    this._originalColor = this._color;
    this._startLight = this._light;
    this._targetColor = targetColor;
    this._targetLight = targetLight;
    this._colorChangedTime = colorChangedTime;
    this._colorTransitionLength = colorTransitionLength;
  }
  updateColor(e) {
    if (!this._colorChangedTime) return false;
    if (e - this._colorChangedTime >= this._colorTransitionLength) {
      this._color = this._targetColor;
      this._light = this._targetLight;
      this._colorChangedTime = 0;
    } else {
      let t = (this._originalColor >> 16) & 255;
      let r = (this._originalColor >> 8) & 255;
      let a = this._originalColor & 255;
      let s = (this._targetColor >> 16) & 255;
      let o = (this._targetColor >> 8) & 255;
      let d = this._targetColor & 255;
      let c = (e - this._colorChangedTime) / this._colorTransitionLength;
      t = t + (s - t) * c;
      r = r + (o - r) * c;
      a = a + (d - a) * c;
      this._color = ((t << 16) + (r << 8) + a) >>> 0;
      this._light = this._startLight + (this._targetLight - this._startLight) * c;
    }
    return true;
  }
  get color() {
    let e = ColorConverter.rgbToHSL(this._color);
    e = (e & 16776960) + this._light;
    return ColorConverter.hslToRGB(e);
  }
};
