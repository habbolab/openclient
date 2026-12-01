var InstructionSet;
var initInstructionSet = __esm(() => {
  "use strict";

  initUid();
  InstructionSet = class {
    static {
      __name(this, "InstructionSet");
    }
    constructor() {
      this.uid = uid("instructionSet");
      this.instructions = [];
      this.instructionSize = 0;
      this.renderables = [];
      this.gcTick = 0;
    }
    reset() {
      this.instructionSize = 0;
    }
    destroy() {
      if (this.renderPipes) for (let e in this.renderPipes) this.renderPipes[e].destroyInstructionSet?.(this);
      this.instructions.length = 0;
      this.renderables.length = 0;
      this.renderPipes = null;
      this.gcTick = 0;
    }
    add(e) {
      this.instructions[this.instructionSize++] = e;
    }
    log() {
      this.instructions.length = this.instructionSize;
      console.table(this.instructions, ["type", "action"]);
    }
  };
});
