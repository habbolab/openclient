var PhotoSplashScreen = class PhotoSplashScreen extends FlashSprite {
  static {
    __name(this, "PhotoSplashScreen");
  }
  static SPLASH_PHOTO_COUNT = 30;
  constructor(e = null) {
    super();
    let t = new Bitmap(getAirAssetBitmap("splash_bg_png"));
    let r = new Bitmap(
      getAirAssetBitmap(`userphoto_${1 + Math.floor(Math.random() * PhotoSplashScreen.SPLASH_PHOTO_COUNT)}_png`),
    );
    let a = new Bitmap(getAirAssetBitmap("splash_top_png"));
    r.x = 96;
    r.y = 51;
    this.addChild(t);
    this.addChild(r);
    this.addChild(a);
  }
};
