var CinematicSpeechView = class CinematicSpeechView {
  static {
    __name(this, "CinematicSpeechView");
  }
  static POOL = [];
  static FRAME_BORDER_COLOR = 2369580;
  static FRAME_FILL_COLOR = 16775400;
  _window;
  _frame = new FlashSprite();
  _pendingImageId = -1;
  _text = "";
  _markup = "";
  _laidOutHtml = "";
  _htmlOffsetsPerCharacter = [];
  _hasTabMarkup = false;
  characters_ = -1;
  _measuredWidth = -1;
  _measuredHeight = -1;
  _bodyHeight = 0;
  _active = false;
  _frameCacheKey = "";
  _hasAdvanceButton = false;
  _onAdvance = null;
  _isSpeakerFlipped = false;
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
        this._onAdvance?.();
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
      this._text = this._markup = this._laidOutHtml = "";
      this._htmlOffsetsPerCharacter.length = 0;
      this._hasTabMarkup = false;
      this.characters_ = this._measuredWidth = this._measuredHeight = -1;
      this._frameCacheKey = "";
      this._onAdvance = null;
      this._hasAdvanceButton = false;
      this.isSpeakerFlipped = false;
      this.canAdvance = false;
      this.speechText.text = this.speakerName.text = "";
      CinematicSpeechView.POOL.push(this);
    }
  }
  showUser(userData) {
    this.speakerName.text = userData.name;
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
  showFurniture(name, roomEngine, roomId, objectId, objectCategory) {
    this.speakerName.text = name;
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
    this._hasTabMarkup = ChatMarkup.hasTableTabMarkup(escaped);
    this._markup = ChatMarkup.applyColourToChat(
      ChatMarkup.applyToElements(escaped, CinematicSpeechView.FRAME_BORDER_COLOR, this._hasTabMarkup),
      CinematicSpeechView.FRAME_BORDER_COLOR,
    );
    this.characters_ = this._measuredWidth = -1;
  }
  setAdvanceHandler(hasAdvanceButton, onAdvance) {
    this._hasAdvanceButton = hasAdvanceButton;
    this._onAdvance = onAdvance;
    this.canAdvance = false;
    this._measuredWidth = -1;
  }
  set isSpeakerFlipped(isSpeakerFlipped) {
    this._isSpeakerFlipped = isSpeakerFlipped;
    this.avatar.widget.direction = isSpeakerFlipped ? ImageDirectionEnum.SOUTH_WEST : ImageDirectionEnum.SOUTH_EAST;
    this._measuredWidth = -1;
  }
  set canAdvance(canAdvance) {
    this.nextButton.visible = this._hasAdvanceButton && canAdvance;
    this._window.interactiveCursorDisabled = !this.nextButton.visible;
  }
  get text() {
    return this._text;
  }
  layoutSpeechText(fontSize) {
    let speechText = this.speechText;
    let textField = speechText.textField;
    let defaultTextFormat = speechText.defaultTextFormat;
    defaultTextFormat.size = fontSize;
    defaultTextFormat.tabStops = [];
    ChatTabLayout.apply(
      textField,
      this._markup,
      defaultTextFormat,
      null,
      textField.width,
      fontSize / 20,
      this._hasTabMarkup,
    );
    this._laidOutHtml = textField.htmlText;
    this._text = textField.text;
    speechText.htmlText = this._laidOutHtml;
  }
  measure(viewport) {
    if (this._measuredWidth === viewport.width && this._measuredHeight === viewport.height) return;
    this._measuredWidth = viewport.width;
    this._measuredHeight = viewport.height;
    let windowWidth = Math.min(420, viewport.width);
    let buttonRowHeight = this._hasAdvanceButton ? 28 : 0;
    this._window.width = windowWidth;
    this.speechText.x = this._isSpeakerFlipped ? 22 : 88;
    this.speechText.width = Math.max(40, windowWidth - 110);
    this.layoutSpeechText(20);
    if (this.speechText.textHeight + 76 + buttonRowHeight > viewport.height && windowWidth < viewport.width) {
      windowWidth = Math.min(560, viewport.width);
      this._window.width = windowWidth;
      this.speechText.width = windowWidth - 110;
      this.layoutSpeechText(20);
    }
    for (
      let fontSize = 19;
      fontSize >= 14 && this.speechText.textHeight + 76 + buttonRowHeight > viewport.height;
      fontSize--
    )
      this.layoutSpeechText(fontSize);
    this._htmlOffsetsPerCharacter = [0];
    for (let token of this._laidOutHtml.matchAll(/<[^>]+>|&(?:amp|lt|gt);|[\s\S]/g))
      if (!token[0].startsWith("<")) {
        this._htmlOffsetsPerCharacter.push(token.index + token[0].length);
      }
    this.speechText.height = Math.ceil(this.speechText.textHeight) + 6;
    this._bodyHeight = Math.max(100, this.speechText.y + this.speechText.height + 18) + buttonRowHeight;
    this._window.height = this._bodyHeight + 14;
    this.nextButton.width = Math.max(60, this.nextButtonLabel.textWidth + 12);
    this.nextButtonLabel.width = this.nextButton.width;
    this.nextButton.x = windowWidth - this.nextButton.width - 22;
    this.nextButton.y = this._bodyHeight - 36;
    this.speakerName.width = windowWidth - 44;
    this.portrait.x = this._isSpeakerFlipped ? windowWidth - this.portrait.width - 16 : 16;
    this.portrait.y = 34 + Math.max(0, (this._bodyHeight - buttonRowHeight - 52 - this.portrait.height) / 2);
    this.frame.width = this._window.width;
    this.frame.height = this._window.height;
    this.characters_ = -1;
    this._frameCacheKey = "";
  }
  reveal(characters_) {
    if (this.characters_ !== characters_) {
      this.characters_ = characters_;
      this.speechText.htmlText =
        characters_ < this._text.length
          ? this._laidOutHtml.slice(0, this._htmlOffsetsPerCharacter[characters_])
          : this._laidOutHtml;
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
    let nameWidth = Math.min(this.speakerName.textWidth + 22, this.width - 26);
    let nameX = this._isSpeakerFlipped ? this.width - nameWidth - 12 : 12;
    this.speakerName.width = Math.min(nameWidth, this.width - 44);
    this.speakerName.x = nameX + 10;
    let cacheKey = [this.width, this.height, pointerX, pointerAbove, nameWidth].join(":");
    if (cacheKey === this._frameCacheKey) return;
    this._frameCacheKey = cacheKey;
    let graphics = this._frame.graphics;
    graphics.clear();
    graphics.beginFill(0, 0.22);
    CinematicSpeechView.drawPixelRoundedRect(graphics, 3, 25, this.width - 3, this._bodyHeight - 22);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView.FRAME_BORDER_COLOR);
    CinematicSpeechView.drawPixelRoundedRect(graphics, 0, 22, this.width - 3, this._bodyHeight - 22);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView.FRAME_FILL_COLOR);
    CinematicSpeechView.drawPixelRoundedRect(graphics, 2, 24, this.width - 7, this._bodyHeight - 26);
    graphics.endFill();
    let pointerY = pointerAbove ? 24 : this._bodyHeight - 2;
    graphics.beginFill(CinematicSpeechView.FRAME_BORDER_COLOR);
    CinematicSpeechView.drawPointer(graphics, pointerX, pointerY, 11, pointerAbove);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView.FRAME_FILL_COLOR);
    CinematicSpeechView.drawPointer(graphics, pointerX, pointerY, 8, pointerAbove);
    graphics.endFill();
    graphics.beginFill(CinematicSpeechView.FRAME_BORDER_COLOR);
    CinematicSpeechView.drawPixelRoundedRect(graphics, nameX, 0, nameWidth, 28);
    graphics.endFill();
  }
  static drawPointer(graphics, x, y, size, pointsUp) {
    for (let i = 0; i < size; i++) graphics.drawRect(x - size + i, y + (pointsUp ? -i - 1 : i), (size - i) * 2, 1);
  }
  static drawPixelRoundedRect(graphics, x, y, width, height) {
    graphics.drawRect(x + 4, y, width - 8, 2);
    graphics.drawRect(x + 2, y + 2, width - 4, 2);
    graphics.drawRect(x, y + 4, width, height - 8);
    graphics.drawRect(x + 2, y + height - 4, width - 4, 2);
    graphics.drawRect(x + 4, y + height - 2, width - 8, 2);
  }
  get nextButton() {
    return this._window.findChildByName("next");
  }
  get nextButtonLabel() {
    return this._window.findChildByName("next_text");
  }
  get frame() {
    return this._window.findChildByName("frame");
  }
  get speakerName() {
    return this._window.findChildByName("speaker_name");
  }
  get speechText() {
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
