var HabbiconDefinition = class {
  constructor(previewWidth, previewHeight, direction, animated, loop, frames, steps) {
    this.previewWidth = previewWidth;
    this.previewHeight = previewHeight;
    this.direction = direction;
    this.animated = animated;
    this.loop = loop;
    this.frames = frames;
    this.steps = steps;
  }
  static {
    __name(this, "HabbiconDefinition");
  }
};
