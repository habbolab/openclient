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
  buildInputs(e, t, r) {
    this._slider = e.createSliderSection("wiredfurni.params.settime2", "", SliderSection.CONVERTER_PULSES, 1, 1200, 1);
    r.addElements(this._slider);
  }
  onEditStart(e) {
    this._slider.value = e.getInt(0);
  }
  readIntParamsFromForm() {
    return [this._slider.value];
  }
  static getSecsFromPulses(e) {
    let t = Math.floor(e / 2);
    return e % 2 === 0 ? `${t}` : `${t}.5`;
  }
};
