var DefaultAttStruct = class DefaultAttStruct {
  static {
    __name(this, "DefaultAttStruct");
  }
  static useRectLimits = true;
  color = 16777215;
  background = false;
  blend = 1;
  threshold = 10;
  width_min = Number.MIN_SAFE_INTEGER;
  width_max = Number.MAX_SAFE_INTEGER;
  height_min = Number.MIN_SAFE_INTEGER;
  height_max = Number.MAX_SAFE_INTEGER;
  hasRectLimits() {
    return (
      DefaultAttStruct.useRectLimits &&
      (this.width_min > Number.MIN_SAFE_INTEGER ||
        this.height_min > Number.MIN_SAFE_INTEGER ||
        this.width_max < Number.MAX_SAFE_INTEGER ||
        this.height_max < Number.MAX_SAFE_INTEGER)
    );
  }
};
