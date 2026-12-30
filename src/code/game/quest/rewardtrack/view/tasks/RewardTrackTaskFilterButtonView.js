var RewardTrackTaskFilterButtonView = class RewardTrackTaskFilterButtonView {
  constructor(window, filter, labelKey, owner, theme) {
    this._window = window;
    this._filter = filter;
    this._owner = owner;
    this._theme = theme;
    this._theme.applyTo(this._window);
    this._defaultNotSelectedColor = this.notSelectedShape.color;
    this._defaultNotSelectedBorderColor = this.notSelectedShape.strokeColor;
    this.selectedView.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this.selectedView.interactiveCursorDisabled = true;
    this.buttonText.text = "${" + labelKey + "}";
    this._naturalWidth = Math.max(RewardTrackTaskFilterButtonView.MIN_WIDTH, Math.ceil(this.buttonText.textWidth) + 18);
    this._window.addEventListener(WindowMouseEvent.CLICK, this._onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
  }
  static {
    __name(this, "RewardTrackTaskFilterButtonView");
  }
  static MIN_WIDTH = 64;
  _naturalWidth;
  static SELECTED_TEXT_COLOR = 4294967295;
  static NOT_SELECTED_TEXT_COLOR = 4282664004;
  _defaultNotSelectedColor;
  _defaultNotSelectedBorderColor;
  _active = false;
  _hovered = false;
  _disposed = false;
  layout(width) {
    let buttonText = this.buttonText;
    let text = buttonText.text;
    this.window.width = width;
    buttonText.width = width - 8;
    buttonText.x = 4;
    if (buttonText.textWidth > buttonText.width && !this._window.toolTipCaption) {
      this._window.toolTipCaption = text;
      buttonText.autoSize = TextFieldAutoSize.NONE;
      buttonText.overflowReplace = "...";
    }
  }
  setActive(active) {
    this._active = active;
    this.refreshState();
  }
  _onClick = __name(() => {
    this._owner.setFilter(this._filter);
  }, "_onClick");
  onWindowMouseOver = __name(() => {
    this._hovered = true;
    this.refreshState();
  }, "onWindowMouseOver");
  onWindowMouseOut = __name(() => {
    this._hovered = false;
    this.refreshState();
  }, "onWindowMouseOut");
  refreshState() {
    this.selectedView.visible = this._active;
    this.notSelectedShape.visible = !this._active;
    this.notSelectedShape.color =
      !this._active && this._hovered ? this._theme.lightColor : this._defaultNotSelectedColor;
    this.notSelectedShape.strokeColor =
      !this._active && this._hovered ? this._theme.darkColor : this._defaultNotSelectedBorderColor;
    this.buttonText.textColor = this._active
      ? RewardTrackTaskFilterButtonView.SELECTED_TEXT_COLOR
      : RewardTrackTaskFilterButtonView.NOT_SELECTED_TEXT_COLOR;
    this._window.interactiveCursorDisabled = this._active;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window.removeEventListener(WindowMouseEvent.CLICK, this._onClick);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onWindowMouseOver);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onWindowMouseOut);
      this._window.dispose();
      this._window = null;
      this._owner = null;
      this._theme = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get selectedView() {
    return this._window.findChildByName("selected_view");
  }
  get notSelectedShape() {
    return this._window.findChildByName("notselected_shape");
  }
  get buttonText() {
    return this._window.findChildByName("button_text");
  }
};
