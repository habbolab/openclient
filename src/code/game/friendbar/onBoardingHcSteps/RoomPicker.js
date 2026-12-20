var RoomPicker = class {
  constructor(newUserFlow, container) {
    this._newUserFlow = newUserFlow;
    this._container = container;
    this._selectInitialRoomMessageEvent =
      newUserFlow.communicationManager?.addHabboConnectionMessageEvent(
        new SelectInitialRoomEvent((event) => {
          this.onSelectInitialRoomResponse(event);
        }),
      ) ?? null;
  }
  static {
    __name(this, "RoomPicker");
  }
  _roomImages = [];
  _roomImageLoaders = [];
  _numOfRooms = 0;
  _roomInfoContainer = null;
  _selectedRoomIndex = 1;
  _roomTypes = null;
  _roomDescription = null;
  _roomName = null;
  _selectButton = null;
  _roomImageContainers = [];
  _selectedIcon = null;
  _loadedRoomImageCount = 0;
  _spaceBetweenImages = 30;
  _selectInitialRoomMessageEvent = null;
  get disposed() {
    return this._newUserFlow == null;
  }
  fetchThumbnails() {
    this._roomTypes = this._newUserFlow.getProperty("new.user.flow.roomTypes", "10,11,12").split(",");
    this._numOfRooms = this._roomTypes.length;
    for (let i = 0; i < this._numOfRooms; i++) {
      let flashSprite = new FlashSprite();
      let fetchAssetLoader = new FetchAssetLoader("image/png");
      this._roomImages.push(flashSprite);
      this._roomImageLoaders.push(fetchAssetLoader);
      fetchAssetLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, () => {
        if (fetchAssetLoader.content instanceof Bitmap) {
          flashSprite.addChild(fetchAssetLoader.content);
        }
        this._loadedRoomImageCount++;
        if (this._loadedRoomImageCount === this._numOfRooms) {
          this.initView();
        }
      });
      fetchAssetLoader.load(
        new URLRequest(`https://images.habbo.com/c_images/nux/nux_room_${this._roomTypes[i]}_round.png`),
      );
    }
  }
  init() {
    if (this._roomTypes == null) {
      this.fetchThumbnails();
    }
  }
  initView() {
    let textField = LoaderUI.createTextField(
      "headerText",
      24,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
      false,
      false,
    );
    textField.width = 500;
    textField.thickness = 50;
    textField.htmlText = this._newUserFlow.getLocalization(
      "onboarding.room.information",
      "Choose your first room. This room gets you started. You can create more free rooms later, if you like.",
    );
    textField.multiline = true;
    textField.x = 25;
    textField.y = -70;
    this._container.addChild(textField);
    for (let i = 0; i < this._numOfRooms; i++) {
      let flashSprite = new FlashSprite();
      let roomImage = this._roomImages[i];
      if (roomImage != null) {
        flashSprite.addChild(roomImage);
      }
      flashSprite.name = String(i + 1);
      flashSprite.x = (i + 1) * this._spaceBetweenImages + i * 280;
      flashSprite.y = 10;
      flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onRoomClick);
      this._container.addChild(flashSprite);
      this._roomImageContainers.push(flashSprite);
    }
    this._roomInfoContainer = new FlashSprite();
    this._container.addChild(this._roomInfoContainer);
    this._selectButton = new ColouredButton(
      ColouredButton.BUTTON_GREEN,
      this._newUserFlow.getLocalization("room.select", "Select"),
      new FlashRectangle(0, 0, 0, 40),
      true,
      this.onButtonSelect,
    );
    let balloon = LoaderUI.createBalloon(640, 100, 0, false, 995918, "none");
    let flashSprite = new FlashSprite();
    let lastRoomContainer = this._roomImageContainers[this._roomImageContainers.length - 1] ?? new FlashSprite();
    this._roomInfoContainer.addChild(balloon);
    balloon.x = this._spaceBetweenImages;
    LoaderUI.lineUpVertically(lastRoomContainer, 20, balloon);
    flashSprite.addChild(this._selectButton);
    flashSprite.x = 725;
    flashSprite.y = 360;
    this._container.addChild(flashSprite);
    if (this._roomDescription == null) {
      this._roomDescription = LoaderUI.createTextField(
        this._newUserFlow.getLocalization("receptionist.start.title", "Hiya!"),
        18,
        LoaderUI.HITCH_TEXT_BODY_COLOUR,
        false,
      );
      this._roomName = LoaderUI.createTextField(
        this._newUserFlow.getLocalization("onboarding.hint.hc", "Room name"),
        20,
        16777215,
        false,
        true,
        false,
        false,
      );
      this._roomName.width = 260;
      this._roomName.x = 50;
      this._roomDescription.x = 50;
      this._roomDescription.width = 260;
      LoaderUI.lineUpVertically(lastRoomContainer, 30, this._roomName);
      LoaderUI.lineUpVertically(lastRoomContainer, 55, this._roomDescription);
      this._roomInfoContainer.addChild(this._roomDescription);
      this._roomInfoContainer.addChild(this._roomName);
    }
    this._selectedRoomIndex = 1;
    if (this._selectedIcon == null) {
      this._selectedIcon = createOnboardingBitmap("icon_yes_png");
      this._roomInfoContainer.addChild(this._selectedIcon);
    }
    this._roomInfoContainer.visible = this._loadedRoomImageCount === this._numOfRooms;
    this._selectButton.visible = this._loadedRoomImageCount === this._numOfRooms;
    this.chooseRoom();
  }
  dispose() {
    if (!this.disposed) {
      if (this._selectInitialRoomMessageEvent != null) {
        this._newUserFlow.communicationManager?.removeHabboConnectionMessageEvent(this._selectInitialRoomMessageEvent);
      }
      for (let loader of this._roomImageLoaders) loader.dispose();
      for (this._roomImageLoaders = []; this._container.numChildren > 0;) this._container.removeChildAt(0);
      this._roomImages = [];
      this._roomImageContainers = [];
      this._roomInfoContainer = null;
      this._roomDescription = null;
      this._roomName = null;
      this._selectButton = null;
      this._selectedIcon = null;
      this._newUserFlow = null;
      this._container = null;
    }
  }
  onSelectInitialRoomResponse = __name((event) => {
    let parser = ClassUtils.getParserAs(event, SelectInitialRoomMessageParser);
    if (parser != null) {
      if (parser.roomId > 0) {
        this._newUserFlow.communicationManager?.connection.send(new UpdateHomeRoomMessageComposer(parser.roomId));
      }
      this._newUserFlow.roomPickingCompleted();
    }
  }, "onSelectInitialRoomResponse");
  getRoomDescription() {
    if (this._roomTypes == null || this._roomName == null || this._roomDescription == null) return;
    let roomType = this._roomTypes[this._selectedRoomIndex - 1] ?? "";
    this._roomName.text = this._newUserFlow.getLocalization(`room.name.${roomType}`, `Room ${roomType}`);
    this._roomDescription.text = this._newUserFlow.getLocalization(
      `room.description.${roomType}`,
      `
Two-line description`,
    );
  }
  onButtonSelect = __name((event) => {
    let roomType = this._roomTypes?.[this._selectedRoomIndex - 1];
    if (roomType != null) {
      this._newUserFlow.communicationManager?.connection.send(new SelectInitialRoomComposer(roomType));
    }
  }, "onButtonSelect");
  onRoomClick = __name((event) => {
    this._selectedRoomIndex = Number(event.currentTarget?.name ?? "1");
    this.chooseRoom();
  }, "onRoomClick");
  chooseRoom() {
    let roomContainer = this._roomImageContainers[this._selectedRoomIndex - 1];
    if (!(roomContainer == null || this._selectedIcon == null || this._selectButton == null)) {
      this._selectedIcon.x = roomContainer.x;
      this._selectedIcon.y = roomContainer.y + roomContainer.height - this._selectedIcon.height;
      this._selectedIcon.visible = true;
      this._selectButton.visible = this._loadedRoomImageCount === this._numOfRooms;
      this.getRoomDescription();
    }
  }
};
