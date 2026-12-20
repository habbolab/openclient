var ContainerButtonPreset = class extends PaddedContainerPreset {
  static {
    __name(this, "ContainerButtonPreset");
  }
  _onClick = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(child, ...extraArgs) {
    let onClick = extraArgs[0] ?? null;
    let stretchMode = extraArgs[1] ?? true;
    super.setupPreset(
      child,
      this._presetWiredStyle.containerButtonPaddingLeft,
      this._presetWiredStyle.containerButtonPaddingTop,
      this._presetWiredStyle.containerButtonPaddingLeft,
      this._presetWiredStyle.containerButtonPaddingTop,
      this._presetWiredStyle.createContainerButton(),
      stretchMode,
    );
    this._onClick = onClick;
    this.button.addEventListener(WindowMouseEvent.CLICK, this.buttonClicked);
  }
  buttonClicked = __name((...args) => {
    this._onClick?.();
  }, "buttonClicked");
  get button() {
    return this._window;
  }
};
