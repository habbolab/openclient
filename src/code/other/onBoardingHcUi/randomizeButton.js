var randomizeButton = class extends Button {
  static {
    __name(this, "randomizeButton");
  }
  constructor(x, y, callback, glowColour = 16777215) {
    super("", new FlashRectangle(x, y, 50, 52), false, callback, glowColour);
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
