var randomizeButton = class extends Button {
  static {
    __name(this, "randomizeButton");
  }
  constructor(e, t, r, a = 16777215) {
    super("", new FlashRectangle(e, t, 50, 52), false, r, a);
  }
  get defaultBackground() {
    return new Bitmap(getLoaderUiBitmapData("rnd_button_png"));
  }
  get pressedBackground() {
    return new Bitmap(getLoaderUiBitmapData("rnd_button_png"));
  }
  get inactiveBackground() {
    return new Bitmap(getLoaderUiBitmapData("rnd_button_png"));
  }
  get rolloverBackground() {
    return new Bitmap(getLoaderUiBitmapData("rnd_button_png"));
  }
};
