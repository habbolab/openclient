var UpdatePriority;
var initUpdatePriority = __esm(() => {
  "use strict";

  UpdatePriority = ((priority) => {
    priority[(priority.INTERACTION = 50)] = "INTERACTION";
    priority[(priority.HIGH = 25)] = "HIGH";
    priority[(priority.NORMAL = 0)] = "NORMAL";
    priority[(priority.LOW = -25)] = "LOW";
    priority[(priority.UTILITY = -50)] = "UTILITY";
    return priority;
  })(UpdatePriority || {});
});
