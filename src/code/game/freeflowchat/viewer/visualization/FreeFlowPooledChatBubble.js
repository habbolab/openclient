var FreeFlowPooledChatBubble = class FreeFlowPooledChatBubble extends FlashSprite {
  constructor(component) {
    super();
    this._component = component;
    this._pointer = new Bitmap();
    this._emblemBitmap = new Bitmap();
    this._face = new Bitmap();
    this._textField = new TextField();
    this._clipMask = new FlashSprite();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedFromStage);
  }
  static {
    __name(this, "PooledChatBubble");
  }
  static MAX_WIDTH_DEFAULT = 300;
  static DESKTOP_MARGIN_LEFT = 85;
  static DESKTOP_MARGIN_RIGHT = 190;
  static LINEAR_INTERPOLATION_MS = 150;
  static MAX_HEIGHT = 108;
  static POINTER_DEFAULT_MARGIN_LEFT = 28;
  static POINTER_DEFAULT_MARGIN_RIGHT = 15;
  static ZERO_POINT = new FlashPoint(0, 0);
  _chatItem = null;
  _background = null;
  _pointer;
  _emblemBitmap;
  _croppedFaceBitmapData = null;
  _face;
  _faceBitmapData = null;
  _speechVisibilityIndicator = new SpeechVisibilityIndicator();
  _textField;
  _style = null;
  _clipMask;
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
  _borderLimited = false;
  _hasHitDesktopMargin = false;
  _minHeight = -1;
  handleAddedToStage = __name((event) => {
    this.addEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "handleAddedToStage");
  onRemovedFromStage = __name((event) => {
    this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "onRemovedFromStage");
  onTextLinkEvent = __name((textEvent) => {
    if (textEvent.text.length === 0) return;
    let highlightPrefix = "highlight/";
    if (textEvent.text.indexOf(highlightPrefix) > -1) {
      let target = textEvent.target;
      let flashPoint = new FlashPoint(target?.mouseX ?? 0, target?.mouseY ?? 0);
      let globalPoint = target?.localToGlobal(flashPoint) ?? flashPoint;
      let flashRectangle = new FlashRectangle(globalPoint.x, globalPoint.y);
      let hintText = textEvent.text.substring(textEvent.text.indexOf(highlightPrefix) + highlightPrefix.length);
      this._component.windowManager?.hideHint();
      this._component.windowManager?.showHint(hintText.toLocaleUpperCase(), flashRectangle);
      return;
    }
    this._component.createLinkEvent(textEvent.text);
  }, "onTextLinkEvent");
  onBubbleMouseClick = __name((mouseEvent) => {
    if (!(
      this._style?.isAnonymous ||
      this._chatItem == null ||
      this._chatItem.userId < 0 ||
      this._component.clickHasToPropagate(mouseEvent)
    )) {
      this._component.selectAvatarWithChatItem(this._chatItem);
      mouseEvent.stopImmediatePropagation();
    }
  }, "onBubbleMouseClick");
  set chatItem(chatItem) {
    this._chatItem = chatItem;
  }
  set face(faceBitmapData) {
    this._faceBitmapData = faceBitmapData;
  }
  set style(style) {
    this._style = style;
  }
  recreate(userName, backgroundColor, borderLimited = false, minHeight = -1, maxWidthLimit = 1 / 0) {
    if (this._chatItem == null || this._style == null) return;
    this._background = this._style.getNewBackgroundSprite(backgroundColor);
    this._pointer.bitmapData = this._style.isAnonymous ? null : this._style.pointer;
    this._borderLimited = borderLimited;
    let maxHeight = Math.trunc(FreeFlowPooledChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale);
    let maxWidth = FreeFlowPooledChatBubble.MAX_WIDTH_DEFAULT;
    if (this._chatItem.chatBubbleWidthOverride !== RoomChatSettings.CHAT_BUBBLE_WIDTH_NO_OVERRIDE) {
      maxWidth = ChatBubbleWidth.accordingToRoomChatSetting(this._chatItem.chatBubbleWidthOverride);
    } else {
      if (this._component.roomChatSettings != null) {
        maxWidth = ChatBubbleWidth.accordingToRoomChatSetting(this._component.roomChatSettings.bubbleWidth);
      }
    }
    maxWidth = Math.min(maxWidth, maxWidthLimit);
    let textFieldWidth = maxWidth - this._style.textFieldMargins.x - this._style.textFieldMargins.width;
    this._textField.width = textFieldWidth;
    this._textField.multiline = true;
    this._textField.wordWrap = true;
    this._textField.selectable = false;
    this._textField.thickness = -15;
    this._textField.sharpness = 80;
    this._textField.antiAliasType = "advanced";
    this._textField.embedFonts = true;
    this._textField.gridFitType = "pixel";
    this._textField.cacheAsBitmap = !this._style.allowHTML;
    this._textField.styleSheet = null;
    let scaledTextFormat = this.createScaledTextFormat(this._style.textFormat, this._component.chatFontSizeScale);
    this._textField.addEventListener(FlashTextEvent.LINK, this.onTextLinkEvent);
    let isSpeak = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let isShout = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let isItalic = !isSpeak && !isShout && !this._style.isAnonymous;
    this._textField.alpha = isItalic ? 0.6 : 1;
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
    this._minHeight = minHeight;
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
      this._emblemBitmap.bitmapData = emblem;
      this._emblemBitmap.x = emblemOffset.x;
      this._emblemBitmap.y = emblemOffset.y;
      this.addChild(this._emblemBitmap);
    } else {
      this._emblemBitmap.bitmapData = null;
    }
    if (!this._style.isAnonymous && this._pointer.bitmapData != null) {
      this._pointer.x = Math.max(
        this._style.getPointerLeftMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_LEFT),
        Math.min(
          this._background.width -
            this._style.getPointerRightMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_RIGHT),
          this.currentUserRelativePosX,
        ),
      );
      this._pointer.y = bubbleHeight - this._style.pointerOffsetToBubbleBottom;
      this.addChild(this._pointer);
    }
    if (this._faceBitmapData != null && this._style.faceOffset != null) {
      let faceBitmapData = this._faceBitmapData;
      if (this._faceBitmapData.height > bubbleHeight) {
        faceBitmapData = new BitmapData(this._faceBitmapData.width, bubbleHeight, true, 0);
        this._croppedFaceBitmapData = faceBitmapData;
        faceBitmapData.copyPixels(
          this._faceBitmapData,
          new FlashRectangle(0, this._faceBitmapData.height - bubbleHeight, this._faceBitmapData.width, bubbleHeight),
          new FlashPoint(0, 0),
        );
      }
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
    this._speechVisibilityIndicator.initialize(this._component.assets, this._chatItem.speechVisibility);
    if (this._speechVisibilityIndicator.bitmapData != null) {
      this.addChild(this._speechVisibilityIndicator);
    }
    if (!this._style.isSystemStyle && this._textField.textHeight > maxHeight) {
      this._clipMask.graphics.clear();
      this._clipMask.graphics.beginFill(16777215);
      this._clipMask.graphics.drawRect(
        0,
        0,
        this._textField.textWidth + 5,
        maxHeight - this._style.textFieldMargins.height,
      );
      this._clipMask.graphics.endFill();
      this._textField.mask = this._clipMask;
      this.addChild(this._clipMask);
      this._clipMask.x = this._textField.x;
      this._clipMask.y = this._textField.y;
    } else {
      this._clipMask.graphics.clear();
      this._textField.mask = null;
    }
    if (this._style.isNotification && this._face.bitmapData != null) {
      this._face.y = Math.max(1, this.height / 2 - this._face.bitmapData.height / 2);
      this._face.x -= 0.5;
      if (!this._style.isAnonymous) {
        this._face.y -= this._pointer.height / 2 - 1;
      }
    }
    this.cacheAsBitmap = !this._style.allowHTML;
    this._readyToRecycle = false;
    this._timeMs = 0;
    this.visible = false;
  }
  unregister() {
    this.cacheAsBitmap = false;
    this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
    if (this._speechVisibilityIndicator.parent === this) {
      this.removeChild(this._speechVisibilityIndicator);
    }
    this._speechVisibilityIndicator.clear();
    if (this._clipMask.parent === this) {
      this.removeChild(this._clipMask);
    }
    if (this._textField.parent === this) {
      this.removeChild(this._textField);
    }
    if (this._face.parent === this) {
      this.removeChild(this._face);
    }
    this._face.bitmapData = null;
    this._faceBitmapData = null;
    this._croppedFaceBitmapData?.dispose();
    this._croppedFaceBitmapData = null;
    if (this._emblemBitmap.parent === this) {
      this.removeChild(this._emblemBitmap);
      this._emblemBitmap.bitmapData = null;
    }
    if (this._pointer.parent === this) {
      this.removeChild(this._pointer);
    }
    this._pointer.bitmapData = null;
    if (this._background?.parent === this) {
      this.removeChild(this._background);
    }
    this._background?.dispose?.();
    this._background = null;
    this._chatItem = null;
    this._style = null;
    this._textField.removeEventListener(FlashTextEvent.LINK, this.onTextLinkEvent);
  }
  dispose() {
    this.unregister();
    this._textField.dispose();
  }
  get displayedHeight() {
    return this._style?.isSystemStyle
      ? this.height
      : Math.min(Math.trunc(FreeFlowPooledChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale), this.height);
  }
  moveTo(moveTargetX, moveTargetY) {
    if (this._moveTargetX !== moveTargetX || this._moveTargetY !== moveTargetY) {
      this._moveStartTime = this._timeMs;
      this._moveStartX = this.proxyX;
      this._moveStartY = this.y;
      this._moveTargetX = moveTargetX;
      this._moveTargetY = moveTargetY;
      this._moveSpeedX = (moveTargetX - this.proxyX) / FreeFlowPooledChatBubble.LINEAR_INTERPOLATION_MS;
      this._moveSpeedY = (moveTargetY - this.y) / FreeFlowPooledChatBubble.LINEAR_INTERPOLATION_MS;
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
      if (elapsedMs < FreeFlowPooledChatBubble.LINEAR_INTERPOLATION_MS && elapsedMs > 0) {
        this.proxyX = Math.trunc(this._moveStartX + elapsedMs * this._moveSpeedX);
        this.y = Math.trunc(this._moveStartY + elapsedMs * this._moveSpeedY);
      } else {
        this.proxyX = this._moveTargetX;
        this.y = this._moveTargetY;
      }
    }
    this.repositionPointer();
    if (this._timeMs > FreeFlowPooledChatBubble.LINEAR_INTERPOLATION_MS && !this.visible) {
      this.visible = true;
    }
  }
  get proxyX() {
    return this._proxyX;
  }
  set proxyX(proxyX) {
    this._proxyX = proxyX;
    if (this._borderLimited && this.stage != null) {
      let screenX = this._proxyX + this._roomPanOffsetX;
      this._hasHitDesktopMargin = false;
      let maxX = this.stage.stageWidth - FreeFlowPooledChatBubble.DESKTOP_MARGIN_RIGHT - this.width;
      if (screenX > maxX) {
        screenX = maxX;
        this._hasHitDesktopMargin = true;
      }
      if (screenX < FreeFlowPooledChatBubble.DESKTOP_MARGIN_LEFT) {
        screenX = FreeFlowPooledChatBubble.DESKTOP_MARGIN_LEFT;
        this._hasHitDesktopMargin = true;
      }
      this.x = screenX;
      return;
    }
    this.x = this._proxyX + this._roomPanOffsetX;
  }
  repositionPointer(userRelativeX) {
    if (this._style != null && this._pointer.parent != null) {
      this._pointer.x = Math.max(
        this._style.getPointerLeftMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_LEFT),
        Math.min(
          (this._background?.width ?? 0) -
            this._style.getPointerRightMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_RIGHT),
          userRelativeX ?? this.currentUserRelativePosX,
        ),
      );
      this._pointer.y = (this._background?.height ?? 0) - this._style.pointerOffsetToBubbleBottom;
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
    return this._chatItem?.timeStamp ?? 0;
  }
  set component(component) {
    this._component = component;
  }
  get userScreenPos() {
    if (this._chatItem == null) return FreeFlowPooledChatBubble.ZERO_POINT;
    if (this._chatItem.forcedScreenLocation != null) {
      let stage = this._component.displayObject?.stage;
      return stage == null
        ? FreeFlowPooledChatBubble.ZERO_POINT
        : new FlashPoint(stage.stageWidth / 2 + Number(this._chatItem.forcedScreenLocation), 500);
    }
    return (
      this._component.getScreenPointFromRoomLocation(this._chatItem.roomId, this._chatItem.forcedColor) ??
      FreeFlowPooledChatBubble.ZERO_POINT
    );
  }
  get currentUserScreenPos() {
    if (this._chatItem == null || this._chatItem.forcedScreenLocation != null) return this.userScreenPos;
    let roomObject =
      this._component.roomEngine?.getRoomObject(
        this._chatItem.roomId,
        this._chatItem.userId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      ) ?? null;
    return roomObject != null
      ? (this._component.getScreenPointFromRoomLocation(this._chatItem.roomId, roomObject.getLocation()) ??
          this.userScreenPos)
      : this.userScreenPos;
  }
  get scrolledUserPositionX() {
    if (this._chatItem == null) return 0;
    let roomCanvasScreenOffset = this._component.roomEngine?.getRoomCanvasScreenOffset(this._chatItem.roomId) ?? null;
    return this.userScreenPos.x - (roomCanvasScreenOffset?.x ?? 0);
  }
  get roomId() {
    return this._chatItem?.roomId ?? 0;
  }
  set roomPanOffsetX(roomPanOffsetX) {
    if (this._roomPanOffsetX !== roomPanOffsetX) {
      this._roomPanOffsetX = roomPanOffsetX;
      this.warpTo(this._moveTargetX, this._moveTargetY);
    }
  }
  get roomPanOffsetX() {
    return this._roomPanOffsetX;
  }
  get overlap() {
    return this._style?.overlap ?? null;
  }
  get hasHitDesktopMargin() {
    return this._hasHitDesktopMargin;
  }
  get minHeight() {
    return this._minHeight;
  }
  drawToBitmap(bitmapData) {
    let backgroundBitmap = this._background?.getChildAt(0);
    if (backgroundBitmap?.bitmapData != null) {
      bitmapData.draw(
        backgroundBitmap.bitmapData,
        new FlashMatrix(1, 0, 0, 1, this._background?.x ?? 0, this._background?.y ?? 0),
      );
    }
    if (this._pointer.bitmapData != null && this._pointer.parent != null) {
      bitmapData.draw(this._pointer.bitmapData, new FlashMatrix(1, 0, 0, 1, this._pointer.x, this._pointer.y));
    }
    if (this._emblemBitmap.bitmapData != null && this._emblemBitmap.parent != null) {
      bitmapData.draw(
        this._emblemBitmap.bitmapData,
        new FlashMatrix(1, 0, 0, 1, this._emblemBitmap.x, this._emblemBitmap.y),
      );
    }
    if (this._face.bitmapData != null && this._face.parent != null) {
      bitmapData.draw(this._face.bitmapData, new FlashMatrix(1, 0, 0, 1, this._face.x, this._face.y));
    }
    bitmapData.draw(this._textField, new FlashMatrix(1, 0, 0, 1, this._textField.x, this._textField.y));
  }
  get currentUserRelativePosX() {
    return this.currentUserScreenPos.x - this.x;
  }
  createScaledTextFormat(textFormat, fontSizeScale) {
    let scaledTextFormat = textFormat?.clone() ?? new FlashTextFormat();
    let fontSize = scaledTextFormat.size == null ? 12 : Number(scaledTextFormat.size);
    scaledTextFormat.size = Math.max(1, fontSize * fontSizeScale);
    return scaledTextFormat;
  }
};
