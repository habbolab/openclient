var SetFurniTransparency = class SetFurniTransparency extends DefaultActionType {
  static {
    __name(this, "SetFurniTransparency");
  }
  static AUDIENCE_SELECTED_USERS = 0;
  static AUDIENCE_EVERYONE = 1;
  _audienceDropdown;
  _everyoneInfoShown = false;
  _targetUsers = false;
  _visibilityGroup;
  _allowClickThrough;
  _easingDropdown;
  get code() {
    return ActionTypeCodes.SET_FURNI_TRANSPARENCY;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._audienceDropdown = presetManager.createDropdown(
      new DropdownParam(
        "${wiredfurni.params.furni_visualization.audience}",
        [
          new ExpandableDropdownOption(
            SetFurniTransparency.AUDIENCE_SELECTED_USERS,
            "${wiredfurni.params.furni_visualization.audience.selected_users}",
          ),
          new ExpandableDropdownOption(
            SetFurniTransparency.AUDIENCE_EVERYONE,
            "${wiredfurni.params.furni_visualization.audience.everyone}",
          ),
        ],
        (event) => this.onAudienceChanged(event),
      ),
    );
    let section = presetManager.createSection(
      "${wiredfurni.params.furni_visualization.audience}",
      this._audienceDropdown,
    );
    this._visibilityGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.set_furni_transparency.visible}"),
      new RadioButtonParam(100, "${wiredfurni.params.set_furni_transparency.invisible}"),
    ]);
    let visibilitySection = presetManager.createSection(
      "${wiredfurni.params.set_furni_transparency.visibility}",
      this._visibilityGroup,
    );
    this._allowClickThrough = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.set_furni_transparency.allow_click_through}"),
    );
    let clickHandlingSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_transparency.click_handling}",
      this._allowClickThrough,
    );
    this._easingDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.set_furni_transparency.easing}", [
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.INSTANT,
          "${wiredfurni.params.set_furni_transparency.easing.0}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.LINEAR,
          "${wiredfurni.params.set_furni_transparency.easing.1}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_IN,
          "${wiredfurni.params.set_furni_transparency.easing.2}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_OUT,
          "${wiredfurni.params.set_furni_transparency.easing.3}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_IN_OUT,
          "${wiredfurni.params.set_furni_transparency.easing.4}",
        ),
      ]),
    );
    wiredUIBuilder.addElements(
      section,
      visibilitySection,
      clickHandlingSection,
      presetManager.createSection("${wiredfurni.params.set_furni_transparency.easing}", this._easingDropdown),
    );
  }
  onEditStart(triggerable) {
    this._targetUsers = triggerable.getBoolean(4);
    let boolean = triggerable.getBoolean(0);
    if (boolean) {
      this._everyoneInfoShown = true;
    }
    this._audienceDropdown.selectedId = boolean
      ? SetFurniTransparency.AUDIENCE_EVERYONE
      : SetFurniTransparency.AUDIENCE_SELECTED_USERS;
    this._visibilityGroup.selected = triggerable.getInt(1) === 100 ? 100 : 0;
    this._allowClickThrough.selected = triggerable.getBoolean(2);
    this._easingDropdown.selectedId = triggerable.getInt(3);
  }
  readIntParamsFromForm() {
    return [
      this._audienceDropdown.selectedId === SetFurniTransparency.AUDIENCE_EVERYONE ? 1 : 0,
      this._visibilityGroup.selected,
      this._allowClickThrough.selected ? 1 : 0,
      this._easingDropdown.selectedId,
      this._targetUsers ? 1 : 0,
    ];
  }
  onAudienceChanged(expandableDropdownOption) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
    if (expandableDropdownOption.id === SetFurniTransparency.AUDIENCE_EVERYONE && !this._everyoneInfoShown) {
      this._everyoneInfoShown = true;
      this.roomEvents.windowManager.alert(
        "${wiredfurni.params.furni_visualization.audience.everyone_info.title}",
        "${wiredfurni.params.furni_visualization.audience.everyone_info.body}",
        0,
        null,
      );
    }
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return (
      sourceType === WiredInputSourcePicker.MERGED_SOURCE &&
      selectionIndex === 1 &&
      this._audienceDropdown.selectedId === SetFurniTransparency.AUDIENCE_EVERYONE
    );
  }
  mergedSelections() {
    return [
      [0, 1],
      [-1, 0],
    ];
  }
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.merged.title.target"
      : "wiredfurni.params.visualization.visibility_audience";
  }
  mergedSourceOptions(selectionIndex) {
    return selectionIndex === 0 ? super.mergedSourceOptions(selectionIndex) : [WiredInputSourcePicker.USER_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return selectionIndex === 1;
  }
  setMergedType(selectionIndex, sourceType) {
    if (selectionIndex === 0) {
      this._targetUsers = sourceType === WiredInputSourcePicker.USER_SOURCE;
    }
  }
  getMergedType(selectionIndex) {
    return selectionIndex === 1 || this._targetUsers
      ? WiredInputSourcePicker.USER_SOURCE
      : WiredInputSourcePicker.FURNI_SOURCE;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
