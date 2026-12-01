var ContainerButtonPreset = class extends PaddedContainerPreset {
  static {
    __name(this, "ContainerButtonPreset");
  }
  _onClick = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, ...t) {
    let r = t[0] ?? null;
    let a = t[1] ?? true;
    super.setupPreset(
      e,
      this._presetWiredStyle.containerButtonPaddingLeft,
      this._presetWiredStyle.containerButtonPaddingTop,
      this._presetWiredStyle.containerButtonPaddingLeft,
      this._presetWiredStyle.containerButtonPaddingTop,
      this._presetWiredStyle.createContainerButton(),
      a,
    );
    this._onClick = r;
    this.button.addEventListener(WindowMouseEvent.CLICK, this.buttonClicked);
  }
  buttonClicked = __name((...e) => {
    this._onClick?.();
  }, "buttonClicked");
  get button() {
    return this._window;
  }
};
