function executeInstructions(i, e) {
  let instructionSet = i.instructionSet;
  let instructions = instructionSet.instructions;
  for (let i = 0; i < instructionSet.instructionSize; i++) {
    let s = instructions[i];
    e[s.renderPipeId].execute(s);
  }
}
var initExecuteInstructions = __esm(() => {
  "use strict";

  __name(executeInstructions, "executeInstructions");
});
