var ColouredButton = class ColouredButton extends Button {
  static {
    __name(this, "ColouredButton");
  }
  static BUTTON_RED = "red";
  static BUTTON_GREEN = "gfreen";
  static BUTTON_YELLOW = "yellow";
  defaultBg;
  pressedBg;
  inactiveBg;
  rolloverBg;
  _iconBitmap = null;
  constructor(e, t, r, a, callback, o = 16777215) {
    switch (e) {
      case ColouredButton.BUTTON_RED:
        super(t, r, a, callback, o);
        this.defaultBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_red_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.pressedBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_red_pressed_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.inactiveBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_red_inactive_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.rolloverBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_red_rollover_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        break;
      case ColouredButton.BUTTON_YELLOW:
        super(t, r, a, callback, o);
        this.defaultBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_yellow_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.pressedBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_yellow_pressed_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.inactiveBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_yellow_inactive_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.rolloverBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_yellow_rollover_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this._iconBitmap = new Bitmap(getLoaderUiBitmapData("icon_hc"));
        break;
      case ColouredButton.BUTTON_GREEN:
      default:
        super(t, r, a, callback, o);
        this.defaultBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_green_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.pressedBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_green_pressed_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.inactiveBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_green_inactive_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        this.rolloverBg = LoaderUI.createScale9GridShapeFromImage(
          getLoaderUiBitmapData("button_green_rollover_png"),
          new FlashRectangle(8, 10, 6, 4),
        );
        break;
    }
  }
  get defaultBackground() {
    return this.defaultBg;
  }
  get pressedBackground() {
    return this.pressedBg;
  }
  get inactiveBackground() {
    return this.inactiveBg;
  }
  get rolloverBackground() {
    return this.rolloverBg;
  }
  get etching() {
    return false;
  }
  get padding() {
    return 64;
  }
  get textColour() {
    return 16777215;
  }
  get icon() {
    return this._iconBitmap;
  }
};
