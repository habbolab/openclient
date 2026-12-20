var SpeechVisibilityIndicator = class extends Bitmap {
  static {
    __name(this, "SpeechVisibilityIndicator");
  }
  constructor() {
    super();
    this.x = -3;
    this.y = -2;
  }
  initialize(assets, speechVisibility) {
    this.clear();
    if (!SpeechVisibilityColors.isValid(speechVisibility)) return;
    let content = assets?.getAssetByName("speech_visibility_indicator")?.content;
    let shineContent = assets?.getAssetByName("speech_visibility_indicator_shine")?.content;
    if (!(content instanceof BitmapData) || !(shineContent instanceof BitmapData)) return;
    let indicator = content.clone();
    let bitmapData = new BitmapData(
      content.width,
      content.height,
      false,
      SpeechVisibilityColors.color(speechVisibility),
    );
    indicator.draw(bitmapData, void 0, void 0, BlendMode.MULTIPLY);
    indicator.draw(shineContent, void 0, void 0, BlendMode.ADD);
    indicator.copyChannel(content, content.rect, new FlashPoint(), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    bitmapData.dispose();
    this.bitmapData = indicator;
  }
  clear() {
    this.bitmapData?.dispose();
    this.bitmapData = null;
  }
};
