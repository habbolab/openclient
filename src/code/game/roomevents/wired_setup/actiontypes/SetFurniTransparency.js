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
  buildInputs(e, t, r) {
    this._audienceDropdown = e.createDropdown(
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
        (d) => this.onAudienceChanged(d),
      ),
    );
    let a = e.createSection("${wiredfurni.params.furni_visualization.audience}", this._audienceDropdown);
    this._visibilityGroup = e.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.set_furni_transparency.visible}"),
      new RadioButtonParam(100, "${wiredfurni.params.set_furni_transparency.invisible}"),
    ]);
    let s = e.createSection("${wiredfurni.params.set_furni_transparency.visibility}", this._visibilityGroup);
    this._allowClickThrough = e.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.set_furni_transparency.allow_click_through}"),
    );
    let o = e.createSection("${wiredfurni.params.set_furni_transparency.click_handling}", this._allowClickThrough);
    this._easingDropdown = e.createDropdown(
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
    r.addElements(a, s, o, e.createSection("${wiredfurni.params.set_furni_transparency.easing}", this._easingDropdown));
  }
  onEditStart(e) {
    this._targetUsers = e.getBoolean(4);
    let t = e.getBoolean(0);
    if (t) {
      this._everyoneInfoShown = true;
    }
    this._audienceDropdown.selectedId = t
      ? SetFurniTransparency.AUDIENCE_EVERYONE
      : SetFurniTransparency.AUDIENCE_SELECTED_USERS;
    this._visibilityGroup.selected = e.getInt(1) === 100 ? 100 : 0;
    this._allowClickThrough.selected = e.getBoolean(2);
    this._easingDropdown.selectedId = e.getInt(3);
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
  onAudienceChanged(e) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
    if (e.id === SetFurniTransparency.AUDIENCE_EVERYONE && !this._everyoneInfoShown) {
      this._everyoneInfoShown = true;
      this.roomEvents.windowManager.alert(
        "${wiredfurni.params.furni_visualization.audience.everyone_info.title}",
        "${wiredfurni.params.furni_visualization.audience.everyone_info.body}",
        0,
        null,
      );
    }
  }
  isInputSourceDisabled(e, t) {
    return (
      t === WiredInputSourcePicker.MERGED_SOURCE &&
      e === 1 &&
      this._audienceDropdown.selectedId === SetFurniTransparency.AUDIENCE_EVERYONE
    );
  }
  mergedSelections() {
    return [
      [0, 1],
      [-1, 0],
    ];
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.target"
      : "wiredfurni.params.visualization.visibility_audience";
  }
  mergedSourceOptions(e) {
    return e === 0 ? super.mergedSourceOptions(e) : [WiredInputSourcePicker.USER_SOURCE];
  }
  hasCustomTypePicker(e) {
    return e === 1;
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._targetUsers = t === WiredInputSourcePicker.USER_SOURCE;
    }
  }
  getMergedType(e) {
    return e === 1 || this._targetUsers ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
