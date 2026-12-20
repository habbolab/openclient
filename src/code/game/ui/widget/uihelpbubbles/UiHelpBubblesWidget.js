var UiHelpBubblesWidget = class extends RoomWidgetBase {
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    localizationManager,
    friendBar,
    toolBar,
    roomDesktop,
    component,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._friendBar = friendBar;
    this._toolBar = toolBar;
    this._component = component;
    if (roomDesktop != null) {
      this._roomTools = roomDesktop.getWidget(RoomWidgetEnum.ROOM_TOOLS);
      this._chatInput = roomDesktop.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    }
    windowManagerComponent.context.addLinkEventTracker(this);
  }
  static {
    __name(this, "UiHelpBubblesWidget");
  }
  _bubbles = new HabboMap();
  _roomTools = null;
  _chatInput = null;
  _bubbleDataList = [];
  _nextBubbleIndex = 0;
  dispose() {
    if (!this.disposed) {
      for (let key of this._bubbles.getKeys()) this._bubbles.getValue(key)?.dispose();
      if (this.windowManager) {
        this.windowManager.context.removeLinkEventTracker(this);
      }
      this._bubbles.dispose();
      this._bubbleDataList = [];
      this._roomTools = null;
      this._chatInput = null;
      this._friendBar = null;
      this._toolBar = null;
      this._component = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "helpBubble/";
  }
  get toolBar() {
    return this._toolBar;
  }
  get friendBar() {
    return this._friendBar;
  }
  get roomTools() {
    return this._roomTools;
  }
  get chatInput() {
    return this._chatInput;
  }
  addNextBubble() {
    if (this._bubbleDataList.length === 0 || this._bubbleDataList.length < this._nextBubbleIndex + 1) return;
    let helpBubbleItem = this._bubbleDataList[this._nextBubbleIndex];
    let hasNextBubble = this._bubbleDataList.length > this._nextBubbleIndex + 1;
    let name = helpBubbleItem.name;
    let uiHelpBubble = new UiHelpBubble(this, helpBubbleItem, hasNextBubble);
    if (this._bubbles.hasKey(name)) {
      this.removeHelpBubble(name);
    }
    let position = this.checkElementPosition(uiHelpBubble);
    this._nextBubbleIndex++;
    if (position != null) {
      uiHelpBubble.setPosition(new FlashPoint(position.x, position.y));
      uiHelpBubble.getWindow()?.desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      uiHelpBubble.setModal(this.checkElementPosition(uiHelpBubble, true));
      this.addHelpBubble(name, uiHelpBubble);
    } else {
      uiHelpBubble.dispose();
      this.addNextBubble();
    }
  }
  removeHelpBubble(name) {
    let value = this._bubbles.getValue(name) ?? null;
    if (value != null) {
      this._bubbles.remove(name);
      value.dispose();
      this.addNextBubble();
    }
  }
  sendScriptProceedMessage() {
    let roomWidgetScriptProceedMessage = new RoomWidgetScriptProceedMessage(RoomWidgetScriptProceedMessage.ANSWER);
    this.messageListener?.processWidgetMessage(roomWidgetScriptProceedMessage);
  }
  linkReceived(link) {
    let parts = link.split("/");
    let length = parts.length;
    if (!(length < 3))
      if (parts[1] === "add") {
        let itemPartCount = 0;
        let helpBubbleItem = null;
        for (let i = 2; i < length; i++)
          if ((itemPartCount++, itemPartCount === 1)) {
            helpBubbleItem = new HelpBubbleItem();
            let rawName = parts[i];
            let iconName = UiHelpBubbleIconEnum[rawName];
            helpBubbleItem.name = iconName ?? rawName;
            helpBubbleItem.modal = true;
          } else if (itemPartCount === 2 && helpBubbleItem != null) {
            helpBubbleItem.text = this.localizations?.getLocalization(parts[i], parts[i]) ?? parts[i];
            itemPartCount = 0;
            this._bubbleDataList.push(helpBubbleItem);
          }
        this.addNextBubble();
      } else if (parts[1] === "remove") {
        this.removeHelpBubble(parts[2] ?? "");
      }
  }
  checkElementPosition(uiHelpBubble, forModal = false) {
    let window = uiHelpBubble.getWindow();
    if (window == null) return null;
    let name = uiHelpBubble.getName();
    if (name === "") return null;
    let height = window.height;
    let width = window.width;
    let direction = Direction.DOWN;
    let pointerOffset = -1;
    let rectangle = null;
    if (this._toolBar != null) {
      let icon = this._toolBar.getIcon(name);
      if (icon != null) {
        rectangle = new FlashRectangle();
        icon.getGlobalRectangle(rectangle);
        uiHelpBubble.setCallback(icon);
      }
    }
    if (this._friendBar != null && rectangle == null) {
      let iconLocation = this._friendBar.getIconLocation(name);
      if (iconLocation != null) {
        rectangle = new FlashRectangle();
        iconLocation.getGlobalRectangle(rectangle);
        uiHelpBubble.setCallback(iconLocation);
      }
    }
    if (this._roomTools != null && rectangle == null) {
      let iconLocation = this._roomTools.getIconLocation(name);
      if (iconLocation != null) {
        rectangle = new FlashRectangle();
        iconLocation.getGlobalRectangle(rectangle);
        uiHelpBubble.setCallback(iconLocation);
      }
    }
    if (rectangle == null && this._chatInput != null && name === UiHelpBubbleIconEnum.CHAT_INPUT) {
      let chatInputElements = this._chatInput.getChatInputElements();
      let firstElement = null;
      let secondElement = null;
      if (chatInputElements.length > 1) {
        firstElement = chatInputElements[0];
        secondElement = chatInputElements[1];
      }
      rectangle = firstElement?.rectangle ?? null;
      if (rectangle != null) {
        if (!forModal) {
          rectangle.y -= height - 40;
          rectangle.x += rectangle.width / 2 - 10;
          if (secondElement != null) {
            uiHelpBubble.onLastBubble(secondElement);
          }
          uiHelpBubble.setArrowPos(direction, pointerOffset);
        }
        return rectangle;
      }
    }
    if (rectangle != null) {
      if (forModal) return rectangle;
      let flashRectangle = new FlashRectangle(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
      let bubbleGap = 15;
      let desktopWidth = window.desktop.width;
      if (rectangle.y - (height + bubbleGap) < 50) {
        bubbleGap = 0;
      }
      direction = Direction.DOWN;
      pointerOffset = 0;
      rectangle.x += rectangle.width / 2;
      rectangle.y -= height + bubbleGap;
      let rightOffset = rectangle.right - flashRectangle.right;
      if (rightOffset >= width / 2) {
        rightOffset = width / 2 - 25;
      }
      if (rectangle.y < height) {
        rectangle.y += rectangle.height + height + 10;
        direction = Direction.UP;
        if (rightOffset <= 30) {
          rightOffset = rightOffset / 3;
        }
        pointerOffset = rightOffset;
        uiHelpBubble.setArrowPos(direction, pointerOffset);
      }
      if (rectangle.x < width / 2) {
        rectangle.x = 10;
        pointerOffset -= width / 2 - 30;
        uiHelpBubble.setArrowPos(direction, pointerOffset);
        return rectangle;
      }
      if (rectangle.x + width / 2 > desktopWidth) {
        rectangle.x = desktopWidth - width / 2;
        pointerOffset = width / 4;
        uiHelpBubble.setArrowPos(direction, pointerOffset);
        return rectangle;
      }
      uiHelpBubble.setArrowPos(direction, pointerOffset);
    }
    return rectangle;
  }
  addHelpBubble(name, uiHelpBubble) {
    this._bubbles.add(name, uiHelpBubble);
  }
  onDesktopResized = __name((event) => {
    for (let key of this._bubbles.getKeys()) {
      let value = this._bubbles.getValue(key);
      if (value == null) continue;
      let position = this.checkElementPosition(value);
      if (position != null) {
        value.setPosition(new FlashPoint(position.x, position.y));
        value.setModal(this.checkElementPosition(value, true));
      }
    }
  }, "onDesktopResized");
};
