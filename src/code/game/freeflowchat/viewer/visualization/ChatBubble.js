var ChatBubble = class ChatBubble extends FlashSprite {
  constructor(
    chatItem,
    style,
    bitmapData,
    userName,
    backgroundColor,
    component,
    bubbleWidthOverride = -1,
    borderLimited = false,
    minHeight = -1,
  ) {
    super();
    this._chatItem = chatItem;
    this._style = style;
    this._component = component;
    this._borderLimited = borderLimited;
    this._background = this._style.getNewBackgroundSprite(backgroundColor);
    this._pointer = this._style.isAnonymous ? null : new Bitmap();
    if (this._pointer != null) {
      this._pointer.bitmapData = this._style.pointer;
    }
    let maxHeight = Math.trunc(ChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale);
    let maxWidth = ChatBubble.MAX_WIDTH_DEFAULT;
    if (bubbleWidthOverride !== -1) {
      maxWidth = ChatBubbleWidth.accordingToRoomChatSetting(bubbleWidthOverride);
    } else {
      if (this._component.roomChatSettings != null) {
        maxWidth = ChatBubbleWidth.accordingToRoomChatSetting(this._component.roomChatSettings.bubbleWidth);
      }
    }
    maxWidth -= ChatBubble.MAX_WIDTH_MARGIN;
    this.cacheAsBitmap = true;
    let textFieldWidth = maxWidth - this._style.textFieldMargins.x - this._style.textFieldMargins.width;
    this._textField = new TextField();
    this._textField.width = textFieldWidth;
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
    let isSpeak = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let isShout = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let isItalic = !isSpeak && !isShout && !this._style.isAnonymous;
    if (isItalic) {
      this._textField.alpha = 0.6;
    }
    let showUsername = !this._style.isAnonymous && !this._chatItem.hideUsername;
    let displayName = userName;
    if (showUsername && this._chatItem.tableTabMarkupEnabled) {
      displayName = ChatMarkup.escapeTableTabMarker(displayName);
    }
    let htmlText = `${isItalic ? "<i>" : ""}${showUsername ? `<b>${displayName}: </b>` : ""}`;
    htmlText += `${isShout ? "<b>" : ""}${this._chatItem.text}${isShout ? "</b>" : ""}`;
    htmlText += isItalic ? "</i>" : "";
    if (this._chatItem.links != null && this._chatItem.links[0] != null)
      for (let i = 0; i < this._chatItem.links.length; i++) {
        let link = this._chatItem.links[i];
        if (!Array.isArray(link) || !Array.isArray(link[0])) continue;
        let linkUrl = String(link[0][1] ?? "");
        if (this._chatItem.tableTabMarkupEnabled) {
          linkUrl = ChatMarkup.escapeTableTabMarker(linkUrl);
        }
        htmlText = htmlText.replace(`{${i}}`, `<a href="${linkUrl}">${linkUrl}</a>`);
      }
    ChatTabLayout.apply(
      this._textField,
      htmlText,
      scaledTextFormat,
      this._style.styleSheet,
      textFieldWidth,
      this._component.chatFontSizeScale,
      this._chatItem.tableTabMarkupEnabled,
    );
    let bubbleWidth = Math.min(
      maxWidth,
      this._textField.textWidth + this._style.textFieldMargins.x + this._style.textFieldMargins.width,
    );
    let bubbleHeight =
      this._textField.textHeight + this._style.textFieldMargins.y + this._style.textFieldMargins.height;
    let isMultiline = this._textField.numLines > 1;
    if (!this._style.isSystemStyle) {
      bubbleHeight = Math.min(maxHeight, bubbleHeight);
    }
    if (minHeight !== -1) {
      bubbleHeight = Math.max(minHeight, bubbleHeight);
    }
    bubbleWidth = Math.max(bubbleWidth, this._background.width);
    bubbleHeight = Math.max(bubbleHeight, this._background.height);
    this._background.width = bubbleWidth;
    this._background.height = bubbleHeight;
    this._background.x = 0;
    this._background.y = 0;
    this._background.cacheAsBitmap = true;
    this.addChild(this._background);
    let emblem = this._style.getEmblem(isMultiline);
    let emblemOffset = this._style.getEmblemOffset(isMultiline);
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
      this._pointer.y = bubbleHeight - this._style.pointerOffsetToBubbleBottom;
      this.addChild(this._pointer);
    }
    if (bitmapData != null && this._style.faceOffset != null) {
      let faceBitmapData = bitmapData;
      if (bitmapData.height > bubbleHeight) {
        faceBitmapData = new BitmapData(bitmapData.width, bubbleHeight, true, 0);
        this._croppedFaceBitmapData = faceBitmapData;
        faceBitmapData.copyPixels(
          bitmapData,
          new FlashRectangle(0, bitmapData.height - bubbleHeight, bitmapData.width, bubbleHeight),
          new FlashPoint(0, 0),
        );
      }
      this._face = new Bitmap();
      this._face.bitmapData = faceBitmapData;
      this._face.x = this._style.faceOffset.x - faceBitmapData.width / 2;
      this._face.y = Math.max(1, this._style.faceOffset.y - faceBitmapData.height / 2);
      this.addChild(this._face);
    }
    this._textField.width = Math.min(textFieldWidth, this._textField.textWidth + this._style.textFieldMargins.width);
    this._textField.height = this._textField.textHeight + this._style.textFieldMargins.height;
    this._textField.x = this._style.textFieldMargins.x;
    this._textField.y = this._style.textFieldMargins.y;
    this.addChild(this._textField);
    if (this._style.isNotification && this._face?.bitmapData != null) {
      this._face.y = Math.max(1, this.height / 2 - this._face.bitmapData.height / 2);
    }
    this._speechVisibilityIndicator.initialize(this._component.assets, this._chatItem.speechVisibility);
    if (this._speechVisibilityIndicator.bitmapData != null) {
      this.addChild(this._speechVisibilityIndicator);
    }
    if (!this._style.isSystemStyle && this._textField.textHeight > maxHeight) {
      this._clipMask = new FlashSprite();
      this._clipMask.graphics.clear();
      this._clipMask.graphics.beginFill(16777215);
      this._clipMask.graphics.drawRect(
        0,
        0,
        this._textField.textWidth + 5,
        maxHeight - this._style.textFieldMargins.height,
      );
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
  _speechVisibilityIndicator = new SpeechVisibilityIndicator();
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
  handleAddedToStage = __name((event) => {
    this.addEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "handleAddedToStage");
  onTextLinkEvent = __name((textEvent) => {
    if (textEvent.text.length > 0) {
      this._component.createLinkEvent(textEvent.text);
    }
  }, "onTextLinkEvent");
  onBubbleMouseClick = __name((mouseEvent) => {
    if (!(this._style.isAnonymous || this._chatItem.userId < 0 || this._component.clickHasToPropagate(mouseEvent))) {
      this._component.selectAvatarWithChatItem(this._chatItem);
      mouseEvent.stopImmediatePropagation();
    }
  }, "onBubbleMouseClick");
  dispose() {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
    if (this._speechVisibilityIndicator.parent === this) {
      this.removeChild(this._speechVisibilityIndicator);
    }
    this._speechVisibilityIndicator.clear();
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
  warpTo(targetX, targetY) {
    this._moveTargetX = targetX;
    this._moveTargetY = targetY;
    this.proxyX = targetX;
    this.y = targetY;
    this.repositionPointer();
  }
  update(deltaMs) {
    this._timeMs += deltaMs;
    if (this.proxyX !== this._moveTargetX || this.y !== this._moveTargetY) {
      let elapsedMs = this._timeMs - this._moveStartTime;
      if (elapsedMs < ChatBubble.LINEAR_INTERPOLATION_MS) {
        this.proxyX = Math.trunc(this._moveStartX + elapsedMs * this._moveSpeedX);
        this.y = Math.trunc(this._moveStartY + elapsedMs * this._moveSpeedY);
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
      let screenX = this._proxyX + this._roomPanOffsetX;
      this._hasHitDesktopMargin = false;
      let maxX = this.stage.stageWidth - ChatBubble.DESKTOP_MARGIN_RIGHT - this.width;
      if (screenX > maxX) {
        screenX = maxX;
        this._hasHitDesktopMargin = true;
      }
      if (screenX < ChatBubble.DESKTOP_MARGIN_LEFT) {
        screenX = ChatBubble.DESKTOP_MARGIN_LEFT;
        this._hasHitDesktopMargin = true;
      }
      this.x = screenX;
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
    if (this._speechVisibilityIndicator.bitmapData != null && this._style.overlap != null) {
      let overlap = this._style.overlap.clone();
      overlap.y -= Math.min(0, this._speechVisibilityIndicator.y);
      return overlap;
    }
    return this._style.overlap;
  }
  get hasHitDesktopMargin() {
    return this._hasHitDesktopMargin;
  }
  drawToBitmap(bitmapData) {
    let flashMatrix = new FlashMatrix();
    if (this._speechVisibilityIndicator.bitmapData != null) {
      flashMatrix.translate(
        -Math.min(0, this._speechVisibilityIndicator.x),
        -Math.min(0, this._speechVisibilityIndicator.y),
      );
    }
    bitmapData.draw(this, flashMatrix);
  }
  get userRelativePosX() {
    return this.userScreenPos.x - this.x;
  }
  createScaledTextFormat(textFormat, fontSizeScale) {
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
    let fontSize = flashTextFormat.size == null ? 12 : Number(flashTextFormat.size);
    flashTextFormat.size = Math.max(1, fontSize * fontSizeScale);
    return flashTextFormat;
  }
};
