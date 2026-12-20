var RunningNumberWidget = class RunningNumberWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("running_number_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
    this._windowManager?.registerUpdateReceiver(this, this._updateFrequency);
    this._widgetWindow?.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "RunningNumberWidget");
  }
  static TYPE = "running_number";
  static NUMBER_KEY = `${RunningNumberWidget.TYPE}:number`;
  static DIGITS_KEY = `${RunningNumberWidget.TYPE}:digits`;
  static COLOR_STYLE_KEY = `${RunningNumberWidget.TYPE}:color_style`;
  static UPDATE_FREQUENCY_KEY = `${RunningNumberWidget.TYPE}:update_frequency`;
  static NUMBER_DEFAULT = new PropertyStruct(RunningNumberWidget.NUMBER_KEY, 0, PropertyStruct.INT);
  static DIGITS_DEFAULT = new PropertyStruct(RunningNumberWidget.DIGITS_KEY, 8, PropertyStruct.UINT);
  static COLOR_STYLE_DEFAULT = new PropertyStruct(RunningNumberWidget.COLOR_STYLE_KEY, 0, PropertyStruct.INT);
  static UPDATE_FREQUENCY_DEFAULT = new PropertyStruct(
    RunningNumberWidget.UPDATE_FREQUENCY_KEY,
    50,
    PropertyStruct.INT,
  );
  _disposed = false;
  _widgetRoot = null;
  _colorStyle = Number(RunningNumberWidget.COLOR_STYLE_DEFAULT.value);
  _digits = Number(RunningNumberWidget.DIGITS_DEFAULT.value);
  _updateFrequency = Number(RunningNumberWidget.UPDATE_FREQUENCY_DEFAULT.value);
  _newNumber = Number(RunningNumberWidget.NUMBER_DEFAULT.value);
  _displayedNumber = 0;
  _millisSinceLastUpdate = 0;
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager?.removeUpdateReceiver(this);
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get properties() {
    let e = [];
    if (!this._disposed) {
      e.push(RunningNumberWidget.NUMBER_DEFAULT.withValue(this.colorStyle));
      e.push(RunningNumberWidget.COLOR_STYLE_DEFAULT.withValue(this.colorStyle));
      e.push(RunningNumberWidget.DIGITS_DEFAULT.withValue(this.digits));
      e.push(RunningNumberWidget.UPDATE_FREQUENCY_DEFAULT.withValue(this.updateFrequency));
    }
    return e;
  }
  set properties(e) {
    if (!this._disposed)
      for (let t of e)
        switch (t.key) {
          case RunningNumberWidget.NUMBER_KEY:
            this.number = Number(t.value);
            break;
          case RunningNumberWidget.DIGITS_KEY:
            this.digits = Number(t.value);
            break;
          case RunningNumberWidget.COLOR_STYLE_KEY:
            this.colorStyle = Number(t.value);
            break;
          case RunningNumberWidget.UPDATE_FREQUENCY_KEY:
            this.updateFrequency = Number(t.value);
            break;
        }
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  update(e) {
    if (!(this._displayedNumber >= this.number)) {
      this._millisSinceLastUpdate += e;
      if (this._millisSinceLastUpdate > this._updateFrequency) {
        this._displayedNumber = Math.min(
          this._newNumber,
          this._displayedNumber + this._millisSinceLastUpdate / this._updateFrequency,
        );
        this._millisSinceLastUpdate -= this._updateFrequency;
      }
      this.fieldValue = this._displayedNumber;
    }
  }
  get digits() {
    return this._digits;
  }
  set digits(digits) {
    this._digits = digits;
  }
  get colorStyle() {
    return this._colorStyle;
  }
  set colorStyle(colorStyle) {
    this._colorStyle = colorStyle;
  }
  get updateFrequency() {
    return this._updateFrequency;
  }
  set updateFrequency(updateFrequency) {
    this._updateFrequency = updateFrequency;
  }
  get number() {
    return this._newNumber;
  }
  set number(newNumber) {
    this._newNumber = newNumber;
  }
  set initialNumber(e) {
    this._displayedNumber = e;
    this._newNumber = e;
    this.fieldValue = this._displayedNumber;
  }
  set fieldValue(e) {
    let t = String(Math.trunc(e));
    for (; t.length < this._digits;) t = `0${t}`;
    let childByName = this._widgetRoot?.findChildByName("number_field");
    if (childByName != null) {
      childByName.text = t;
      childByName.invalidate();
    }
  }
};
