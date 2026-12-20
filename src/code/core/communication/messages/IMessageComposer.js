var messageClassDefineProperty = Object.defineProperty;
var messageClassSetFunctionName = __name(
  (i, value) => messageClassDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
function IMessageComposer() {}
__name(IMessageComposer, "IMessageComposer");
messageClassSetFunctionName(IMessageComposer, "IMessageComposer");
