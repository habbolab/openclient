var SendSignal = class extends DefaultActionType {
  static {
    __name(this, "SendSignal");
  }
  _signalOptions = null;
  _ignoreCheckboxEvents = false;
  get code() {
    return ActionTypeCodes.SEND_SIGNAL;
  }
  get negativeCode() {
    return ActionTypeCodes.NEG_SEND_SIGNAL;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._signalOptions = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam(this.l("signal.split_furni")), new CheckboxOptionParam(this.l("signal.split_users"))],
      this.onChangeCheckbox,
    );
    wiredUIBuilder.addElements(presetManager.createSection(this.l("signal.send_options"), this._signalOptions));
  }
  onEditStart(triggerable) {
    this._ignoreCheckboxEvents = true;
    this._signalOptions.get(0).selected = triggerable.getBoolean(0);
    this._signalOptions.get(1).selected = triggerable.getBoolean(1);
    this._ignoreCheckboxEvents = false;
  }
  readIntParamsFromForm() {
    return [this._signalOptions.get(0).selected ? 1 : 0, this._signalOptions.get(1).selected ? 1 : 0];
  }
  furniSelectionTitle(index) {
    return index === 0
      ? "wiredfurni.params.sources.furni.title.signal_antenna"
      : "wiredfurni.params.sources.furni.title.signal_forward";
  }
  userSelectionTitle(index) {
    return "wiredfurni.params.sources.users.title.signal_forward";
  }
  onChangeCheckbox = __name((optionIndex, selected) => {
    if (!this._ignoreCheckboxEvents) {
      if (selected) {
        this.roomEvents.windowManager.confirm(
          "${wiredfurni.params.signal_warning.title}",
          "${wiredfurni.params.signal_warning.desc}",
          0,
          (confirmWindow, windowEvent) => {
            confirmWindow.dispose();
            if (windowEvent.type !== WindowEvent.WINDOW_EVENT_OK) {
              this._signalOptions.get(optionIndex).selected = false;
            }
          },
        );
      }
    }
  }, "onChangeCheckbox");
};
