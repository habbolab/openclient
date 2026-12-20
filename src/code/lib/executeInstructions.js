function executeInstructions(renderGroup, renderPipes) {
  let instructionSet = renderGroup.instructionSet;
  let instructions = instructionSet.instructions;
  for (let i = 0; i < instructionSet.instructionSize; i++) {
    let instruction = instructions[i];
    renderPipes[instruction.renderPipeId].execute(instruction);
  }
}
var initExecuteInstructions = __esm(() => {
  "use strict";

  __name(executeInstructions, "executeInstructions");
});
