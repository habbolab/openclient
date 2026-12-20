var RoundButton = class extends Button {
  static {
    __name(this, "RoundButton");
  }
  _roundButtonIcon = null;
  constructor(e, t, callback, a = 16777215) {
    super("", new FlashRectangle(e, t, 50, 53), false, callback, a);
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onRoundButtonAddedToStage);
  }
  addIcon(roundButtonIcon) {
    this._roundButtonIcon = roundButtonIcon;
    let bitmap = new Bitmap(roundButtonIcon);
    bitmap.x = (this.width - bitmap.width) / 2;
    bitmap.y = (this.height - bitmap.height) / 2;
    this.addChild(bitmap);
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
