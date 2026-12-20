var ChatBubble = class ChatBubble extends FlashSprite {
  constructor(chatItem, style, bitmapData, s, o, component, c = -1, borderLimited = false, l = -1) {
    super();
    this._chatItem = chatItem;
    this._style = style;
    this._component = component;
    this._borderLimited = borderLimited;
    this._background = this._style.getNewBackgroundSprite(o);
    this._pointer = this._style.isAnonymous ? null : new Bitmap();
    if (this._pointer != null) {
      this._pointer.bitmapData = this._style.pointer;
    }
    let b = Math.trunc(ChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale);
    let _ = ChatBubble.MAX_WIDTH_DEFAULT;
    if (c !== -1) {
      _ = ChatBubbleWidth.accordingToRoomChatSetting(c);
    } else {
      if (this._component.roomChatSettings != null) {
        _ = ChatBubbleWidth.accordingToRoomChatSetting(this._component.roomChatSettings.bubbleWidth);
      }
    }
    _ -= ChatBubble.MAX_WIDTH_MARGIN;
    this.cacheAsBitmap = true;
    let u = _ - this._style.textFieldMargins.x - this._style.textFieldMargins.width;
    this._textField = new TextField();
    this._textField.width = u;
    this._textField.multiline = true;
    this._textField.wordWrap = true;
    this._textField.selectable = false;
    this._textField.thickness = -15;
    this._textField.sharpness = 80;
    this._textField.antiAliasType = "advanced";
    this._textField.embedFonts = true;
    this._textField.gridFitType = "pixel";
    this._textField.cacheAsBitmap = true;
    let scaledTextFormat = this.createScaledTextFormat(this._style.textFormat, this._component.chatFontSizeScale);
    this._textField.addEventListener(FlashTextEvent.LINK, this.onTextLinkEvent);
    let m = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let v = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let w = !m && !v && !this._style.isAnonymous;
    if (w) {
      this._textField.alpha = 0.6;
    }
    let I = !this._style.isAnonymous && !this._chatItem.hideUsername;
    let C = s;
    if (I && this._chatItem.tableTabMarkupEnabled) {
      C = ChatMarkup.escapeTableTabMarker(C);
    }
    let W = `${w ? "<i>" : ""}${I ? `<b>${C}: </b>` : ""}`;
    W += `${v ? "<b>" : ""}${this._chatItem.text}${v ? "</b>" : ""}`;
    W += w ? "</i>" : "";
    if (this._chatItem.links != null && this._chatItem.links[0] != null)
      for (let i = 0; i < this._chatItem.links.length; i++) {
        let Y = this._chatItem.links[i];
        if (!Array.isArray(Y) || !Array.isArray(Y[0])) continue;
        let te = String(Y[0][1] ?? "");
        if (this._chatItem.tableTabMarkupEnabled) {
          te = ChatMarkup.escapeTableTabMarker(te);
        }
        W = W.replace(`{${i}}`, `<a href="${te}">${te}</a>`);
      }
    ChatTabLayout.apply(
      this._textField,
      W,
      scaledTextFormat,
      this._style.styleSheet,
      u,
      this._component.chatFontSizeScale,
      this._chatItem.tableTabMarkupEnabled,
    );
    let T = Math.min(
      _,
      this._textField.textWidth + this._style.textFieldMargins.x + this._style.textFieldMargins.width,
    );
    let k = this._textField.textHeight + this._style.textFieldMargins.y + this._style.textFieldMargins.height;
    let S = this._textField.numLines > 1;
    if (!this._style.isSystemStyle) {
      k = Math.min(b, k);
    }
    if (l !== -1) {
      k = Math.max(l, k);
    }
    T = Math.max(T, this._background.width);
    k = Math.max(k, this._background.height);
    this._background.width = T;
    this._background.height = k;
    this._background.x = 0;
    this._background.y = 0;
    this._background.cacheAsBitmap = true;
    this.addChild(this._background);
    let emblem = this._style.getEmblem(S);
    let emblemOffset = this._style.getEmblemOffset(S);
    if (emblem != null && emblemOffset != null) {
      this._emblemBitmap = new Bitmap();
      this._emblemBitmap.bitmapData = emblem;
      this._emblemBitmap.x = emblemOffset.x;
      this._emblemBitmap.y = emblemOffset.y;
      this.addChild(this._emblemBitmap);
    }
    if (this._pointer != null) {
      this._pointer.x = Math.max(
        this._style.getPointerLeftMargin(ChatBubble.POINTER_DEFAULT_MARGIN_LEFT),
        Math.min(this._style.getPointerRightMargin(ChatBubble.POINTER_DEFAULT_MARGIN_RIGHT), this.userRelativePosX),
      );
      this._pointer.y = k - this._style.pointerOffsetToBubbleBottom;
      this.addChild(this._pointer);
    }
    if (bitmapData != null && this._style.faceOffset != null) {
      let X = bitmapData;
      if (bitmapData.height > k) {
        X = new BitmapData(bitmapData.width, k, true, 0);
        this._croppedFaceBitmapData = X;
        X.copyPixels(
          bitmapData,
          new FlashRectangle(0, bitmapData.height - k, bitmapData.width, k),
          new FlashPoint(0, 0),
        );
      }
      this._face = new Bitmap();
      this._face.bitmapData = X;
      this._face.x = this._style.faceOffset.x - X.width / 2;
      this._face.y = Math.max(1, this._style.faceOffset.y - X.height / 2);
      this.addChild(this._face);
    }
    this._textField.width = Math.min(u, this._textField.textWidth + this._style.textFieldMargins.width);
    this._textField.height = this._textField.textHeight + this._style.textFieldMargins.height;
    this._textField.x = this._style.textFieldMargins.x;
    this._textField.y = this._style.textFieldMargins.y;
    this.addChild(this._textField);
    if (this._style.isNotification && this._face?.bitmapData != null) {
      this._face.y = Math.max(1, this.height / 2 - this._face.bitmapData.height / 2);
    }
    this._r9cfcf9d9164f78.initialize(this._component.assets, this._chatItem._re501caddaed1ec);
    if (this._r9cfcf9d9164f78.bitmapData != null) {
      this.addChild(this._r9cfcf9d9164f78);
    }
    if (!this._style.isSystemStyle && this._textField.textHeight > b) {
      this._clipMask = new FlashSprite();
      this._clipMask.graphics.clear();
      this._clipMask.graphics.beginFill(16777215);
      this._clipMask.graphics.drawRect(0, 0, this._textField.textWidth + 5, b - this._style.textFieldMargins.height);
      this._textField.mask = this._clipMask;
      this.addChild(this._clipMask);
    }
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
  }
  static {
    __name(this, "ChatBubble");
  }
  static MAX_WIDTH_DEFAULT = 300;
  static MAX_WIDTH_MARGIN = 15;
  static DESKTOP_MARGIN_LEFT = 85;
  static DESKTOP_MARGIN_RIGHT = 190;
  static LINEAR_INTERPOLATION_MS = 150;
  static MAX_HEIGHT = 108;
  static POINTER_DEFAULT_MARGIN_LEFT = 28;
  static POINTER_DEFAULT_MARGIN_RIGHT = 15;
  static ZERO_POINT = new FlashPoint(0, 0);
  _background;
  _pointer;
  _emblemBitmap = null;
  _croppedFaceBitmapData = null;
  _face = null;
  _r9cfcf9d9164f78 = new SpeechVisibilityIndicator();
  _textField;
  _timeMs = 0;
  _moveStartTime = 0;
  _moveTargetX = 0;
  _moveTargetY = 0;
  _moveStartX = 0;
  _moveStartY = 0;
  _moveSpeedX = 0;
  _moveSpeedY = 0;
  _readyToRecycle = false;
  _roomPanOffsetX = 0;
  _proxyX = 0;
  _hasHitDesktopMargin = false;
  _clipMask = null;
  handleAddedToStage = __name((t) => {
    this.addEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "handleAddedToStage");
  onTextLinkEvent = __name((t) => {
    if (t.text.length > 0) {
      this._component.createLinkEvent(t.text);
    }
  }, "onTextLinkEvent");
  onBubbleMouseClick = __name((t) => {
    if (!(this._style.isAnonymous || this._chatItem.userId < 0 || this._component.clickHasToPropagate(t))) {
      this._component.selectAvatarWithChatItem(this._chatItem);
      t.stopImmediatePropagation();
    }
  }, "onBubbleMouseClick");
  dispose() {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
    if (this._r9cfcf9d9164f78.parent === this) {
      this.removeChild(this._r9cfcf9d9164f78);
    }
    this._r9cfcf9d9164f78.clear();
    if (this._clipMask?.parent === this) {
      this.removeChild(this._clipMask);
    }
    this._textField.removeEventListener(FlashTextEvent.LINK, this.onTextLinkEvent);
    if (this._textField.parent === this) {
      this.removeChild(this._textField);
    }
    this._textField.dispose();
    if (this._face?.parent === this) {
      this.removeChild(this._face);
    }
    if (this._face != null) {
      this._face.bitmapData = null;
    }
    this._croppedFaceBitmapData?.dispose();
    this._croppedFaceBitmapData = null;
    if (this._emblemBitmap?.parent === this) {
      this.removeChild(this._emblemBitmap);
    }
    if (this._pointer?.parent === this) {
      this.removeChild(this._pointer);
    }
    if (this._pointer != null) {
      this._pointer.bitmapData = null;
    }
    if (this._emblemBitmap != null) {
      this._emblemBitmap.bitmapData = null;
    }
    if (this._background.parent === this) {
      this.removeChild(this._background);
    }
    this._background.dispose?.();
    this._clipMask = null;
    this._emblemBitmap = null;
    this._face = null;
    this._pointer = null;
  }
  get displayedHeight() {
    return this._style.isSystemStyle
      ? this.height
      : Math.min(Math.trunc(ChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale), this.height);
  }
  moveTo(moveTargetX, moveTargetY) {
    if (this._moveTargetX !== moveTargetX || this._moveTargetY !== moveTargetY) {
      this._moveStartTime = this._timeMs;
      this._moveStartX = this.proxyX;
      this._moveStartY = this.y;
      this._moveTargetX = moveTargetX;
      this._moveTargetY = moveTargetY;
      this._moveSpeedX = (moveTargetX - this.proxyX) / ChatBubble.LINEAR_INTERPOLATION_MS;
      this._moveSpeedY = (moveTargetY - this.y) / ChatBubble.LINEAR_INTERPOLATION_MS;
    }
  }
  warpTo(t, r) {
    this._moveTargetX = t;
    this._moveTargetY = r;
    this.proxyX = t;
    this.y = r;
    this.repositionPointer();
  }
  update(t) {
    this._timeMs += t;
    if (this.proxyX !== this._moveTargetX || this.y !== this._moveTargetY) {
      let r = this._timeMs - this._moveStartTime;
      if (r < ChatBubble.LINEAR_INTERPOLATION_MS) {
        this.proxyX = Math.trunc(this._moveStartX + r * this._moveSpeedX);
        this.y = Math.trunc(this._moveStartY + r * this._moveSpeedY);
      } else {
        this.proxyX = this._moveTargetX;
        this.y = this._moveTargetY;
      }
    }
    this.repositionPointer();
  }
  get proxyX() {
    return this._proxyX;
  }
  set proxyX(proxyX) {
    this._proxyX = proxyX;
    if (this._borderLimited && this.stage != null) {
      let r = this._proxyX + this._roomPanOffsetX;
      this._hasHitDesktopMargin = false;
      let a = this.stage.stageWidth - ChatBubble.DESKTOP_MARGIN_RIGHT - this.width;
      if (r > a) {
        r = a;
        this._hasHitDesktopMargin = true;
      }
      if (r < ChatBubble.DESKTOP_MARGIN_LEFT) {
        r = ChatBubble.DESKTOP_MARGIN_LEFT;
        this._hasHitDesktopMargin = true;
      }
      this.x = r;
      return;
    }
    this.x = this._proxyX + this._roomPanOffsetX;
  }
  repositionPointer() {
    if (this._pointer?.parent != null) {
      this._pointer.x = Math.max(
        this._style.getPointerLeftMargin(ChatBubble.POINTER_DEFAULT_MARGIN_LEFT),
        Math.min(
          this._background.width - this._style.getPointerRightMargin(ChatBubble.POINTER_DEFAULT_MARGIN_RIGHT),
          this.userRelativePosX,
        ),
      );
      this._pointer.y = this._background.height - this._style.pointerOffsetToBubbleBottom;
    }
  }
  get readyToRecycle() {
    return this._readyToRecycle;
  }
  set readyToRecycle(readyToRecycle) {
    this._readyToRecycle = readyToRecycle;
    if (readyToRecycle) {
      this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
    }
  }
  get timeStamp() {
    return this._chatItem.timeStamp;
  }
  set component(component) {
    this._component = component;
  }
  get userScreenPos() {
    if (this._chatItem.forcedScreenLocation != null) {
      let stage = this._component.displayObject?.stage;
      return stage == null
        ? ChatBubble.ZERO_POINT
        : new FlashPoint(stage.stageWidth / 2 + Number(this._chatItem.forcedScreenLocation), 500);
    }
    return (
      this._component.getScreenPointFromRoomLocation(this._chatItem.roomId, this._chatItem.forcedColor) ??
      ChatBubble.ZERO_POINT
    );
  }
  get roomId() {
    return this._chatItem.roomId;
  }
  set roomPanOffsetX(roomPanOffsetX) {
    if (this._roomPanOffsetX !== roomPanOffsetX) {
      this._roomPanOffsetX = roomPanOffsetX;
      this.warpTo(this._moveTargetX, this._moveTargetY);
    }
  }
  get overlap() {
    if (this._r9cfcf9d9164f78.bitmapData != null && this._style.overlap != null) {
      let t = this._style.overlap.clone();
      t.y -= Math.min(0, this._r9cfcf9d9164f78.y);
      return t;
    }
    return this._style.overlap;
  }
  get hasHitDesktopMargin() {
    return this._hasHitDesktopMargin;
  }
  drawToBitmap(bitmapData) {
    let flashMatrix = new FlashMatrix();
    if (this._r9cfcf9d9164f78.bitmapData != null) {
      flashMatrix.translate(-Math.min(0, this._r9cfcf9d9164f78.x), -Math.min(0, this._r9cfcf9d9164f78.y));
    }
    bitmapData.draw(this, flashMatrix);
  }
  get userRelativePosX() {
    return this.userScreenPos.x - this.x;
  }
  createScaledTextFormat(textFormat, r) {
    let flashTextFormat = new FlashTextFormat();
    if (textFormat != null) {
      flashTextFormat.font = textFormat.font;
      flashTextFormat.size = textFormat.size;
      flashTextFormat.color = textFormat.color;
      flashTextFormat.bold = textFormat.bold;
      flashTextFormat.italic = textFormat.italic;
      flashTextFormat.underline = textFormat.underline;
      flashTextFormat.url = textFormat.url;
      flashTextFormat.target = textFormat.target;
      flashTextFormat.align = textFormat.align;
      flashTextFormat.leftMargin = textFormat.leftMargin;
      flashTextFormat.rightMargin = textFormat.rightMargin;
      flashTextFormat.indent = textFormat.indent;
      flashTextFormat.leading = textFormat.leading;
      flashTextFormat.kerning = textFormat.kerning;
      flashTextFormat.letterSpacing = textFormat.letterSpacing;
    }
    let s = flashTextFormat.size == null ? 12 : Number(flashTextFormat.size);
    flashTextFormat.size = Math.max(1, s * r);
    return flashTextFormat;
  }
};
