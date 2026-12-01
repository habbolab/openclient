function executeInstructions(i, e) {
  let t = i.instructionSet;
  let r = t.instructions;
  for (let a = 0; a < t.instructionSize; a++) {
    let s = r[a];
    e[s.renderPipeId].execute(s);
  }
}
var initExecuteInstructions = __esm(() => {
  "use strict";

  __name(executeInstructions, "executeInstructions");
});
