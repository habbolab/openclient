var Spritesheet;
var SpritesheetExport;
var initSpritesheetClass = __esm(() => {
  "use strict";

  initRectangle();
  initTextureSource();
  initTexture();
  Spritesheet = class Spritesheet {
    static {
      __name(this, "_Spritesheet");
    }
    constructor(textureOrOptions, data) {
      this.linkedSheets = [];
      let options = textureOrOptions;
      if (textureOrOptions?.source instanceof TextureSourceRef) {
        options = { texture: textureOrOptions, data };
      }
      let { texture, data: sheetData, cachePrefix: cachePrefix = "" } = options;
      this.cachePrefix = cachePrefix;
      this._texture = texture instanceof Texture ? texture : null;
      this.textureSource = texture.source;
      this.textures = {};
      this.animations = {};
      this.data = sheetData;
      let scale = parseFloat(sheetData.meta.scale);
      if (scale) {
        this.resolution = scale;
        texture.source.resolution = this.resolution;
      } else {
        this.resolution = texture.source._resolution;
      }
      this._frames = this.data.frames;
      this._frameKeys = Object.keys(this._frames);
      this._batchIndex = 0;
      this._callback = null;
    }
    parse() {
      return new Promise((callback) => {
        this._callback = callback;
        this._batchIndex = 0;
        if (this._frameKeys.length <= Spritesheet.BATCH_SIZE) {
          this._processFrames(0);
          this._processAnimations();
          this._parseComplete();
        } else {
          this._nextBatch();
        }
      });
    }
    parseSync() {
      this._processFrames(0, true);
      this._processAnimations();
      return this.textures;
    }
    _processFrames(startIndex, processAll = false) {
      let index = startIndex;
      let batchSize = processAll ? 1 / 0 : Spritesheet.BATCH_SIZE;
      for (; index - startIndex < batchSize && index < this._frameKeys.length;) {
        let frameKey = this._frameKeys[index];
        let frameData = this._frames[frameKey];
        let frame = frameData.frame;
        if (frame) {
          let frameRect = null;
          let trimRect = null;
          let sourceSize = frameData.trimmed !== false && frameData.sourceSize ? frameData.sourceSize : frameData.frame;
          let rectangle = new Rectangle(
            0,
            0,
            Math.floor(sourceSize.w) / this.resolution,
            Math.floor(sourceSize.h) / this.resolution,
          );
          if (frameData.rotated) {
            frameRect = new Rectangle(
              Math.floor(frame.x) / this.resolution,
              Math.floor(frame.y) / this.resolution,
              Math.floor(frame.h) / this.resolution,
              Math.floor(frame.w) / this.resolution,
            );
          } else {
            frameRect = new Rectangle(
              Math.floor(frame.x) / this.resolution,
              Math.floor(frame.y) / this.resolution,
              Math.floor(frame.w) / this.resolution,
              Math.floor(frame.h) / this.resolution,
            );
          }
          if (frameData.trimmed !== false && frameData.spriteSourceSize) {
            trimRect = new Rectangle(
              Math.floor(frameData.spriteSourceSize.x) / this.resolution,
              Math.floor(frameData.spriteSourceSize.y) / this.resolution,
              Math.floor(frame.w) / this.resolution,
              Math.floor(frame.h) / this.resolution,
            );
          }
          this.textures[frameKey] = new Texture({
            source: this.textureSource,
            frame: frameRect,
            orig: rectangle,
            trim: trimRect,
            rotate: frameData.rotated ? 2 : 0,
            defaultAnchor: frameData.anchor,
            defaultBorders: frameData.borders,
            label: frameKey.toString(),
          });
        }
        index++;
      }
    }
    _processAnimations() {
      let animations = this.data.animations || {};
      for (let animationName in animations) {
        this.animations[animationName] = [];
        for (let i = 0; i < animations[animationName].length; i++) {
          let frameName = animations[animationName][i];
          this.animations[animationName].push(this.textures[frameName]);
        }
      }
    }
    _parseComplete() {
      let callback = this._callback;
      this._callback = null;
      this._batchIndex = 0;
      callback.call(this, this.textures);
    }
    _nextBatch() {
      this._processFrames(this._batchIndex * Spritesheet.BATCH_SIZE);
      this._batchIndex++;
      setTimeout(() => {
        if (this._batchIndex * Spritesheet.BATCH_SIZE < this._frameKeys.length) {
          this._nextBatch();
        } else {
          this._processAnimations();
          this._parseComplete();
        }
      }, 0);
    }
    destroy(destroyTextures = false) {
      for (let textureName in this.textures) this.textures[textureName].destroy();
      this._frames = null;
      this._frameKeys = null;
      this.data = null;
      this.textures = null;
      if (destroyTextures) {
        this._texture?.destroy();
        this.textureSource.destroy();
      }
      this._texture = null;
      this.textureSource = null;
      this.linkedSheets = [];
    }
  };
  Spritesheet.BATCH_SIZE = 1e3;
  SpritesheetExport = Spritesheet;
});
