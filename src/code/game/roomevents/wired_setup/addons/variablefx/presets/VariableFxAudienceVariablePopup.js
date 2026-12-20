var VariableFxAudienceVariablePopup = class VariableFxAudienceVariablePopup extends WiredUIPreset {
  static {
    __name(this, "VariableFxAudienceVariablePopup");
  }
  static WIDTH = 300;
  static DESKTOP_WINDOW_LAYER = 1;
  onSave = null;
  _refreshing = false;
  _framePreset;
  _audienceVariablePicker;
  _selectValueGroup;
  _selectValueOption;
  _audienceValueInput;
  _saveButton;
  _cancelButton;
  _buttonRowPreset;
  _listViewPreset;
  _paddedListContainer;
  setupPreset(onSave) {
    this.onSave = onSave;
    this._audienceVariablePicker = this._presetManager.createVariablePicker(
      VariableFxAudienceVariablePopup.variableSelectionFilter,
      this.onVariableSelected,
    );
    this._selectValueGroup = this._presetManager.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.variablefx.audience_popup.select_value}", 0)],
      this.onSelectValueChange,
    );
    this._selectValueOption = this._selectValueGroup.get(0);
    this._audienceValueInput = this._presetManager.createNamedNumberInput(
      new NumberInputParam(0, -2147483648, 2147483647, 45, 0, false, true),
      "${wiredfurni.params.variablefx.audience_popup.value}",
    );
    this._saveButton = this._presetManager.createButton(
      this.loc("wiredfurni.params.variablefx.audience_popup.save"),
      this.onSaveClicked,
    );
    this._cancelButton = this._presetManager.createButton(this.loc("cancel"), this.hide);
    this._buttonRowPreset = this._presetManager.createButtonRow([this._saveButton, this._cancelButton]);
    this._listViewPreset = this._presetManager.createSimpleListView(true, [
      this._audienceVariablePicker,
      this._selectValueGroup,
      this._audienceValueInput,
    ]);
    this._listViewPreset.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._paddedListContainer = this._presetManager.createPaddedContainerPreset(this._listViewPreset, 8, 8, 8, 8);
    this._framePreset = this._presetManager.createFramePreset(
      [this._paddedListContainer, this._buttonRowPreset],
      this.hide,
    );
    this._framePreset.title = this.loc("wiredfurni.params.variablefx.audience_popup.title");
    this._framePreset.resizeToWidth(VariableFxAudienceVariablePopup.WIDTH);
    this._framePreset.window.visible = false;
  }
  open(
    unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
    variableId,
    selectValue,
    value,
  ) {
    this._refreshing = true;
    this._audienceVariablePicker.init(
      unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
      variableId,
      WiredInputSourcePicker.USER_SOURCE,
    );
    this._selectValueOption.selected = selectValue;
    this._audienceValueInput.value = value;
    this._refreshing = false;
    this.refreshValueControls();
    this.show();
  }
  show() {
    if (this._framePreset.window.parent == null) {
      this._roomEvents.windowManager
        .getDesktop(VariableFxAudienceVariablePopup.DESKTOP_WINDOW_LAYER)
        .addChild(this._framePreset.window);
    }
    this._framePreset.window.visible = true;
    this._framePreset.window.center();
    this._framePreset.window.activate();
  }
  hide = __name(() => {
    if (this._framePreset.window.parent != null) {
      this._roomEvents.windowManager
        .getDesktop(VariableFxAudienceVariablePopup.DESKTOP_WINDOW_LAYER)
        .removeChild(this._framePreset.window);
    }
    this._framePreset.window.visible = false;
  }, "hide");
  onSaveClicked = __name(() => {
    let selected = this._audienceVariablePicker.selected;
    if (selected != null) {
      this.onSave?.(
        this._audienceVariablePicker.finalizeSelection,
        this._selectValueOption.selected && selected.hasValue,
        this._audienceValueInput.value,
      );
      this.hide();
    }
  }, "onSaveClicked");
  onVariableSelected = __name((event) => {
    if (!this._refreshing) {
      this.refreshValueControls();
    }
  }, "onVariableSelected");
  onSelectValueChange = __name((checkboxId, selected) => {
    if (!this._refreshing) {
      this.refreshValueControls();
    }
  }, "onSelectValueChange");
  refreshValueControls() {
    let selected = this._audienceVariablePicker.selected;
    let hasValue = selected != null && selected.hasValue;
    if (!hasValue && this._selectValueOption.selected) {
      this._refreshing = true;
      this._selectValueOption.selected = false;
      this._refreshing = false;
    }
    this._selectValueOption.disabled = !hasValue;
    this._audienceValueInput.disabled = !hasValue || !this._selectValueOption.selected;
    this._saveButton.disabled = selected == null;
  }
  static variableSelectionFilter(wiredVariable) {
    return !wiredVariable.requiresExecutionContext;
  }
  get window() {
    return this._framePreset.window;
  }
  get childPresets() {
    return [this._framePreset];
  }
  dispose() {
    if (!this.disposed) {
      this.hide();
      super.dispose();
      this.onSave = null;
      this._framePreset = null;
      this._audienceVariablePicker = null;
      this._selectValueGroup = null;
      this._selectValueOption = null;
      this._audienceValueInput = null;
      this._saveButton = null;
      this._cancelButton = null;
      this._buttonRowPreset = null;
      this._listViewPreset = null;
      this._paddedListContainer = null;
    }
  }
};
