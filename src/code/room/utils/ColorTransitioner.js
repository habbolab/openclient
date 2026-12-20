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
  constructor(color = 16777215, light = 255) {
    this._color = color;
    this._light = light;
    this._originalColor = color;
    this._startLight = light;
    this._targetColor = color;
    this._targetLight = light;
  }
  startTransition(targetColor, targetLight, colorChangedTime, colorTransitionLength = 1500) {
    this._originalColor = this._color;
    this._startLight = this._light;
    this._targetColor = targetColor;
    this._targetLight = targetLight;
    this._colorChangedTime = colorChangedTime;
    this._colorTransitionLength = colorTransitionLength;
  }
  updateColor(time) {
    if (!this._colorChangedTime) return false;
    if (time - this._colorChangedTime >= this._colorTransitionLength) {
      this._color = this._targetColor;
      this._light = this._targetLight;
      this._colorChangedTime = 0;
    } else {
      let red = (this._originalColor >> 16) & 255;
      let green = (this._originalColor >> 8) & 255;
      let blue = this._originalColor & 255;
      let targetRed = (this._targetColor >> 16) & 255;
      let targetGreen = (this._targetColor >> 8) & 255;
      let targetBlue = this._targetColor & 255;
      let progress = (time - this._colorChangedTime) / this._colorTransitionLength;
      red = red + (targetRed - red) * progress;
      green = green + (targetGreen - green) * progress;
      blue = blue + (targetBlue - blue) * progress;
      this._color = ((red << 16) + (green << 8) + blue) >>> 0;
      this._light = this._startLight + (this._targetLight - this._startLight) * progress;
    }
    return true;
  }
  get color() {
    let hsl = ColorConverter.rgbToHSL(this._color);
    hsl = (hsl & 16776960) + this._light;
    return ColorConverter.hslToRGB(hsl);
  }
};
