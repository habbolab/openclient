var BadgeEditorPartItem = class BadgeEditorPartItem {
  static {
    __name(this, "BadgeEditorPartItem");
  }
  static BASE_PART = 0;
  static LAYER_PART = 1;
  static IMAGE_WIDTH = 39;
  static IMAGE_HEIGHT = 39;
  static CELL_WIDTH = 13;
  static CELL_HEIGHT = 13;
  _manager;
  _parentCtrl;
  _partIndex;
  _type;
  _disposed = false;
  _fileName = null;
  _maskFileName = null;
  _image = null;
  _mask = null;
  _composite = null;
  _colorTransform = new ColorTransform(1, 1, 1);
  _isLoaded = false;
  _isStatic = false;
  constructor(manager, parentCtrl, partIndex, type, badgePartData = null) {
    this._partIndex = partIndex;
    this._manager = manager;
    this._parentCtrl = parentCtrl;
    this._type = type;
    this._composite = new BitmapData(BadgeEditorPartItem.IMAGE_WIDTH, BadgeEditorPartItem.IMAGE_HEIGHT);
    if (badgePartData == null) {
      this._isLoaded = true;
      this._isStatic = true;
      this._image = this._manager.getButtonImage("badge_part_empty");
      return;
    }
    let badgePartBaseUrl = this._manager.getProperty("image.library.badgepart.url").replace(/([^:/])\/{2,}/g, "$1/");
    let fileBaseName = badgePartData.fileName.replace(".gif", "").replace(".png", "");
    let maskBaseName = badgePartData.maskFileName.replace(".gif", "").replace(".png", "");
    this._fileName = `${badgePartBaseUrl}badgepart_${fileBaseName}.png`;
    this._maskFileName = maskBaseName ? `${badgePartBaseUrl}badgepart_${maskBaseName}.png` : null;
    this._manager.windowManager.resourceManager?.retrieveAsset(this._fileName, this);
    if (this._maskFileName != null) {
      this._manager.windowManager.resourceManager?.retrieveAsset(this._maskFileName, this);
    }
  }
  get disposed() {
    return this._disposed;
  }
  get partIndex() {
    return this._partIndex;
  }
  receiveAsset(soundAsset, assetName) {
    let resourceManager = this._manager?.windowManager.resourceManager;
    if (resourceManager != null) {
      if (this._fileName != null && resourceManager.isSameAsset(this._fileName, assetName)) {
        this._image = soundAsset.content;
      }
      if (this._maskFileName != null && resourceManager.isSameAsset(this._maskFileName, assetName)) {
        this._mask = soundAsset.content;
      }
      this.checkIsImageLoaded();
    }
  }
  dispose() {
    if (!this.disposed) {
      this._image?.dispose();
      this._image = null;
      this._mask?.dispose();
      this._mask = null;
      this._composite?.dispose();
      this._composite = null;
      this._fileName = null;
      this._maskFileName = null;
      this._parentCtrl = null;
      this._manager = null;
      this._disposed = true;
    }
  }
  getComposite(badgeLayerOptions) {
    if (!this._isLoaded) return null;
    if (this._isStatic) return this._image;
    if (this._manager == null || this._image == null || this._composite == null) return null;
    let badgeColor = this._manager.guildEditorData?.badgeColors[badgeLayerOptions.colorIndex];
    if (badgeColor == null) return null;
    this._colorTransform.redMultiplier = badgeColor.red / 255;
    this._colorTransform.greenMultiplier = badgeColor.green / 255;
    this._colorTransform.blueMultiplier = badgeColor.blue / 255;
    let position = this.getPosition(badgeLayerOptions);
    this._composite.dispose();
    this._composite = new BitmapData(BadgeEditorPartItem.IMAGE_WIDTH, BadgeEditorPartItem.IMAGE_HEIGHT, true, 0);
    this._composite.copyPixels(this._image, this._image.rect, position);
    this._composite.colorTransform(this._composite.rect, this._colorTransform);
    if (this._mask != null) {
      this._composite.copyPixels(this._mask, this._mask.rect, position, null, null, true);
    }
    return this._composite;
  }
  checkIsImageLoaded() {
    if (this._image != null) {
      if (!(this._maskFileName != null && this._mask == null)) {
        this._isLoaded = true;
        if (this._type === BadgeEditorPartItem.BASE_PART) {
          this._parentCtrl?.onBaseImageLoaded(this);
        } else {
          this._parentCtrl?.onLayerImageLoaded(this);
        }
      }
    }
  }
  getPosition(badgeLayerOptions) {
    if (this._image == null) return new FlashPoint();
    let positionX =
      BadgeEditorPartItem.CELL_WIDTH * badgeLayerOptions.gridX +
      BadgeEditorPartItem.CELL_WIDTH / 2 -
      this._image.width / 2;
    let positionY =
      BadgeEditorPartItem.CELL_HEIGHT * badgeLayerOptions.gridY +
      BadgeEditorPartItem.CELL_HEIGHT / 2 -
      this._image.height / 2;
    if (positionX < 0) {
      positionX = 0;
    }
    if (positionX + this._image.width > BadgeEditorPartItem.IMAGE_WIDTH) {
      positionX = BadgeEditorPartItem.IMAGE_WIDTH - this._image.width;
    }
    if (positionY < 0) {
      positionY = 0;
    }
    if (positionY + this._image.height > BadgeEditorPartItem.IMAGE_HEIGHT) {
      positionY = BadgeEditorPartItem.IMAGE_HEIGHT - this._image.height;
    }
    return new FlashPoint(Math.floor(positionX), Math.floor(positionY));
  }
};
