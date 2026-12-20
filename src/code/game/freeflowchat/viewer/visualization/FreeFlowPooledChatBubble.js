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
  _r9cfcf9d9164f78 = new SpeechVisibilityIndicator();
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
  handleAddedToStage = __name((t) => {
    this.addEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "handleAddedToStage");
  onRemovedFromStage = __name((t) => {
    this.removeEventListener(FlashMouseEvent.CLICK, this.onBubbleMouseClick);
  }, "onRemovedFromStage");
  onTextLinkEvent = __name((t) => {
    if (t.text.length === 0) return;
    let r = "highlight/";
    if (t.text.indexOf(r) > -1) {
      let target = t.target;
      let flashPoint = new FlashPoint(target?.mouseX ?? 0, target?.mouseY ?? 0);
      let o = target?.localToGlobal(flashPoint) ?? flashPoint;
      let flashRectangle = new FlashRectangle(o.x, o.y);
      let c = t.text.substring(t.text.indexOf(r) + r.length);
      this._component.windowManager?.hideHint();
      this._component.windowManager?.showHint(c.toLocaleUpperCase(), flashRectangle);
      return;
    }
    this._component.createLinkEvent(t.text);
  }, "onTextLinkEvent");
  onBubbleMouseClick = __name((t) => {
    if (!(
      this._style?.isAnonymous ||
      this._chatItem == null ||
      this._chatItem.userId < 0 ||
      this._component.clickHasToPropagate(t)
    )) {
      this._component.selectAvatarWithChatItem(this._chatItem);
      t.stopImmediatePropagation();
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
  recreate(t, r, borderLimited = false, minHeight = -1, o = 1 / 0) {
    if (this._chatItem == null || this._style == null) return;
    this._background = this._style.getNewBackgroundSprite(r);
    this._pointer.bitmapData = this._style.isAnonymous ? null : this._style.pointer;
    this._borderLimited = borderLimited;
    let d = Math.trunc(FreeFlowPooledChatBubble.MAX_HEIGHT * this._component.chatFontSizeScale);
    let c = FreeFlowPooledChatBubble.MAX_WIDTH_DEFAULT;
    if (this._chatItem.chatBubbleWidthOverride !== RoomChatSettings.CHAT_BUBBLE_WIDTH_NO_OVERRIDE) {
      c = ChatBubbleWidth.accordingToRoomChatSetting(this._chatItem.chatBubbleWidthOverride);
    } else {
      if (this._component.roomChatSettings != null) {
        c = ChatBubbleWidth.accordingToRoomChatSetting(this._component.roomChatSettings.bubbleWidth);
      }
    }
    c = Math.min(c, o);
    let f = c - this._style.textFieldMargins.x - this._style.textFieldMargins.width;
    this._textField.width = f;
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
    let b = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SPEAK;
    let _ = this._chatItem.chatType === RoomSessionChatEvent.CHAT_TYPE_SHOUT;
    let u = !b && !_ && !this._style.isAnonymous;
    this._textField.alpha = u ? 0.6 : 1;
    let p = !this._style.isAnonymous && !this._chatItem.hideUsername;
    let m = t;
    if (p && this._chatItem.tableTabMarkupEnabled) {
      m = ChatMarkup.escapeTableTabMarker(m);
    }
    let v = `${u ? "<i>" : ""}${p ? `<b>${m}: </b>` : ""}`;
    v += `${_ ? "<b>" : ""}${this._chatItem.text}${_ ? "</b>" : ""}`;
    v += u ? "</i>" : "";
    if (this._chatItem.links != null && this._chatItem.links[0] != null)
      for (let i = 0; i < this._chatItem.links.length; i++) {
        let S = this._chatItem.links[i];
        if (!Array.isArray(S) || !Array.isArray(S[0])) continue;
        let V = String(S[0][1] ?? "");
        if (this._chatItem.tableTabMarkupEnabled) {
          V = ChatMarkup.escapeTableTabMarker(V);
        }
        v = v.replace(`{${i}}`, `<a href="${V}">${V}</a>`);
      }
    ChatTabLayout.apply(
      this._textField,
      v,
      scaledTextFormat,
      this._style.styleSheet,
      f,
      this._component.chatFontSizeScale,
      this._chatItem.tableTabMarkupEnabled,
    );
    this._minHeight = minHeight;
    let w = Math.min(
      c,
      this._textField.textWidth + this._style.textFieldMargins.x + this._style.textFieldMargins.width,
    );
    let I = this._textField.textHeight + this._style.textFieldMargins.y + this._style.textFieldMargins.height;
    let C = this._textField.numLines > 1;
    if (!this._style.isSystemStyle) {
      I = Math.min(d, I);
    }
    if (minHeight !== -1) {
      I = Math.max(minHeight, I);
    }
    w = Math.max(w, this._background.width);
    I = Math.max(I, this._background.height);
    this._background.width = w;
    this._background.height = I;
    this._background.x = 0;
    this._background.y = 0;
    this._background.cacheAsBitmap = true;
    this.addChild(this._background);
    let emblem = this._style.getEmblem(C);
    let emblemOffset = this._style.getEmblemOffset(C);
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
      this._pointer.y = I - this._style.pointerOffsetToBubbleBottom;
      this.addChild(this._pointer);
    }
    if (this._faceBitmapData != null && this._style.faceOffset != null) {
      let k = this._faceBitmapData;
      if (this._faceBitmapData.height > I) {
        k = new BitmapData(this._faceBitmapData.width, I, true, 0);
        this._croppedFaceBitmapData = k;
        k.copyPixels(
          this._faceBitmapData,
          new FlashRectangle(0, this._faceBitmapData.height - I, this._faceBitmapData.width, I),
          new FlashPoint(0, 0),
        );
      }
      this._face.bitmapData = k;
      this._face.x = this._style.faceOffset.x - k.width / 2;
      this._face.y = Math.max(1, this._style.faceOffset.y - k.height / 2);
      this.addChild(this._face);
    }
    this._textField.width = Math.min(f, this._textField.textWidth + this._style.textFieldMargins.width);
    this._textField.height = this._textField.textHeight + this._style.textFieldMargins.height;
    this._textField.x = this._style.textFieldMargins.x;
    this._textField.y = this._style.textFieldMargins.y;
    this.addChild(this._textField);
    this._r9cfcf9d9164f78.initialize(this._component.assets, this._chatItem._re501caddaed1ec);
    if (this._r9cfcf9d9164f78.bitmapData != null) {
      this.addChild(this._r9cfcf9d9164f78);
    }
    if (!this._style.isSystemStyle && this._textField.textHeight > d) {
      this._clipMask.graphics.clear();
      this._clipMask.graphics.beginFill(16777215);
      this._clipMask.graphics.drawRect(0, 0, this._textField.textWidth + 5, d - this._style.textFieldMargins.height);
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
    if (this._r9cfcf9d9164f78.parent === this) {
      this.removeChild(this._r9cfcf9d9164f78);
    }
    this._r9cfcf9d9164f78.clear();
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
      if (r < FreeFlowPooledChatBubble.LINEAR_INTERPOLATION_MS && r > 0) {
        this.proxyX = Math.trunc(this._moveStartX + r * this._moveSpeedX);
        this.y = Math.trunc(this._moveStartY + r * this._moveSpeedY);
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
      let r = this._proxyX + this._roomPanOffsetX;
      this._hasHitDesktopMargin = false;
      let a = this.stage.stageWidth - FreeFlowPooledChatBubble.DESKTOP_MARGIN_RIGHT - this.width;
      if (r > a) {
        r = a;
        this._hasHitDesktopMargin = true;
      }
      if (r < FreeFlowPooledChatBubble.DESKTOP_MARGIN_LEFT) {
        r = FreeFlowPooledChatBubble.DESKTOP_MARGIN_LEFT;
        this._hasHitDesktopMargin = true;
      }
      this.x = r;
      return;
    }
    this.x = this._proxyX + this._roomPanOffsetX;
  }
  repositionPointer(t) {
    if (this._style != null && this._pointer.parent != null) {
      this._pointer.x = Math.max(
        this._style.getPointerLeftMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_LEFT),
        Math.min(
          (this._background?.width ?? 0) -
            this._style.getPointerRightMargin(FreeFlowPooledChatBubble.POINTER_DEFAULT_MARGIN_RIGHT),
          t ?? this.currentUserRelativePosX,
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
  drawToBitmap(t) {
    let r = this._background?.getChildAt(0);
    if (r?.bitmapData != null) {
      t.draw(r.bitmapData, new FlashMatrix(1, 0, 0, 1, this._background?.x ?? 0, this._background?.y ?? 0));
    }
    if (this._pointer.bitmapData != null && this._pointer.parent != null) {
      t.draw(this._pointer.bitmapData, new FlashMatrix(1, 0, 0, 1, this._pointer.x, this._pointer.y));
    }
    if (this._emblemBitmap.bitmapData != null && this._emblemBitmap.parent != null) {
      t.draw(this._emblemBitmap.bitmapData, new FlashMatrix(1, 0, 0, 1, this._emblemBitmap.x, this._emblemBitmap.y));
    }
    if (this._face.bitmapData != null && this._face.parent != null) {
      t.draw(this._face.bitmapData, new FlashMatrix(1, 0, 0, 1, this._face.x, this._face.y));
    }
    t.draw(this._textField, new FlashMatrix(1, 0, 0, 1, this._textField.x, this._textField.y));
  }
  get currentUserRelativePosX() {
    return this.currentUserScreenPos.x - this.x;
  }
  createScaledTextFormat(t, r) {
    let a = t?.clone() ?? new FlashTextFormat();
    let s = a.size == null ? 12 : Number(a.size);
    a.size = Math.max(1, s * r);
    return a;
  }
};
