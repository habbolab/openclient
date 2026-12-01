var RoundButton = class extends Button {
  static {
    __name(this, "RoundButton");
  }
  _roundButtonIcon = null;
  constructor(e, t, r, a = 16777215) {
    super("", new FlashRectangle(e, t, 50, 53), false, r, a);
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onRoundButtonAddedToStage);
  }
  addIcon(e) {
    this._roundButtonIcon = e;
    let t = new Bitmap(e);
    t.x = (this.width - t.width) / 2;
    t.y = (this.height - t.height) / 2;
    this.addChild(t);
  }
  onRoundButtonAddedToStage = __name((e) => {
    if (this._roundButtonIcon != null) {
      this.addIcon(this._roundButtonIcon);
    }
  }, "onRoundButtonAddedToStage");
  get defaultBackground() {
    return new Bitmap(getLoaderUiBitmapData("button_round_png"));
  }
  get pressedBackground() {
    return new Bitmap(getLoaderUiBitmapData("button_round_pressed_png"));
  }
  get inactiveBackground() {
    return new Bitmap(getLoaderUiBitmapData("button_round_png"));
  }
  get rolloverBackground() {
    return new Bitmap(getLoaderUiBitmapData("button_round_over_png"));
  }
  get currentlyActive() {
    return new Bitmap(getLoaderUiBitmapData("button_grid_currently_active_png"));
  }
};
