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
  static obtain(container, assets, windowManager) {
    let view = this.POOL.pop() ?? new CinematicSpeechView(assets, windowManager);
    view._active = true;
    view._window.visible = false;
    view._window.blend = 0;
    container.addChild(view._window);
    return view;
  }
  constructor(assets, windowManager) {
    let content = assets.getAssetByName("cinematic_speech_xml")?.content;
    if (!(content instanceof xmlFactory)) throw new Error("Missing cinematic speech layout");
    this._window = windowManager.buildFromXML(content);
    this._frame.mouseEnabled = false;
    this._frame.mouseChildren = false;
    this.frame.setDisplayObject(this._frame);
    this.furni.disposesBitmap = true;
    this._window.procedure = (event) => {
      if (
        event instanceof WindowEvent &&
        event.type === WindowMouseEvent.CLICK &&
        this._active &&
        this.nextButton.visible
      ) {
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
  _r0bc6dd91242ca9(userData) {
    this._rc59366072187b7.text = userData.name;
    this.avatar.visible = userData.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET;
    this.pet.visible = !this.avatar.visible;
    this.furni.visible = false;
    this._pendingImageId = -1;
    if (this.pet.visible) {
      this.pet.widget.figure = userData.figure;
    } else {
      this.avatar.widget.figure = userData.figure;
    }
  }
  _rb698bfd61f085b(name, roomEngine, roomId, objectId, objectCategory) {
    this._rc59366072187b7.text = name;
    this.avatar.visible = this.pet.visible = false;
    this.furni.visible = true;
    this.furni.bitmap = null;
    let roomObjectImage = roomEngine.getRoomObjectImage(roomId, objectId, objectCategory, new Vector3d(), 1, this);
    this._pendingImageId = roomObjectImage?.id ?? -1;
    if (roomObjectImage?.data) {
      this.furni.bitmap = roomObjectImage.data;
    }
  }
  imageReady(imageId, bitmap) {
    if (this._active && imageId === this._pendingImageId) {
      this.furni.bitmap = bitmap;
    } else {
      bitmap.dispose();
    }
  }
  imageFailed(imageId) {}
  setText(text) {
    let escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    this._rc4d8c361f72507 = ChatMarkup.hasTableTabMarkup(escaped);
    this._r6f74c290a21fd0 = ChatMarkup.applyColourToChat(
      ChatMarkup.applyToElements(escaped, CinematicSpeechView._r7070969bdaa1df, this._rc4d8c361f72507),
      CinematicSpeechView._r7070969bdaa1df,
    );
    this.characters_ = this._r9aefcbb5a25840 = -1;
  }
  _rc31fecd32dee06(r40e51d74e4b664, r8a58d3512b232d) {
    this._r40e51d74e4b664 = r40e51d74e4b664;
    this._r8a58d3512b232d = r8a58d3512b232d;
    this._r7482004aecf242 = false;
    this._r9aefcbb5a25840 = -1;
  }
  set _r2cc8b39753f764(r2b1c7a1717e3fb) {
    this._r2b1c7a1717e3fb = r2b1c7a1717e3fb;
    this.avatar.widget.direction = r2b1c7a1717e3fb ? ImageDirectionEnum.SOUTH_WEST : ImageDirectionEnum.SOUTH_EAST;
    this._r9aefcbb5a25840 = -1;
  }
  set _r7482004aecf242(canAdvance) {
    this.nextButton.visible = this._r40e51d74e4b664 && canAdvance;
    this._window.interactiveCursorDisabled = !this.nextButton.visible;
  }
  get text() {
    return this._text;
  }
  _rbbb391cb83d563(fontSize) {
    let r3e7a72a697656e = this._r3e7a72a697656e;
    let textField = r3e7a72a697656e.textField;
    let defaultTextFormat = r3e7a72a697656e.defaultTextFormat;
    defaultTextFormat.size = fontSize;
    defaultTextFormat.tabStops = [];
    ChatTabLayout.apply(
      textField,
      this._r6f74c290a21fd0,
      defaultTextFormat,
      null,
      textField.width,
      fontSize / 20,
      this._rc4d8c361f72507,
    );
    this._r13014e74706b6a = textField.htmlText;
    this._text = textField.text;
    r3e7a72a697656e.htmlText = this._r13014e74706b6a;
  }
  measure(viewport) {
    if (this._r9aefcbb5a25840 === viewport.width && this._r4aaaf6682714d8 === viewport.height) return;
    this._r9aefcbb5a25840 = viewport.width;
    this._r4aaaf6682714d8 = viewport.height;
    let windowWidth = Math.min(420, viewport.width);
    let buttonRowHeight = this._r40e51d74e4b664 ? 28 : 0;
    this._window.width = windowWidth;
    this._r3e7a72a697656e.x = this._r2b1c7a1717e3fb ? 22 : 88;
    this._r3e7a72a697656e.width = Math.max(40, windowWidth - 110);
    this._rbbb391cb83d563(20);
    if (this._r3e7a72a697656e.textHeight + 76 + buttonRowHeight > viewport.height && windowWidth < viewport.width) {
      windowWidth = Math.min(560, viewport.width);
      this._window.width = windowWidth;
      this._r3e7a72a697656e.width = windowWidth - 110;
      this._rbbb391cb83d563(20);
    }
    for (
      let fontSize = 19;
      fontSize >= 14 && this._r3e7a72a697656e.textHeight + 76 + buttonRowHeight > viewport.height;
      fontSize--
    )
      this._rbbb391cb83d563(fontSize);
    this._rd26cdeb6cd7d21 = [0];
    for (let token of this._r13014e74706b6a.matchAll(/<[^>]+>|&(?:amp|lt|gt);|[\s\S]/g))
      if (!token[0].startsWith("<")) {
        this._rd26cdeb6cd7d21.push(token.index + token[0].length);
      }
    this._r3e7a72a697656e.height = Math.ceil(this._r3e7a72a697656e.textHeight) + 6;
    this._r836348acd2ae72 =
      Math.max(100, this._r3e7a72a697656e.y + this._r3e7a72a697656e.height + 18) + buttonRowHeight;
    this._window.height = this._r836348acd2ae72 + 14;
    this.nextButton.width = Math.max(60, this._r82e4fc8f9c1962.textWidth + 12);
    this._r82e4fc8f9c1962.width = this.nextButton.width;
    this.nextButton.x = windowWidth - this.nextButton.width - 22;
    this.nextButton.y = this._r836348acd2ae72 - 36;
    this._rc59366072187b7.width = windowWidth - 44;
    this.portrait.x = this._r2b1c7a1717e3fb ? windowWidth - this.portrait.width - 16 : 16;
    this.portrait.y = 34 + Math.max(0, (this._r836348acd2ae72 - buttonRowHeight - 52 - this.portrait.height) / 2);
    this.frame.width = this._window.width;
    this.frame.height = this._window.height;
    this.characters_ = -1;
    this._ra4b4dcb3e9af1c = "";
  }
  reveal(characters_) {
    if (this.characters_ !== characters_) {
      this.characters_ = characters_;
      this._r3e7a72a697656e.htmlText =
        characters_ < this._text.length
          ? this._r13014e74706b6a.slice(0, this._rd26cdeb6cd7d21[characters_])
          : this._r13014e74706b6a;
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
  render(position, anchor, blend) {
    this._window.x = Math.round(position.x);
    this._window.y = Math.round(position.y + (1 - blend) * 5);
    this._window.blend = blend;
    this._window.visible = blend > 0;
    let pointerX = Math.round(Math.max(24, Math.min(this.width - 24, anchor.x - this._window.x)));
    let pointerAbove = anchor.y < position.y + this.height / 2;
    let nameWidth = Math.min(this._rc59366072187b7.textWidth + 22, this.width - 26);
    let nameX = this._r2b1c7a1717e3fb ? this.width - nameWidth - 12 : 12;
    this._rc59366072187b7.width = Math.min(nameWidth, this.width - 44);
    this._rc59366072187b7.x = nameX + 10;
    let cacheKey = [this.width, this.height, pointerX, pointerAbove, nameWidth].join(":");
    if (cacheKey === this._ra4b4dcb3e9af1c) return;
    this._ra4b4dcb3e9af1c = cacheKey;
    let graphics = this._frame.graphics;
    graphics.clear();
    graphics.beginFill(0, 0.22);
    CinematicSpeechView._r3cc844691fe058(graphics, 3, 25, this.width - 3, this._r836348acd2ae72 - 22);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._r3cc844691fe058(graphics, 0, 22, this.width - 3, this._r836348acd2ae72 - 22);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView._rdf7e822b7217a1);
    CinematicSpeechView._r3cc844691fe058(graphics, 2, 24, this.width - 7, this._r836348acd2ae72 - 26);
    graphics.endFill();
    let pointerY = pointerAbove ? 24 : this._r836348acd2ae72 - 2;
    graphics.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._rbf85c6c96bd8ea(graphics, pointerX, pointerY, 11, pointerAbove);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView._rdf7e822b7217a1);
    CinematicSpeechView._rbf85c6c96bd8ea(graphics, pointerX, pointerY, 8, pointerAbove);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView._r7070969bdaa1df);
    CinematicSpeechView._r3cc844691fe058(graphics, nameX, 0, nameWidth, 28);
    graphics.endFill();
  }
  static _rbf85c6c96bd8ea(graphics, x, y, size, pointsUp) {
    for (let i = 0; i < size; i++) graphics.drawRect(x - size + i, y + (pointsUp ? -i - 1 : i), (size - i) * 2, 1);
  }
  static _r3cc844691fe058(graphics, x, y, width, height) {
    graphics.drawRect(x + 4, y, width - 8, 2);
    graphics.drawRect(x + 2, y + 2, width - 4, 2);
    graphics.drawRect(x, y + 4, width, height - 8);
    graphics.drawRect(x + 2, y + height - 4, width - 4, 2);
    graphics.drawRect(x + 4, y + height - 2, width - 8, 2);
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
