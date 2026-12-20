var VariableLeaderboardChoiceRowView = class VariableLeaderboardChoiceRowView {
  constructor(regionWindow, variableId, displayName, selectCallback) {
    this._variableId = variableId;
    this._selectCallback = selectCallback;
    this._window = regionWindow.clone();
    this.displayName = displayName;
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
    this._window.color = VariableLeaderboardChoiceRowView.NORMAL_BACKGROUND_COLOR;
  }
  static {
    __name(this, "VariableLeaderboardChoiceRowView");
  }
  static NORMAL_BACKGROUND_COLOR = 4293848814;
  static HOVER_COLOR = 4292335575;
  _window;
  _disposed = false;
  set selected(selected) {
    this.selectionIcon.visible = !!selected;
    this.choiceText.visible = !selected;
    this.selectedChoiceText.visible = !!selected;
  }
  set displayName(displayName) {
    this.choiceText.text = displayName;
    this.selectedChoiceText.text = displayName;
  }
  onClick = __name((...args) => {
    this._selectCallback(this._variableId);
  }, "onClick");
  onOver = __name((...args) => {
    this._window.color = VariableLeaderboardChoiceRowView.HOVER_COLOR;
  }, "onOver");
  onOut = __name((...args) => {
    this._window.color = VariableLeaderboardChoiceRowView.NORMAL_BACKGROUND_COLOR;
  }, "onOut");
  get window() {
    return this._window;
  }
  get variableId() {
    return this._variableId;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null && !this._window.disposed) {
        this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
        this._window.removeEventListener(WindowMouseEvent.OVER, this.onOver);
        this._window.removeEventListener(WindowMouseEvent.OUT, this.onOut);
        this._window.dispose();
      }
      this._window = this._variableId = this._selectCallback = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get selectionIcon() {
    return this._window.findChildByName("choice_selection");
  }
  get choiceText() {
    return this._window.findChildByName("choice_text");
  }
  get selectedChoiceText() {
    return this._window.findChildByName("selected_choice_text");
  }
};
