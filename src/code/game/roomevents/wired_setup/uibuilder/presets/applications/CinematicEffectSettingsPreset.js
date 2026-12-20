var CinematicEffectSettingsPreset = class CinematicEffectSettingsPreset extends WiredUIPreset {
  static {
    __name(this, "CinematicEffectSettingsPreset");
  }
  static _r5037ab8b57ec61 = 1;
  static _r961a17e22452af = 2;
  static FLASH = 3;
  static _rd822018db52fe0 = 5;
  static _r81f2708c40da0c = 6;
  static CLEAR = 8;
  static _rda4de93581fcd8 = 9;
  static _reae96dfb34a993 = 0;
  static _r9df35d421a9d77 = 1;
  static _r3155e4b0a0ba0f = 1e3;
  _effect;
  _r7e40dc02977e20;
  _duration;
  _r397e8a9900e451;
  _strength;
  _r0a6be979456508;
  _content;
  setupPreset() {
    let presetManager = this._presetManager;
    let t = CinematicEffectSettingsPreset;
    let r = [
      0,
      t._r5037ab8b57ec61,
      t._r961a17e22452af,
      t.FLASH,
      4,
      t._rd822018db52fe0,
      t._r81f2708c40da0c,
      t.CLEAR,
      t._rda4de93581fcd8,
    ].map((s) => new ExpandableDropdownOption(s, `\${wiredfurni.params.cinematic.fx.${s}}`));
    this._effect = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.cinematic.fx.type}", r, () => this._r56ccc36e09f03f()),
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.warningTextColor;
    this._r7e40dc02977e20 = presetManager.createText(
      "${wiredfurni.params.cinematic.fx.camera_control_warning}",
      textParam,
    );
    this._r7e40dc02977e20.visible = false;
    this._duration = presetManager.createNumberInput(new NumberInputParam(1e3, t._r3155e4b0a0ba0f, 6e4));
    this._r397e8a9900e451 = presetManager.createRadioGroup([
      new RadioButtonParam(t._reae96dfb34a993, "${wiredfurni.params.cinematic.duration}", this._duration),
      new RadioButtonParam(t._r9df35d421a9d77, "${wiredfurni.params.cinematic.fx.duration.stay_active}"),
    ]);
    this._strength = presetManager.createNamedNumberInput(
      new NumberInputParam(50, 0, 100),
      "${wiredfurni.params.cinematic.fx.strength}",
    );
    this._r0a6be979456508 = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.params.cinematic.fx.shake}"),
    );
    this._content = presetManager.createSimpleListView(true, [
      presetManager.createSection(
        "${wiredfurni.params.cinematic.fx.type}",
        presetManager.createSimpleListView(true, [this._effect, this._r7e40dc02977e20]),
      ),
      presetManager.createSection(
        "${wiredfurni.params.cinematic.fx.settings}",
        presetManager.createSimpleListView(true, [this._r397e8a9900e451, this._strength, this._r0a6be979456508]),
      ),
    ]);
  }
  load(e) {
    this._effect.selectedId = e.getInt(0);
    let int = e.getInt(1);
    this._duration.reset();
    if (int > 0) {
      this._duration.value = Math.max(CinematicEffectSettingsPreset._r3155e4b0a0ba0f, int);
    } else {
      if (!this._r8b33711fecd6ee) {
        this._duration.value = CinematicEffectSettingsPreset._r3155e4b0a0ba0f;
      }
    }
    this._r397e8a9900e451.selected = CinematicEffectSettingsPreset._reae96dfb34a993;
    this._strength.value = e.getInt(2);
    this._r0a6be979456508.selected = e.getBoolean(3);
    this._r56ccc36e09f03f();
    if (int === 0 && this._r8b33711fecd6ee) {
      this._r397e8a9900e451.selected = CinematicEffectSettingsPreset._r9df35d421a9d77;
    }
  }
  get intParams() {
    let e =
      this._r397e8a9900e451.selected === CinematicEffectSettingsPreset._reae96dfb34a993 ? this._duration.value : 0;
    return [this._effect.selectedId, e, this._strength.value, Number(this._r0a6be979456508.selected)];
  }
  _r56ccc36e09f03f() {
    let e = CinematicEffectSettingsPreset;
    let selectedId = this._effect.selectedId;
    this._r7e40dc02977e20.visible =
      selectedId === e._r961a17e22452af || selectedId === e.FLASH || selectedId === e._rda4de93581fcd8;
    this._strength.visible = selectedId !== e.CLEAR;
    this._r0a6be979456508.visible = selectedId === e._rd822018db52fe0;
    if (this._r397e8a9900e451.selected === e._r9df35d421a9d77 && !this._r8b33711fecd6ee) {
      this._r397e8a9900e451.selected = e._reae96dfb34a993;
    }
    this._r397e8a9900e451.setOptionDisabled(e._r9df35d421a9d77, !this._r8b33711fecd6ee);
  }
  get _r8b33711fecd6ee() {
    let e = CinematicEffectSettingsPreset;
    let selectedId = this._effect.selectedId;
    return (
      selectedId === e._r5037ab8b57ec61 ||
      selectedId === e._r961a17e22452af ||
      selectedId === e._r81f2708c40da0c ||
      selectedId === e._rda4de93581fcd8
    );
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
  }
};
