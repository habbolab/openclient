var messageClassDefineProperty = Object.defineProperty;
var messageClassSetFunctionName = __name(
  (target, value) => messageClassDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
function IMessageComposer() {}
__name(IMessageComposer, "IMessageComposer");
messageClassSetFunctionName(IMessageComposer, "IMessageComposer");
