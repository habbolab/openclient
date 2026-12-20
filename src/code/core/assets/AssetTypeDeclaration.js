var AssetTypeDeclaration = class {
  constructor(mimeType, assetTypeClass, loaderClass = null, ...fileTypes) {
    this.mimeType = mimeType;
    this.assetTypeClass = assetTypeClass;
    this.loaderClass = loaderClass;
    false;
    false;
    this.fileTypes = fileTypes ?? [];
  }
  static {
    __name(this, "AssetTypeDeclaration");
  }
  fileTypes;
};
