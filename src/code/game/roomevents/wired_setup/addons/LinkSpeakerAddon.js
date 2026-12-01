var LinkSpeakerAddon = class extends DefaultAddonType {
  static {
    __name(this, "LinkSpeakerAddon");
  }
  _payloadTypes;
  get code() {
    return AddonCodes.LINK_SPEAKER;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._payloadTypes = e.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.link_speaker.message}", 0),
      new CheckboxOptionParam("${wiredfurni.params.link_speaker.dataframe}", 1),
    ]);
    r.addElements(e.createSection("${wiredfurni.params.link_speaker.speak_for}", this._payloadTypes));
  }
  onEditStart(e) {
    this._payloadTypes.get(0).selected = e.getBoolean(0);
    this._payloadTypes.get(1).selected = e.getBoolean(1);
  }
  readIntParamsFromForm() {
    return [this._payloadTypes.get(0).selected ? 1 : 0, this._payloadTypes.get(1).selected ? 1 : 0];
  }
  get forceFurniSelection() {
    return true;
  }
};
