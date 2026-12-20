var UserEffectMatches = class UserEffectMatches extends DefaultConditionType {
  static {
    __name(this, "UserEffectMatches");
  }
  static _rf09535c96aca76 = -1;
  _effectDropdown;
  _rd4951cd18132e1 = false;
  _initializing = false;
  get code() {
    return ConditionCodes._rb0b310faaf6b7d;
  }
  get negativeCode() {
    return ConditionCodes._rb4c99ed4a2f334;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._effectDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.user_effect.selection}", null, (option) => {
        if (option instanceof ExpandableDropdownOption) {
          this._r7c0b4c491dd060(option);
        }
      }),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.user_effect.selection}", this._effectDropdown),
    );
  }
  onEditStart(event) {
    this._initializing = true;
    this._rd4951cd18132e1 = event.getBoolean(1);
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
            UserEffectMatches._rf09535c96aca76,
            this.loc("wiredfurni.params.user_effect.from_fx_furniture"),
          ),
        );
      }
    }
    this._effectDropdown.reinit(options, this._rd4951cd18132e1 ? UserEffectMatches._rf09535c96aca76 : event.getInt(0));
    this._initializing = false;
  }
  _r7c0b4c491dd060(option) {
    if (!this._initializing) {
      this._rd4951cd18132e1 = option.id === UserEffectMatches._rf09535c96aca76;
      this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    }
  }
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.user_effect.fx_furniture";
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.FURNI_SOURCE && selectionIndex === 0 && !this._rd4951cd18132e1;
  }
  readIntParamsFromForm() {
    return [this._rd4951cd18132e1 ? 0 : this._effectDropdown.selectedId, this._rd4951cd18132e1 ? 1 : 0];
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
