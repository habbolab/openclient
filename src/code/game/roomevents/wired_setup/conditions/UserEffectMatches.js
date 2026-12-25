var UserEffectMatches = class UserEffectMatches extends DefaultConditionType {
  static {
    __name(this, "UserEffectMatches");
  }
  static EFFECT_FROM_FURNI_OPTION_ID = -1;
  _effectDropdown;
  _isEffectFromFurni = false;
  _initializing = false;
  get code() {
    return ConditionCodes.USER_EFFECT_MATCHES;
  }
  get negativeCode() {
    return ConditionCodes.NOT_USER_EFFECT_MATCHES;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._effectDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.user_effect.selection}", null, (option) => {
        if (option instanceof ExpandableDropdownOption) {
          this.onEffectOptionSelected(option);
        }
      }),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.user_effect.selection}", this._effectDropdown),
    );
  }
  onEditStart(event) {
    this._initializing = true;
    this._isEffectFromFurni = event.getBoolean(1);
    let options = [];
    for (let effectId of event.wiredContext._rulesetVariables) {
      options.push(
        new ExpandableDropdownOption(
          effectId,
          effectId === 0 ? this.loc("wiredfurni.params.user_effect.none") : this.loc("fx_" + effectId),
        ),
      );
      if (effectId === 0) {
        options.push(
          new ExpandableDropdownOption(
            UserEffectMatches.EFFECT_FROM_FURNI_OPTION_ID,
            this.loc("wiredfurni.params.user_effect.from_fx_furniture"),
          ),
        );
      }
    }
    this._effectDropdown.reinit(
      options,
      this._isEffectFromFurni ? UserEffectMatches.EFFECT_FROM_FURNI_OPTION_ID : event.getInt(0),
    );
    this._initializing = false;
  }
  onEffectOptionSelected(option) {
    if (!this._initializing) {
      this._isEffectFromFurni = option.id === UserEffectMatches.EFFECT_FROM_FURNI_OPTION_ID;
      this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    }
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.user_effect.fx_furniture";
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.FURNI_SOURCE && selectionIndex === 0 && !this._isEffectFromFurni;
  }
  readIntParamsFromForm() {
    return [this._isEffectFromFurni ? 0 : this._effectDropdown.selectedId, this._isEffectFromFurni ? 1 : 0];
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
