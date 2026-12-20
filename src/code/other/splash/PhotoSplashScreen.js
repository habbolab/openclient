var PhotoSplashScreen = class PhotoSplashScreen extends FlashSprite {
  static {
    __name(this, "PhotoSplashScreen");
  }
  static SPLASH_PHOTO_COUNT = 30;
  constructor(displayObjectContainer = null) {
    super();
    let bitmap = new Bitmap(getAirAssetBitmap("splash_bg_png"));
    let photoBitmap = new Bitmap(
      getAirAssetBitmap(`userphoto_${1 + Math.floor(Math.random() * PhotoSplashScreen.SPLASH_PHOTO_COUNT)}_png`),
    );
    let topBitmap = new Bitmap(getAirAssetBitmap("splash_top_png"));
    photoBitmap.x = 96;
    photoBitmap.y = 51;
    this.addChild(bitmap);
    this.addChild(photoBitmap);
    this.addChild(topBitmap);
  }
};
