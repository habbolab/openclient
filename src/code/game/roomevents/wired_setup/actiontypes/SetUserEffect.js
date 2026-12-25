var SetUserEffect = class SetUserEffect extends DefaultActionType {
  static {
    __name(this, "SetUserEffect");
  }
  static EFFECT_FROM_FURNI_OPTION_ID = -1;
  _effectDropdown;
  _isEffectFromFurni = false;
  _initializing = false;
  get code() {
    return ActionTypeCodes.SET_USER_EFFECT;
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
      presetManager.createUsageInfoSection("${wiredfurni.params.user_effect.usage_info}"),
      presetManager.createSection("${wiredfurni.params.user_effect.selection}", this._effectDropdown),
    );
  }
  onEditStart(event) {
    this._initializing = true;
    this._isEffectFromFurni = event.getBoolean(1);
    let dropdownOptions = [];
    for (let effectId of event.wiredContext._rulesetVariables) {
      dropdownOptions.push(
        new ExpandableDropdownOption(
          effectId,
          effectId === 0 ? this.loc("wiredfurni.params.user_effect.none") : this.loc("fx_" + effectId),
        ),
      );
      if (effectId === 0) {
        dropdownOptions.push(
          new ExpandableDropdownOption(
            SetUserEffect.EFFECT_FROM_FURNI_OPTION_ID,
            this.loc("wiredfurni.params.user_effect.from_fx_furniture"),
          ),
        );
      }
    }
    this._effectDropdown.reinit(
      dropdownOptions,
      this._isEffectFromFurni ? SetUserEffect.EFFECT_FROM_FURNI_OPTION_ID : event.getInt(0),
    );
    this._initializing = false;
  }
  onEffectOptionSelected(option) {
    if (!this._initializing) {
      this._isEffectFromFurni = option.id === SetUserEffect.EFFECT_FROM_FURNI_OPTION_ID;
      this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    }
  }
  furniSelectionTitle(index) {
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
