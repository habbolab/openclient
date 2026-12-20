var SliderWindowControllerNew = class extends EventDispatcherWrapper {
  constructor(sliderContainer, minValue = 0, maxValue = 1, stepValue = 0) {
    super();
    this._sliderContainer = sliderContainer;
    this._minValue = minValue;
    this._maxValue = maxValue;
    this._stepValue = stepValue;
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
  setValue(currentValue, r = true, a = true) {
    currentValue = Math.max(this._minValue, currentValue);
    currentValue = Math.min(this._maxValue, currentValue);
    this._currentValue = currentValue;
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
  set min(minValue) {
    this._minValue = minValue;
  }
  set max(maxValue) {
    this._maxValue = maxValue;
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
    let childByName = this._sliderContainer.findChildByName("slider_button");
    if (childByName != null) {
      childByName.x = this.getSliderPosition(this._currentValue);
    }
    childByName?.parent?.invalidate();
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
      let valueAtPosition = this.getValueAtPosition(r.x);
      let s = Math.round(valueAtPosition / this._stepValue) * this._stepValue;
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
