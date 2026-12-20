var BatcherPipe;
var BatcherPipeExport;
var initBatcherPipe = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initDefaultBatcher();
  BatcherPipe = class BatcherPipe {
    static {
      __name(this, "_BatcherPipe");
    }
    constructor(renderer, adaptor) {
      this.state = StateExport.for2d();
      this._batchersByInstructionSet = Object.create(null);
      this._activeBatches = Object.create(null);
      this.renderer = renderer;
      this._adaptor = adaptor;
      this._adaptor.init?.(this);
    }
    static getBatcher(e, maxTextures) {
      return new this._availableBatchers[e]({ maxTextures });
    }
    buildStart(e) {
      let t = this._batchersByInstructionSet[e.uid];
      if (!t) {
        t = this._batchersByInstructionSet[e.uid] = Object.create(null);
        if (!t.default) {
          t.default = new DefaultBatcherExport({ maxTextures: this.renderer.limits.maxBatchableTextures });
        }
      }
      this._activeBatches = t;
      this._activeBatch = this._activeBatches.default;
      for (let r in this._activeBatches) this._activeBatches[r].begin();
    }
    addToBatch(e, t) {
      if (this._activeBatch.name !== e.batcherName) {
        this._activeBatch.break(t);
        let r = this._activeBatches[e.batcherName];
        if (!r) {
          r = this._activeBatches[e.batcherName] = BatcherPipe.getBatcher(
            e.batcherName,
            this.renderer.limits.maxBatchableTextures,
          );
          r.begin();
        }
        this._activeBatch = r;
      }
      this._activeBatch.add(e);
    }
    break(e) {
      this._activeBatch.break(e);
    }
    buildEnd(e) {
      this._activeBatch.break(e);
      let activeBatches = this._activeBatches;
      for (let r in activeBatches) {
        let a = activeBatches[r];
        let geometry = a.geometry;
        geometry.indexBuffer.setDataWithSize(a.indexBuffer, a.indexSize, true);
        geometry.buffers[0].setDataWithSize(a.attributeBuffer.float32View, a.attributeSize, false);
      }
    }
    upload(e) {
      let t = this._batchersByInstructionSet[e.uid];
      for (let r in t) {
        let a = t[r];
        let geometry = a.geometry;
        if (a.dirty) {
          a.dirty = false;
          geometry.buffers[0].update(a.attributeSize * 4);
        }
      }
    }
    execute(e) {
      if (e.action === "startBatch") {
        let batcher = e.batcher;
        let geometry = batcher.geometry;
        let shader = batcher.shader;
        this._adaptor.start(this, geometry, shader);
      }
      this._adaptor.execute(this, e);
    }
    destroyInstructionSet(e) {
      let t = this._batchersByInstructionSet[e.uid];
      if (t) {
        for (let r in t) t[r].destroy();
        delete this._batchersByInstructionSet[e.uid];
        if (this._activeBatches === t) {
          this._activeBatches = Object.create(null);
          this._activeBatch = null;
        }
      }
    }
    destroy() {
      this.state = null;
      this.renderer = null;
      this._adaptor = null;
      for (let e in this._batchersByInstructionSet) {
        let t = this._batchersByInstructionSet[e];
        for (let r in t) t[r].destroy();
      }
      this._batchersByInstructionSet = Object.create(null);
      this._activeBatches = null;
      this._activeBatch = null;
    }
  };
  BatcherPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "batch",
  };
  BatcherPipe._availableBatchers = Object.create(null);
  BatcherPipeExport = BatcherPipe;
  extensions.handleByMap(ExtensionType.Batcher, BatcherPipeExport._availableBatchers);
  extensions.add(DefaultBatcherExport);
});
