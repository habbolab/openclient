var VariableFxVisibilitySettingsPreset = class VariableFxVisibilitySettingsPreset extends WiredUIPreset {
  static {
    __name(this, "VariableFxVisibilitySettingsPreset");
  }
  _messageListener;
  _state = null;
  _variables = null;
  _refreshing = false;
  _section;
  _audiencePopup;
  _visibilityAudienceDropdown;
  _showModeGroup;
  _changeOptionsContainer;
  _showDurationInput;
  _mouseHoverCheckbox;
  _updateMaskSplitter;
  _showDurationSplitter;
  _updateMaskCheckboxes;
  setupPreset(messageListener) {
    this._messageListener = messageListener;
    this._visibilityAudienceDropdown = this._presetManager.createNamedDropdown(
      new DropdownParam("", this.createAudienceOptions(), this.onAudienceChange),
      "${wiredfurni.params.variablefx.visibility.audience}",
    );
    this._audiencePopup = this._presetManager.createVariableFxAudienceVariablePopup(this.onAudienceVariableSaved);
    this._updateMaskCheckboxes = this._presetManager.createCheckboxGroup(
      [
        new CheckboxOptionParam("${wiredfurni.params.variablefx.update_mask.1}", 0),
        new CheckboxOptionParam("${wiredfurni.params.variablefx.update_mask.2}", 1),
        new CheckboxOptionParam("${wiredfurni.params.variablefx.update_mask.3}", 2),
        new CheckboxOptionParam("${wiredfurni.params.variablefx.update_mask.4}", 3),
      ],
      this.onCheckboxGroupChange,
      2,
    );
    this._mouseHoverCheckbox = this._presetManager.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.variablefx.mouse_hover}", 0)],
      this.onCheckboxGroupChange,
    );
    this._showDurationInput = this._presetManager.createNamedNumberInput(
      new NumberInputParam(3e3, 1500, 2e4, 45),
      "${wiredfurni.params.variablefx.show_duration}",
    );
    this._showDurationInput.onValueChange = this.onShowDurationChange;
    this._updateMaskSplitter = this._presetManager.createSplitter();
    this._showDurationSplitter = this._presetManager.createSplitter();
    let simpleListView = this._presetManager.createSimpleListView(true, [
      this._updateMaskCheckboxes,
      this._updateMaskSplitter,
      this._showDurationInput,
      this._showDurationSplitter,
      this._mouseHoverCheckbox,
    ]);
    this._changeOptionsContainer = this._presetManager.createPaddedContainerPreset(
      simpleListView,
      6,
      5,
      6,
      5,
      this._presetWiredStyle.createBorder(),
    );
    this._showModeGroup = this._presetManager.createRadioGroup(
      [
        new RadioButtonParam(VariableFxShowModeIds.ALWAYS, "${wiredfurni.params.variablefx.show_mode.always}"),
        new RadioButtonParam(
          VariableFxShowModeIds.WHEN_VARIABLE_CHANGES,
          "${wiredfurni.params.variablefx.show_mode.when_variable_changes}",
          null,
          this._changeOptionsContainer,
        ),
        new RadioButtonParam(VariableFxShowModeIds.NEVER, "${wiredfurni.params.variablefx.show_mode.never}"),
      ],
      this.onShowModeChange,
    );
    this._section = this._presetManager.createSection(
      "${wiredfurni.params.variablefx.visibility}",
      this._presetManager.createSimpleListView(true, [this._showModeGroup, this._visibilityAudienceDropdown]),
      SectionParam.COLLAPSED,
    );
  }
  init(state, variables) {
    this._state = state;
    this._variables = variables;
    this.refreshForState(state);
  }
  applyToState(variableFxEditorState) {
    variableFxEditorState.visibility = this._visibilityAudienceDropdown.selectedId;
    variableFxEditorState.showMode = this._showModeGroup.selected;
    variableFxEditorState.showOnMouseHover = this._mouseHoverCheckbox.get(0).selected;
    variableFxEditorState.showOnChangeMask = this._updateMaskCheckboxes.mask;
    variableFxEditorState.showDuration = this._showDurationInput.value;
  }
  refreshForState(variableFxEditorState) {
    this._refreshing = true;
    this._visibilityAudienceDropdown.reinit(this.createAudienceOptions(), variableFxEditorState.visibility);
    this._showModeGroup.selected = variableFxEditorState.showMode;
    this._mouseHoverCheckbox.get(0).selected = variableFxEditorState.showOnMouseHover;
    this._updateMaskCheckboxes.mask = variableFxEditorState.showOnChangeMask;
    this._showDurationInput.value = variableFxEditorState.showDuration;
    this._visibilityAudienceDropdown.visible = true;
    this._changeOptionsContainer.disabled =
      variableFxEditorState.showMode !== VariableFxShowModeIds.WHEN_VARIABLE_CHANGES;
    this._refreshing = false;
  }
  onAudienceChange = __name((selection) => {
    if (this._refreshing) return;
    let option = selection;
    if (option != null && VariableFxVisibilitySettingsPreset.isVariableAudience(option.id)) {
      this._audiencePopup.open(
        this._variables,
        this._state.audienceVariableId,
        this._state.visibility === VariableFxVisibilityIds.HAS_VARIABLE_VALUE,
        this._state.audienceVariableValue,
      );
      this.refreshForState(this._state);
      return;
    }
    this.stateChanged();
  }, "onAudienceChange");
  onAudienceVariableSaved = __name((variableId, hasValue, value) => {
    this._state.visibility = hasValue
      ? VariableFxVisibilityIds.HAS_VARIABLE_VALUE
      : VariableFxVisibilityIds.HAS_VARIABLE;
    this._state.audienceVariableId = variableId;
    this._state.audienceVariableValue = hasValue ? value : 0;
    this._state.sanitize();
    this.refreshForState(this._state);
    this._messageListener.variableFxStateChanged(this._state, false);
  }, "onAudienceVariableSaved");
  onShowModeChange = __name((event) => {
    this.stateChanged();
  }, "onShowModeChange");
  onCheckboxGroupChange = __name((event, checkbox) => {
    this.stateChanged();
  }, "onCheckboxGroupChange");
  onShowDurationChange = __name((event) => {
    this.stateChanged();
  }, "onShowDurationChange");
  stateChanged() {
    if (!this._refreshing) {
      this.applyToState(this._state);
      this._state.sanitize();
      this.refreshForState(this._state);
      this._messageListener.variableFxStateChanged(this._state, false);
    }
  }
  get window() {
    return this._section.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  get childPresets() {
    return [this._section, this._audiencePopup];
  }
  closePopups() {
    this._audiencePopup.hide();
  }
  createAudienceOptions() {
    let options = [];
    if (this._state == null || this._state.sourceType === WiredInputSourcePicker.USER_SOURCE) {
      options.push(
        new ExpandableDropdownOption(
          VariableFxVisibilityIds.ONLY_USER,
          "${wiredfurni.params.variablefx.visibility.only_user}",
        ),
      );
      options.push(
        new ExpandableDropdownOption(
          VariableFxVisibilityIds.GAME_TEAM,
          "${wiredfurni.params.variablefx.visibility.game_team}",
        ),
      );
    }
    options.push(new ExpandableDropdownOption(this.variableAudienceOptionId, this.variableAudienceOptionText()));
    options.push(
      new ExpandableDropdownOption(
        VariableFxVisibilityIds.EVERYONE,
        "${wiredfurni.params.variablefx.visibility.everyone}",
      ),
    );
    return options;
  }
  get variableAudienceOptionId() {
    return this._state != null && this._state.visibility === VariableFxVisibilityIds.HAS_VARIABLE_VALUE
      ? VariableFxVisibilityIds.HAS_VARIABLE_VALUE
      : VariableFxVisibilityIds.HAS_VARIABLE;
  }
  variableAudienceOptionText() {
    if (this._state == null || this._state.audienceVariableId == null || this._state.audienceVariableId === "")
      return this.loc("wiredfurni.params.variablefx.visibility.has_variable");
    let audienceVariable = this.audienceVariable;
    if (audienceVariable == null)
      return this.localizations.getLocalizationWithParams(
        "wiredfurni.params.variablefx.visibility.has_variable.named",
        "",
        "variable",
        this._state.audienceVariableId,
      );
    if (this._state.visibility === VariableFxVisibilityIds.HAS_VARIABLE_VALUE) {
      let valueText =
        RoomEventsUtil.variableValueWithString(audienceVariable, this._state.audienceVariableValue) ??
        String(this._state.audienceVariableValue);
      return this.localizations.getLocalizationWithParams(
        "wiredfurni.params.variablefx.visibility.has_variable.value",
        "",
        "variable",
        audienceVariable.variableName,
        "value",
        valueText,
      );
    }
    return this.localizations.getLocalizationWithParams(
      "wiredfurni.params.variablefx.visibility.has_variable.named",
      "",
      "variable",
      audienceVariable.variableName,
    );
  }
  get audienceVariable() {
    return this._variables == null
      ? null
      : RoomEventsUtil.findVariableById(this._variables.variables, this._state.audienceVariableId);
  }
  static isVariableAudience(optionId) {
    return optionId === VariableFxVisibilityIds.HAS_VARIABLE || optionId === VariableFxVisibilityIds.HAS_VARIABLE_VALUE;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._messageListener = null;
      this._state = null;
      this._variables = null;
      this._section = null;
      this._audiencePopup = null;
      this._visibilityAudienceDropdown = null;
      this._showModeGroup = null;
      this._changeOptionsContainer = null;
      this._showDurationInput = null;
      this._mouseHoverCheckbox = null;
      this._updateMaskSplitter = null;
      this._showDurationSplitter = null;
      this._updateMaskCheckboxes = null;
    }
  }
};
