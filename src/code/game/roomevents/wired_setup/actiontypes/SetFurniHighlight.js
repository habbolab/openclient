var SetFurniHighlight = class SetFurniHighlight extends DefaultActionType {
  static {
    __name(this, "SetFurniHighlight");
  }
  static AUDIENCE_SELECTED_USERS = 0;
  static AUDIENCE_EVERYONE = 1;
  static HIGHLIGHT_COLORS = [
    16777215, 16772910, 16758528, 16747008, 16734774, 16724016, 16724855, 16733627, 15741144, 12076287, 7883007,
    4611327, 2395391, 2146303, 2156016, 1628592, 2149480, 5300272, 10546464, 16557530, 12291417,
  ];
  _audienceDropdown;
  _everyoneInfoShown = false;
  _targetUsers = false;
  _highlightTypePicker;
  _highlightWarning;
  _strengthDropdown;
  _activeColorPalette;
  _fullColorPalette;
  _tintColorPalette;
  _colorSection;
  _animationDropdown;
  _easingDropdown;
  _easingSection;
  get code() {
    return ActionTypeCodes.SET_FURNI_HIGHLIGHT;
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
            SetFurniHighlight.AUDIENCE_SELECTED_USERS,
            "${wiredfurni.params.furni_visualization.audience.selected_users}",
          ),
          new ExpandableDropdownOption(
            SetFurniHighlight.AUDIENCE_EVERYONE,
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
    let typeOptions = [
      new ExpandableDropdownOption(FurniHighlightType.OUTLINE, "${wiredfurni.params.set_furni_highlight.type.0}"),
      new ExpandableDropdownOption(FurniHighlightType.SOFT_GLOW, "${wiredfurni.params.set_furni_highlight.type.1}"),
      new ExpandableDropdownOption(FurniHighlightType.DARKEN, "${wiredfurni.params.set_furni_highlight.type.2}"),
      new ExpandableDropdownOption(FurniHighlightType.COLOR_TINT, "${wiredfurni.params.set_furni_highlight.type.3}"),
      new ExpandableDropdownOption(FurniHighlightType.BRIGHTEN, "${wiredfurni.params.set_furni_highlight.type.4}"),
      new ExpandableDropdownOption(
        FurniHighlightType.GLOW_WITH_OUTLINE,
        "${wiredfurni.params.set_furni_highlight.type.5}",
      ),
    ];
    if (!this.hasDarkenLevels) {
      typeOptions.splice(2, 1);
    }
    this._highlightTypePicker = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.set_furni_highlight.type}", typeOptions, (event) =>
        this.onHighlightTypeChanged(event),
      ),
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.warningTextColor;
    this._highlightWarning = presetManager.createText(
      "${wiredfurni.params.set_furni_highlight.normal_furni_warning}",
      textParam,
    );
    this._highlightWarning.visible = false;
    let typeSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_highlight.type}",
      presetManager.createSimpleListView(true, [this._highlightTypePicker, this._highlightWarning]),
    );
    this._strengthDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.set_furni_highlight.strength}"),
    );
    let strengthSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_highlight.strength}",
      this._strengthDropdown,
    );
    this._fullColorPalette = presetManager.createColorPalette(SetFurniHighlight.HIGHLIGHT_COLORS);
    this._tintColorPalette = presetManager.createColorPalette(SetFurniHighlight.HIGHLIGHT_COLORS.slice(1));
    this._activeColorPalette = this._fullColorPalette;
    this._colorSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_highlight.color}",
      presetManager.createSimpleListView(true, [this._fullColorPalette, this._tintColorPalette]),
    );
    this._animationDropdown = presetManager.createDropdown(
      new DropdownParam(
        "${wiredfurni.params.set_furni_highlight.animation}",
        [
          new ExpandableDropdownOption(
            FurniHighlightAnimationMode.STEADY,
            "${wiredfurni.params.set_furni_highlight.animation.0}",
          ),
          new ExpandableDropdownOption(
            FurniHighlightAnimationMode.PULSE,
            "${wiredfurni.params.set_furni_highlight.animation.1}",
          ),
        ],
        (event) => this.onAnimationChanged(event),
      ),
    );
    let animationSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_highlight.animation}",
      this._animationDropdown,
    );
    this._easingDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.set_furni_highlight.easing}", [
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.INSTANT,
          "${wiredfurni.params.set_furni_highlight.easing.0}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.LINEAR,
          "${wiredfurni.params.set_furni_highlight.easing.1}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_IN,
          "${wiredfurni.params.set_furni_highlight.easing.2}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_OUT,
          "${wiredfurni.params.set_furni_highlight.easing.3}",
        ),
        new ExpandableDropdownOption(
          FurniTransparencyEasingMode.EASE_IN_OUT,
          "${wiredfurni.params.set_furni_highlight.easing.4}",
        ),
      ]),
    );
    this._easingSection = presetManager.createSection(
      "${wiredfurni.params.set_furni_highlight.easing}",
      this._easingDropdown,
    );
    this._easingSection.disabled = true;
    wiredUIBuilder.addElements(
      section,
      typeSection,
      strengthSection,
      this._colorSection,
      animationSection,
      this._easingSection,
    );
  }
  onEditStart(triggerable) {
    this._targetUsers = triggerable.getBoolean(6);
    let boolean = triggerable.getBoolean(0);
    if (boolean) {
      this._everyoneInfoShown = true;
    }
    this._audienceDropdown.selectedId = boolean
      ? SetFurniHighlight.AUDIENCE_EVERYONE
      : SetFurniHighlight.AUDIENCE_SELECTED_USERS;
    let highlightType = triggerable.getInt(1);
    let strength = triggerable.getInt(2);
    let color = triggerable.getInt(3) >>> 0;
    if (highlightType === FurniHighlightType.DARKEN && !this.hasDarkenLevels) {
      highlightType = FurniHighlightType.OUTLINE;
      strength = 0;
      color = SetFurniHighlight.HIGHLIGHT_COLORS[0];
    }
    this._highlightTypePicker.selectedId = highlightType;
    this.updateStrengthOptions(highlightType, highlightType === FurniHighlightType.BRIGHTEN ? strength * 2 : strength);
    this.updateColorAvailability(highlightType);
    this._activeColorPalette.color = color;
    let animationMode =
      Math.max(FurniHighlightAnimationMode.STEADY, Math.min(triggerable.getInt(4), FurniHighlightAnimationMode.PULSE)) |
      0;
    this.updateAnimationOptions(highlightType, animationMode);
    this._easingDropdown.selectedId = triggerable.getInt(5);
    this.updateHighlightWarning(highlightType);
    this.updateEasingAvailability(this._animationDropdown.selectedId);
  }
  readIntParamsFromForm() {
    let selectedId = this._animationDropdown.selectedId;
    let highlightTypeId = this._highlightTypePicker.selectedId;
    return [
      this._audienceDropdown.selectedId === SetFurniHighlight.AUDIENCE_EVERYONE ? 1 : 0,
      highlightTypeId,
      highlightTypeId === FurniHighlightType.BRIGHTEN
        ? this._strengthDropdown.selectedId / 2
        : this._strengthDropdown.selectedId,
      highlightTypeId === FurniHighlightType.DARKEN
        ? 0
        : highlightTypeId === FurniHighlightType.BRIGHTEN
          ? 16777215
          : this._activeColorPalette.color,
      selectedId,
      this._easingDropdown.selectedId,
      this._targetUsers ? 1 : 0,
    ];
  }
  onHighlightTypeChanged(expandableDropdownOption) {
    if (expandableDropdownOption != null) {
      this.updateStrengthOptions(expandableDropdownOption.id, this._strengthDropdown.selectedId);
      this.updateColorAvailability(expandableDropdownOption.id);
      this.updateHighlightWarning(expandableDropdownOption.id);
      this.updateAnimationOptions(expandableDropdownOption.id, this._animationDropdown.selectedId);
      this.updateEasingAvailability(this._animationDropdown.selectedId);
    }
  }
  onAnimationChanged(expandableDropdownOption) {
    if (expandableDropdownOption != null) {
      this.updateEasingAvailability(expandableDropdownOption.id);
    }
  }
  onAudienceChanged(expandableDropdownOption) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
    if (expandableDropdownOption.id === SetFurniHighlight.AUDIENCE_EVERYONE && !this._everyoneInfoShown) {
      this._everyoneInfoShown = true;
      this.roomEvents.windowManager.alert(
        "${wiredfurni.params.furni_visualization.audience.everyone_info.title}",
        "${wiredfurni.params.furni_visualization.audience.everyone_info.body}",
        0,
        null,
      );
    }
  }
  updateHighlightWarning(highlightType) {
    this._highlightWarning.visible = !this._targetUsers && highlightType === FurniHighlightType.COLOR_TINT;
  }
  get darkenLevels() {
    let property = this.roomEvents.getProperty("wired.furni_highlight.darken_levels");
    return (property ?? "0,10,20,30,40,50,60,70,80,90,100").split(",");
  }
  get hasDarkenLevels() {
    for (let level of this.darkenLevels) if ((Number(level) | 0) > 0) return true;
    return false;
  }
  updateStrengthOptions(highlightType, currentStrength) {
    highlightType |= 0;
    currentStrength |= 0;
    if (highlightType === FurniHighlightType.DARKEN) {
      let darkenLevels = this.darkenLevels;
      let darkenOptions = [];
      let closestLevel = Number(darkenLevels[0]) | 0;
      for (let i = 0; i < darkenLevels.length; i++) {
        let level = Number(darkenLevels[i]) | 0;
        darkenOptions.push(
          new ExpandableDropdownOption(
            level,
            level === 0 ? "${wiredfurni.params.set_furni_highlight.off}" : this.levelLabel(i),
          ),
        );
        if (Math.abs(level - currentStrength) < Math.abs(closestLevel - currentStrength)) {
          closestLevel = level;
        }
      }
      this._strengthDropdown.reinit(darkenOptions, closestLevel);
      return;
    }
    if (highlightType === FurniHighlightType.BRIGHTEN) {
      this._strengthDropdown.reinit(
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.set_furni_highlight.off}"),
          new ExpandableDropdownOption(76, "${wiredfurni.params.set_furni_highlight.on}"),
        ],
        currentStrength > 0 ? 76 : 0,
      );
      return;
    }
    let step = highlightType === FurniHighlightType.COLOR_TINT ? 25 : 100;
    let strengthOptions = [];
    for (let i = 0; i <= 100; i += step)
      strengthOptions.push(
        new ExpandableDropdownOption(
          i,
          i === 0
            ? "${wiredfurni.params.set_furni_highlight.off}"
            : step === 100
              ? "${wiredfurni.params.set_furni_highlight.on}"
              : this.levelLabel(i / step),
        ),
      );
    this._strengthDropdown.reinit(
      strengthOptions,
      Math.round(Math.max(0, Math.min(100, currentStrength)) / step) * step,
    );
  }
  updateColorAvailability(highlightType) {
    let color = this._activeColorPalette.color;
    this._activeColorPalette =
      highlightType === FurniHighlightType.COLOR_TINT ? this._tintColorPalette : this._fullColorPalette;
    this._fullColorPalette.visible = this._activeColorPalette === this._fullColorPalette;
    this._tintColorPalette.visible = this._activeColorPalette === this._tintColorPalette;
    this._activeColorPalette.color = color;
    this._colorSection.disabled =
      highlightType === FurniHighlightType.BRIGHTEN || highlightType === FurniHighlightType.DARKEN;
  }
  levelLabel(level) {
    return this.roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.params.set_furni_highlight.level",
      "",
      "level",
      String(level | 0),
    );
  }
  updateAnimationOptions(highlightType, animationMode) {
    let animationOptions = [];
    if (highlightType !== FurniHighlightType.BRIGHTEN) {
      animationOptions.push(
        new ExpandableDropdownOption(
          FurniHighlightAnimationMode.STEADY,
          "${wiredfurni.params.set_furni_highlight.animation.0}",
        ),
      );
    }
    animationOptions.push(
      new ExpandableDropdownOption(
        FurniHighlightAnimationMode.PULSE,
        "${wiredfurni.params.set_furni_highlight.animation.1}",
      ),
    );
    this._animationDropdown.reinit(
      animationOptions,
      highlightType === FurniHighlightType.BRIGHTEN ? FurniHighlightAnimationMode.PULSE : animationMode,
    );
  }
  updateEasingAvailability(animationMode) {
    this._easingSection.disabled = animationMode !== FurniHighlightAnimationMode.STEADY;
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return (
      sourceType === WiredInputSourcePicker.MERGED_SOURCE &&
      selectionIndex === 1 &&
      this._audienceDropdown.selectedId === SetFurniHighlight.AUDIENCE_EVERYONE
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
      this.updateHighlightWarning(this._highlightTypePicker.selectedId);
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
