var IlluminaChatBubbleWidget = class IlluminaChatBubbleWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("illumina_chat_bubble_xml")?.content,
    );
    this._messageContainer = this._widgetRoot?.findChildByName("message_container");
    this._messageTemplate = this._messageContainer?.getListItemByName("message_template");
    if (this._messageContainer != null && this._messageTemplate != null) {
      this._messageContainer.removeListItem(this._messageTemplate);
    }
    this._habbiconTemplate = this._messageContainer?.getListItemByName("habbicon_template");
    if (this._messageContainer != null && this._habbiconTemplate != null) {
      this._messageContainer.removeListItem(this._habbiconTemplate);
    }
    this._spacedMessageContainer = this._widgetRoot?.findChildByName("spaced_message_container");
    this._userName = this._widgetRoot?.findChildByName("user_name");
    let childByName = this._widgetRoot?.findChildByName("user_avatar");
    this._avatarContainer = childByName?.parent ?? null;
    this._avatarWidget = childByName?.widget;
    this._bubbleWrapper = this._widgetRoot?.findChildByName("bubble_wrapper");
    this._postTime = this._widgetRoot?.findChildByName("post_time")?.widget;
    this._offline = this._widgetRoot?.findChildByName("offline_placeholder");
    if (this._offline != null) {
      this._offline.height = 0;
    }
    this._arrowPoint = this._widgetRoot?.findChildByName("arrow_point");
    this._widgetRoot
      ?.findChildByName("message_region")
      ?.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    if (this._widgetRoot != null) {
      this._widgetRoot.procedure = this.rootProcedure;
    }
    this.userName = String(IlluminaChatBubbleWidget.USER_NAME_DEFAULT.value);
    this.figure = String(IlluminaChatBubbleWidget.FIGURE_DEFAULT.value);
    this.setMessages(
      IlluminaChatBubbleWidget.getMessagesFromProperty(String(IlluminaChatBubbleWidget.MESSAGE_DEFAULT.value)),
    );
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      this._widgetWindow.setParamFlag(WindowParam.WINDOW_PARAM_RESIZE_TO_ACCOMMODATE_CHILDREN);
    }
    if (this._widgetRoot != null && this._widgetWindow != null) {
      this._widgetRoot.width = this._widgetWindow.width;
    }
  }
  static {
    __name(this, "IlluminaChatBubbleWidget");
  }
  static TYPE = "illumina_chat_bubble";
  static FLIPPED_KEY = `${IlluminaChatBubbleWidget.TYPE}:flipped`;
  static USER_NAME_KEY = `${IlluminaChatBubbleWidget.TYPE}:user_name`;
  static FIGURE_KEY = `${IlluminaChatBubbleWidget.TYPE}:figure`;
  static MESSAGE_KEY = `${IlluminaChatBubbleWidget.TYPE}:message`;
  static FLIPPED_DEFAULT = new PropertyStruct(IlluminaChatBubbleWidget.FLIPPED_KEY, false, PropertyStruct.BOOLEAN);
  static USER_NAME_DEFAULT = new PropertyStruct(IlluminaChatBubbleWidget.USER_NAME_KEY, "", PropertyStruct.STRING);
  static FIGURE_DEFAULT = new PropertyStruct(IlluminaChatBubbleWidget.FIGURE_KEY, "", PropertyStruct.STRING);
  static MESSAGE_DEFAULT = new PropertyStruct(IlluminaChatBubbleWidget.MESSAGE_KEY, "", PropertyStruct.STRING);
  static HABBICON_SIZE = 80;
  static HABBICON_SCALE = 2;
  static HABBICON_DIRECTION_FLIPPED = -1;
  static HABBICON_DIRECTION_NORMAL = 1;
  static PENDING_MESSAGE_BLEND = 0.45;
  static RESIZING_OFFSETS = 10;
  _disposed = false;
  _widgetRoot = null;
  _messageTemplate = null;
  _habbiconTemplate = null;
  _flipped = !!IlluminaChatBubbleWidget.FLIPPED_DEFAULT.value;
  _userName = null;
  _avatarContainer = null;
  _avatarWidget = null;
  _bubbleWrapper = null;
  _postTime = null;
  _offline = null;
  _arrowPoint = null;
  _refreshing = false;
  _messageContainer = null;
  _spacedMessageContainer = null;
  _awaitingConfirmationIds = [];
  _messages = [];
  _habbiconAssetsListenerAdded = false;
  _lastResizeStep = 0;
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          IlluminaChatBubbleWidget.FLIPPED_DEFAULT.withValue(this.flipped),
          IlluminaChatBubbleWidget.USER_NAME_DEFAULT.withValue(this.userName),
          IlluminaChatBubbleWidget.FIGURE_DEFAULT.withValue(this.figure),
          IlluminaChatBubbleWidget.MESSAGE_DEFAULT.withValue(this.getSerializedMessages().join("	")),
        ];
  }
  set properties(e) {
    if (!this._disposed)
      for (let t of e)
        switch (t.key) {
          case IlluminaChatBubbleWidget.FLIPPED_KEY:
            this.flipped = !!t.value;
            break;
          case IlluminaChatBubbleWidget.USER_NAME_KEY:
            this.userName = String(t.value);
            break;
          case IlluminaChatBubbleWidget.FIGURE_KEY:
            this.figure = String(t.value);
            break;
          case IlluminaChatBubbleWidget.MESSAGE_KEY:
            this.setMessages(IlluminaChatBubbleWidget.getMessagesFromProperty(String(t.value)));
            break;
        }
  }
  static getMessagesFromProperty(e) {
    let t = e.split("	");
    return t.length === 1 && t[0] === "" ? [] : t;
  }
  get flipped() {
    return this._flipped;
  }
  set flipped(flipped) {
    if (this._flipped !== flipped) {
      this._flipped = flipped;
      this.refresh();
    }
  }
  get userName() {
    let caption = this._userName?.caption ?? "";
    return caption.endsWith(":") ? caption.slice(0, -1) : caption;
  }
  set userName(e) {
    if (this._userName != null) {
      this._userName.caption = `${e}:`;
    }
  }
  get userId() {
    return this._avatarWidget?.userId ?? 0;
  }
  set userId(e) {
    if (this._avatarWidget != null) {
      this._avatarWidget.userId = e;
    }
  }
  get figure() {
    return this._avatarWidget?.figure ?? "";
  }
  set figure(e) {
    if (this._avatarWidget != null) {
      this._avatarWidget.figure = e;
    }
  }
  get timeStamp() {
    return this._postTime?.timeStamp ?? 0;
  }
  set timeStamp(e) {
    if (this._postTime != null) {
      this._postTime.timeStamp = e;
    }
  }
  set friendOnlineStatus(e) {
    if (this._offline != null) {
      this._offline.height = e ? 0 : 16;
    }
  }
  refresh() {
    if (
      this._refreshing ||
      this._widgetRoot == null ||
      this._bubbleWrapper == null ||
      this._avatarContainer == null ||
      this._avatarWidget == null ||
      this._arrowPoint == null ||
      this._messageContainer == null ||
      this._spacedMessageContainer == null
    )
      return;
    this._refreshing = true;
    this._widgetRoot.limits.minWidth = this._widgetRoot.width;
    this._widgetRoot.limits.maxWidth = this._widgetRoot.width;
    this._widgetRoot.height = this._bubbleWrapper.bottom;
    this._bubbleWrapper.width = this._widgetRoot.width - this._avatarContainer.width;
    let e = Math.trunc(this._bubbleWrapper.width / IlluminaChatBubbleWidget.RESIZING_OFFSETS);
    if (e !== this._lastResizeStep) {
      for (let i = 0; i < this._messageContainer.numListItems; i += 1) {
        let r = this._messageContainer.getListItemAt(i);
        let a = TypeCast.as({ value: r, guard: isTextColorWindow });
        if (a != null) {
          a.width = this._bubbleWrapper.width - 5;
        } else {
          r.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
          r.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
        }
      }
      this._lastResizeStep = e;
    }
    this._messageContainer.width = this._bubbleWrapper.width;
    this._spacedMessageContainer.width = this._bubbleWrapper.width;
    this._avatarWidget.direction = this._flipped ? ImageDirectionEnum.SOUTH_WEST : ImageDirectionEnum.SOUTH_EAST;
    if (this._flipped) {
      this._avatarContainer.x = this._widgetRoot.width - this._avatarContainer.width;
      this._arrowPoint.zoomX = 1;
      this._arrowPoint.x = this._avatarContainer.x;
      this._bubbleWrapper.x = 0;
    } else {
      this._avatarContainer.x = 0;
      this._arrowPoint.zoomX = -1;
      this._arrowPoint.x = this._avatarContainer.right - this._arrowPoint.width;
      this._bubbleWrapper.x = this._avatarContainer.right;
    }
    this._widgetRoot.limits.setEmpty();
    this._arrowPoint.invalidate();
    this._refreshing = false;
  }
  get numMessages() {
    return this._messages.length;
  }
  getMessage(e) {
    return this._messages[e];
  }
  setMessage(e, t) {
    let r = this.normalizeMessage(t);
    for (; e >= this.numMessages;) {
      this._messages.push(IlluminaChatBubbleMessage.text(""));
      this._messageContainer.addListItem(this.createMessageWindow(this._messages[this._messages.length - 1]));
      this._awaitingConfirmationIds.push(0);
    }
    let a = this._awaitingConfirmationIds[e];
    let s = this._messages[e];
    this._messages[e] = r;
    if (s.type !== r.type) {
      this._messageContainer.removeListItemAt(e).dispose();
      this._messageContainer.addListItemAt(this.createMessageWindow(r), e);
    } else {
      this.updateMessageWindow(e, r);
    }
    this.setAwaitingConfirmationId(e, a);
  }
  appendMessage(e, t = false, r = 0) {
    let a = this.normalizeMessage(e);
    let s;
    if (t) {
      s = 0;
      this._messages.splice(s, 0, a);
      this._messageContainer.addListItemAt(this.createMessageWindow(a), 0);
      this._awaitingConfirmationIds.splice(s, 0, r);
    } else {
      s = this.numMessages;
      this._messages.push(a);
      this._messageContainer.addListItem(this.createMessageWindow(a));
      this._awaitingConfirmationIds.push(r);
    }
    this.setAwaitingConfirmationId(s, r);
  }
  setAwaitingConfirmationId(e, t) {
    this.applyConfirmationVisual(e, t);
    this._awaitingConfirmationIds[e] = t;
  }
  clearAwaitingConfirmationId(e) {
    this.applyConfirmationVisual(e, 0);
    this._awaitingConfirmationIds[e] = 0;
  }
  getMessageAwaitingConfirmationId(e) {
    return this._awaitingConfirmationIds[e] ?? 0;
  }
  rootProcedure = __name((e, t) => {
    switch (e.type) {
      case WindowEvent.WINDOW_EVENT_RESIZED:
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
        this.refresh();
        break;
      case WindowMouseEvent.CLICK:
        if (this.userId > 0 && t.name === "user_name_region") {
          this._windowManager?.communication?.connection?.send(new GetExtendedProfileMessageComposer(this.userId));
        }
        break;
    }
  }, "rootProcedure");
  setMessages(e) {
    this.disposeMessageWindows();
    this._messages.length = 0;
    this._awaitingConfirmationIds.length = 0;
    for (let t of e) this.appendMessage(IlluminaChatBubbleMessage.text(t));
  }
  getAwaitingConfirmationId() {
    return this.getSerializedMessages();
  }
  getSerializedMessages() {
    let e = [];
    for (let i = 0; i < this.numMessages; i += 1) {
      let message = this.getMessage(i);
      e.push(message.type === IlluminaChatBubbleMessage.TYPE_TEXT ? message.textValue : "");
    }
    return e;
  }
  createMessageWindow(illuminaChatBubbleMessage) {
    if (illuminaChatBubbleMessage.type === IlluminaChatBubbleMessage.TYPE_HABBICON)
      return this.createHabbiconMessage(illuminaChatBubbleMessage);
    let t = this._messageTemplate.clone();
    t.caption = illuminaChatBubbleMessage.textValue;
    return t;
  }
  normalizeMessage(e) {
    return e instanceof IlluminaChatBubbleMessage ? e : IlluminaChatBubbleMessage.text(e == null ? "" : String(e));
  }
  createHabbiconMessage(illuminaChatBubbleMessage) {
    let t = this._habbiconTemplate.clone();
    t.visible = true;
    t.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
    t.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
    this.renderHabbicon(t, illuminaChatBubbleMessage.habbiconId);
    return t;
  }
  updateMessageWindow(e, illuminaChatBubbleMessage) {
    let r = this._messageContainer.getListItemAt(e);
    if (illuminaChatBubbleMessage.type === IlluminaChatBubbleMessage.TYPE_HABBICON) {
      this.renderHabbicon(r, illuminaChatBubbleMessage.habbiconId);
    } else {
      r.caption = illuminaChatBubbleMessage.textValue;
    }
  }
  renderHabbicon(e, t) {
    e.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
    e.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
    let childByName = e.findChildByName("habbicon_bitmap");
    childByName.disposesBitmap = true;
    childByName.bitmap = this.createHabbiconBitmap(t);
  }
  createHabbiconBitmap(e) {
    let bitmapData = new BitmapData(
      IlluminaChatBubbleWidget.HABBICON_SIZE,
      IlluminaChatBubbleWidget.HABBICON_SIZE,
      true,
      0,
    );
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(e, false);
    if (previewBitmap == null) {
      if (!this._habbiconAssetsListenerAdded) {
        HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
        this._habbiconAssetsListenerAdded = true;
      }
      return bitmapData;
    }
    let flashMatrix = new FlashMatrix();
    if (this.shouldMirrorHabbicon(e)) {
      flashMatrix.scale(-IlluminaChatBubbleWidget.HABBICON_SCALE, IlluminaChatBubbleWidget.HABBICON_SCALE);
      flashMatrix.translate(previewBitmap.width * IlluminaChatBubbleWidget.HABBICON_SCALE, 0);
    } else {
      flashMatrix.scale(IlluminaChatBubbleWidget.HABBICON_SCALE, IlluminaChatBubbleWidget.HABBICON_SCALE);
    }
    bitmapData.draw(previewBitmap, flashMatrix, null, null, null, false);
    return bitmapData;
  }
  shouldMirrorHabbicon(e) {
    let t = this._flipped
      ? IlluminaChatBubbleWidget.HABBICON_DIRECTION_FLIPPED
      : IlluminaChatBubbleWidget.HABBICON_DIRECTION_NORMAL;
    let direction = HabbiconAssetManager.getDirection(e);
    return direction !== 0 && t !== direction;
  }
  onHabbiconAssetsLoaded = __name(() => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
    this._habbiconAssetsListenerAdded = false;
    if (!this._disposed)
      for (let i = 0; i < this.numMessages; i++) {
        let t = this._messages[i];
        if (t.type === IlluminaChatBubbleMessage.TYPE_HABBICON) {
          this.renderHabbicon(this._messageContainer.getListItemAt(i), t.habbiconId);
        }
      }
  }, "onHabbiconAssetsLoaded");
  applyConfirmationVisual(e, t) {
    let r = this._messageContainer.getListItemAt(e);
    let a = TypeCast.as({ value: r, guard: isTextColorWindow });
    let s = t > 0 ? IlluminaChatBubbleWidget.PENDING_MESSAGE_BLEND : 1;
    if (a != null) {
      a.textColor = t > 0 ? 9079434 : 0;
    } else {
      r.blend = s;
      r.findChildByName("habbicon_bitmap").blend = s;
    }
  }
  disposeMessageWindows() {
    for (; this._messageContainer.numListItems > 0;) this._messageContainer.removeListItemAt(0).dispose();
  }
};
