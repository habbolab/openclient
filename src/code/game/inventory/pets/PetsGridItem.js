var PetsGridItem = class PetsGridItem {
  constructor(petsView, petData, assets, assetLibraryCollection, isUnseen) {
    this._petsView = petsView;
    this._petData = petData;
    this._assets = assets;
    this._isUnseen = isUnseen;
    if (this._petsView == null || this._petData == null || this._assets == null || assetLibraryCollection == null)
      return;
    let content = this._assets.getAssetByName("inventory_thumb_xml")?.content;
    if (content == null || ((this._window = assetLibraryCollection.buildFromXML(content)), this._window == null))
      return;
    this._window.procedure = (...args) => this.eventHandler(args[0], args[1]);
    let size = 64;
    let direction = 3;
    let fullImage = false;
    let posture = null;
    if (this._petData.typeId === PetTypeEnum.HORSE) {
      size = 32;
      direction = 2;
      fullImage = true;
    } else {
      if (this._petData.typeId === PetTypeEnum.COW) {
        size = 64;
        direction = 3;
        fullImage = true;
      } else {
        if (this._petData.typeId === PetTypeEnum.GNOME || this._petData.typeId === PetTypeEnum.LEPRECHAUN) {
          size = 32;
          direction = 3;
          fullImage = true;
        } else {
          if (this._petData.typeId === PetTypeEnum.MONSTERPLANT) {
            size = 32;
            direction = 2;
            fullImage = true;
            posture = this._petData.level >= 7 ? "std" : `grw${this._petData.level}`;
          }
        }
      }
    }
    let petImage = this._petsView.getPetImage(this._petData, direction, fullImage, this, size, posture);
    this.setPetImage(petImage);
    this.updateRarityOverlay();
    this.updateStatusGraphics();
  }
  static {
    __name(this, "PetsGridItem");
  }
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  _window = null;
  _bGCOLOR = null;
  _isSelected = false;
  _imageDownloadId = -1;
  _mouseButtonDown = false;
  get window() {
    return this._window;
  }
  get pet() {
    return this._petData;
  }
  updatePet(petData) {
    this._petData = petData;
  }
  get imageDownloadId() {
    return this._imageDownloadId;
  }
  set imageDownloadId(imageDownloadId) {
    this._imageDownloadId = imageDownloadId;
  }
  dispose() {
    this._assets = null;
    this._petsView = null;
    this._petData = null;
    this._bGCOLOR = null;
    this._imageDownloadId = -1;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  setPetImage(bitmapData) {
    let bitmap = this._window?.findChildByName("bitmap");
    if (bitmap == null || bitmapData == null) return;
    let centeredBitmapData = new BitmapData(bitmap.width, bitmap.height, true, 0);
    centeredBitmapData.copyPixels(
      bitmapData,
      bitmapData.rect,
      new FlashPoint(
        centeredBitmapData.width / 2 - bitmapData.width / 2,
        centeredBitmapData.height / 2 - bitmapData.height / 2,
      ),
    );
    bitmap.bitmap?.dispose();
    bitmap.bitmap = centeredBitmapData;
  }
  setUnseen(isUnseen) {
    if (this._isUnseen !== isUnseen) {
      this._isUnseen = isUnseen;
      this.updateStatusGraphics();
    }
  }
  setSelected(isSelected) {
    if (this._isSelected !== isSelected) {
      this._isSelected = isSelected;
      if (this._window == null) return;
      this.updateStatusGraphics();
    }
  }
  eventHandler(windowEvent, windowModel) {
    switch (windowEvent?.type) {
      case WindowMouseEvent.DOWN:
        this._petsView?.setSelectedGridItem(this);
        this._mouseButtonDown = true;
        break;
      case WindowMouseEvent.UP:
        this._mouseButtonDown = false;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseButtonDown) {
          this._mouseButtonDown = false;
          this._petsView?.placePetToRoom(this._petData?.id ?? 0, true);
        }
        break;
    }
  }
  updateStatusGraphics() {
    let outline = this._window?.findChildByName("outline");
    if (outline != null) {
      outline.visible = this._isSelected;
    }
    if (this._bGCOLOR == null) {
      this._bGCOLOR = this._window?.findChildByTag("BG_COLOR") ?? null;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.color = this._isUnseen ? PetsGridItem.THUMB_COLOR_UNSEEN : PetsGridItem.THUMB_COLOR_NORMAL;
    }
  }
  updateRarityOverlay() {
    if (this._window == null) return;
    let rarityItemOverlayContainer = this._window.findChildByName("rarity_item_overlay_container");
    if (rarityItemOverlayContainer != null)
      if (this._petData != null && this._petData.rarityLevel >= 0) {
        let widget = rarityItemOverlayContainer.widget;
        if (widget != null) {
          widget.rarityLevel = this._petData.rarityLevel;
        }
        rarityItemOverlayContainer.visible = true;
      } else rarityItemOverlayContainer.visible = false;
  }
};
