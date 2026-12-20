var PhotoSplashScreen = class PhotoSplashScreen extends FlashSprite {
  static {
    __name(this, "PhotoSplashScreen");
  }
  static SPLASH_PHOTO_COUNT = 30;
  constructor(displayObjectContainer = null) {
    super();
    let bitmap = new Bitmap(getAirAssetBitmap("splash_bg_png"));
    let bitmap2 = new Bitmap(
      getAirAssetBitmap(`userphoto_${1 + Math.floor(Math.random() * PhotoSplashScreen.SPLASH_PHOTO_COUNT)}_png`),
    );
    let bitmap3 = new Bitmap(getAirAssetBitmap("splash_top_png"));
    bitmap2.x = 96;
    bitmap2.y = 51;
    this.addChild(bitmap);
    this.addChild(bitmap2);
    this.addChild(bitmap3);
  }
};
