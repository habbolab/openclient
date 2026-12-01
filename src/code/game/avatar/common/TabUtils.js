var TabUtils = class {
  static {
    __name(this, "TabUtils");
  }
  static setElementImage(e, t) {
    let r = e?.assetUri?.replace("_off", "") ?? null;
    if (!(e == null || r == null)) {
      e.assetUri = t ? r : `${r}_off`;
    }
  }
};
