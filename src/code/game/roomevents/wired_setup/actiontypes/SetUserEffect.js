var SetUserEffect = class SetUserEffect extends DefaultActionType {
  static {
    __name(this, "SetUserEffect");
  }
  static _rf09535c96aca76 = -1;
  _effectDropdown;
  _rd4951cd18132e1 = false;
  _initializing = false;
  get code() {
    return ActionTypeCodes._rcf984f9c6848f1;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._effectDropdown = e.createDropdown(
      new DropdownParam("${wiredfurni.params.user_effect.selection}", null, (a) => {
        if (a instanceof ExpandableDropdownOption) {
          this._r7c0b4c491dd060(a);
        }
      }),
    );
    r.addElements(
      e.createUsageInfoSection("${wiredfurni.params.user_effect.usage_info}"),
      e.createSection("${wiredfurni.params.user_effect.selection}", this._effectDropdown),
    );
  }
  onEditStart(event) {
    this._initializing = true;
    this._rd4951cd18132e1 = event.getBoolean(1);
    let t = [];
    for (let r of event.wiredContext._rulesetVariables) {
      t.push(
        new ExpandableDropdownOption(r, r === 0 ? this.loc("wiredfurni.params.user_effect.none") : this.loc("fx_" + r)),
      );
      if (r === 0) {
        t.push(
          new ExpandableDropdownOption(
            SetUserEffect._rf09535c96aca76,
            this.loc("wiredfurni.params.user_effect.from_fx_furniture"),
          ),
        );
      }
    }
    this._effectDropdown.reinit(t, this._rd4951cd18132e1 ? SetUserEffect._rf09535c96aca76 : event.getInt(0));
    this._initializing = false;
  }
  _r7c0b4c491dd060(e) {
    if (!this._initializing) {
      this._rd4951cd18132e1 = e.id === SetUserEffect._rf09535c96aca76;
      this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    }
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.user_effect.fx_furniture";
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.FURNI_SOURCE && e === 0 && !this._rd4951cd18132e1;
  }
  readIntParamsFromForm() {
    return [this._rd4951cd18132e1 ? 0 : this._effectDropdown.selectedId, this._rd4951cd18132e1 ? 1 : 0];
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
