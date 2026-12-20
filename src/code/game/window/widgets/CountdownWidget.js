var CountdownWidget = class CountdownWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("clock_base_xml")?.content,
    );
    this._counterTemplate = this._widgetRoot?.getListItemByName("counter");
    this._countdownWidgetSeparatorTemplate = this._widgetRoot?.getListItemByName("separator");
    this.digits = Number(CountdownWidget.DIGITS_DEFAULT.value);
    this._windowManager?.registerUpdateReceiver(this, 10);
    this._widgetWindow?.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
  }
  static {
    __name(this, "CountdownWidget");
  }
  static TYPE = "countdown";
  static RUNNING_KEY = `${CountdownWidget.TYPE}:running`;
  static DIGITS_KEY = `${CountdownWidget.TYPE}:digits`;
  static SECONDS_KEY = `${CountdownWidget.TYPE}:seconds`;
  static COLOR_STYLE_KEY = `${CountdownWidget.TYPE}:color_style`;
  static RUNNING_DEFAULT = new PropertyStruct(CountdownWidget.RUNNING_KEY, false, PropertyStruct.BOOLEAN);
  static DIGITS_DEFAULT = new PropertyStruct(CountdownWidget.DIGITS_KEY, 3, PropertyStruct.UINT);
  static SECONDS_DEFAULT = new PropertyStruct(CountdownWidget.SECONDS_KEY, 0, PropertyStruct.INT);
  static COLOR_STYLE_DEFAULT = new PropertyStruct(CountdownWidget.COLOR_STYLE_KEY, 0, PropertyStruct.INT);
  static UNIT_KEY_PREFIX = "countdown_clock_unit_";
  static UNIT_KEYS = ["weeks", "days", "hours", "minutes", "seconds"];
  static UNIT_SECONDS = [604800, 86400, 3600, 60, 1];
  static UNIT_MAX_VALUES = [100, 7, 24, 60, 60];
  static COLOR_STYLES_VALUES = [0, 16777215];
  static COLOR_STYLES_ETCHING_VALUES = [3003121663, 0];
  _disposed = false;
  _widgetRoot = null;
  _counterTemplate = null;
  _countdownWidgetSeparatorTemplate = null;
  _running = !!CountdownWidget.RUNNING_DEFAULT.value;
  _startSeconds = Number(CountdownWidget.SECONDS_DEFAULT.value);
  _startTime = getTimer();
  _colorStyle = Number(CountdownWidget.COLOR_STYLE_DEFAULT.value);
  _displayedTime = -1;
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      this._counterTemplate?.dispose();
      this._counterTemplate = null;
      this._countdownWidgetSeparatorTemplate?.dispose();
      this._countdownWidgetSeparatorTemplate = null;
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
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  update(e) {
    this.updateTime();
  }
  get properties() {
    return this._disposed
      ? []
      : [
          CountdownWidget.RUNNING_DEFAULT.withValue(this._running),
          CountdownWidget.DIGITS_DEFAULT.withValue(this.digits),
          CountdownWidget.SECONDS_DEFAULT.withValue(this.seconds),
          CountdownWidget.COLOR_STYLE_DEFAULT.withValue(this.colorStyle),
        ];
  }
  set properties(e) {
    if (!this._disposed)
      for (let t of e)
        switch (t.key) {
          case CountdownWidget.RUNNING_KEY:
            this.running = !!t.value;
            break;
          case CountdownWidget.DIGITS_KEY:
            this.digits = Number(t.value);
            break;
          case CountdownWidget.SECONDS_KEY:
            this.seconds = Number(t.value);
            break;
          case CountdownWidget.COLOR_STYLE_KEY:
            this.colorStyle = Number(t.value);
            break;
        }
  }
  get colorStyle() {
    return this._colorStyle;
  }
  set colorStyle(e) {
    this._colorStyle = Math.trunc(e);
    let numListItems = this._widgetRoot?.numListItems ?? 0;
    for (let i = 0; i < numListItems; i++) {
      let childByName = this._widgetRoot?.getListItemAt(i)?.getChildByName("unit");
      if (childByName == null) continue;
      let o = childByName.textColor;
      let d = childByName.etchingColor;
      if (this._colorStyle >= 0 && this._colorStyle < CountdownWidget.COLOR_STYLES_VALUES.length) {
        o = CountdownWidget.COLOR_STYLES_VALUES[this._colorStyle];
        d = CountdownWidget.COLOR_STYLES_ETCHING_VALUES[this._colorStyle];
      }
      childByName.textColor = o;
      childByName.etchingColor = d;
    }
  }
  get running() {
    return this._running;
  }
  set running(running) {
    if (this._running && !running) {
      this._startSeconds = this.seconds;
    }
    if (!this._running && running) {
      this._startTime = getTimer();
    }
    this._running = running;
  }
  get digits() {
    return ((this._widgetRoot?.numListItems ?? 0) + 1) / 2;
  }
  set digits(e) {
    let t = Math.max(2, Math.min(4, Math.trunc(e)));
    if (!(
      t === this.digits ||
      this._widgetRoot == null ||
      this._counterTemplate == null ||
      this._countdownWidgetSeparatorTemplate == null
    )) {
      this._widgetRoot.removeListItems();
      for (let i = 0; i < t; i++) {
        if (i !== 0) {
          this._widgetRoot.addListItem(this._countdownWidgetSeparatorTemplate.clone());
        }
        this._widgetRoot.addListItem(this._counterTemplate.clone());
      }
      this.updateTime(true);
    }
  }
  get seconds() {
    return this._running
      ? Math.max(0, this._startSeconds - Math.trunc((getTimer() - this._startTime) / 1e3))
      : this._startSeconds;
  }
  set seconds(e) {
    this._startSeconds = Math.trunc(e);
    this._startTime = getTimer();
    this.updateTime();
  }
  updateTime(e = false) {
    let seconds = this.seconds;
    if (seconds === this._displayedTime && !e) return;
    let digits = this.digits;
    let maxUnitIndex = CountdownWidget.getMaxUnitIndex(digits, seconds);
    for (let i = 0; i < digits; i++) {
      let o = maxUnitIndex + i;
      let d = this._widgetRoot?.getListItemAt(i * 2);
      if (d == null) continue;
      let c = Math.trunc(seconds / CountdownWidget.UNIT_SECONDS[o]) % CountdownWidget.UNIT_MAX_VALUES[o];
      let childByName = d.getChildByName("value");
      let childByName2 = d.getChildByName("unit");
      if (childByName != null) {
        childByName.caption = `${c < 10 ? "0" : ""}${c}`;
      }
      if (childByName2 != null) {
        childByName2.caption = `\${${CountdownWidget.UNIT_KEY_PREFIX}${CountdownWidget.UNIT_KEYS[o]}}`;
      }
    }
    this._displayedTime = seconds;
  }
  static getMaxUnitIndex(e, t) {
    let r = 0;
    for (; r < CountdownWidget.UNIT_SECONDS.length - e; r++) if (t >= CountdownWidget.UNIT_SECONDS[r]) return r;
    return r;
  }
};
