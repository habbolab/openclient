function createResourceIdFromString(text) {
  let resourceId = resourceIdHash[text];
  if (resourceId === void 0) {
    resourceIdHash[text] = uid("resource");
  }
  return resourceId;
}
var resourceIdHash;
var TextureStyle;
var PixiTextureStyle;
var initTextureStyle = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initDeprecation();
  resourceIdHash = Object.create(null);
  __name(createResourceIdFromString, "createResourceIdFromString");
  TextureStyle = class TextureStyle extends EventEmitter {
    static {
      __name(this, "_TextureStyle");
    }
    constructor(options = {}) {
      super();
      this._resourceType = "textureSampler";
      this._maxAnisotropy = 1;
      this.destroyed = false;
      options = { ...TextureStyle.defaultOptions, ...options };
      this.addressMode = options.addressMode;
      this.addressModeU = options.addressModeU ?? this.addressModeU;
      this.addressModeV = options.addressModeV ?? this.addressModeV;
      this.addressModeW = options.addressModeW ?? this.addressModeW;
      this.scaleMode = options.scaleMode;
      this.magFilter = options.magFilter ?? this.magFilter;
      this.minFilter = options.minFilter ?? this.minFilter;
      this.mipmapFilter = options.mipmapFilter ?? this.mipmapFilter;
      this.lodMinClamp = options.lodMinClamp;
      this.lodMaxClamp = options.lodMaxClamp;
      this.compare = options.compare;
      this.maxAnisotropy = options.maxAnisotropy ?? 1;
    }
    set addressMode(addressMode) {
      this.addressModeU = addressMode;
      this.addressModeV = addressMode;
      this.addressModeW = addressMode;
    }
    get addressMode() {
      return this.addressModeU;
    }
    set wrapMode(addressMode) {
      deprecation(v8_0_0, "TextureStyle.wrapMode is now TextureStyle.addressMode");
      this.addressMode = addressMode;
    }
    get wrapMode() {
      return this.addressMode;
    }
    set scaleMode(scaleMode) {
      this.magFilter = scaleMode;
      this.minFilter = scaleMode;
      this.mipmapFilter = scaleMode;
    }
    get scaleMode() {
      return this.magFilter;
    }
    set maxAnisotropy(maxAnisotropy) {
      this._maxAnisotropy = Math.min(maxAnisotropy, 16);
      if (this._maxAnisotropy > 1) {
        this.scaleMode = "linear";
      }
    }
    get maxAnisotropy() {
      return this._maxAnisotropy;
    }
    get _resourceId() {
      return this._sharedResourceId || this._generateResourceId();
    }
    update() {
      this._sharedResourceId = null;
      this.emit("change", this);
    }
    _generateResourceId() {
      let key = `${this.addressModeU}-${this.addressModeV}-${this.addressModeW}-${this.magFilter}-${this.minFilter}-${this.mipmapFilter}-${this.lodMinClamp}-${this.lodMaxClamp}-${this.compare}-${this._maxAnisotropy}`;
      this._sharedResourceId = createResourceIdFromString(key);
      return this._resourceId;
    }
    destroy() {
      this.destroyed = true;
      this.emit("destroy", this);
      this.emit("change", this);
      this.removeAllListeners();
    }
  };
  TextureStyle.defaultOptions = { addressMode: "clamp-to-edge", scaleMode: "linear" };
  PixiTextureStyle = TextureStyle;
});
