var CinematicSpeechView = class CinematicSpeechView {
  static {
    __name(this, "CinematicSpeechView");
  }
  static POOL = [];
  static _r7070969bdaa1df = 2369580;
  static _rdf7e822b7217a1 = 16775400;
  _window;
  _frame = new FlashSprite();
  _pendingImageId = -1;
  _text = "";
  _r6f74c290a21fd0 = "";
  _r13014e74706b6a = "";
  _rd26cdeb6cd7d21 = [];
  _rc4d8c361f72507 = false;
  characters_ = -1;
  _r9aefcbb5a25840 = -1;
  _r4aaaf6682714d8 = -1;
  _r836348acd2ae72 = 0;
  _active = false;
  _ra4b4dcb3e9af1c = "";
  _r40e51d74e4b664 = false;
  _r8a58d3512b232d = null;
  _r2b1c7a1717e3fb = false;
  static obtain(e, t, r) {
    let a = this.POOL.pop() ?? new CinematicSpeechView(t, r);
    a._active = true;
    a._window.visible = false;
    a._window.blend = 0;
    e.addChild(a._window);
    return a;
  }
  constructor(e, t) {
    let r = e.getAssetByName("cinematic_speech_xml")?.content;
    if (!(r instanceof xmlFactory)) throw new Error("Missing cinematic speech layout");
    this._window = t.buildFromXML(r);
    this._frame.mouseEnabled = false;
    this._frame.mouseChildren = false;
    this.frame.setDisplayObject(this._frame);
    this.furni.disposesBitmap = true;
    this._window.procedure = (a) => {
      if (a instanceof WindowEvent && a.type === WindowMouseEvent.CLICK && this._active && this.nextButton.visible) {
        this._r8a58d3512b232d?.();
      }
    };
  }
  recycle() {
    if (this._active) {
      this._active = false;
      this._pendingImageId = -1;
      this._window.visible = false;
      this._window.parent.removeChild(this._window);
      this.avatar.visible = this.pet.visible = this.furni.visible = false;
      this.furni.bitmap = null;
      this._text = this._r6f74c290a21fd0 = this._r13014e74706b6a = "";
      this._rd26cdeb6cd7d21.length = 0;
      this._rc4d8c361f72507 = false;
      this.characters_ = this._r9aefcbb5a25840 = this._r4aaaf6682714d8 = -1;
      this._ra4b4dcb3e9af1c = "";
      this._r8a58d3512b232d = null;
      this._r40e51d74e4b664 = false;
      this._r2cc8b39753f764 = false;
      this._r7482004aecf242 = false;
      this._r3e7a72a697656e.text = this._rc59366072187b7.text = "";
      CinematicSpeechView.POOL.push(this);
    }
  }
  _r0bc6dd91242ca9(e) {
    this._rc59366072187b7.text = e.name;
    this.avatar.visible = e.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET;
    this.pet.visible = !this.avatar.visible;
    this.furni.visible = false;
    this._pendingImageId = -1;
    if (this.pet.visible) {
      this.pet.widget.figure = e.figure;
    } else {
      this.avatar.widget.figure = e.figure;
    }
  }
  _rb698bfd61f085b(e, t, r, a, s) {
    this._rc59366072187b7.text = e;
    this.avatar.visible = this.pet.visible = false;
    this.furni.visible = true;
    this.furni.bitmap = null;
    let o = t.getRoomObjectImage(r, a, s, new Vector3d(), 1, this);
    this._pendingImageId = o?.id ?? -1;
    if (o?.data) {
      this.furni.bitmap = o.data;
    }
  }
  imageReady(e, t) {
    if (this._active && e === this._pendingImageId) {
      this.furni.bitmap = t;
    } else {
      t.dispose();
    }
  }
  imageFailed(e) {}
  setText(e) {
    let t = e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    this._rc4d8c361f72507 = ChatMarkup.hasTableTabMarkup(t);
    this._r6f74c290a21fd0 = ChatMarkup.applyColourToChat(
      ChatMarkup.applyToElements(t, CinematicSpeechView._r7070969bdaa1df, this._rc4d8c361f72507),
      CinematicSpeechView._r7070969bdaa1df,
    );
    this.characters_ = this._r9aefcbb5a25840 = -1;
  }
  _rc31fecd32dee06(e, t) {
    this._r40e51d74e4b664 = e;
    this._r8a58d3512b232d = t;
    this._r7482004aecf242 = false;
    this._r9aefcbb5a25840 = -1;
  }
  set _r2cc8b39753f764(e) {
    this._r2b1c7a1717e3fb = e;
    this.avatar.widget.direction = e ? ImageDirectionEnum.SOUTH_WEST : ImageDirectionEnum.SOUTH_EAST;
    this._r9aefcbb5a25840 = -1;
  }
  set _r7482004aecf242(e) {
    this.nextButton.visible = this._r40e51d74e4b664 && e;
    this._window.interactiveCursorDisabled = !this.nextButton.visible;
  }
  get text() {
    return this._text;
  }
  _rbbb391cb83d563(e) {
    let t = this._r3e7a72a697656e;
    let r = t.textField;
    let a = t.defaultTextFormat;
    a.size = e;
    a.tabStops = [];
    ChatTabLayout.apply(r, this._r6f74c290a21fd0, a, null, r.width, e / 20, this._rc4d8c361f72507);
    this._r13014e74706b6a = r.htmlText;
    this._text = r.text;
    t.htmlText = this._r13014e74706b6a;
  }
  measure(e) {
    if (this._r9aefcbb5a25840 === e.width && this._r4aaaf6682714d8 === e.height) return;
    this._r9aefcbb5a25840 = e.width;
    this._r4aaaf6682714d8 = e.height;
    let t = Math.min(420, e.width);
    let r = this._r40e51d74e4b664 ? 28 : 0;
    this._window.width = t;
    this._r3e7a72a697656e.x = this._r2b1c7a1717e3fb ? 22 : 88;
    this._r3e7a72a697656e.width = Math.max(40, t - 110);
    this._rbbb391cb83d563(20);
    if (this._r3e7a72a697656e.textHeight + 76 + r > e.height && t < e.width) {
      t = Math.min(560, e.width);
      this._window.width = t;
      this._r3e7a72a697656e.width = t - 110;
      this._rbbb391cb83d563(20);
    }
    for (let a = 19; a >= 14 && this._r3e7a72a697656e.textHeight + 76 + r > e.height; a--) this._rbbb391cb83d563(a);
    this._rd26cdeb6cd7d21 = [0];
    for (let a of this._r13014e74706b6a.matchAll(/<[^>]+>|&(?:amp|lt|gt);|[\s\S]/g))
      if (!a[0].startsWith("<")) {
        this._rd26cdeb6cd7d21.push(a.index + a[0].length);
      }
    this._r3e7a72a697656e.height = Math.ceil(this._r3e7a72a697656e.textHeight) + 6;
    this._r836348acd2ae72 = Math.max(100, this._r3e7a72a697656e.y + this._r3e7a72a697656e.height + 18) + r;
    this._window.height = this._r836348acd2ae72 + 14;
    this.nextButton.width = Math.max(60, this._r82e4fc8f9c1962.textWidth + 12);
    this._r82e4fc8f9c1962.width = this.nextButton.width;
    this.nextButton.x = t - this.nextButton.width - 22;
    this.nextButton.y = this._r836348acd2ae72 - 36;
    this._rc59366072187b7.width = t - 44;
    this.portrait.x = this._r2b1c7a1717e3fb ? t - this.portrait.width - 16 : 16;
    this.portrait.y = 34 + Math.max(0, (this._r836348acd2ae72 - r - 52 - this.portrait.height) / 2);
    this.frame.width = this._window.width;
    this.frame.height = this._window.height;
    this.characters_ = -1;
    this._ra4b4dcb3e9af1c = "";
  }
  reveal(e) {
    if (this.characters_ !== e) {
      this.characters_ = e;
      this._r3e7a72a697656e.htmlText =
        e < this._text.length ? this._r13014e74706b6a.slice(0, this._rd26cdeb6cd7d21[e]) : this._r13014e74706b6a;
    }
  }
  get width() {
    return this._window.width;
  }
  get height() {
    return this._window.height;
  }
  get bounds() {
    return new FlashRectangle(this._window.x, this._window.y, this.width, this.height);
  }
  hide() {
    this._window.visible = false;
  }
  render(e, t, r) {
    this._window.x = Math.round(e.x);
    this._window.y = Math.round(e.y + (1 - r) * 5);
    this._window.blend = r;
    this._window.visible = r > 0;
    let a = Math.round(Math.max(24, Math.min(this.width - 24, t.x - this._window.x)));
    let s = t.y < e.y + this.height / 2;
    let o = Math.min(this._rc59366072187b7.textWidth + 22, this.width - 26);
    let d = this._r2b1c7a1717e3fb ? this.width - o - 12 : 12;
    this._rc59366072187b7.width = Math.min(o, this.width - 44);
    this._rc59366072187b7.x = d + 10;
    let c = [this.width, this.height, a, s, o].join(":");
    if (c === this._ra4b4dcb3e9af1c) return;
    this._ra4b4dcb3e9af1c = c;
    let f = this._frame.graphics;
    f.clear();
    f.beginFill(0, 0.22);
    CinematicSpeechView._r3cc844691fe058(f, 3, 25, this.width - 3, this._r836348acd2ae72 - 22);
    f.endFill();
    f.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._r3cc844691fe058(f, 0, 22, this.width - 3, this._r836348acd2ae72 - 22);
    f.endFill();
    f.beginFill(CinematicSpeechView._rdf7e822b7217a1);
    CinematicSpeechView._r3cc844691fe058(f, 2, 24, this.width - 7, this._r836348acd2ae72 - 26);
    f.endFill();
    let l = s ? 24 : this._r836348acd2ae72 - 2;
    f.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._rbf85c6c96bd8ea(f, a, l, 11, s);
    f.endFill();
    f.beginFill(CinematicSpeechView._rdf7e822b7217a1);
    CinematicSpeechView._rbf85c6c96bd8ea(f, a, l, 8, s);
    f.endFill();
    f.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._r3cc844691fe058(f, d, 0, o, 28);
    f.endFill();
  }
  static _rbf85c6c96bd8ea(e, t, r, a, s) {
    for (let o = 0; o < a; o++) e.drawRect(t - a + o, r + (s ? -o - 1 : o), (a - o) * 2, 1);
  }
  static _r3cc844691fe058(e, t, r, a, s) {
    e.drawRect(t + 4, r, a - 8, 2);
    e.drawRect(t + 2, r + 2, a - 4, 2);
    e.drawRect(t, r + 4, a, s - 8);
    e.drawRect(t + 2, r + s - 4, a - 4, 2);
    e.drawRect(t + 4, r + s - 2, a - 8, 2);
  }
  get nextButton() {
    return this._window.findChildByName("next");
  }
  get _r82e4fc8f9c1962() {
    return this._window.findChildByName("next_text");
  }
  get frame() {
    return this._window.findChildByName("frame");
  }
  get _rc59366072187b7() {
    return this._window.findChildByName("speaker_name");
  }
  get _r3e7a72a697656e() {
    return this._window.findChildByName("speech_text");
  }
  get portrait() {
    return this._window.findChildByName("portrait");
  }
  get avatar() {
    return this._window.findChildByName("avatar");
  }
  get pet() {
    return this._window.findChildByName("pet");
  }
  get furni() {
    return this._window.findChildByName("furni");
  }
};
