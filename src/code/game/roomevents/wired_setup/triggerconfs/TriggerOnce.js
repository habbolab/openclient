var TriggerOnce = class extends DefaultTriggerConf {
  static {
    __name(this, "TriggerOnce");
  }
  _slider = null;
  get code() {
    return TriggerConfCodes.TRIGGER_ONCE;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._slider = presetManager.createSliderSection(
      "wiredfurni.params.settime2",
      "",
      SliderSection.CONVERTER_PULSES,
      1,
      1200,
      1,
    );
    wiredUIBuilder.addElements(this._slider);
  }
  onEditStart(triggerable) {
    this._slider.value = triggerable.getInt(0);
  }
  readIntParamsFromForm() {
    return [this._slider.value];
  }
  static getSecsFromPulses(pulses) {
    let wholeSeconds = Math.floor(pulses / 2);
    return pulses % 2 === 0 ? `${wholeSeconds}` : `${wholeSeconds}.5`;
  }
};
