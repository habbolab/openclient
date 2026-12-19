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
    let r = e?.getAssetByName("speech_visibility_indicator")?.content;
    let a = e?.getAssetByName("speech_visibility_indicator_shine")?.content;
    if (!(r instanceof BitmapData) || !(a instanceof BitmapData)) return;
    let s = r.clone();
    let o = new BitmapData(r.width, r.height, false, SpeechVisibilityColors.color(t));
    s.draw(o, void 0, void 0, BlendMode.MULTIPLY);
    s.draw(a, void 0, void 0, BlendMode.ADD);
    s.copyChannel(r, r.rect, new FlashPoint(), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    o.dispose();
    this.bitmapData = s;
  }
  clear() {
    this.bitmapData?.dispose();
    this.bitmapData = null;
  }
};
