var messageClassDefineProperty = Object.defineProperty;
var messageClassSetFunctionName = __name(
  (i, e) => messageClassDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
function IMessageComposer() {}
__name(IMessageComposer, "IMessageComposer");
messageClassSetFunctionName(IMessageComposer, "IMessageComposer");
