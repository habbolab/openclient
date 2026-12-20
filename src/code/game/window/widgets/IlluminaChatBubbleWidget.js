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
    let userAvatar = this._widgetRoot?.findChildByName("user_avatar");
    this._avatarContainer = userAvatar?.parent ?? null;
    this._avatarWidget = userAvatar?.widget;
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
  set properties(properties) {
    if (!this._disposed)
      for (let property of properties)
        switch (property.key) {
          case IlluminaChatBubbleWidget.FLIPPED_KEY:
            this.flipped = !!property.value;
            break;
          case IlluminaChatBubbleWidget.USER_NAME_KEY:
            this.userName = String(property.value);
            break;
          case IlluminaChatBubbleWidget.FIGURE_KEY:
            this.figure = String(property.value);
            break;
          case IlluminaChatBubbleWidget.MESSAGE_KEY:
            this.setMessages(IlluminaChatBubbleWidget.getMessagesFromProperty(String(property.value)));
            break;
        }
  }
  static getMessagesFromProperty(property) {
    let parts = property.split("	");
    return parts.length === 1 && parts[0] === "" ? [] : parts;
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
  set userName(userName) {
    if (this._userName != null) {
      this._userName.caption = `${userName}:`;
    }
  }
  get userId() {
    return this._avatarWidget?.userId ?? 0;
  }
  set userId(userId) {
    if (this._avatarWidget != null) {
      this._avatarWidget.userId = userId;
    }
  }
  get figure() {
    return this._avatarWidget?.figure ?? "";
  }
  set figure(figure) {
    if (this._avatarWidget != null) {
      this._avatarWidget.figure = figure;
    }
  }
  get timeStamp() {
    return this._postTime?.timeStamp ?? 0;
  }
  set timeStamp(timeStamp) {
    if (this._postTime != null) {
      this._postTime.timeStamp = timeStamp;
    }
  }
  set friendOnlineStatus(isOnline) {
    if (this._offline != null) {
      this._offline.height = isOnline ? 0 : 16;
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
    let resizeStep = Math.trunc(this._bubbleWrapper.width / IlluminaChatBubbleWidget.RESIZING_OFFSETS);
    if (resizeStep !== this._lastResizeStep) {
      for (let i = 0; i < this._messageContainer.numListItems; i += 1) {
        let listItem = this._messageContainer.getListItemAt(i);
        let textWindow = TypeCast.as({ value: listItem, guard: isTextColorWindow });
        if (textWindow != null) {
          textWindow.width = this._bubbleWrapper.width - 5;
        } else {
          listItem.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
          listItem.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
        }
      }
      this._lastResizeStep = resizeStep;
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
  getMessage(index) {
    return this._messages[index];
  }
  setMessage(index, message) {
    let normalizedMessage = this.normalizeMessage(message);
    for (; index >= this.numMessages;) {
      this._messages.push(IlluminaChatBubbleMessage.text(""));
      this._messageContainer.addListItem(this.createMessageWindow(this._messages[this._messages.length - 1]));
      this._awaitingConfirmationIds.push(0);
    }
    let awaitingConfirmationId = this._awaitingConfirmationIds[index];
    let previousMessage = this._messages[index];
    this._messages[index] = normalizedMessage;
    if (previousMessage.type !== normalizedMessage.type) {
      this._messageContainer.removeListItemAt(index).dispose();
      this._messageContainer.addListItemAt(this.createMessageWindow(normalizedMessage), index);
    } else {
      this.updateMessageWindow(index, normalizedMessage);
    }
    this.setAwaitingConfirmationId(index, awaitingConfirmationId);
  }
  appendMessage(message, prepend = false, awaitingConfirmationId = 0) {
    let normalizedMessage = this.normalizeMessage(message);
    let index;
    if (prepend) {
      index = 0;
      this._messages.splice(index, 0, normalizedMessage);
      this._messageContainer.addListItemAt(this.createMessageWindow(normalizedMessage), 0);
      this._awaitingConfirmationIds.splice(index, 0, awaitingConfirmationId);
    } else {
      index = this.numMessages;
      this._messages.push(normalizedMessage);
      this._messageContainer.addListItem(this.createMessageWindow(normalizedMessage));
      this._awaitingConfirmationIds.push(awaitingConfirmationId);
    }
    this.setAwaitingConfirmationId(index, awaitingConfirmationId);
  }
  setAwaitingConfirmationId(index, confirmationId) {
    this.applyConfirmationVisual(index, confirmationId);
    this._awaitingConfirmationIds[index] = confirmationId;
  }
  clearAwaitingConfirmationId(index) {
    this.applyConfirmationVisual(index, 0);
    this._awaitingConfirmationIds[index] = 0;
  }
  getMessageAwaitingConfirmationId(index) {
    return this._awaitingConfirmationIds[index] ?? 0;
  }
  rootProcedure = __name((event, window) => {
    switch (event.type) {
      case WindowEvent.WINDOW_EVENT_RESIZED:
      case WindowEvent.WINDOW_EVENT_CHILD_RESIZED:
        this.refresh();
        break;
      case WindowMouseEvent.CLICK:
        if (this.userId > 0 && window.name === "user_name_region") {
          this._windowManager?.communication?.connection?.send(new GetExtendedProfileMessageComposer(this.userId));
        }
        break;
    }
  }, "rootProcedure");
  setMessages(messages) {
    this.disposeMessageWindows();
    this._messages.length = 0;
    this._awaitingConfirmationIds.length = 0;
    for (let message of messages) this.appendMessage(IlluminaChatBubbleMessage.text(message));
  }
  getAwaitingConfirmationId() {
    return this.getSerializedMessages();
  }
  getSerializedMessages() {
    let serialized = [];
    for (let i = 0; i < this.numMessages; i += 1) {
      let message = this.getMessage(i);
      serialized.push(message.type === IlluminaChatBubbleMessage.TYPE_TEXT ? message.textValue : "");
    }
    return serialized;
  }
  createMessageWindow(illuminaChatBubbleMessage) {
    if (illuminaChatBubbleMessage.type === IlluminaChatBubbleMessage.TYPE_HABBICON)
      return this.createHabbiconMessage(illuminaChatBubbleMessage);
    let messageWindow = this._messageTemplate.clone();
    messageWindow.caption = illuminaChatBubbleMessage.textValue;
    return messageWindow;
  }
  normalizeMessage(message) {
    return message instanceof IlluminaChatBubbleMessage
      ? message
      : IlluminaChatBubbleMessage.text(message == null ? "" : String(message));
  }
  createHabbiconMessage(illuminaChatBubbleMessage) {
    let habbiconWindow = this._habbiconTemplate.clone();
    habbiconWindow.visible = true;
    habbiconWindow.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
    habbiconWindow.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
    this.renderHabbicon(habbiconWindow, illuminaChatBubbleMessage.habbiconId);
    return habbiconWindow;
  }
  updateMessageWindow(index, illuminaChatBubbleMessage) {
    let messageWindow = this._messageContainer.getListItemAt(index);
    if (illuminaChatBubbleMessage.type === IlluminaChatBubbleMessage.TYPE_HABBICON) {
      this.renderHabbicon(messageWindow, illuminaChatBubbleMessage.habbiconId);
    } else {
      messageWindow.caption = illuminaChatBubbleMessage.textValue;
    }
  }
  renderHabbicon(window, habbiconId) {
    window.width = IlluminaChatBubbleWidget.HABBICON_SIZE;
    window.height = IlluminaChatBubbleWidget.HABBICON_SIZE;
    let habbiconBitmap = window.findChildByName("habbicon_bitmap");
    habbiconBitmap.disposesBitmap = true;
    habbiconBitmap.bitmap = this.createHabbiconBitmap(habbiconId);
  }
  createHabbiconBitmap(habbiconId) {
    let bitmapData = new BitmapData(
      IlluminaChatBubbleWidget.HABBICON_SIZE,
      IlluminaChatBubbleWidget.HABBICON_SIZE,
      true,
      0,
    );
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(habbiconId, false);
    if (previewBitmap == null) {
      if (!this._habbiconAssetsListenerAdded) {
        HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
        this._habbiconAssetsListenerAdded = true;
      }
      return bitmapData;
    }
    let flashMatrix = new FlashMatrix();
    if (this.shouldMirrorHabbicon(habbiconId)) {
      flashMatrix.scale(-IlluminaChatBubbleWidget.HABBICON_SCALE, IlluminaChatBubbleWidget.HABBICON_SCALE);
      flashMatrix.translate(previewBitmap.width * IlluminaChatBubbleWidget.HABBICON_SCALE, 0);
    } else {
      flashMatrix.scale(IlluminaChatBubbleWidget.HABBICON_SCALE, IlluminaChatBubbleWidget.HABBICON_SCALE);
    }
    bitmapData.draw(previewBitmap, flashMatrix, null, null, null, false);
    return bitmapData;
  }
  shouldMirrorHabbicon(habbiconId) {
    let expectedDirection = this._flipped
      ? IlluminaChatBubbleWidget.HABBICON_DIRECTION_FLIPPED
      : IlluminaChatBubbleWidget.HABBICON_DIRECTION_NORMAL;
    let direction = HabbiconAssetManager.getDirection(habbiconId);
    return direction !== 0 && expectedDirection !== direction;
  }
  onHabbiconAssetsLoaded = __name(() => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onHabbiconAssetsLoaded);
    this._habbiconAssetsListenerAdded = false;
    if (!this._disposed)
      for (let i = 0; i < this.numMessages; i++) {
        let message = this._messages[i];
        if (message.type === IlluminaChatBubbleMessage.TYPE_HABBICON) {
          this.renderHabbicon(this._messageContainer.getListItemAt(i), message.habbiconId);
        }
      }
  }, "onHabbiconAssetsLoaded");
  applyConfirmationVisual(index, confirmationId) {
    let listItem = this._messageContainer.getListItemAt(index);
    let textWindow = TypeCast.as({ value: listItem, guard: isTextColorWindow });
    let blend = confirmationId > 0 ? IlluminaChatBubbleWidget.PENDING_MESSAGE_BLEND : 1;
    if (textWindow != null) {
      textWindow.textColor = confirmationId > 0 ? 9079434 : 0;
    } else {
      listItem.blend = blend;
      listItem.findChildByName("habbicon_bitmap").blend = blend;
    }
  }
  disposeMessageWindows() {
    for (; this._messageContainer.numListItems > 0;) this._messageContainer.removeListItemAt(0).dispose();
  }
};
