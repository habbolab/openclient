function unsafeEvalSupported() {
  if (typeof unsafeEval == "boolean") return unsafeEval;
  try {
    unsafeEval =
      new Function("param1", "param2", "param3", "return param1[param2] === param3;")({ a: "b" }, "a", "b") === true;
  } catch {
    unsafeEval = false;
  }
  return unsafeEval;
}
var unsafeEval;
var initUnsafeEvalSupported = __esm(() => {
  "use strict";

  __name(unsafeEvalSupported, "unsafeEvalSupported");
});
