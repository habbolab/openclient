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
    static getBatcher(batcherName, maxTextures) {
      return new this._availableBatchers[batcherName]({ maxTextures });
    }
    buildStart(instructionSet) {
      let batchers = this._batchersByInstructionSet[instructionSet.uid];
      if (!batchers) {
        batchers = this._batchersByInstructionSet[instructionSet.uid] = Object.create(null);
        if (!batchers.default) {
          batchers.default = new DefaultBatcherExport({ maxTextures: this.renderer.limits.maxBatchableTextures });
        }
      }
      this._activeBatches = batchers;
      this._activeBatch = this._activeBatches.default;
      for (let batcherName in this._activeBatches) this._activeBatches[batcherName].begin();
    }
    addToBatch(element, instructionSet) {
      if (this._activeBatch.name !== element.batcherName) {
        this._activeBatch.break(instructionSet);
        let batcher = this._activeBatches[element.batcherName];
        if (!batcher) {
          batcher = this._activeBatches[element.batcherName] = BatcherPipe.getBatcher(
            element.batcherName,
            this.renderer.limits.maxBatchableTextures,
          );
          batcher.begin();
        }
        this._activeBatch = batcher;
      }
      this._activeBatch.add(element);
    }
    break(instructionSet) {
      this._activeBatch.break(instructionSet);
    }
    buildEnd(instructionSet) {
      this._activeBatch.break(instructionSet);
      let activeBatches = this._activeBatches;
      for (let batcherName in activeBatches) {
        let batcher = activeBatches[batcherName];
        let geometry = batcher.geometry;
        if (batcher.indexSize === 0 && batcher.attributeSize === 0) {
          batcher.dirty = false;
          continue;
        }
        geometry.indexBuffer.setDataWithSize(batcher.indexBuffer, batcher.indexSize, true);
        geometry.buffers[0].setDataWithSize(batcher.attributeBuffer.float32View, batcher.attributeSize, false);
      }
    }
    upload(instructionSet) {
      let batchers = this._batchersByInstructionSet[instructionSet.uid];
      for (let batcherName in batchers) {
        let batcher = batchers[batcherName];
        let geometry = batcher.geometry;
        if (batcher.dirty) {
          batcher.dirty = false;
          geometry.buffers[0].update(batcher.attributeSize * 4);
        }
      }
    }
    execute(instruction) {
      if (instruction.action === "startBatch") {
        let batcher = instruction.batcher;
        let geometry = batcher.geometry;
        let shader = batcher.shader;
        this._adaptor.start(this, geometry, shader);
      }
      this._adaptor.execute(this, instruction);
    }
    destroyInstructionSet(instructionSet) {
      let batchers = this._batchersByInstructionSet[instructionSet.uid];
      if (batchers) {
        for (let batcherName in batchers) batchers[batcherName].destroy();
        delete this._batchersByInstructionSet[instructionSet.uid];
        if (this._activeBatches === batchers) {
          this._activeBatches = Object.create(null);
          this._activeBatch = null;
        }
      }
    }
    destroy() {
      this.state = null;
      this.renderer = null;
      this._adaptor = null;
      for (let instructionSetUid in this._batchersByInstructionSet) {
        let batchers = this._batchersByInstructionSet[instructionSetUid];
        for (let batcherName in batchers) batchers[batcherName].destroy();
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
