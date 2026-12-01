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
    constructor(e, t) {
      this.linkedSheets = [];
      let r = e;
      if (e?.source instanceof TextureSourceRef) {
        r = { texture: e, data: t };
      }
      let { texture: a, data: s, cachePrefix: o = "" } = r;
      this.cachePrefix = o;
      this._texture = a instanceof Texture ? a : null;
      this.textureSource = a.source;
      this.textures = {};
      this.animations = {};
      this.data = s;
      let d = parseFloat(s.meta.scale);
      if (d) {
        this.resolution = d;
        a.source.resolution = this.resolution;
      } else {
        this.resolution = a.source._resolution;
      }
      this._frames = this.data.frames;
      this._frameKeys = Object.keys(this._frames);
      this._batchIndex = 0;
      this._callback = null;
    }
    parse() {
      return new Promise((e) => {
        this._callback = e;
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
    _processFrames(e, t = false) {
      let r = e;
      let a = t ? 1 / 0 : Spritesheet.BATCH_SIZE;
      for (; r - e < a && r < this._frameKeys.length;) {
        let s = this._frameKeys[r];
        let o = this._frames[s];
        let d = o.frame;
        if (d) {
          let c = null;
          let f = null;
          let l = o.trimmed !== false && o.sourceSize ? o.sourceSize : o.frame;
          let b = new Rectangle(0, 0, Math.floor(l.w) / this.resolution, Math.floor(l.h) / this.resolution);
          if (o.rotated) {
            c = new Rectangle(
              Math.floor(d.x) / this.resolution,
              Math.floor(d.y) / this.resolution,
              Math.floor(d.h) / this.resolution,
              Math.floor(d.w) / this.resolution,
            );
          } else {
            c = new Rectangle(
              Math.floor(d.x) / this.resolution,
              Math.floor(d.y) / this.resolution,
              Math.floor(d.w) / this.resolution,
              Math.floor(d.h) / this.resolution,
            );
          }
          if (o.trimmed !== false && o.spriteSourceSize) {
            f = new Rectangle(
              Math.floor(o.spriteSourceSize.x) / this.resolution,
              Math.floor(o.spriteSourceSize.y) / this.resolution,
              Math.floor(d.w) / this.resolution,
              Math.floor(d.h) / this.resolution,
            );
          }
          this.textures[s] = new Texture({
            source: this.textureSource,
            frame: c,
            orig: b,
            trim: f,
            rotate: o.rotated ? 2 : 0,
            defaultAnchor: o.anchor,
            defaultBorders: o.borders,
            label: s.toString(),
          });
        }
        r++;
      }
    }
    _processAnimations() {
      let e = this.data.animations || {};
      for (let t in e) {
        this.animations[t] = [];
        for (let r = 0; r < e[t].length; r++) {
          let a = e[t][r];
          this.animations[t].push(this.textures[a]);
        }
      }
    }
    _parseComplete() {
      let e = this._callback;
      this._callback = null;
      this._batchIndex = 0;
      e.call(this, this.textures);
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
    destroy(e = false) {
      for (let t in this.textures) this.textures[t].destroy();
      this._frames = null;
      this._frameKeys = null;
      this.data = null;
      this.textures = null;
      if (e) {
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
