var SliderWindowControllerNew = class extends EventDispatcherWrapper {
  constructor(t, r = 0, a = 1, s = 0) {
    super();
    this._sliderContainer = t;
    this._minValue = r;
    this._maxValue = a;
    this._stepValue = s;
    this.sliderButton.procedure = this.sliderProcedure;
  }
  static {
    __name(this, "SliderWindowControllerNew");
  }
  _currentValue = 0;
  _sliderDragging = false;
  dispose() {
    super.dispose();
    this._sliderContainer?.dispose();
    this._sliderContainer = null;
  }
  setValue(t, r = true, a = true) {
    t = Math.max(this._minValue, t);
    t = Math.min(this._maxValue, t);
    this._currentValue = t;
    if (r) {
      this.updateSliderPosition();
    }
    if (a) {
      this.dispatchEvent(new FlashEvent(FlashEvent.CHANGE));
    }
  }
  getValue() {
    return this._currentValue;
  }
  set min(t) {
    this._minValue = t;
  }
  set max(t) {
    this._maxValue = t;
  }
  moveSliderToRight() {
    this._sliderDragging = false;
    if (this._stepValue !== 0) {
      this.setValue(this._currentValue + this._stepValue);
    }
  }
  moveSliderToLeft() {
    this._sliderDragging = false;
    if (this._stepValue !== 0) {
      this.setValue(this._currentValue - this._stepValue);
    }
  }
  updateSliderPosition() {
    if (this._sliderContainer == null) return;
    let t = this._sliderContainer.findChildByName("slider_button");
    if (t != null) {
      t.x = this.getSliderPosition(this._currentValue);
    }
    t?.parent?.invalidate();
  }
  getSliderPosition(t) {
    return Math.trunc(this.referenceWidth * ((t - this._minValue) / (this._maxValue - this._minValue)));
  }
  getValueAtPosition(t) {
    return (t / this.referenceWidth) * (this._maxValue - this._minValue) + this._minValue;
  }
  sliderProcedure = __name((t, r) => {
    if (t.type === WindowMouseEvent.DOWN) {
      this._sliderDragging = true;
    }
    if (this._sliderDragging && (t.type === WindowMouseEvent.UP || t.type === WindowMouseEvent.UP_OUTSIDE)) {
      this._sliderDragging = false;
    }
    if (!(!this._sliderDragging || t.type !== WindowEvent.WINDOW_EVENT_RELOCATED) && this._stepValue !== 0) {
      let a = this.getValueAtPosition(r.x);
      let s = Math.round(a / this._stepValue) * this._stepValue;
      this.setValue(s, false);
    }
  }, "sliderProcedure");
  get referenceWidth() {
    return this.sliderMovementArea.width - this.sliderButton.width;
  }
  get sliderMovementArea() {
    return this._sliderContainer.findChildByName("slider_movement_area");
  }
  get sliderButton() {
    return this._sliderContainer.findChildByName("slider_button");
  }
};
