var randomizeButton = class extends Button {
  static {
    __name(this, "randomizeButton");
  }
  constructor(e, t, callback, a = 16777215) {
    super("", new FlashRectangle(e, t, 50, 52), false, callback, a);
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
