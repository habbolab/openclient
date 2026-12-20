var AssetTypeDeclaration = class {
  constructor(mimeType, assetTypeClass, loaderClass = null, ...a) {
    this.mimeType = mimeType;
    this.assetTypeClass = assetTypeClass;
    this.loaderClass = loaderClass;
    false;
    false;
    this.fileTypes = a ?? [];
  }
  static {
    __name(this, "AssetTypeDeclaration");
  }
  fileTypes;
};
