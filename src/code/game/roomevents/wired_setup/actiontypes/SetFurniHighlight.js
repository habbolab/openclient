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
  buildInputs(e, t, r) {
    this._audienceDropdown = e.createDropdown(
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
        (l) => this.onAudienceChanged(l),
      ),
    );
    let a = e.createSection("${wiredfurni.params.furni_visualization.audience}", this._audienceDropdown);
    let s = [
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
      s.splice(2, 1);
    }
    this._highlightTypePicker = e.createDropdown(
      new DropdownParam("${wiredfurni.params.set_furni_highlight.type}", s, (l) => this.onHighlightTypeChanged(l)),
    );
    let o = new TextParam(TextParam.MODE_MULTILINE);
    o.textColor = t.warningTextColor;
    this._highlightWarning = e.createText("${wiredfurni.params.set_furni_highlight.normal_furni_warning}", o);
    this._highlightWarning.visible = false;
    let d = e.createSection(
      "${wiredfurni.params.set_furni_highlight.type}",
      e.createSimpleListView(true, [this._highlightTypePicker, this._highlightWarning]),
    );
    this._strengthDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.set_furni_highlight.strength}"));
    let c = e.createSection("${wiredfurni.params.set_furni_highlight.strength}", this._strengthDropdown);
    this._fullColorPalette = e.createColorPalette(SetFurniHighlight.HIGHLIGHT_COLORS);
    this._tintColorPalette = e.createColorPalette(SetFurniHighlight.HIGHLIGHT_COLORS.slice(1));
    this._activeColorPalette = this._fullColorPalette;
    this._colorSection = e.createSection(
      "${wiredfurni.params.set_furni_highlight.color}",
      e.createSimpleListView(true, [this._fullColorPalette, this._tintColorPalette]),
    );
    this._animationDropdown = e.createDropdown(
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
        (l) => this.onAnimationChanged(l),
      ),
    );
    let f = e.createSection("${wiredfurni.params.set_furni_highlight.animation}", this._animationDropdown);
    this._easingDropdown = e.createDropdown(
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
    this._easingSection = e.createSection("${wiredfurni.params.set_furni_highlight.easing}", this._easingDropdown);
    this._easingSection.disabled = true;
    r.addElements(a, d, c, this._colorSection, f, this._easingSection);
  }
  onEditStart(e) {
    this._targetUsers = e.getBoolean(6);
    let t = e.getBoolean(0);
    if (t) {
      this._everyoneInfoShown = true;
    }
    this._audienceDropdown.selectedId = t
      ? SetFurniHighlight.AUDIENCE_EVERYONE
      : SetFurniHighlight.AUDIENCE_SELECTED_USERS;
    let r = e.getInt(1);
    let a = e.getInt(2);
    let s = e.getInt(3) >>> 0;
    if (r === FurniHighlightType.DARKEN && !this.hasDarkenLevels) {
      r = FurniHighlightType.OUTLINE;
      a = 0;
      s = SetFurniHighlight.HIGHLIGHT_COLORS[0];
    }
    this._highlightTypePicker.selectedId = r;
    this.updateStrengthOptions(r, r === FurniHighlightType.BRIGHTEN ? a * 2 : a);
    this.updateColorAvailability(r);
    this._activeColorPalette.color = s;
    let o = Math.max(FurniHighlightAnimationMode.STEADY, Math.min(e.getInt(4), FurniHighlightAnimationMode.PULSE)) | 0;
    this.updateAnimationOptions(r, o);
    this._easingDropdown.selectedId = e.getInt(5);
    this.updateHighlightWarning(r);
    this.updateEasingAvailability(this._animationDropdown.selectedId);
  }
  readIntParamsFromForm() {
    let e = this._animationDropdown.selectedId;
    let t = this._highlightTypePicker.selectedId;
    return [
      this._audienceDropdown.selectedId === SetFurniHighlight.AUDIENCE_EVERYONE ? 1 : 0,
      t,
      t === FurniHighlightType.BRIGHTEN ? this._strengthDropdown.selectedId / 2 : this._strengthDropdown.selectedId,
      t === FurniHighlightType.DARKEN
        ? 0
        : t === FurniHighlightType.BRIGHTEN
          ? 16777215
          : this._activeColorPalette.color,
      e,
      this._easingDropdown.selectedId,
      this._targetUsers ? 1 : 0,
    ];
  }
  onHighlightTypeChanged(e) {
    if (e != null) {
      this.updateStrengthOptions(e.id, this._strengthDropdown.selectedId);
      this.updateColorAvailability(e.id);
      this.updateHighlightWarning(e.id);
      this.updateAnimationOptions(e.id, this._animationDropdown.selectedId);
      this.updateEasingAvailability(this._animationDropdown.selectedId);
    }
  }
  onAnimationChanged(e) {
    if (e != null) {
      this.updateEasingAvailability(e.id);
    }
  }
  onAudienceChanged(e) {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
    if (e.id === SetFurniHighlight.AUDIENCE_EVERYONE && !this._everyoneInfoShown) {
      this._everyoneInfoShown = true;
      this.roomEvents.windowManager.alert(
        "${wiredfurni.params.furni_visualization.audience.everyone_info.title}",
        "${wiredfurni.params.furni_visualization.audience.everyone_info.body}",
        0,
        null,
      );
    }
  }
  updateHighlightWarning(e) {
    this._highlightWarning.visible = !this._targetUsers && e === FurniHighlightType.COLOR_TINT;
  }
  get darkenLevels() {
    let e = this.roomEvents.getProperty("wired.furni_highlight.darken_levels");
    return (e ?? "0,10,20,30,40,50,60,70,80,90,100").split(",");
  }
  get hasDarkenLevels() {
    for (let e of this.darkenLevels) if ((Number(e) | 0) > 0) return true;
    return false;
  }
  updateStrengthOptions(e, t) {
    e |= 0;
    t |= 0;
    if (e === FurniHighlightType.DARKEN) {
      let s = this.darkenLevels;
      let o = [];
      let d = Number(s[0]) | 0;
      for (let c = 0; c < s.length; c++) {
        let f = Number(s[c]) | 0;
        o.push(
          new ExpandableDropdownOption(
            f,
            f === 0 ? "${wiredfurni.params.set_furni_highlight.off}" : this.levelLabel(c),
          ),
        );
        if (Math.abs(f - t) < Math.abs(d - t)) {
          d = f;
        }
      }
      this._strengthDropdown.reinit(o, d);
      return;
    }
    if (e === FurniHighlightType.BRIGHTEN) {
      this._strengthDropdown.reinit(
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.set_furni_highlight.off}"),
          new ExpandableDropdownOption(76, "${wiredfurni.params.set_furni_highlight.on}"),
        ],
        t > 0 ? 76 : 0,
      );
      return;
    }
    let r = e === FurniHighlightType.COLOR_TINT ? 25 : 100;
    let a = [];
    for (let s = 0; s <= 100; s += r)
      a.push(
        new ExpandableDropdownOption(
          s,
          s === 0
            ? "${wiredfurni.params.set_furni_highlight.off}"
            : r === 100
              ? "${wiredfurni.params.set_furni_highlight.on}"
              : this.levelLabel(s / r),
        ),
      );
    this._strengthDropdown.reinit(a, Math.round(Math.max(0, Math.min(100, t)) / r) * r);
  }
  updateColorAvailability(e) {
    let t = this._activeColorPalette.color;
    this._activeColorPalette = e === FurniHighlightType.COLOR_TINT ? this._tintColorPalette : this._fullColorPalette;
    this._fullColorPalette.visible = this._activeColorPalette === this._fullColorPalette;
    this._tintColorPalette.visible = this._activeColorPalette === this._tintColorPalette;
    this._activeColorPalette.color = t;
    this._colorSection.disabled = e === FurniHighlightType.BRIGHTEN || e === FurniHighlightType.DARKEN;
  }
  levelLabel(e) {
    return this.roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.params.set_furni_highlight.level",
      "",
      "level",
      String(e | 0),
    );
  }
  updateAnimationOptions(e, t) {
    let r = [];
    if (e !== FurniHighlightType.BRIGHTEN) {
      r.push(
        new ExpandableDropdownOption(
          FurniHighlightAnimationMode.STEADY,
          "${wiredfurni.params.set_furni_highlight.animation.0}",
        ),
      );
    }
    r.push(
      new ExpandableDropdownOption(
        FurniHighlightAnimationMode.PULSE,
        "${wiredfurni.params.set_furni_highlight.animation.1}",
      ),
    );
    this._animationDropdown.reinit(r, e === FurniHighlightType.BRIGHTEN ? FurniHighlightAnimationMode.PULSE : t);
  }
  updateEasingAvailability(e) {
    this._easingSection.disabled = e !== FurniHighlightAnimationMode.STEADY;
  }
  isInputSourceDisabled(e, t) {
    return (
      t === WiredInputSourcePicker.MERGED_SOURCE &&
      e === 1 &&
      this._audienceDropdown.selectedId === SetFurniHighlight.AUDIENCE_EVERYONE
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
      this.updateHighlightWarning(this._highlightTypePicker.selectedId);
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
