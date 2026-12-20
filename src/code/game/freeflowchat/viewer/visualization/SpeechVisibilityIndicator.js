var SpeechVisibilityIndicator = class extends Bitmap {
  static {
    __name(this, "SpeechVisibilityIndicator");
  }
  constructor() {
    super();
    this.x = -3;
    this.y = -2;
  }
  initialize(e, t) {
    this.clear();
    if (!SpeechVisibilityColors.isValid(t)) return;
    let content = e?.getAssetByName("speech_visibility_indicator")?.content;
    let content2 = e?.getAssetByName("speech_visibility_indicator_shine")?.content;
    if (!(content instanceof BitmapData) || !(content2 instanceof BitmapData)) return;
    let s = content.clone();
    let bitmapData = new BitmapData(content.width, content.height, false, SpeechVisibilityColors.color(t));
    s.draw(bitmapData, void 0, void 0, BlendMode.MULTIPLY);
    s.draw(content2, void 0, void 0, BlendMode.ADD);
    s.copyChannel(content, content.rect, new FlashPoint(), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    bitmapData.dispose();
    this.bitmapData = s;
  }
  clear() {
    this.bitmapData?.dispose();
    this.bitmapData = null;
  }
};
