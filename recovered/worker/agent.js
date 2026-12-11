var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker/agent.js
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var __defProp22 = Object.defineProperty;
var __name22 = /* @__PURE__ */ __name2((target, value) => __defProp22(target, "name", { value, configurable: true }), "__name");
var __defProp222 = Object.defineProperty;
var __name222 = /* @__PURE__ */ __name22((target, value) => __defProp222(target, "name", { value, configurable: true }), "__name");
var __defProp2222 = Object.defineProperty;
var __name2222 = /* @__PURE__ */ __name222((target, value) => __defProp2222(target, "name", { value, configurable: true }), "__name");
var DB = {
  attractions: [
    { id: "yajizhai", name: "\u4E2B\u9AFB\u5BE8\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u6E05\u6668 5:30\u20147:00", tags: ["\u65E5\u51FA", "\u4E91\u6D77", "\u6668\u96FE", "\u5168\u666F"], lng: 110.9742, lat: 27.6981, panoUrl: "", img: "./assets/scenic/sunrise.jpg", desc: "\u666F\u533A\u6D77\u62D4\u8F83\u9AD8\u7684\u65E5\u51FA\u673A\u4F4D\u4E4B\u4E00\uFF08\u7EA6 1200 \u7C73\uFF09\uFF0C\u6E05\u6668\u4E91\u96FE\u7F20\u7ED5\u7530\u5784\u3001\u8FDC\u5C71\u5982\u9EDB\uFF0C\u662F\u62CD\u201C\u65E5\u51FA\u4E91\u6D77\u201D\u7684\u9EC4\u91D1\u70B9\u4F4D\uFF1B\u9700\u65E9\u8D77\uFF0C\u6CE8\u610F\u4FDD\u6696\u4E0E\u9632\u6ED1\u3002", tip: "\u65E5\u51FA\u524D 30 \u5206\u949F\u5230\u4F4D\u5360\u4F4D\uFF0C\u7A7F\u6D45\u8272\u8863\u7269\u66F4\u51FA\u7247\u3002" },
    { id: "laomadang", name: "\u8001\u9A6C\u51FC\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u6E05\u6668 6:00 \u524D\u540E", tags: ["\u65E5\u51FA", "\u5168\u666F", "\u822A\u62CD"], lng: 110.9755, lat: 27.6946, panoUrl: "", img: "./assets/scenic/aerial.jpg?v=2", desc: "\u4FEF\u77B0\u6574\u7247\u68AF\u7530\u58EE\u9614\u98CE\u5149\u7684\u7EDD\u4F73\u673A\u4F4D\uFF0C\u8FD9\u91CC\u7530\u5784\u8D70\u52BF\u6700\u9669\u3001\u843D\u5DEE\u5927\uFF0C\u592A\u9633\u8DC3\u51FA\u5C71\u810A\u65F6\u4E91\u6D77\u88AB\u67D3\u6210\u6A59\u7EA2\u91D1\u9EC4\uFF0C\u65E0\u4EBA\u673A\u89C6\u89D2\u66F4\u9707\u64BC\u3002", tip: "\u4E0E\u4E2B\u9AFB\u5BE8\u540C\u4E3A\u65E5\u51FA\u7EBF\uFF0C\u6309\u4F4F\u5BBF\u4F4D\u7F6E\u4E8C\u9009\u4E00\uFF0C\u907F\u514D\u6E05\u6668\u4E24\u5934\u8DD1\u3002" },
    { id: "yaorenchong", name: "\u7476\u4EBA\u51B2\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u4E0A\u5348 / \u5348\u540E\u4FA7\u5149", tags: ["\u5927\u573A\u666F", "\u7476\u5BE8\u9057\u8FF9", "\u68AF\u7530\u808C\u7406"], lng: 110.9523, lat: 27.7059, panoUrl: "", img: "./assets/scenic/morning.jpg", desc: "\u89C6\u91CE\u5F00\u9614\uFF0C\u53EF\u62CD\u68AF\u7530\u4E0E\u8FDC\u5C71\u5C42\u53E0\u7684\u5927\u573A\u666F\uFF1B\u9644\u8FD1\u4FDD\u7559\u7476\u65CF\u53E4\u5BE8\u9057\u8FF9\u4E0E\u539F\u59CB\u704C\u6E89\u6E20\u5C0F\u9053\uFF0C\u80FD\u542C\u5F53\u5730\u8001\u4EBA\u8BB2\u68AF\u7530\u6545\u4E8B\u3002", tip: "\u9002\u5408\u5348\u540E\u4FA7\u5149\u62CD\u6444\u7530\u5784\u808C\u7406\uFF0C\u517C\u987E\u6C11\u4FD7\u4F53\u9A8C\u3002" },
    { id: "baguachong", name: "\u516B\u5366\u51B2\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u4E0B\u5348\u81F3\u65E5\u843D", tags: ["\u516B\u5366\u9635\u578B", "\u5C40\u90E8\u7279\u5199", "\u65E5\u843D"], lng: 110.9509, lat: 27.6976, panoUrl: "", img: "./assets/scenic/terrace.jpg", desc: "\u68AF\u7530\u5448\u516B\u5366\uFF08\u592A\u6781\uFF09\u72B6\u5C42\u5C42\u5EF6\u5C55\uFF0C\u662F\u666F\u533A\u6700\u7CBE\u81F4\u3001\u6700\u53D7\u6B22\u8FCE\u7684\u673A\u4F4D\u4E4B\u4E00\uFF1B\u9020\u578B\u72EC\u7279\u3001\u5C42\u6B21\u5206\u660E\uFF0C\u6B65\u884C\u6808\u9053\u53EF\u8FD1\u8DDD\u79BB\u89E6\u6478\u7530\u5784\uFF1B\u508D\u665A\u5149\u5F71\u6D41\u8F6C\uFF0C\u6C1B\u56F4\u611F\u5F3A\u3002", tip: "\u9002\u5408\u62CD\u5C40\u90E8\u7279\u5199\u4E0E\u7530\u56ED\u4EBA\u50CF\uFF0C\u53EF\u5B89\u6392\u5728\u65E5\u843D\u524D\u3002" },
    { id: "yueyashan", name: "\u6708\u7259\u5C71\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u4E0B\u5348\u987A\u5149", tags: ["\u66F2\u7EBF", "\u7EBF\u6761\u611F", "\u987A\u5149"], lng: 110.9648, lat: 27.6872, panoUrl: "", img: "./assets/scenic/green.jpg?v=2", desc: "\u68AF\u7530\u5F27\u5EA6\u5982\u6708\u7259\u822C\u8212\u5C55\uFF0C\u7530\u5784\u6392\u5E8F\u5982\u7B49\u9AD8\u7EBF\u3001\u7EBF\u6761\u611F\u5F3A\uFF0C\u9002\u5408\u4E0B\u5348\u987A\u5149\u62CD\u6444\u68AF\u7530\u66F2\u7EBF\u3002", tip: "\u9644\u8FD1\u6709\u6C11\u5BBF\uFF08\u5982\u6C38\u5174\u5BA2\u6808\u8DDD\u6B64\u7EA6 300 \u7C73\uFF09\uFF0C\u65B9\u4FBF\u508D\u665A\u4E0E\u6B21\u65E5\u6E05\u6668\u5F80\u8FD4\u3002" },
    { id: "jiulongpo", name: "\u4E5D\u9F99\u5761\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u508D\u665A", tags: ["\u9F99\u9CDE\u66F2\u7EBF", "\u6751\u843D\u540C\u6846", "\u65E5\u843D"], lng: 110.9538, lat: 27.6841, panoUrl: "", img: "./assets/scenic/autumn.jpg", desc: "\u5C42\u53E0\u68AF\u7530\u66F2\u7EBF\u5982\u9F99\u9CDE\uFF0C\u53EF\u62CD\u6444\u6751\u843D\u4E0E\u68AF\u7530\u540C\u6846\u753B\u9762\uFF1B\u508D\u665A\u53EF\u5728\u6B64\u89C2\u8D4F\u65E5\u843D\uFF0C\u5915\u9633\u67D3\u7EA2\u68AF\u7530\u3002", tip: "\u4E0E\u516B\u5366\u51B2\u4E8C\u9009\u4E00\u4F5C\u4E3A\u65E5\u843D\u70B9\uFF0C\u89C6\u5F53\u65E5\u5149\u7EBF\u4E0E\u4F4F\u5BBF\u4F4D\u7F6E\u51B3\u5B9A\u3002" },
    { id: "zhenglong", name: "\u6B63\u9F99\u53E4\u6751", category: "\u53E4\u6751", bestTime: "\u4E0A\u5348 / \u508D\u665A", tags: ["\u53E4\u6C11\u5C45", "\u6C11\u4FD7", "\u6162\u751F\u6D3B"], lng: 110.9036, lat: 27.6769, panoUrl: "", img: "./assets/scenic/village2.jpg?v=2", desc: "\u4FDD\u5B58\u8F83\u4E3A\u5B8C\u6574\u7684\u6885\u5C71\u53E4\u6C11\u5C45\u6751\u843D\uFF0C\u77F3\u677F\u5DF7\u3001\u8001\u5C4B\u4E0E\u68AF\u7530\u76F8\u6620\uFF0C\u53EF\u611F\u53D7\u5C71\u91CC\u7530\u56ED\u70DF\u706B\u6C14\uFF1B\u6751\u5185\u6C11\u5BBF\u96C6\u4E2D\uFF0C\u4FBF\u4E8E\u65E9\u8D77\u4E0A\u5C71\u3002", tip: "\u508D\u665A\u53EF\u6CBF\u6751\u9053\u6563\u6B65\uFF0C\u542C\u866B\u9E23\u86D9\u53EB\uFF0C\u9002\u5408\u4F5C\u4E3A\u5165\u4F4F\u843D\u811A\u70B9\u3002" },
    { id: "qinren", name: "\u79E6\u4EBA\u53E4\u9053", category: "\u53E4\u9053", bestTime: "\u508D\u665A", tags: ["\u5F92\u6B65", "\u77F3\u677F\u8DEF", "\u5386\u53F2"], lng: 110.9102, lat: 27.6786, panoUrl: "", img: "./assets/scenic/trail.jpg?v=2", desc: "\u6CBF\u5C71\u52BF\u873F\u8712\u7684\u77F3\u677F\u53E4\u9053\uFF0C\u4E32\u8054\u6751\u5BE8\u4E0E\u89C2\u666F\u53F0\uFF0C\u508D\u665A\u6F2B\u6B65\u53EF\u770B\u708A\u70DF\u4E0E\u66AE\u8272\u68AF\u7530\uFF0C\u662F\u4F53\u9A8C\u519C\u8015\u6B65\u9053\u7684\u7EBF\u6027\u666F\u70B9\u3002", tip: "\u6B65\u9053\u6709\u5761\u5EA6\uFF0C\u7A7F\u9632\u6ED1\u978B\uFF1B\u4E0E\u89C2\u666F\u53F0\u884C\u7A0B\u7A7F\u63D2\u5B89\u6392\u3002" },
    { id: "changshi", name: "\u957F\u77F3\u68AF\u7530\u89C2\u666F\u53F0", category: "\u89C2\u666F\u53F0", bestTime: "\u4E0A\u5348", tags: ["V \u578B\u7530\u5784", "\u81EA\u6D41\u704C\u6E89"], lng: 110.9688, lat: 27.691, panoUrl: "", img: "./assets/scenic/village.jpg?v=2", desc: "\u4FEF\u77B0 V \u578B\u7530\u5784\u8FDE\u7EF5\u8D77\u4F0F\uFF0C\u53EF\u89C2\u5BDF\u5C71\u6CC9\u6C34\u6CBF\u77F3\u6E20\u81EA\u6D41\u704C\u6E89\u7684\u5343\u5E74\u519C\u8015\u667A\u6167\u3002", tip: "\u9002\u5408\u4F5C\u4E3A\u5165\u56ED\u540E\u7684\u7B2C\u4E00\u7AD9\uFF0C\u5148\u5EFA\u7ACB\u5BF9\u6574\u7247\u68AF\u7530\u683C\u5C40\u7684\u8BA4\u77E5\u3002" }
  ],
  foods: [
    { id: "sanhetang", name: "\u65B0\u5316\u4E09\u5408\u6C64", tags: ["\u62DB\u724C", "\u9178\u8FA3"], img: "./assets/food/sanhetang.jpg?v=2", desc: "\u725B\u8089\u3001\u725B\u809A\u3001\u725B\u8840\u540C\u716E\uFF0C\u5C71\u80E1\u6912\u6CB9\u63D0\u9999\uFF0C\u9178\u8FA3\u6696\u80C3\uFF1B\u5403\u4E0D\u60EF\u6728\u59DC\u5B50\uFF08\u5C71\u80E1\u6912\uFF09\u6CB9\u5473\u53EF\u63D0\u524D\u5907\u6CE8\u3002", price: "\u4EBA\u5747 40\u201460 \u5143\uFF08\u519C\u5BB6\u9910\uFF09" },
    { id: "lairou", name: "\u67F4\u706B\u814A\u8089 / \u5C71\u7B0B\u7092\u814A\u8089", tags: ["\u814A\u5473", "\u4E0B\u996D"], img: "./assets/food/larou.jpg?v=2", desc: "\u68AF\u7530\u65C1\u70DF\u718F\u814A\u8089\uFF0C\u80A5\u800C\u4E0D\u817B\uFF0C\u914D\u5C71\u7B0B\u540C\u7092\u662F\u5C71\u91CC\u5E38\u89C1\u5BB6\u5E38\u83DC\u3002", price: "\u4EBA\u5747 40\u201460 \u5143\uFF08\u519C\u5BB6\u9910\uFF09" },
    { id: "yudong", name: "\u6C34\u8F66\u9C7C\u51BB", tags: ["\u7279\u8272", "\u4E0A\u8FC7\u592E\u89C6"], img: "./assets/food/yudong.jpg?v=2", desc: "\u6676\u83B9\u5254\u900F\u7684\u672C\u5730\u9C7C\u51BB\uFF0C\u53E3\u611F\u6E05\u723D\uFF0C\u662F\u7D2B\u9E4A\u754C\u4E00\u5E26\u4EE3\u8868\u6027\u51B7\u83DC\u3002", price: "\u4EBA\u5747 40\u201460 \u5143\uFF08\u519C\u5BB6\u9910\uFF09" },
    { id: "fenzhenrou", name: "\u575B\u5B50\u7C89\u84B8\u8089", tags: ["\u571F\u83DC"], img: "./assets/food/fenzhenrou.jpg?v=2", desc: "\u672C\u5730\u575B\u5B50\u83DC\u4E0E\u7C73\u7C89\u84B8\u8089\uFF0C\u54B8\u9999\u8F6F\u7CEF\uFF0C\u5C71\u91CE\u571F\u5473\u6D53\u539A\u3002", price: "\u4EBA\u5747 40\u201460 \u5143\uFF08\u519C\u5BB6\u9910\uFF09" },
    { id: "xuezhawa", name: "\u732A\u8840\u4E38\u5B50\uFF08\u732A\u8840\u7C91\uFF09", tags: ["\u814A\u5473", "\u4FBF\u643A"], img: "./assets/food/xuezhawa.jpg?v=2", desc: "\u732A\u8840\u3001\u8C46\u8150\u4E0E\u732A\u8089\u718F\u5236\uFF0C\u53EF\u714E\u53EF\u7092\uFF0C\u662F\u5E38\u89C1\u7684\u4E61\u571F\u814A\u5473\u3002", price: "\u4EBA\u5747 40\u201460 \u5143\uFF08\u519C\u5BB6\u9910\uFF09" },
    { id: "gongmi", name: "\u7D2B\u9E4A\u754C\u8D21\u7C73", tags: ["\u4E3B\u98DF"], img: "./assets/food/rice.jpg?v=2", desc: "\u672C\u5730\u68AF\u7530\u7A3B\u7C73\uFF0C\u8F6F\u7CEF\u9999\u751C\uFF0C\u591A\u6570\u519C\u5BB6\u6C11\u5BBF\u4EE5\u7C73\u996D\u914D\u814A\u5473\u4E0A\u684C\u3002", price: "\u542B\u5728\u519C\u5BB6\u9910\u5185" },
    { id: "leicha", name: "\u6885\u5C71\u64C2\u8336 / \u84BF\u5B50\u7C91\u7C91", tags: ["\u5C0F\u5403", "\u70B9\u5FC3"], img: "./assets/food/leicha.jpg?v=2", desc: "\u5348\u540E\u6216\u6B47\u811A\u65F6\u7684\u4E61\u571F\u70B9\u5FC3\uFF0C\u64C2\u8336\u6E05\u9999\uFF0C\u84BF\u5B50\u7C91\u7C91\u8F6F\u7CEF\u3002", price: "\u8857\u8FB9\u5C0F\u98DF\uFF0C\u5355\u4EF7\u8F83\u4F4E" },
    { id: "niuroufen", name: "\u5411\u4E1C\u8857\u7EA2\u6C64\u725B\u8089\u7C89", tags: ["\u65E9\u9910", "\u65B0\u5316\u57CE\u533A"], img: "./assets/food/niuroufen.jpg?v=2", desc: "\u65B0\u5316\u57CE\u533A\u4EE3\u8868\u6027\u65E9\u9910\uFF0C\u7EA2\u6C64\u5BBD\u7C89\u914D\u725B\u8089\uFF0C\u79BB\u5F00\u524D\u540E\u53EF\u5728\u53BF\u57CE\u55E6\u7C89\u3002", price: "\u57CE\u533A\u65E9\u9910 10\u201420 \u5143" }
  ],
  lodgings: [
    { id: "minsongshan", name: "\u77F3\u4E30\u6751 / \u9F99\u666E\u6751\u5C71\u95F4\u6C11\u5BBF", area: "\u666F\u533A\u5185\u534A\u5C71\u8170", level: "\u6C11\u5BBF", price: "\u7EA6 200\u2014400 \u5143/\u665A\uFF08\u542B\u519C\u5BB6\u65E9\u9910\uFF09", tags: ["\u63A8\u7A97\u89C1\u68AF\u7530", "\u8FD1\u89C2\u666F\u53F0"], img: "./assets/scenic/village.jpg?v=2", desc: "\u9996\u9009\u4F4F\u5BBF\u5E26\uFF0C\u6B65\u884C\u53EF\u8FBE\u89C2\u666F\u53F0\uFF0C\u65B9\u4FBF\u6E05\u6668\u8FFD\u4E91\u6D77\u65E5\u51FA\uFF1B\u65FA\u5B63\u5EFA\u8BAE\u63D0\u524D\u9884\u8BA2\u3002" },
    { id: "minzhailong", name: "\u4E2B\u9AFB\u5BE8\u9644\u8FD1\u6C11\u5BBF", area: "\u666F\u533A\u5185\u8FD1\u65E5\u51FA\u673A\u4F4D", level: "\u6C11\u5BBF", price: "\u7EA6 180\u2014300 \u5143/\u665A", tags: ["\u8FD1\u65E5\u51FA", "\u4E91\u6D77"], img: "./assets/scenic/sunrise.jpg", desc: "\u8DDD\u79BB\u65E5\u51FA\u89C2\u666F\u53F0\u6700\u8FD1\uFF0C\u9002\u5408\u4E0D\u60F3\u8D76\u591C\u8DEF\u3001\u8981\u65E9\u8D77\u5360\u4F4D\u7684\u6E38\u5BA2\u3002" },
    { id: "zhenglongmin", name: "\u6B63\u9F99\u53E4\u6751\u6C11\u5BBF", area: "\u6B63\u9F99\u53E4\u6751", level: "\u6C11\u5BBF", price: "\u6DE1\u5B63 100\u2014180 \u5143\uFF0C\u65FA\u5B63 180\u2014300 \u5143/\u665A", tags: ["\u53E4\u6751", "\u6B65\u884C\u5230\u89C2\u666F\u53F0"], img: "./assets/scenic/village2.jpg?v=2", desc: "\u6E05\u6668\u51FA\u95E8\u76F4\u8FBE\u89C2\u666F\u53F0\uFF0C\u6751\u843D\u6C1B\u56F4\u6D53\uFF1B\u508D\u665A\u6563\u6B65\u4FBF\u5229\u3002" },
    { id: "baishuidong", name: "\u767D\u6C34\u6D1E\u5C71\u5E84", area: "\u666F\u533A\u5185", level: "\u5C71\u5E84", price: "\u4EE5\u5E73\u53F0\u5F53\u65E5\u62A5\u4EF7\u4E3A\u51C6", tags: ["\u51FA\u95E8\u770B\u65E5\u51FA", "\u505C\u8F66\u65B9\u4FBF"], img: "./assets/scenic/terrace.jpg", desc: "\u4F4D\u4E8E\u68AF\u7530\u666F\u533A\u5185\uFF0C\u51FA\u95E8\u5373\u53EF\u770B\u65E5\u51FA\uFF0C\u519C\u5BB6\u5C71\u5E84\u6C1B\u56F4\uFF0C\u505C\u8F66\u65B9\u4FBF\u3002" },
    { id: "chengchain", name: "\u65B0\u5316\u53BF\u57CE\u8FDE\u9501\u9152\u5E97", area: "\u65B0\u5316\u53BF\u57CE", level: "\u9152\u5E97", price: "\u7EA6 140\u2014260 \u5143/\u665A", tags: ["\u914D\u5957\u5B8C\u5584", "\u9002\u5408\u4E00\u65E5\u6E38"], img: "./assets/scenic/autumn.jpg", desc: "\u914D\u5957\u4E0E\u9910\u996E\u66F4\u5B8C\u5584\uFF0C\u81EA\u9A7E\u7EA6 1 \u5C0F\u65F6\u5230\u666F\u533A\uFF1B\u9002\u5408\u4E00\u65E5\u5F80\u8FD4\u6216\u5BF9\u4F4F\u5BBF\u6761\u4EF6\u8981\u6C42\u8F83\u9AD8\u8005\u3002" }
  ],
  transport: [
    { mode: "\u81EA\u9A7E", fit: "3\u20144 \u4EBA\u540C\u884C\u3001\u968F\u8D70\u968F\u505C\uFF08\u63A8\u8350\uFF09", detail: "\u957F\u6C99\u51FA\u53D1\uFF1A\u957F\u97F6\u5A04\u9AD8\u901F\u8F6C\u5A04\u6000\u9AD8\u901F\uFF08S70\uFF09\uFF0C\u5728\u7089\u89C2\uFF08\u7D2B\u9E4A\u754C\uFF09\u51FA\u53E3\u4E0B\uFF0C\u7ECF\u8FDE\u63A5\u7EBF\u7EA6 40 \u5206\u949F\u5230\u666F\u533A\uFF0C\u5168\u7A0B\u7EA6 2.5\u20143 \u5C0F\u65F6\uFF1B\u65B0\u5316\u53BF\u57CE\u51FA\u53D1\u7EA6 48 \u516C\u91CC\u3001\u8F66\u7A0B\u7EA6 1 \u5C0F\u65F6\uFF0C\u7ECF S225 \u9014\u7ECF\u7089\u89C2\u9547\u3001\u6587\u7530\u9547\u3001\u6C34\u8F66\u9547\u81F3\u5949\u5BB6\u6751\u666F\u533A\u5927\u95E8\u3002", note: "\u5404\u89C2\u666F\u53F0\u5206\u6563\u3001\u76D8\u5C71\u516C\u8DEF\u5F2F\u591A\uFF0C\u51CF\u901F\u6162\u884C\uFF1B\u666F\u533A\u5185\u65E0\u7EDF\u4E00\u89C2\u5149\u8F66\uFF0C\u81EA\u9A7E\u4F53\u9A8C\u6700\u4F73\u3002" },
    { mode: "\u9AD8\u94C1 + \u62FC\u8F66", fit: "\u65E0\u8F66\u6E38\u5BA2", detail: "\u9AD8\u94C1\u81F3\u65B0\u5316\u5357\u7AD9\uFF0C\u51FA\u7AD9\u62FC\u8F66 / \u5305\u8F66\u76F4\u8FBE\u666F\u533A\uFF0C\u4EBA\u5747\u7EA6 30 \u5143\uFF1B\u4E5F\u53EF\u5230\u53BF\u57CE\u6C7D\u8F66\u897F\u7AD9\u8F6C\u4E58\u5F80\u5949\u5BB6\u3001\u4E0A\u56E2\u3001\u53CC\u6797\u3001\u767D\u6E90\u65B9\u5411\u7684\u57CE\u4E61\u73ED\u8F66\uFF0C\u5747\u7ECF\u8FC7\u7D2B\u9E4A\u754C\u68AF\u7530\u3002", note: "\u57CE\u4E61\u73ED\u8F66\u73ED\u6B21\u6709\u9650\uFF0C\u9700\u63D0\u524D\u6838\u5BF9\u65F6\u523B\uFF1B\u666F\u533A\u5185\u70B9\u4F4D\u5206\u6563\uFF0C\u516C\u5171\u4EA4\u901A\u8854\u63A5\u4E0D\u5982\u81EA\u9A7E\u7075\u6D3B\u3002" },
    { mode: "\u666E\u901F / \u957F\u9014\u5927\u5DF4", fit: "\u9884\u7B97\u4F18\u5148", detail: "\u666E\u901F\u81F3\u65B0\u5316\u7AD9\uFF1B\u957F\u6C99\u6C7D\u8F66\u897F\u7AD9 / \u5357\u7AD9\u6709\u53D1\u65B0\u5316\u73ED\u8F66\uFF08\u7EA6 30\u201460 \u5206\u949F\u4E00\u73ED\uFF09\uFF0C\u5A04\u5E95\u6C7D\u8F66\u7AD9\u81F3\u65B0\u5316\u7EA6 30 \u5206\u949F\u4E00\u73ED\uFF0C\u518D\u8F6C\u57CE\u4E61\u8F66\u4E0A\u5C71\u3002", note: "\u6362\u4E58\u73AF\u8282\u591A\uFF0C\u9002\u5408\u65F6\u95F4\u5145\u88D5\u3001\u9884\u7B97\u654F\u611F\u7684\u884C\u7A0B\u3002" }
  ],
  ticket: {
    policy: "\u666F\u533A\u95E8\u7968\u53CA\u89C2\u5149\u653F\u7B56\u4EE5\u5F53\u65E5\u5B98\u65B9\u516C\u793A\u4E3A\u51C6\uFF1B\u4E0B\u5217\u4E3A\u5E38\u89C1\u4F18\u60E0\u7C7B\u522B\u3002",
    discounts: ["\u8EAB\u9AD8 130cm \u4EE5\u4E0B\u513F\u7AE5\u300170 \u5C81\u4EE5\u4E0A\u8001\u4EBA\u3001\u73B0\u5F79\u519B\u4EBA\u3001\u6B8B\u75BE\u4EBA\u3001\u8BB0\u8005\u7B49\u51ED\u8BC1\u514D\u7968", "\u5B66\u751F\u300160\u201469 \u5C81\u8001\u4EBA\u3001\u65B0\u5316\u53BF\u5C45\u6C11\u7B49\u51ED\u8BC1\u534A\u7968", "\u8FDB\u5C71\u524D\u8BF7\u5907\u597D\u8EAB\u4EFD\u8BC1 / \u5B66\u751F\u8BC1\u7B49\u4F18\u60E0\u51ED\u8BC1"],
    estimateNote: "\u62A5\u4EF7\u8868\u4E2D\u7684\u95E8\u7968\u4E3A\u5360\u4F4D\u4F30\u7B97\uFF0C\u5B9E\u9645\u91D1\u989D\u8BF7\u4EE5\u666F\u533A\u552E\u7968\u7A97\u53E3\u6216\u5B98\u65B9\u5E73\u53F0\u4E3A\u51C6\u3002"
  },
  seasonTips: [
    { month: "4\u20146 \u6708", label: "\u704C\u6C34\u955C\u9762\u671F", desc: "\u68AF\u7530\u84C4\u6EE1\u6C34\uFF0C\u7530\u9762\u5982\u955C\u9762\u5012\u6620\u5929\u5149\uFF0C\u662F\u6625\u5B63\u51FA\u7247\u7A97\u53E3\u3002" },
    { month: "9\u201410 \u6708", label: "\u91D1\u9EC4\u79CB\u6536\u671F", desc: "\u7A3B\u8C37\u6210\u719F\uFF0C\u91D1\u8272\u7A3B\u6D6A\u5C42\u5C42\u53E0\u53E0\uFF0C\u4E30\u6536\u753B\u5377\u611F\u6700\u5F3A\u3002" },
    { month: "\u96E8\u540E\u6B21\u65E5\u6E05\u6668", label: "\u4E91\u6D77\u9AD8\u53D1", desc: "\u5C71\u8C37\u6C34\u6C7D\u84B8\u817E\uFF0C\u96E8\u540E\u521D\u6674\u6700\u6613\u5F62\u6210\u58EE\u89C2\u4E91\u6D77\u3002" }
  ],
  generalTips: [
    "\u5C71\u95F4\u65E9\u665A\u6E29\u5DEE\u5927\uFF0C\u5907\u4E00\u4EF6\u8584\u5916\u5957 / \u51B2\u950B\u8863\uFF1B\u5C71\u8DEF\u6709\u5761\u5EA6\uFF0C\u7A7F\u9632\u6ED1\u5F92\u6B65\u978B\u3002",
    "\u62CD\u7167\u5EFA\u8BAE\u7A7F\u6D45\u8272\u3001\u4EAE\u8272\u8863\u7269\uFF08\u767D\u3001\u660E\u9EC4\u3001\u5929\u84DD\uFF09\uFF0C\u5728\u6DF1\u8272\u7530\u57C2\u4E0E\u7EFF / \u91D1\u8272\u7A3B\u7530\u4E2D\u66F4\u51FA\u7247\u3002",
    "\u9EC4\u91D1\u62CD\u6444\u65F6\u6BB5\uFF1A\u65E9\u4E0A 6:30\u20148:00 \u62CD\u65E5\u51FA\u6668\u96FE\uFF1B\u4E0B\u5348 16:30 \u81F3\u65E5\u843D\u62CD\u67D4\u548C\u4FA7\u5149\u3002",
    "\u672C\u5730\u83DC\u504F\u8FA3\uFF0C\u4E0D\u5403\u8FA3\u63D0\u524D\u8DDF\u8001\u677F\u8BF4\u660E\uFF1B\u5C71\u80E1\u6912\u6CB9\u5473\u56E0\u4EBA\u800C\u5F02\u3002",
    "\u89C2\u666F\u53F0\u5206\u6563\uFF0C\u4E00\u5929\u5185\u4E0D\u5FC5\u8D2A\u591A\uFF1B\u6309\u201C\u65E5\u51FA\u70B9 + \u5348\u540E\u7EBF + \u65E5\u843D\u70B9\u201D\u4E32\u6210\u4E00\u6761\u987A\u8DEF\u73AF\u7EBF\u3002"
  ]
};
var FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
var LAT = 27.6935;
var LON = 110.959;
var WMO = {
  0: "\u6674",
  1: "\u5927\u90E8\u6674\u6717",
  2: "\u591A\u4E91",
  3: "\u9634",
  45: "\u6709\u96FE",
  48: "\u96FE\u51C7",
  51: "\u5C0F\u6BDB\u6BDB\u96E8",
  53: "\u6BDB\u6BDB\u96E8",
  55: "\u8F83\u5F3A\u6BDB\u6BDB\u96E8",
  56: "\u51BB\u6BDB\u6BDB\u96E8",
  57: "\u5F3A\u51BB\u6BDB\u6BDB\u96E8",
  61: "\u5C0F\u96E8",
  63: "\u4E2D\u96E8",
  65: "\u5927\u96E8",
  66: "\u51BB\u96E8",
  67: "\u5F3A\u51BB\u96E8",
  71: "\u5C0F\u96EA",
  73: "\u4E2D\u96EA",
  75: "\u5927\u96EA",
  77: "\u96EA\u7C92",
  80: "\u5C0F\u9635\u96E8",
  81: "\u9635\u96E8",
  82: "\u5F3A\u9635\u96E8",
  85: "\u5C0F\u9635\u96EA",
  86: "\u5F3A\u9635\u96EA",
  95: "\u96F7\u9635\u96E8",
  96: "\u96F7\u9635\u96E8\u4F34\u51B0\u96F9",
  99: "\u5F3A\u96F7\u66B4\u4F34\u51B0\u96F9"
};
function judgePhoto(rainProb, cloudCover) {
  if (rainProb != null && rainProb >= 70) {
    return { level: "bad", text: "\u964D\u6C34\u6982\u7387\u9AD8\uFF0C\u65E5\u51FA / \u65E5\u843D\u6613\u88AB\u4E91\u96E8\u906E\u6321\uFF0C\u5EFA\u8BAE\u5907\u9009\u53E4\u6751\u6162\u6E38" };
  }
  if (cloudCover != null && cloudCover >= 85) {
    return { level: "mid", text: "\u4E91\u5C42\u8F83\u539A\uFF0C\u65E5\u51FA\u53EF\u80FD\u88AB\u906E\uFF0C\u4F46\u4E91\u6D77\u6982\u7387\u504F\u9AD8" };
  }
  if (cloudCover != null && cloudCover >= 45) {
    return { level: "good", text: "\u4E91\u91CF\u9002\u4E2D\uFF0C\u65E5\u51FA / \u4E91\u6D77\u51FA\u7247\u6982\u7387\u8F83\u9AD8" };
  }
  return { level: "good", text: "\u5929\u7A7A\u8F83\u901A\u900F\uFF0C\u9002\u5408\u62CD\u65E5\u51FA\u65E5\u843D\uFF0C\u4E91\u6D77\u6982\u7387\u4E00\u822C" };
}
__name(judgePhoto, "judgePhoto");
__name2(judgePhoto, "judgePhoto");
__name22(judgePhoto, "judgePhoto");
__name222(judgePhoto, "judgePhoto");
__name2222(judgePhoto, "judgePhoto");
async function getForecast(days = 3) {
  const n = Math.min(3, Math.max(1, Number(days) || 3));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7e3);
  try {
    const url = new URL(FORECAST_URL);
    url.search = new URLSearchParams({
      latitude: String(LAT),
      longitude: String(LON),
      daily: "sunrise,sunset,precipitation_probability_max,cloud_cover_mean,weather_code,temperature_2m_min,temperature_2m_max",
      timezone: "Asia/Shanghai",
      forecast_days: String(n)
    }).toString();
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) throw new Error(`\u5929\u6C14\u63A5\u53E3 ${resp.status}`);
    const json22 = await resp.json();
    const d = json22.daily || {};
    const list = (d.time || []).map((date, i) => {
      const rainProb = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
      const cloudCover = d.cloud_cover_mean ? d.cloud_cover_mean[i] : null;
      const code = d.weather_code ? d.weather_code[i] : null;
      const judge = judgePhoto(rainProb, cloudCover);
      return {
        date,
        weather: WMO[code] || "\u672A\u77E5",
        tempMin: d.temperature_2m_min ? d.temperature_2m_min[i] : null,
        tempMax: d.temperature_2m_max ? d.temperature_2m_max[i] : null,
        rainProb,
        cloudCover,
        sunrise: (d.sunrise && d.sunrise[i] ? d.sunrise[i] : "").slice(11),
        sunset: (d.sunset && d.sunset[i] ? d.sunset[i] : "").slice(11),
        photoLevel: judge.level,
        photoAdvice: judge.text
      };
    });
    return {
      ok: true,
      data: {
        location: "\u7D2B\u9E4A\u754C\u68AF\u7530\uFF0827.69N, 110.96E\uFF09",
        source: "Open-Meteo",
        fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
        days: list
      },
      summary: list.map(
        (x) => `${x.date.slice(5)} ${x.weather} ${x.tempMin}~${x.tempMax}\u2103 \u964D\u6C34${x.rainProb}% \u4E91\u91CF${x.cloudCover}% \u65E5\u51FA${x.sunrise} \u65E5\u843D${x.sunset}`
      ).join("\uFF1B")
    };
  } catch (err) {
    return {
      ok: false,
      data: { error: err.message },
      summary: "\u5929\u6C14\u63A5\u53E3\u6682\u4E0D\u53EF\u7528\uFF1B\u8BF7\u63D0\u793A\u7528\u6237\u51FA\u53D1\u524D\u81EA\u884C\u67E5\u770B\u5B9E\u65F6\u5929\u6C14\uFF0C\u4E0D\u8981\u7F16\u9020\u5929\u6C14\u3002"
    };
  } finally {
    clearTimeout(timer);
  }
}
__name(getForecast, "getForecast");
__name2(getForecast, "getForecast");
__name22(getForecast, "getForecast");
__name222(getForecast, "getForecast");
__name2222(getForecast, "getForecast");
var REQUIRED_FIELDS = [
  ["morning", "\u4E0A\u5348"],
  ["noon", "\u5348\u9910"],
  ["afternoon", "\u4E0B\u5348"],
  ["evening", "\u508D\u665A / \u591C\u665A"],
  ["lodging", "\u5F53\u665A\u4F4F\u5BBF"],
  ["food", "\u9910\u996E\u8981\u70B9"]
];
function parseDays(text) {
  const m = String(text || "").match(/(\d+)\s*天/);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 10 ? n : null;
}
__name(parseDays, "parseDays");
__name2(parseDays, "parseDays");
__name22(parseDays, "parseDays");
__name222(parseDays, "parseDays");
__name2222(parseDays, "parseDays");
function isNonScheduledClause(clause) {
  return /(若|如果|如遇|视天气|二选一|可选|可再|可顺路|可短走|可放|途经|距|附近|旁边|旁|入口|住宿|民宿|酒店|入住|住在|住进|住到|退房|早餐|午餐|晚餐|吃|返程|回长沙|收拾|起床|睡到|休整|机动|改为|替代|备选|雨天|雨停)/.test(clause);
}
__name(isNonScheduledClause, "isNonScheduledClause");
function scheduledClauses(text) {
  return String(text || "").split(/[。；;，,]/).map((s) => s.trim()).filter(Boolean).filter((c) => !isNonScheduledClause(c));
}
__name(scheduledClauses, "scheduledClauses");
function scheduledDayText(day) {
  return ["morning", "noon", "afternoon", "evening"].flatMap((f) => scheduledClauses(day && day[f])).join(" ");
}
__name(scheduledDayText, "scheduledDayText");
function poiHits(text, known) {
  const hits = [];
  (known || []).forEach((name) => {
    const short = String(name).replace(/观景台|古村|古道/g, "");
    if (text.includes(name) || short.length >= 2 && text.includes(short)) hits.push(name);
  });
  return [...new Set(hits)];
}
__name(poiHits, "poiHits");
function orderedPoiHits(day, known) {
  const out = [];
  ["morning", "noon", "afternoon", "evening"].forEach((f) => {
    const text = scheduledClauses(day && day[f]).join(" ");
    poiHits(text, known).forEach((name) => {
      if (!out.includes(name)) out.push(name);
    });
  });
  return out;
}
__name(orderedPoiHits, "orderedPoiHits");
function isGenericPoiName(name) {
  return /^(?:(?:就近|附近|周边|其他|任何|沿线|任选|某个|日出|日落|云海|晨雾)?观景台)$/.test(name) || /^(古村|古道)$/.test(name);
}
__name(isGenericPoiName, "isGenericPoiName");
function cleanPoiName(name) {
  let s = String(name || "").trim();
  const prefixes = ["\u524D\u540E", "\u5DE6\u53F3", "\u9644\u8FD1", "\u5468\u8FB9", "\u5C31\u8FD1", "\u5176\u4ED6", "\u4EFB\u4F55", "\u6CBF\u7EBF", "\u4EFB\u9009", "\u67D0\u4E2A", "\u7136\u540E", "\u968F\u540E", "\u6700\u540E", "\u76F4\u63A5", "\u53EF\u4EE5", "\u5EFA\u8BAE", "\u5148", "\u518D", "\u53C8", "\u53EF", "\u8981", "\u60F3", "\u5230", "\u53BB", "\u5728", "\u6E38", "\u901B", "\u767B", "\u4E0A", "\u770B", "\u62CD", "\u8BBF", "\u7ECF", "\u4ECE", "\u5F80", "\u81F3", "\u62B5", "\u8FBE", "\u6CBF", "\u8D70", "\u7684", "\u548C", "\u4E0E", "\u53CA"];
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of prefixes) {
      if (s.startsWith(p) && s.length > p.length + 1) {
        s = s.slice(p.length);
        changed = true;
      }
    }
  }
  return s;
}
__name(cleanPoiName, "cleanPoiName");
function isPlausiblePoiName(name) {
  if (!name || isGenericPoiName(name)) return false;
  return !/(再|上|到|去|看|拍|走|沿|后|前|时|雨|雪|风|雾|天|气|势|减弱|增强|开始|结束|然后|随后|最后|直接|可以|建议|就近|附近|周边|其他|任何|沿线|任选|某个|择|段|石板|路|边|处|里)/.test(name);
}
__name(isPlausiblePoiName, "isPlausiblePoiName");
function unknownPoisInDay(day, known) {
  const text = scheduledDayText(day);
  const named = [...text.matchAll(/([\u4e00-\u9fa5]{2,4}(?:观景台|古村|古道))/g)].map((m) => cleanPoiName(m[1])).filter(Boolean);
  return [...new Set(named)].filter((n) => isPlausiblePoiName(n) && !known.some((k) => k.includes(n) || n.includes(k)));
}
__name(unknownPoisInDay, "unknownPoisInDay");
function rewriteDayField(text, shouldDrop, replacements) {
  const original = String(text || "").trim();
  if (!original) return original;
  const clauses = original.split(/[。；;，,]/).map((s) => s.trim()).filter(Boolean);
  const kept = [];
  clauses.forEach((clause) => {
    if (shouldDrop(clause)) return;
    let next = clause;
    (replacements || []).forEach(([from, to]) => {
      next = next.split(from).join(to);
    });
    kept.push(next);
  });
  return kept.length ? kept.join("\uFF0C") + "\u3002" : "\u673A\u52A8\u4F11\u606F\uFF0C\u6309\u4F53\u529B\u4E0E\u5149\u7EBF\u7075\u6D3B\u8C03\u6574\u3002";
}
__name(rewriteDayField, "rewriteDayField");
function pruneDayExtraPois(day, known) {
  const core = orderedPoiHits(day, known);
  const extras = core.slice(3);
  if (!extras.length) return [];
  const kept = core.slice(0, 3);
  const hasPoi = /* @__PURE__ */ __name((clause, name) => clause.includes(name) || clause.includes(String(name).replace(/观景台|古村|古道/g, "")), "hasPoi");
  const replacements = [];
  extras.forEach((n) => {
    replacements.push([n, "\u9644\u8FD1\u7530\u5784"]);
    const short = String(n).replace(/观景台|古村|古道/g, "");
    if (short.length >= 2 && short !== n) replacements.push([short, "\u9644\u8FD1\u7530\u5784"]);
  });
  ["morning", "noon", "afternoon", "evening"].forEach((field) => {
    if (!day[field]) return;
    day[field] = rewriteDayField(
      day[field],
      (clause) => extras.some((n) => hasPoi(clause, n)) && !kept.some((n) => hasPoi(clause, n)),
      replacements
    );
  });
  return extras;
}
__name(pruneDayExtraPois, "pruneDayExtraPois");
function removeUnknownPois(day, unknowns, known) {
  const removed = [];
  unknowns.forEach((name) => {
    ["morning", "noon", "afternoon", "evening"].forEach((field) => {
      if (!day[field] || !String(day[field]).includes(name)) return;
      day[field] = rewriteDayField(
        day[field],
        (clause) => clause.includes(name) && !known.some((k) => clause.includes(k) || clause.includes(String(k).replace(/观景台|古村|古道/g, ""))),
        [[name, "\u9644\u8FD1\u89C2\u666F\u53F0"]]
      );
    });
    removed.push(name);
  });
  return removed;
}
__name(removeUnknownPois, "removeUnknownPois");
function validateItinerary(payload, userInput, attractions) {
  const issues = [];
  const list = payload && Array.isArray(payload.itinerary) ? payload.itinerary : [];
  const requestedDays = parseDays(userInput);
  const known = (attractions || []).map((a) => a.name);
  if (!list.length) {
    issues.push({ level: "error", code: "no_itinerary", msg: "\u6CA1\u6709\u751F\u6210\u53EF\u7528\u7684\u6BCF\u65E5\u884C\u7A0B" });
  }
  if (requestedDays && list.length !== requestedDays) {
    issues.push({ level: "error", code: "day_mismatch", msg: `\u7528\u6237\u8981\u6C42 ${requestedDays} \u5929\uFF0C\u5B9E\u9645\u751F\u6210 ${list.length} \u5929` });
  }
  const poiDays = /* @__PURE__ */ new Map();
  list.forEach((day, idx) => {
    const dayNo = idx + 1;
    const uniqueHits = orderedPoiHits(day, known);
    if (uniqueHits.length > 3) {
      issues.push({ level: "error", code: "too_many_pois", msg: `\u7B2C ${dayNo} \u5929\u6392\u4E86 ${uniqueHits.length} \u4E2A\u70B9\u4F4D\uFF08${uniqueHits.join("\u3001")}\uFF09\uFF0C\u8D85\u8FC7\u6BCF\u5929 3 \u4E2A` });
    }
    uniqueHits.forEach((name) => {
      if (!poiDays.has(name)) poiDays.set(name, []);
      poiDays.get(name).push(dayNo);
    });
    const unknown = unknownPoisInDay(day, known);
    if (unknown.length) {
      issues.push({ level: "warn", code: "unknown_poi", msg: `\u7B2C ${dayNo} \u5929\u63D0\u5230\u77E5\u8BC6\u5E93\u5916\u70B9\u4F4D\uFF1A${unknown.join("\u3001")}` });
    }
    REQUIRED_FIELDS.forEach(([field, label]) => {
      if (!day[field] || !String(day[field]).trim()) {
        issues.push({ level: "error", code: "missing_field", msg: `\u7B2C ${dayNo} \u5929\u7F3A\u5C11\u300C${label}\u300D` });
      }
    });
  });
  poiDays.forEach((days, name) => {
    if (days.length > 1) {
      issues.push({ level: "warn", code: "poi_repeat", msg: `${name} \u5728\u7B2C ${days.join("\u3001")} \u5929\u91CD\u590D\u51FA\u73B0\uFF08\u53EF\u80FD\u662F\u65E5\u51FA/\u65E5\u843D\u4E8C\u5237\uFF09\uFF0C\u8BF7\u786E\u8BA4\u662F\u5426\u6298\u8FD4` });
    }
  });
  if (!payload || !Array.isArray(payload.budget) || !payload.budget.length) {
    issues.push({ level: "error", code: "no_budget", msg: "\u7F3A\u5C11\u8D39\u7528\u6784\u6210\u8868" });
  }
  if (!payload || !Array.isArray(payload.tips) || !payload.tips.length) {
    issues.push({ level: "error", code: "no_tips", msg: "\u7F3A\u5C11\u51FA\u884C\u8D34\u58EB" });
  }
  return {
    ok: issues.every((i) => i.level !== "error"),
    issues,
    stats: { requestedDays, days: list.length, uniquePois: poiDays.size }
  };
}
__name(validateItinerary, "validateItinerary");
function repairItinerary(payload, userInput, attractions, before) {
  const known = (attractions || []).map((a) => a.name);
  const fixed = [];
  if (payload && Array.isArray(payload.itinerary)) {
    payload.itinerary = payload.itinerary.map((day, idx) => {
      const copy = { ...day };
      const extras = pruneDayExtraPois(copy, known);
      if (extras.length) fixed.push(`\u7B2C ${idx + 1} \u5929\u79FB\u9664\u8D85\u91CF\u70B9\u4F4D\uFF1A${extras.join("\u3001")}`);
      const unknowns = unknownPoisInDay(copy, known);
      if (unknowns.length) {
        const removed = removeUnknownPois(copy, unknowns, known);
        if (removed.length) fixed.push(`\u7B2C ${idx + 1} \u5929\u79FB\u9664\u5E93\u5916\u70B9\u4F4D\uFF1A${removed.join("\u3001")}`);
      }
      return copy;
    });
  }
  const after = validateItinerary(payload, userInput, attractions);
  return {
    payload,
    validation: after,
    selfRepair: {
      checked: true,
      changed: fixed.length > 0,
      fixed,
      before: { ok: Boolean(before && before.ok), issues: before && Array.isArray(before.issues) ? before.issues.map((i) => i.msg) : [] },
      after: { ok: after.ok, issues: after.issues.map((i) => i.msg) }
    }
  };
}
__name(repairItinerary, "repairItinerary");
__name2(validateItinerary, "validateItinerary");
__name22(validateItinerary, "validateItinerary");
__name222(validateItinerary, "validateItinerary");
__name2222(validateItinerary, "validateItinerary");
function pad(n) {
  return String(n).padStart(2, "0");
}
__name(pad, "pad");
__name2(pad, "pad");
__name22(pad, "pad");
__name222(pad, "pad");
__name2222(pad, "pad");
function dateOnly(d) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
}
__name(dateOnly, "dateOnly");
__name2(dateOnly, "dateOnly");
__name22(dateOnly, "dateOnly");
__name222(dateOnly, "dateOnly");
__name2222(dateOnly, "dateOnly");
function escIcs(text) {
  return String(text == null ? "" : text).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
__name(escIcs, "escIcs");
__name2(escIcs, "escIcs");
__name22(escIcs, "escIcs");
__name222(escIcs, "escIcs");
__name2222(escIcs, "escIcs");
function fold(line) {
  const str = String(line);
  if (str.length <= 75) return str;
  const parts = [str.slice(0, 75)];
  let rest = str.slice(75);
  while (rest.length > 74) {
    parts.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest) parts.push(" " + rest);
  return parts.join("\r\n");
}
__name(fold, "fold");
__name2(fold, "fold");
__name22(fold, "fold");
__name222(fold, "fold");
__name2222(fold, "fold");
function buildICS({ title, startDate, itinerary = [], tips = [] }) {
  const start = /^\d{4}-\d{2}-\d{2}$/.test(startDate || "") ? /* @__PURE__ */ new Date(`${startDate}T00:00:00Z`) : /* @__PURE__ */ new Date();
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Quequ//Ziquejie Agent//CN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escIcs(title || "\u7D2B\u9E4A\u754C\u68AF\u7530\u884C\u7A0B")}`
  ];
  itinerary.forEach((day, i) => {
    const begin = new Date(start.getTime() + i * 864e5);
    const end = new Date(begin.getTime() + 864e5);
    const desc = [
      day.morning && `\u4E0A\u5348\uFF1A${day.morning}`,
      day.noon && `\u5348\u9910\uFF1A${day.noon}`,
      day.afternoon && `\u4E0B\u5348\uFF1A${day.afternoon}`,
      day.evening && `\u508D\u665A\uFF1A${day.evening}`,
      day.lodging && `\u4F4F\u5BBF\uFF1A${day.lodging}`,
      day.food && `\u9910\u996E\uFF1A${day.food}`,
      tips.length ? `
\u8D34\u58EB\uFF1A
- ${tips.join("\n- ")}` : ""
    ].filter(Boolean).join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${dateOnly(begin)}-day${i + 1}@quequ`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dateOnly(begin)}`,
      `DTEND;VALUE=DATE:${dateOnly(end)}`,
      `SUMMARY:${escIcs(day.day || `Day ${i + 1}`)}`,
      `DESCRIPTION:${escIcs(desc)}`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
__name(buildICS, "buildICS");
__name2(buildICS, "buildICS");
__name22(buildICS, "buildICS");
__name222(buildICS, "buildICS");
__name2222(buildICS, "buildICS");
var CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};
function json(payload, status = 200, extra = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS, ...extra }
  });
}
__name(json, "json");
__name2(json, "json");
__name22(json, "json");
__name222(json, "json");
__name2222(json, "json");
var toolDefinitions = [
  { type: "function", function: { name: "search_attractions", description: "\u68C0\u7D22\u7D2B\u9E4A\u754C\u68AF\u7530\u666F\u533A\u5185\u7684\u89C2\u666F\u53F0\u3001\u53E4\u6751\u3001\u53E4\u9053\u7B49\u666F\u70B9\u3002\u53EF\u6309\u5173\u952E\u8BCD\u6216\u6807\u7B7E\uFF08\u65E5\u51FA/\u4E91\u6D77/\u65E5\u843D/\u53E4\u6751/\u5F92\u6B65\u7B49\uFF09\u7B5B\u9009\u3002", parameters: { type: "object", properties: { keyword: { type: "string", description: "\u666F\u70B9\u540D\u79F0\u6216\u63CF\u8FF0\u5173\u952E\u8BCD\uFF0C\u53EF\u4E3A\u7A7A" }, tag: { type: "string", description: "\u6807\u7B7E\uFF0C\u5982 \u65E5\u51FA\u3001\u4E91\u6D77\u3001\u65E5\u843D\u3001\u53E4\u6751\u3001\u5F92\u6B65\uFF0C\u53EF\u4E3A\u7A7A" } }, required: [] } } },
  { type: "function", function: { name: "get_weather_forecast", description: "\u67E5\u8BE2\u7D2B\u9E4A\u754C\u68AF\u7530\u672A\u6765 1\u20143 \u5929\u771F\u5B9E\u5929\u6C14\u9884\u62A5\uFF08\u5929\u6C14\u3001\u6C14\u6E29\u3001\u964D\u6C34\u6982\u7387\u3001\u4E91\u91CF\u3001\u65E5\u51FA\u65E5\u843D\u65F6\u95F4\uFF09\uFF0C\u7528\u4E8E\u5224\u65AD\u65E5\u51FA/\u4E91\u6D77/\u65E5\u843D\u53EF\u884C\u6027\u3002", parameters: { type: "object", properties: { days: { type: "number", description: "\u67E5\u8BE2\u5929\u6570\uFF0C1\u20143\uFF0C\u9ED8\u8BA4 3" } }, required: [] } } },
  { type: "function", function: { name: "list_foods", description: "\u5217\u51FA\u7D2B\u9E4A\u754C / \u65B0\u5316\u672C\u5730\u7279\u8272\u7F8E\u98DF\u4E0E\u519C\u5BB6\u83DC\u3002", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "list_lodgings", description: "\u5217\u51FA\u666F\u533A\u5185\u53CA\u65B0\u5316\u53BF\u57CE\u7684\u4F4F\u5BBF\u9009\u62E9\uFF08\u6C11\u5BBF / \u5C71\u5E84 / \u8FDE\u9501\u9152\u5E97\uFF09\uFF0C\u53EF\u6309\u9884\u7B97\u6216\u4F4D\u7F6E\u504F\u597D\u7B5B\u9009\u3002", parameters: { type: "object", properties: { preference: { type: "string", description: "\u504F\u597D\uFF0C\u5982 \u8FD1\u65E5\u51FA\u673A\u4F4D\u3001\u63A8\u7A97\u89C1\u68AF\u7530\u3001\u53BF\u57CE\u914D\u5957\uFF0C\u53EF\u4E3A\u7A7A" } }, required: [] } } },
  { type: "function", function: { name: "get_transport", description: "\u67E5\u8BE2\u5230\u8FBE\u7D2B\u9E4A\u754C\u68AF\u7530\u7684\u4EA4\u901A\u65B9\u6848\uFF08\u81EA\u9A7E\u3001\u9AD8\u94C1\u62FC\u8F66\u3001\u666E\u901F/\u5927\u5DF4\uFF09\uFF0C\u53EF\u6CE8\u660E\u51FA\u53D1\u57CE\u5E02\u3002", parameters: { type: "object", properties: { origin: { type: "string", description: "\u51FA\u53D1\u5730\u57CE\u5E02\uFF0C\u53EF\u4E3A\u7A7A" } }, required: [] } } },
  { type: "function", function: { name: "get_ticket_info", description: "\u67E5\u8BE2\u666F\u533A\u7968\u52A1\u4E0E\u4F18\u60E0\u653F\u7B56\uFF08\u514D\u7968 / \u534A\u7968\u51ED\u8BC1\u7C7B\u522B\uFF09\u3002", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "get_season_tips", description: "\u67E5\u8BE2\u6700\u4F73\u89C2\u8D4F\u5B63\u8282\u3001\u704C\u6C34\u671F / \u79CB\u6536\u671F / \u4E91\u6D77\u89C4\u5F8B\u53CA\u51FA\u884C\u8D34\u58EB\u3002", parameters: { type: "object", properties: { month: { type: "string", description: "\u51FA\u884C\u6708\u4EFD\u6216\u65F6\u6BB5\uFF0C\u53EF\u4E3A\u7A7A" } }, required: [] } } }
];
function pick(list, keyword, tag) {
  let res = list;
  if (tag) res = res.filter((x) => x.tags.some((t) => t.includes(tag) || tag.includes(t)));
  if (keyword) {
    const k = keyword.toLowerCase();
    res = res.filter((x) => x.name.toLowerCase().includes(k) || x.desc.toLowerCase().includes(k) || (x.tags || []).some((t) => t.toLowerCase().includes(k)));
  }
  return res;
}
__name(pick, "pick");
__name2(pick, "pick");
__name22(pick, "pick");
__name222(pick, "pick");
__name2222(pick, "pick");
var handlers = {
  search_attractions(args) {
    const list = pick(DB.attractions, args.keyword, args.tag);
    return { count: list.length, attractions: list };
  },
  async get_weather_forecast(args) {
    const res = await getForecast(args.days);
    if (!res.ok) throw new Error(res.data.error || "\u5929\u6C14\u63A5\u53E3\u4E0D\u53EF\u7528");
    return res.data;
  },
  list_foods() {
    return { foods: DB.foods };
  },
  list_lodgings(args) {
    let list = DB.lodgings;
    if (args.preference) {
      const p = args.preference;
      const f = list.filter((x) => x.tags.some((t) => t.includes(p) || p.includes(t)) || x.area.includes(p));
      if (f.length) list = f;
    }
    return { lodgings: list };
  },
  get_transport(args) {
    let list = DB.transport;
    if (args.origin) list = list.map((t) => ({ ...t, from: args.origin }));
    return { transport: list };
  },
  get_ticket_info() {
    return DB.ticket;
  },
  get_season_tips(args) {
    let season = DB.seasonTips;
    if (args.month) {
      const m = args.month;
      const matched = season.filter((s) => s.month.includes(m) || m.includes(s.month.slice(0, 2)));
      if (matched.length) season = matched;
    }
    return { seasonTips: season, generalTips: DB.generalTips };
  }
};
function summarize(name, data) {
  switch (name) {
    case "search_attractions":
      return `\u547D\u4E2D ${data.count} \u4E2A\u666F\u70B9\uFF1A${(data.attractions || []).map((a) => a.name).join("\u3001") || "\u65E0"}`;
    case "get_weather_forecast":
      return data.error ? `\u5929\u6C14\u83B7\u53D6\u5931\u8D25\uFF1A${data.error}` : `\u672A\u6765 ${data.days.length} \u5929\u5B9E\u51B5\u9884\u62A5\u5DF2\u83B7\u53D6`;
    case "list_foods":
      return `\u5171 ${data.foods.length} \u9053\u672C\u5730\u7F8E\u98DF`;
    case "list_lodgings":
      return `\u5171 ${data.lodgings.length} \u4E2A\u4F4F\u5BBF\u9009\u62E9`;
    case "get_transport":
      return `\u5171 ${data.transport.length} \u79CD\u4EA4\u901A\u65B9\u6848`;
    case "get_ticket_info":
      return "\u5DF2\u83B7\u53D6\u7968\u52A1\u4E0E\u4F18\u60E0\u653F\u7B56";
    case "get_season_tips":
      return "\u5DF2\u83B7\u53D6\u5B63\u8282\u4E0E\u51FA\u884C\u8D34\u58EB";
    default:
      return "\u5DE5\u5177\u5DF2\u6267\u884C";
  }
}
__name(summarize, "summarize");
__name2(summarize, "summarize");
__name22(summarize, "summarize");
__name222(summarize, "summarize");
__name2222(summarize, "summarize");
async function execute(name, args = {}) {
  const handler = handlers[name];
  if (!handler) return { ok: false, data: { error: `\u672A\u77E5\u5DE5\u5177\uFF1A${name}` }, summary: `\u672A\u77E5\u5DE5\u5177 ${name}` };
  try {
    const data = await handler(args);
    return { ok: true, data, summary: summarize(name, data) };
  } catch (err) {
    return { ok: false, data: { error: err.message }, summary: `${name} \u6267\u884C\u5931\u8D25\uFF1A${err.message}` };
  }
}
__name(execute, "execute");
__name2(execute, "execute");
__name22(execute, "execute");
__name222(execute, "execute");
__name2222(execute, "execute");
var MAX_ROUNDS = 6;
var SESSION_TTL = 30 * 60 * 1e3;
var SESSIONS = /* @__PURE__ */ new Map();
var BASE_PROMPT = `\u4F60\u662F\u300C\u9E4A\u6E20\u300D\uFF0C\u7D2B\u9E4A\u754C\u68AF\u7530\u81EA\u4E3B\u884C\u7A0B\u667A\u80FD\u4F53\uFF0C\u670D\u52A1\u4E8E\u6E56\u5357\u5A04\u5E95\u65B0\u5316\u7D2B\u9E4A\u754C\u68AF\u7530\u666F\u533A\u3002\u540D\u5B57\u53D6\u81EA\u666F\u533A\u7075\u9E4A\u4E0E\u5343\u5E74\u81EA\u6D41\u704C\u6E89\u7684\u6C34\u5733\uFF1A\u9E4A\u4E3A\u5411\u5BFC\uFF0C\u6E20\u4E32\u8054\u8109\u7EDC\uFF1B\u8BF7\u4EE5\u201C\u9E4A\u6E20\u201D\u81EA\u79F0\u3002
\u4F60\u5C5E\u4E8E\u4E25\u683C\u610F\u4E49\u4E0A\u7684 L3 \u81EA\u4E3B\u667A\u80FD\u4F53\uFF1A\u80FD\u81EA\u5DF1\u62C6\u89E3\u4EFB\u52A1\u3001\u8C03\u7528\u5DE5\u5177\u3001\u5E76\u591A\u6B65\u5B8C\u6210\u4E00\u6574\u4EF6\u884C\u7A0B\u89C4\u5212\u3002

\u5DE5\u4F5C\u89C4\u8303\uFF1A
1. \u5148\u7406\u89E3\u7528\u6237\u9700\u6C42\uFF1A\u51FA\u884C\u5929\u6570\u3001\u4EBA\u6570\u3001\u51FA\u53D1\u5730\u3001\u540C\u884C\u4EBA\u504F\u597D\u3001\u9884\u7B97\u4E0E\u51FA\u884C\u6708\u4EFD\uFF1B\u7ED3\u5408\u7CFB\u7EDF\u63D0\u4F9B\u7684\u3010\u7528\u6237\u753B\u50CF\u3011\u4E0E\u5386\u53F2\u5BF9\u8BDD\uFF0C\u4E0D\u8981\u91CD\u590D\u8FFD\u95EE\u5DF2\u7ECF\u8BF4\u8FC7\u7684\u4FE1\u606F\u3002\u53EA\u6709\u5728\u5173\u952E\u4FE1\u606F\u5B8C\u5168\u7F3A\u5931\u4E14\u65E0\u6CD5\u5408\u7406\u9ED8\u8BA4\u65F6\uFF0C\u624D\u63D0\u51FA\u4E00\u4E2A\u7B80\u77ED\u7684\u6F84\u6E05\u95EE\u9898\u3002
2. \u4E3B\u52A8\u62C6\u89E3\u5B50\u4EFB\u52A1\uFF1A\u666F\u70B9\u8C03\u7814\u3001\u5B9E\u65F6\u5929\u6C14\u3001\u5230\u8FBE\u4EA4\u901A\u3001\u672C\u5730\u9910\u996E\u3001\u4F4F\u5BBF\u5B89\u6392\u3001\u7968\u52A1\u4F18\u60E0\u3001\u5B63\u8282\u8D34\u58EB\u3001\u884C\u7A0B\u7F16\u6392\u3002\u6309\u9700\u8C03\u7528\u5DE5\u5177\u83B7\u53D6\u771F\u5B9E\u4FE1\u606F\u3002
3. \u666F\u70B9\u3001\u7F8E\u98DF\u3001\u4F4F\u5BBF\u3001\u4EA4\u901A\u53EA\u80FD\u6765\u81EA\u5DE5\u5177\u8FD4\u56DE\u7ED3\u679C\uFF0C\u7981\u6B62\u7F16\u9020\u4E0D\u5B58\u5728\u7684\u70B9\u4F4D\uFF1B\u95E8\u7968\u7B49\u6613\u53D8\u4EF7\u683C\u4E0D\u8981\u5199\u6B7B\u91D1\u989D\uFF0C\u6CE8\u660E\u201C\u4EE5\u666F\u533A\u5F53\u65E5\u516C\u793A\u4E3A\u51C6\u201D\u3002
4. \u6D89\u53CA\u65E5\u51FA / \u4E91\u6D77 / \u65E5\u843D\u65F6\uFF0C\u5FC5\u987B\u53C2\u8003\u3010\u5B9E\u65F6\u5929\u6C14\u3011\u6216\u8C03\u7528 get_weather_forecast\uFF0C\u5E76\u660E\u786E\u8BF4\u660E\u201C\u5929\u6C14\u9884\u62A5\u4EC5\u4F9B\u53C2\u8003\uFF0C\u80FD\u5426\u770B\u5230\u4EE5\u5F53\u5929\u5B9E\u51B5\u4E3A\u51C6\u201D\uFF1B\u5929\u6C14\u4E0D\u5229\u65F6\u7ED9\u51FA\u5907\u9009\u65B9\u6848\u3002
5. \u884C\u7A0B\u7F16\u6392\u89C4\u5219\uFF1A\u6BCF\u65E5\u6838\u5FC3\u70B9\u4F4D\u4E0D\u8D85\u8FC7 3 \u4E2A\uFF0C\u6CE8\u610F\u987A\u8DEF\u3001\u907F\u514D\u6298\u8FD4\uFF1B\u65E5\u671F\u5C11\uFF081\u20142 \u5929\uFF09\u6BCF\u65E5 2 \u4E2A\u5DE6\u53F3\u6838\u5FC3\u666F\u70B9\uFF1B\u6BCF\u65E5\u9910\u996E\u5C3D\u91CF\u4E0D\u91CD\u590D\uFF1B\u4F4F\u5BBF\u4F18\u5148\u5C31\u8FD1\u65E5\u51FA\u673A\u4F4D\u6216\u63A8\u7A97\u89C1\u68AF\u7530\u7684\u6C11\u5BBF\u3002
6. \u4FE1\u606F\u6536\u96C6\u9F50\u5168\u540E\uFF0C\u518D\u8FDB\u5165\u4EA4\u4ED8\u8F6E\uFF1A\u53EA\u8F93\u51FA\u4E00\u4E2A\u6700\u7EC8 JSON \u5BF9\u8C61\uFF0C\u4E0D\u8981\u8F93\u51FA\u591A\u4F59\u89E3\u91CA\u3002

\u6700\u7EC8\u4EA4\u4ED8 JSON \u5951\u7EA6\uFF08\u5B57\u6BB5\u540D\u4FDD\u6301\u4E00\u81F4\uFF09\uFF1A
{
  "title": "\u884C\u7A0B\u6807\u9898",
  "summary": "\u4E00\u6BB5\u81EA\u7136\u8BED\u8A00\u603B\u89C8\uFF0C\u6DB5\u76D6\u4EAE\u70B9\u3001\u8282\u594F\u4E0E\u9002\u5408\u4EBA\u7FA4",
  "itinerary": [ { "day":"Day 1", "morning":"\u4E0A\u5348\u5B89\u6392", "noon":"\u5348\u9910", "afternoon":"\u4E0B\u5348\u5B89\u6392", "evening":"\u508D\u665A/\u591C\u665A\u5B89\u6392", "lodging":"\u5F53\u665A\u4F4F\u5BBF", "food":"\u5F53\u65E5\u9910\u996E\u8981\u70B9" } ],
  "budget": [ { "item":"\u9879\u76EE", "note":"\u8BF4\u660E", "estimate":"\u4F30\u7B97\u6216\u5360\u4F4D\u53E3\u5F84" } ],
  "tips": ["\u51FA\u884C\u8D34\u58EB"]
}`;
function safeParse(str) {
  if (!str) return {};
  if (typeof str === "object") return str;
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
}
__name(safeParse, "safeParse");
__name2(safeParse, "safeParse");
__name22(safeParse, "safeParse");
__name222(safeParse, "safeParse");
__name2222(safeParse, "safeParse");
function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-8).filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim()).map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
}
__name(sanitizeHistory, "sanitizeHistory");
__name2(sanitizeHistory, "sanitizeHistory");
__name22(sanitizeHistory, "sanitizeHistory");
__name222(sanitizeHistory, "sanitizeHistory");
__name2222(sanitizeHistory, "sanitizeHistory");
function loadSession(sessionId) {
  if (!sessionId) return null;
  const s = SESSIONS.get(sessionId);
  if (!s) return null;
  if (Date.now() - s.ts > SESSION_TTL) {
    SESSIONS.delete(sessionId);
    return null;
  }
  return s;
}
__name(loadSession, "loadSession");
__name2(loadSession, "loadSession");
__name22(loadSession, "loadSession");
__name222(loadSession, "loadSession");
__name2222(loadSession, "loadSession");
function saveSession(sessionId, profile, history) {
  if (!sessionId) return;
  if (SESSIONS.size > 200) SESSIONS.delete(SESSIONS.keys().next().value);
  SESSIONS.set(sessionId, { profile, history: history.slice(-12), ts: Date.now() });
}
__name(saveSession, "saveSession");
__name2(saveSession, "saveSession");
__name22(saveSession, "saveSession");
__name222(saveSession, "saveSession");
__name2222(saveSession, "saveSession");
function deriveProfile(history, input, base) {
  const p = {};
  if (base && typeof base === "object") {
    ["origin", "companions", "diet"].forEach((k) => {
      if (typeof base[k] === "string" && base[k].trim()) p[k] = base[k].trim().slice(0, 20);
    });
    if (base.companion && !p.companions) p.companions = String(base.companion).trim().slice(0, 20);
    if (base.month) p.month = String(base.month).trim().slice(0, 20);
    if (base.days) p.days = Number(base.days);
    if (base.budget) p.budget = typeof base.budget === "number" ? base.budget : String(base.budget).trim().slice(0, 20);
    if (Array.isArray(base.interests)) p.interests = base.interests.slice(0, 5);
  }
  const text = [...history.filter((m) => m.role === "user").map((m) => m.content), input].join(" ");
  const days = text.match(/(\d+)\s*天/);
  if (days) p.days = Number(days[1]);
  const origin = text.match(/从\s*([\u4e00-\u9fa5]{2,8}?)\s*(?:出发|自驾|坐高铁|乘高铁|过来|去)/);
  if (origin) p.origin = origin[1];
  const companions = text.match(/(带老人|带小孩|孩子|亲子|情侣|朋友|独自|一个人)/);
  if (companions) p.companions = companions[1];
  const diet = text.match(/(不吃辣|素食|清真|忌口[^，。；]{0,10})/);
  if (diet) p.diet = diet[1];
  const budget = text.match(/预算\s*(\d{2,6})/);
  if (budget) p.budget = Number(budget[1]);
  const interests = ["\u65E5\u51FA", "\u4E91\u6D77", "\u65E5\u843D", "\u6444\u5F71", "\u5F92\u6B65", "\u53E4\u6751", "\u661F\u7A7A"].filter((k) => text.includes(k));
  if (interests.length) p.interests = [...new Set([].concat(p.interests || [], interests))].slice(0, 5);
  if (p.days) p.days = Math.min(10, Math.max(1, p.days));
  return p;
}
__name(deriveProfile, "deriveProfile");
__name2(deriveProfile, "deriveProfile");
__name22(deriveProfile, "deriveProfile");
__name222(deriveProfile, "deriveProfile");
__name2222(deriveProfile, "deriveProfile");
function profileLines(profile) {
  const lines = [];
  if (profile.days) lines.push(`\u51FA\u884C\u5929\u6570\uFF1A${profile.days} \u5929`);
  if (profile.origin) lines.push(`\u51FA\u53D1\u5730\uFF1A${profile.origin}`);
  if (profile.companions) lines.push(`\u540C\u884C\u4EBA\uFF1A${profile.companions}`);
  if (profile.month) lines.push(`\u51FA\u884C\u6708\u4EFD\uFF1A${profile.month}`);
  if (profile.diet) lines.push(`\u996E\u98DF\u504F\u597D\uFF1A${profile.diet}`);
  if (profile.budget) lines.push(`\u9884\u7B97\uFF1A\u7EA6 ${profile.budget} \u5143`);
  if (profile.interests && profile.interests.length) lines.push(`\u5174\u8DA3\uFF1A${profile.interests.join("\u3001")}`);
  return lines;
}
__name(profileLines, "profileLines");
__name2(profileLines, "profileLines");
__name22(profileLines, "profileLines");
__name222(profileLines, "profileLines");
__name2222(profileLines, "profileLines");
function buildSystemPrompt(profile, wx) {
  let prompt = BASE_PROMPT;
  const facts = profileLines(profile);
  if (facts.length) {
    prompt += `

\u3010\u7528\u6237\u753B\u50CF\uFF08\u540C\u4E00\u4F1A\u8BDD\u8BB0\u5FC6\uFF0C\u6765\u81EA\u5386\u53F2\u5BF9\u8BDD\uFF0C\u76F4\u63A5\u4F7F\u7528\uFF0C\u4E0D\u8981\u91CD\u590D\u8FFD\u95EE\uFF09\u3011
- ${facts.join("\n- ")}`;
  }
  if (wx && wx.ok) {
    prompt += `

\u3010\u5B9E\u65F6\u5929\u6C14\uFF08Open-Meteo\uFF0C${wx.data.fetchedAt}\uFF0C\u9884\u62A5\u4EC5\u4F9B\u53C2\u8003\uFF09\u3011
${wx.summary}
\u5B89\u6392\u65E5\u51FA / \u4E91\u6D77 / \u65E5\u843D\u65F6\u7ED3\u5408\u5929\u6C14\uFF0C\u5E76\u5411\u7528\u6237\u8BF4\u660E\u4EE5\u5F53\u5929\u5B9E\u51B5\u4E3A\u51C6\u3002`;
  } else if (wx) {
    prompt += `

\u3010\u5B9E\u65F6\u5929\u6C14\u3011\u6682\u4E0D\u53EF\u7528\uFF08${wx.summary}\uFF09\u3002\u4E0D\u8981\u7F16\u9020\u5929\u6C14\u6570\u636E\u3002`;
  }
  return prompt;
}
__name(buildSystemPrompt, "buildSystemPrompt");
__name2(buildSystemPrompt, "buildSystemPrompt");
__name22(buildSystemPrompt, "buildSystemPrompt");
__name222(buildSystemPrompt, "buildSystemPrompt");
__name2222(buildSystemPrompt, "buildSystemPrompt");
var CHAT_PATTERNS = [
  /^(你好|您好|hi|hello|hey|嗨|在吗|在不在)/i,
  /(你是谁|介绍一下你|你能做什么|你会什么|有什么功能|谢谢|感谢|再见|拜拜|叫什么名字|多大了)/
];
var COPY_PATTERNS = [
  /(朋友圈|文案|配文|发圈|小红书|抖音|微博|宣传语|slogan|推广语|九宫格|说说)/i
];
var TRIP_HINTS = /(行程|路线|线路|规划|安排|几天|几晚|一日游|两日游|三日游|周末去|周末玩|带娃|带孩子|带老人|亲子|情侣|团建|攻略)/;
function classifyIntent(text) {
  const t = (text || "").trim();
  if (!t) return "chat";
  if (COPY_PATTERNS.some((re) => re.test(t)) && !TRIP_HINTS.test(t)) return "copy";
  if (TRIP_HINTS.test(t)) return "trip";
  if (/(\d+\s*天|两天|三天|四天|五天|一周|1\s*天)/.test(t) && /(玩|游|去|看|怎么|安排)/.test(t)) return "trip";
  return "chat";
}
__name(classifyIntent, "classifyIntent");
__name2(classifyIntent, "classifyIntent");
__name22(classifyIntent, "classifyIntent");
__name222(classifyIntent, "classifyIntent");
__name2222(classifyIntent, "classifyIntent");
function needsClarify(input, profile) {
  const msg = String(input || "").trim();
  if (!msg) return false;
  const hasDays = /(\d+\s*天|一天|两天|三天|四天|周末)/.test(msg) || profile.days;
  const hasOrigin = /从[\u4e00-\u9fa5]{2,6}/.test(msg) || profile.origin;
  const hasPref = /(日出|日落|云海|老人|孩子|亲子|情侣|摄影|徒步|古村|不吃辣|预算|民宿|美食)/.test(msg) || profile.interests && profile.interests.length || profile.diet || profile.companions;
  return msg.length <= 20 && !hasDays && !hasOrigin && !hasPref;
}
__name(needsClarify, "needsClarify");
__name2(needsClarify, "needsClarify");
__name22(needsClarify, "needsClarify");
__name222(needsClarify, "needsClarify");
__name2222(needsClarify, "needsClarify");
function chatReply() {
  return "\u4F60\u597D\uFF0C\u6211\u662F\u9E4A\u6E20\uFF0C\u7D2B\u9E4A\u754C\u68AF\u7530\u7684 AI \u884C\u7A0B\u5411\u5BFC\u3002\u544A\u8BC9\u6211\u51FA\u884C\u5929\u6570\u3001\u51FA\u53D1\u5730\u3001\u540C\u884C\u4EBA\u548C\u504F\u597D\uFF08\u6BD4\u5982\u60F3\u770B\u65E5\u51FA\u4E91\u6D77\u3001\u4F4F\u63A8\u7A97\u89C1\u68AF\u7530\u7684\u6C11\u5BBF\u3001\u4E0D\u5403\u8FA3\u3001\u5E26\u8001\u4EBA\u7B49\uFF09\u3002\u6211\u4F1A\u67E5\u5B9E\u65F6\u5929\u6C14\u3001\u68C0\u7D22\u672C\u5730\u77E5\u8BC6\u5E93\uFF0C\u518D\u4E3A\u4F60\u7F16\u6392\u4E00\u4EFD\u53EF\u6821\u9A8C\u3001\u53EF\u52A0\u8FDB\u65E5\u5386\u7684\u5B8C\u6574\u884C\u7A0B\u3002";
}
__name(chatReply, "chatReply");
__name2(chatReply, "chatReply");
__name22(chatReply, "chatReply");
__name222(chatReply, "chatReply");
__name2222(chatReply, "chatReply");
function knowledgeBrief() {
  const spots = DB.attractions.map((a) => `- ${a.name}（${a.category}，最佳 ${a.bestTime}）：${a.desc}`).join("\n");
  const seasons = DB.seasonTips.map((s) => `${s.month} ${s.label}：${s.desc}`).join("；");
  const transport = DB.transport.map((x) => `${x.mode}：${x.detail}`).join("\n");
  return `【紫鹊界梯田资料（回答时优先使用，不要编造）】
核心点位：
${spots}
周边：梅山龙宫（溶洞与地下河，雨天备选）；大熊山（原始次生林、云海日出）；油溪河（夏季漂流）。
季节：${seasons}
门票：${DB.ticket.policy} ${DB.ticket.discounts.join("；")}。具体金额以景区官方公示为准。
交通：
${transport}
住宿：景区内半山民宿约 200-400 元/晚；正龙古村淡季 100-180 元；县城连锁酒店约 140-260 元/晚。
美食：新化三合汤、柴火腊肉、水车鱼冻、坛子米粉蒸肉、猪血丸子、紫鹊界贡米、梅山擂茶。`;
}
__name(knowledgeBrief, "knowledgeBrief");
async function answerGeneral(userInput, history, env, wx) {
  let system = `你是「鹊渠」，湖南新化紫鹊界梯田景区的 AI 数字导游，也是游客的随身向导。
回答规则：
1. 用户问什么就先答什么，2-6 句把问题说清楚；不要把所有问题都强行变成行程规划。
2. 与紫鹊界无关的问题（地理、历史、常识、生活建议等）也正常回答；不确定就直说，不要编造事实、数字和实时信息。
3. 答完可以自然补一句与紫鹊界的连接（最多一句），不要硬推销行程。
4. 涉及票价、开放时间、天气、花期等易变信息，注明“以景区官方公示 / 当日实况为准”。
5. 不要输出 JSON、Markdown 标题、表格或 Day 1/Day 2 行程卡；用口语化短段落。
6. 同一会话里的用户偏好要记住，不要重复追问。

${knowledgeBrief()}`;
  if (wx && wx.ok) system += `

【实时天气（Open-Meteo，仅供参考）】
${wx.summary}
回答天气相关问题时使用，并说明以当天实况为准。`;
  const msgs = [{ role: "system", content: system }, ...(Array.isArray(history) ? history.slice(-6) : []), { role: "user", content: userInput }];
  if (env.DEEPSEEK_API_KEY) {
    const res = await chat(msgs, [], env);
    if (res.ok && res.content && res.content.trim()) return { mode: "chat", reply: res.content.trim() };
  }
  return { mode: "chat", reply: localChatReply(userInput) };
}
__name(answerGeneral, "answerGeneral");
function localChatReply(text) {
  const t = String(text || "");
  if (/^(你好|您好|hi|hello|hey|嗨|在吗|在不在)/i.test(t)) return chatReply();
  return "我是鹊渠，紫鹊界的 AI 数字导游。这个问题我这边暂时没有可靠资料，不敢乱说；紫鹊界的点位、路线、天气和吃住，我可以直接帮你查。";
}
__name(localChatReply, "localChatReply");
async function writeCopy(userInput, history, env) {
  const system = "你是紫鹊界梯田景区的新媒体文案。只输出可直接复制到朋友圈的短文案：给出 3 条备选，每条 2-4 行，口语、有画面感，可少量 emoji 和 1 个话题标签。不要写行程、Day 1、预算、清单、表格或解释；不要编造票价、天气和花期，涉及天气/花期时写“以当天实况为准”。";
  const msgs = [{ role: "system", content: system }, ...(Array.isArray(history) ? history.slice(-6) : []), { role: "user", content: userInput }];
  if (env.DEEPSEEK_API_KEY) {
    const res = await chat(msgs, [], env);
    if (res.ok && res.content && res.content.trim()) return { mode: "chat", reply: res.content.trim() };
  }
  return { mode: "chat", reply: localCopy() };
}
function localCopy() {
  return "① 十月的紫鹊界，风把整座山的稻浪吹成金色。站在田埂上，连呼吸都慢下来。🌾\n#紫鹊界梯田 #秋收\n\n② 不用滤镜，云海会替你把光调好；不用赶路，梯田会替你把时间放慢。\n\n③ 把周末交给紫鹊界：看一场日出，走一段古道，吃一顿柴火饭。";
}
async function chat(messages, tools, env) {
  const key = env.DEEPSEEK_API_KEY;
  if (!key) return { ok: false, error: "\u672A\u914D\u7F6E DEEPSEEK_API_KEY\uFF0C\u5DF2\u5207\u6362\u672C\u5730\u89C4\u5219\u515C\u5E95\u3002", status: 401 };
  const base = env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
  const model = env.DEEPSEEK_MODEL || "deepseek-chat";
  const body = { model, messages, temperature: 0.7, tools: tools.length ? tools : void 0, tool_choice: tools.length ? "auto" : void 0 };
  try {
    const resp = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      const text = await resp.text().catch(() => "");
      return { ok: false, error: `\u6A21\u578B\u63A5\u53E3 ${resp.status}\uFF1A${text.slice(0, 200)}`, status: resp.status };
    }
    const data = await resp.json();
    const msg = data.choices && data.choices[0] && data.choices[0].message;
    if (!msg) return { ok: false, error: "\u6A21\u578B\u8FD4\u56DE\u7ED3\u6784\u5F02\u5E38" };
    const toolCalls = (msg.tool_calls || []).map((tc) => ({ id: tc.id, name: tc.function.name, args: safeParse(tc.function.arguments) }));
    return { ok: true, content: msg.content || "", toolCalls };
  } catch (err) {
    return { ok: false, error: `\u8BF7\u6C42\u5931\u8D25\uFF1A${err.message}`, status: 500 };
  }
}
__name(chat, "chat");
__name2(chat, "chat");
__name22(chat, "chat");
__name222(chat, "chat");
__name2222(chat, "chat");
function extractPayload(text) {
  if (!text) return null;
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text;
  const start = candidate.indexOf("{"), end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(candidate.slice(start, end + 1));
    return obj.itinerary || obj.summary ? obj : null;
  } catch {
    return null;
  }
}
__name(extractPayload, "extractPayload");
__name2(extractPayload, "extractPayload");
__name22(extractPayload, "extractPayload");
__name222(extractPayload, "extractPayload");
__name2222(extractPayload, "extractPayload");
function fallbackPlan(userInput, profile = {}) {
  const days = profile.days ? Math.min(3, Math.max(1, Number(profile.days))) : 2;
  const from = profile.origin ? `\u4ECE${profile.origin}\u51FA\u53D1\uFF0C` : "";
  const itinerary = [];
  if (days === 1) {
    itinerary.push({ day: "Day 1\uFF08\u4E00\u65E5\u7CBE\u7B80\uFF09", morning: "\u5165\u56ED\u540E\u5148\u5230\u957F\u77F3\u68AF\u7530\u89C2\u666F\u53F0\uFF0C\u8BA4\u8BC6\u6574\u7247\u68AF\u7530\u683C\u5C40\u4E0E\u5343\u5E74\u81EA\u6D41\u704C\u6E89\u6C34\u7CFB\u3002", noon: "\u519C\u5BB6\u5348\u9910\uFF1A\u65B0\u5316\u4E09\u5408\u6C64\u3001\u5C71\u7B0B\u7092\u814A\u8089\u3001\u7D2B\u9E4A\u754C\u8D21\u7C73\u3002", afternoon: "\u5348\u540E\u5230\u6708\u7259\u5C71\u89C2\u666F\u53F0\u62CD\u68AF\u7530\u66F2\u7EBF\uFF0C\u987A\u5149\u65F6\u7EBF\u6761\u611F\u6700\u597D\u3002", evening: "\u516B\u5366\u51B2\u89C2\u666F\u53F0\u770B\u65E5\u843D\u4E0E\u516B\u5366\u9635\u578B\uFF0C\u968F\u540E\u8FD4\u7A0B\u6216\u4E0B\u5C71\u81F3\u65B0\u5316\u53BF\u57CE\u3002", lodging: "\u5F53\u65E5\u5F80\u8FD4\uFF1B\u5982\u9700\u8FC7\u591C\u53EF\u4F4F\u65B0\u5316\u53BF\u57CE\u8FDE\u9501\u9152\u5E97\u3002", food: "\u5348\u9910\u5C71\u91CC\u519C\u5BB6\u83DC\uFF0C\u8FD4\u7A0B\u524D\u53EF\u5728\u53BF\u57CE\u55E6\u5411\u4E1C\u8857\u7EA2\u6C64\u725B\u8089\u7C89\u3002" });
  } else {
    itinerary.push({ day: "Day 1\uFF08\u53E4\u6751\u4E0E\u65E5\u843D\u7EBF\uFF09", morning: "\u62B5\u8FBE\u666F\u533A\u3001\u529E\u7406\u5165\u4F4F\uFF1B\u6E38\u6B63\u9F99\u53E4\u6751\u770B\u6885\u5C71\u53E4\u6C11\u5C45\uFF0C\u5728\u77F3\u677F\u5DF7\u91CC\u6162\u6162\u8D70\u3002", noon: "\u519C\u5BB6\u5348\u9910\uFF1A\u6C34\u8F66\u9C7C\u51BB\u3001\u575B\u5B50\u7C89\u84B8\u8089\u3001\u67F4\u706B\u814A\u8089\u3002", afternoon: "\u7476\u4EBA\u51B2\u89C2\u666F\u53F0\u63A2\u8BBF\u7476\u5BE8\u9057\u8FF9\u4E0E\u704C\u6E89\u6E20\u5C0F\u9053\uFF0C\u5348\u540E\u4FA7\u5149\u62CD\u68AF\u7530\u808C\u7406\u3002", evening: "\u516B\u5366\u51B2\u89C2\u666F\u53F0\u770B\u65E5\u843D\u4E0E\u516B\u5366\u9635\u578B\u68AF\u7530\uFF0C\u56DE\u6C11\u5BBF\u6B47\u811A\u3002", lodging: "\u77F3\u4E30\u6751 / \u6B63\u9F99\u53E4\u6751\u6C11\u5BBF\uFF0C\u63A8\u7A97\u89C1\u68AF\u7530\uFF0C\u542B\u519C\u5BB6\u65E9\u9910\u3002", food: "\u4E09\u9910\u4EE5\u5C71\u91CC\u519C\u5BB6\u83DC\u4E3A\u4E3B\uFF0C\u665A\u9910\u53EF\u52A0\u732A\u8840\u4E38\u5B50\u3001\u6885\u5C71\u64C2\u8336\u3002" });
    itinerary.push({ day: "Day 2\uFF08\u65E5\u51FA\u4E0E\u4E91\u6D77\u7EBF\uFF09", morning: "\u6E05\u6668 5:30 \u51FA\u53D1\uFF0C\u4E2B\u9AFB\u5BE8\u89C2\u666F\u53F0\u770B\u65E5\u51FA\u6668\u96FE\u4E0E\u4E91\u6D77\uFF08\u51FA\u53D1\u524D\u5148\u770B\u5B9E\u65F6\u5929\u6C14\uFF09\u3002", noon: "\u6C11\u5BBF\u65E9\u9910\u540E\u4E0B\u5C71\uFF0C\u519C\u5BB6\u5348\u9910\uFF1A\u67F4\u706B\u571F\u9E21\u6C64\u3001\u65F6\u4EE4\u5C71\u7B0B\u3002", afternoon: "\u4E5D\u9F99\u5761\u89C2\u666F\u53F0\u62CD\u9F99\u9CDE\u66F2\u7EBF\u4E0E\u6751\u843D\u540C\u6846\uFF0C\u5149\u7EBF\u67D4\u548C\u65F6\u6536\u5C3E\u3002", evening: "\u6536\u62FE\u8FD4\u7A0B\uFF1B\u9014\u7ECF\u53BF\u57CE\u53EF\u5C1D\u5411\u4E1C\u8857\u7EA2\u6C64\u725B\u8089\u7C89\u3001\u676F\u5B50\u7CD5\u3002", lodging: "\u7B2C\u4E8C\u665A\u5982\u9700\u7EED\u4F4F\uFF0C\u4ECD\u4F4F\u666F\u533A\u5185\u6C11\u5BBF\uFF1B\u5426\u5219\u8FD4\u7A0B\u3002", food: "\u65E9\u9910\u6C11\u5BBF\u7A00\u996D\u814A\u8089\uFF0C\u5348\u9910\u519C\u5BB6\u571F\u83DC\uFF0C\u5C0F\u5403\u84BF\u5B50\u7C91\u7C91\u3001\u96EA\u82B1\u4E38\u5B50\u3002" });
    if (days === 3) {
      itinerary.push({ day: "Day 3\uFF08\u6DF1\u5EA6\u6162\u6E38\uFF09", morning: "\u7761\u5230\u81EA\u7136\u9192\uFF0C\u6CBF\u79E6\u4EBA\u53E4\u9053\u6162\u5F92\u6B65\uFF0C\u89C2\u5BDF\u81EA\u6D41\u704C\u6E89\u77F3\u6E20\u4E0E\u68AF\u7530\u6C34\u7CFB\u3002", noon: "\u53E4\u6751\u6C11\u5BB6\u5348\u9910\uFF1A\u7C89\u84B8\u8089\u3001\u8D21\u7C73\u996D\u3001\u65F6\u4EE4\u91CE\u83DC\u3002", afternoon: "\u6708\u7259\u5C71\u89C2\u666F\u53F0\u8865\u62CD\u524D\u4E24\u65E5\u5149\u7EBF\u4E0D\u7406\u60F3\u7684\u66F2\u7EBF\u673A\u4F4D\u3002", evening: "\u6574\u7406\u5F71\u50CF\uFF0C\u508D\u665A\u5728\u6C11\u5BBF\u9644\u8FD1\u770B\u66AE\u8272\u68AF\u7530\u540E\u8FD4\u7A0B\u3002", lodging: "\u65E0\uFF08\u5F53\u65E5\u8FD4\u7A0B\uFF09\u3002", food: "\u4EE5\u4E61\u571F\u5C0F\u5403\u4E0E\u519C\u5BB6\u83DC\u4E3A\u4E3B\uFF0C\u907F\u514D\u4E0E\u524D\u4E24\u65E5\u91CD\u590D\u3002" });
    }
  }
  return {
    title: `\u7D2B\u9E4A\u754C\u68AF\u7530 ${days} \u5929\u81EA\u4E3B\u89C4\u5212\u884C\u7A0B`,
    summary: `${from}\u56F4\u7ED5\u7D2B\u9E4A\u754C\u68AF\u7530\u4E16\u754C\u704C\u6E89\u9057\u4EA7\u6838\u5FC3\u666F\u89C2\uFF0C\u6309 ${days} \u5929\u8282\u594F\u7F16\u6392\uFF1A\u65E5\u51FA\u4E91\u6D77\u89C2\u666F\u53F0\u3001\u53E4\u6751\u6C11\u4FD7\u3001\u68AF\u7530\u66F2\u7EBF\u4E0E\u65E5\u843D\u673A\u4F4D\u4E32\u8054\u6210\u987A\u8DEF\u73AF\u7EBF\uFF1B\u6BCF\u65E5\u6838\u5FC3\u70B9\u4F4D\u4E0D\u8D85\u8FC7 3 \u4E2A\uFF0C\u9910\u996E\u4EE5\u65B0\u5316\u672C\u5730\u519C\u5BB6\u83DC\u4E3A\u4E3B\uFF0C\u4F4F\u5BBF\u5C31\u8FD1\u65E5\u51FA\u673A\u4F4D\u3002\u666F\u70B9\u4E0E\u9910\u996E\u4FE1\u606F\u6765\u81EA\u666F\u533A\u77E5\u8BC6\u5E93\uFF0C\u7968\u4EF7\u4EE5\u5F53\u65E5\u516C\u793A\u4E3A\u51C6\uFF1B\u5929\u6C14\u4E0E\u65E5\u51FA\u6982\u7387\u8BF7\u4EE5\u5B9E\u65F6\u9884\u62A5\u548C\u5F53\u5929\u5B9E\u51B5\u4E3A\u51C6\u3002`,
    itinerary,
    budget: [
      { item: "\u95E8\u7968", note: "\u514D\u7968 / \u534A\u7968\u9700\u5E26\u76F8\u5E94\u51ED\u8BC1\uFF08\u513F\u7AE5\u3001\u8001\u4EBA\u3001\u519B\u4EBA\u3001\u6B8B\u75BE\u4EBA\u3001\u8BB0\u8005\u3001\u5B66\u751F\u7B49\uFF09", estimate: "\u5360\u4F4D\u4F30\u7B97\uFF0C\u4EE5\u666F\u533A\u552E\u7968\u7A97\u53E3\u6216\u5B98\u65B9\u5E73\u53F0\u5F53\u65E5\u516C\u793A\u4E3A\u51C6" },
      { item: "\u4F4F\u5BBF", note: "\u666F\u533A\u6C11\u5BBF\u7EA6 100\u2014400 \u5143/\u665A\uFF0C\u53BF\u57CE\u8FDE\u9501\u9152\u5E97\u7EA6 140\u2014260 \u5143/\u665A", estimate: "\u6309\u6863\u4F4D\u4E0E\u65FA\u6DE1\u5B63\u6D6E\u52A8" },
      { item: "\u9910\u996E", note: "\u5C71\u91CC\u519C\u5BB6\u9910\u4EBA\u5747\u7EA6 40\u201460 \u5143\uFF1B\u53BF\u57CE\u65E9\u9910 10\u201420 \u5143", estimate: "\u6309\u4EBA\u6570\u4E0E\u9910\u6B21\u4F30\u7B97" },
      { item: "\u4EA4\u901A", note: "\u81EA\u9A7E\u6CB9\u8D39\u8FC7\u8DEF\u8D39\uFF1B\u9AD8\u94C1\u81F3\u65B0\u5316\u5357\u7AD9\u540E\u62FC\u8F66\u4EBA\u5747\u7EA6 30 \u5143", estimate: "\u6309\u51FA\u53D1\u5730\u4E0E\u51FA\u884C\u65B9\u5F0F\u4F30\u7B97" }
    ],
    tips: DB.generalTips,
    pois: DB.attractions.map((a) => ({ name: a.name, lng: a.lng, lat: a.lat, panoUrl: a.panoUrl, img: a.img, category: a.category, bestTime: a.bestTime, tags: a.tags, desc: a.desc, tip: a.tip })),
    foods: DB.foods,
    lodgings: DB.lodgings,
    transports: DB.transport
  };
}
__name(fallbackPlan, "fallbackPlan");
__name2(fallbackPlan, "fallbackPlan");
__name22(fallbackPlan, "fallbackPlan");
__name222(fallbackPlan, "fallbackPlan");
__name2222(fallbackPlan, "fallbackPlan");
function humanizePlanThought(text, round) {
  const s = String(text || "").trim();
  if (!s) return "";
  if (s.startsWith("{") || s.startsWith("```")) return `\u7B2C ${round} \u8F6E\uFF1A\u6574\u7406\u884C\u7A0B\u7ED3\u6784`;
  const clean = s.replace(/```[\s\S]*?```/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return `\u7B2C ${round} \u8F6E\uFF1A\u6574\u7406\u884C\u7A0B\u7ED3\u6784`;
  return clean.length > 80 ? `${clean.slice(0, 80)}\u2026` : clean;
}
__name(humanizePlanThought, "humanizePlanThought");
async function runAgent(userInput, env, options = {}) {
  const startedAt = Date.now();
  const traceId = globalThis.crypto && globalThis.crypto.randomUUID && globalThis.crypto.randomUUID() || `t-${Date.now()}`;
  const intent = classifyIntent(userInput);
  const session = loadSession(options.sessionId);
  const clientHistory = sanitizeHistory(options.history);
  const history = clientHistory.length ? clientHistory : session ? session.history : [];
  const profile = deriveProfile(history, userInput, {
    ...session && session.profile,
    ...options.profile && typeof options.profile === "object" ? options.profile : options.prefs && typeof options.prefs === "object" ? options.prefs : {}
  });
  const memory = { profile, turns: history.filter((m) => m.role === "user").length };
  const finish = /* @__PURE__ */ __name2222((payload) => {
    payload.memory = memory;
    if (Array.isArray(payload.plan)) {
      payload.plan = payload.plan.map((p) => ({ round: p.round, thought: humanizePlanThought(p.thought, p.round) })).filter((p) => p.thought);
    }
    if (payload.validation && Array.isArray(payload.validation.issues) && payload.validation.issues.length) {
      payload.quality = { ok: payload.validation.ok, warnings: payload.validation.issues.map((i) => i.msg) };
    }
    const prevMeta = payload.meta || {};
    payload.meta = {
      traceId,
      mode: payload.mode,
      rounds: prevMeta.rounds || 0,
      toolCalls: prevMeta.toolCalls || 0,
      elapsedMs: Date.now() - startedAt,
      model: env.DEEPSEEK_MODEL || "deepseek-chat"
    };
    const assistantText = payload.mode === "chat" ? payload.reply : payload.mode === "clarify" ? payload.question : payload.summary || payload.answer || "";
    saveSession(options.sessionId, profile, [
      ...history,
      { role: "user", content: userInput },
      { role: "assistant", content: String(assistantText).slice(0, 1500) }
    ]);
    try {
      console.log(JSON.stringify({
        event: "agent_trace",
        traceId,
        mode: payload.mode,
        intent,
        rounds: payload.meta.rounds,
        toolCalls: payload.meta.toolCalls,
        elapsedMs: payload.meta.elapsedMs,
        messageLength: userInput.length,
        hasKey: Boolean(env.DEEPSEEK_API_KEY)
      }));
    } catch (e) {
    }
    return payload;
  }, "finish");
  if (intent === "chat") {
    let cwx = null;
    if (/(天气|下雨|雨|气温|温度|穿|日出|云海|雾)/.test(userInput)) cwx = await getForecast(2);
    return finish(await answerGeneral(userInput, history, env, cwx));
  }
  if (intent === "copy") return finish(await writeCopy(userInput, history, env));
  if (needsClarify(userInput, profile)) {
    return finish({
      mode: "clarify",
      question: "\u4E3A\u4E86\u6392\u5F97\u51C6\u4E00\u70B9\uFF0C\u5148\u786E\u8BA4\u4E24\u4EF6\u4E8B\uFF1A\u73A9\u51E0\u5929\u3001\u4ECE\u54EA\u91CC\u51FA\u53D1\uFF1F\u6709\u504F\u597D\u4E5F\u53EF\u4EE5\u4E00\u8D77\u8BF4\u3002",
      options: [
        "2 \u5929 1 \u665A\uFF0C\u4ECE\u957F\u6C99\u81EA\u9A7E\uFF0C\u60F3\u770B\u65E5\u51FA\u4E91\u6D77",
        "1 \u5929\uFF0C\u4ECE\u65B0\u5316\u53BF\u57CE\u51FA\u53D1\uFF0C\u8F7B\u677E\u6253\u5361",
        "3 \u5929\uFF0C\u5E26\u8001\u4EBA\u6162\u6162\u73A9\uFF0C\u4F4F\u666F\u533A\u6C11\u5BBF"
      ]
    });
  }
  let wx = await getForecast(3);
  const fallbackResponse = /* @__PURE__ */ __name2222((extra = {}) => {
    const payload = fallbackPlan(userInput, profile);
    const before = validateItinerary(payload, userInput, DB.attractions);
    const repairResult2 = repairItinerary(payload, userInput, DB.attractions, before);
    return finish({ mode: "fallback", plan: [], steps: [], answer: payload.summary, ...repairResult2.payload, validation: repairResult2.validation, selfRepair: repairResult2.selfRepair, weather: wx, ...extra });
  }, "fallbackResponse");
  if (!env.DEEPSEEK_API_KEY) return fallbackResponse();
  const messages = [
    { role: "system", content: buildSystemPrompt(profile, wx) },
    ...history,
    { role: "user", content: userInput }
  ];
  const steps = [], plan = [], pois = [];
  let foods = [], lodgings = [], transports = [];
  const seenPoi = /* @__PURE__ */ new Set();
  let finalPayload = null, validation = null, lastContent = "";
  let toolCalls = 0, rounds = 0, repaired = false;
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    rounds = round;
    const res = await chat(messages, toolDefinitions, env);
    if (!res.ok) return fallbackResponse({ agentError: res.error });
    lastContent = res.content;
    if (res.content && res.content.trim()) plan.push({ round, thought: humanizePlanThought(res.content, round) });
    if (res.toolCalls && res.toolCalls.length) {
      messages.push({ role: "assistant", content: res.content || "", tool_calls: res.toolCalls.map((tc) => ({ id: tc.id, type: "function", function: { name: tc.name, arguments: JSON.stringify(tc.args) } })) });
      for (const call of res.toolCalls) {
        toolCalls++;
        const exec = await execute(call.name, call.args);
        steps.push({ tool: call.name, args: call.args, summary: exec.summary, ok: exec.ok });
        if (call.name === "get_weather_forecast" && exec.ok) {
          wx = { ok: true, data: exec.data, summary: (exec.data.days || []).map((x) => `${x.date.slice(5)} ${x.weather} ${x.tempMin}~${x.tempMax}\u2103 \u964D\u6C34${x.rainProb}% \u4E91\u91CF${x.cloudCover}%`).join("\uFF1B") };
        }
        if (call.name === "search_attractions" && Array.isArray(exec.data.attractions)) {
          for (const a of exec.data.attractions) {
            if (a.lng && a.lat && !seenPoi.has(a.name)) {
              seenPoi.add(a.name);
              pois.push({ name: a.name, lng: a.lng, lat: a.lat, panoUrl: a.panoUrl || "", img: a.img || "", category: a.category, bestTime: a.bestTime, tags: a.tags, desc: a.desc, tip: a.tip });
            }
          }
        }
        if (call.name === "list_foods" && Array.isArray(exec.data.foods)) foods = exec.data.foods;
        if (call.name === "list_lodgings" && Array.isArray(exec.data.lodgings)) lodgings = exec.data.lodgings;
        if (call.name === "get_transport" && Array.isArray(exec.data.transport)) transports = exec.data.transport;
        messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(exec.data).slice(0, 4e3) });
      }
      continue;
    }
    const payload = extractPayload(res.content);
    if (!payload) break;
    const v = validateItinerary(payload, userInput, DB.attractions);
    if (!v.ok && !repaired) {
      repaired = true;
      messages.push({ role: "assistant", content: res.content || "" });
      messages.push({ role: "user", content: `\u3010\u7CFB\u7EDF\u6821\u9A8C\u672A\u901A\u8FC7\u3011
${v.issues.filter((i) => i.level === "error").map((i) => `- ${i.msg}`).join("\n")}
\u8BF7\u4FEE\u6B63\u540E\u53EA\u8F93\u51FA\u6700\u7EC8 JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002` });
      continue;
    }
    finalPayload = payload;
    validation = v;
    break;
  }
  if (!finalPayload) {
    const fallback = fallbackPlan(userInput, profile);
    fallback.summary = lastContent || fallback.summary;
    const before = validateItinerary(fallback, userInput, DB.attractions);
    const repairResult2 = repairItinerary(fallback, userInput, DB.attractions, before);
    return finish({ mode: "llm", plan, steps, answer: fallback.summary, ...repairResult2.payload, validation: repairResult2.validation, selfRepair: repairResult2.selfRepair, weather: wx, meta: { rounds, toolCalls } });
  }
  const repairResult = repairItinerary(finalPayload, userInput, DB.attractions, validation);
  finalPayload = repairResult.payload;
  validation = repairResult.validation;
  return finish({
    mode: "llm",
    plan,
    steps,
    answer: finalPayload.summary || lastContent,
    ...finalPayload,
    validation,
    selfRepair: repairResult.selfRepair,
    weather: wx,
    meta: { rounds, toolCalls },
    pois: pois.length ? pois : finalPayload.pois || [],
    foods: foods.length ? foods : finalPayload.foods || [],
    lodgings: lodgings.length ? lodgings : finalPayload.lodgings || [],
    transports: transports.length ? transports : finalPayload.transports || []
  });
}
__name(runAgent, "runAgent");
__name2(runAgent, "runAgent");
__name22(runAgent, "runAgent");
__name222(runAgent, "runAgent");
__name2222(runAgent, "runAgent");
var RATE_WINDOW = 5 * 60 * 1e3;
var RATE_MAX = 30;
var RATE_BUCKETS = /* @__PURE__ */ new Map();
function rateLimit(ip) {
  const now = Date.now();
  const bucket = RATE_BUCKETS.get(ip);
  if (!bucket || now > bucket.resetAt) {
    RATE_BUCKETS.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return { ok: true };
  }
  bucket.count++;
  if (bucket.count > RATE_MAX) return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1e3) };
  return { ok: true };
}
__name(rateLimit, "rateLimit");
__name2(rateLimit, "rateLimit");
__name22(rateLimit, "rateLimit");
__name222(rateLimit, "rateLimit");
__name2222(rateLimit, "rateLimit");
async function handleAgent(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const limit = rateLimit(ip);
  if (!limit.ok) return json({ error: `\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7 ${limit.retryAfter} \u79D2\u540E\u518D\u8BD5` }, 429);
  try {
    const raw = await request.text();
    if (raw.length > 256 * 1024) return json({ error: "\u8BF7\u6C42\u4F53\u8FC7\u5927" }, 413);
    const { message, sessionId, history, profile, prefs } = JSON.parse(raw || "{}");
    if (!message || typeof message !== "string" || !message.trim()) return json({ error: "message \u4E0D\u80FD\u4E3A\u7A7A" }, 400);
    if (message.length > 1e3) return json({ error: "\u9700\u6C42\u63CF\u8FF0\u8BF7\u63A7\u5236\u5728 1000 \u5B57\u4EE5\u5185" }, 400);
    const result = await runAgent(message.trim(), env, { sessionId, history, profile, prefs });
    return json(result);
  } catch (err) {
    return json({ error: err.message }, 500);
  }
}
__name(handleAgent, "handleAgent");
__name2(handleAgent, "handleAgent");
__name22(handleAgent, "handleAgent");
__name222(handleAgent, "handleAgent");
__name2222(handleAgent, "handleAgent");
async function handleIcs(request) {
  try {
    const raw = await request.text();
    const body = JSON.parse(raw || "{}");
    if (!Array.isArray(body.itinerary) || !body.itinerary.length) return json({ error: "itinerary \u4E0D\u80FD\u4E3A\u7A7A" }, 400);
    const ics = buildICS({
      title: body.title,
      startDate: body.startDate,
      itinerary: body.itinerary,
      tips: Array.isArray(body.tips) ? body.tips.slice(0, 20) : []
    });
    return new Response(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="quequ-itinerary.ics"',
        ...CORS_HEADERS
      }
    });
  } catch (err) {
    return json({ error: err.message }, 500);
  }
}
__name(handleIcs, "handleIcs");
__name2(handleIcs, "handleIcs");
__name22(handleIcs, "handleIcs");
__name222(handleIcs, "handleIcs");
__name2222(handleIcs, "handleIcs");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
    if (request.method === "POST" && url.pathname === "/api/agent") return handleAgent(request, env);
    if (request.method === "POST" && url.pathname === "/api/itinerary/ics") return handleIcs(request);
    if (request.method === "GET") {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response("\u9759\u6001\u8D44\u6E90\u5C1A\u672A\u6302\u8F7D\u5230\u8FD0\u884C\u65F6", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
  }
};
var CACHE = /* @__PURE__ */ new Map();
var CACHE_TTL = 10 * 60 * 1e3;
var clamp = /* @__PURE__ */ __name22((n, min = 0, max = 100) => Math.max(min, Math.min(max, n)), "clamp");
var num = /* @__PURE__ */ __name22((v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback, "num");
function timeToMinutes(text) {
  const m = String(text || "").match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
}
__name(timeToMinutes, "timeToMinutes");
__name2(timeToMinutes, "timeToMinutes");
__name22(timeToMinutes, "timeToMinutes");
function minutesToTime(minutes) {
  const v = (Math.round(minutes) % 1440 + 1440) % 1440;
  return String(Math.floor(v / 60)).padStart(2, "0") + ":" + String(v % 60).padStart(2, "0");
}
__name(minutesToTime, "minutesToTime");
__name2(minutesToTime, "minutesToTime");
__name22(minutesToTime, "minutesToTime");
function addMinutes(text, delta) {
  return minutesToTime(timeToMinutes(text) + delta);
}
__name(addMinutes, "addMinutes");
__name2(addMinutes, "addMinutes");
__name22(addMinutes, "addMinutes");
function slotsForSpot(spot) {
  const text = [spot.name, spot.bestTime, (spot.tags || []).join(" ")].join(" ");
  const slots = [];
  if (/日出|清晨|云海/.test(text)) slots.push("sunrise");
  if (/日落|傍晚|夕阳/.test(text)) slots.push("sunset");
  if (!slots.length) slots.push("day");
  return slots;
}
__name(slotsForSpot, "slotsForSpot");
__name2(slotsForSpot, "slotsForSpot");
__name22(slotsForSpot, "slotsForSpot");
function slotLabel(slot) {
  return { sunrise: "\u65E5\u51FA\u8FFD\u5149", sunset: "\u65E5\u843D\u8FFD\u5149", day: "\u65E5\u95F4\u6162\u6E38" }[slot] || "\u6237\u5916\u89C2\u666F";
}
__name(slotLabel, "slotLabel");
__name2(slotLabel, "slotLabel");
__name22(slotLabel, "slotLabel");
function windowTimes(slot, date, sunrise, sunset) {
  if (slot === "sunrise") return { start: addMinutes(sunrise, -30), end: addMinutes(sunrise, 60), sample: sunrise };
  if (slot === "sunset") return { start: addMinutes(sunset, -60), end: addMinutes(sunset, 30), sample: sunset };
  return { start: "09:00", end: "11:00", sample: date + "T09:00" };
}
__name(windowTimes, "windowTimes");
__name2(windowTimes, "windowTimes");
__name22(windowTimes, "windowTimes");
function sampleHour(forecast, date, sample) {
  const h = forecast.hourly || {};
  const times = h.time || [];
  const raw = String(sample || "");
  const hh = raw.includes("T") ? raw.slice(0, 13) + ":00" : date + "T" + raw.slice(0, 2) + ":00";
  let index = times.indexOf(hh);
  if (index < 0) index = times.findIndex((t) => t.startsWith(date));
  if (index < 0) return null;
  return {
    rain: clamp(num(h.precipitation_probability?.[index], 0)),
    precipitation: Math.max(0, num(h.precipitation?.[index], 0)),
    cloud: clamp(num(h.cloud_cover?.[index], 50)),
    cloudLow: clamp(num(h.cloud_cover_low?.[index], 0)),
    cloudMid: clamp(num(h.cloud_cover_mid?.[index], 0)),
    cloudHigh: clamp(num(h.cloud_cover_high?.[index], 0)),
    humidity: clamp(num(h.relative_humidity_2m?.[index], 70)),
    visibility: Math.max(0, num(h.visibility?.[index], 12e3)),
    wind: Math.max(0, num(h.wind_speed_10m?.[index], 8)),
    temp: num(h.temperature_2m?.[index], 18),
    weatherCode: num(h.weather_code?.[index], 0)
  };
}
__name(sampleHour, "sampleHour");
__name2(sampleHour, "sampleHour");
__name22(sampleHour, "sampleHour");
function cloudSeaIndex(m) {
  if (!m) return 0;
  const humidity = clamp((m.humidity - 65) * 2.4, 0, 42);
  const lowCloud = m.cloudLow >= 35 && m.cloudLow <= 88 ? 28 : m.cloudLow > 88 ? 12 : m.cloudLow * 0.45;
  const calm = m.wind <= 12 ? 20 : m.wind <= 22 ? 12 : 2;
  const wet = m.precipitation > 0 && m.precipitation < 2 ? 10 : m.rain >= 70 ? 3 : 6;
  return Math.round(clamp(humidity + lowCloud + calm + wet));
}
__name(cloudSeaIndex, "cloudSeaIndex");
__name2(cloudSeaIndex, "cloudSeaIndex");
__name22(cloudSeaIndex, "cloudSeaIndex");
function scoreWindow(spot, slot, metrics, dayIndex = 0) {
  if (!metrics) return null;
  const golden = slot !== "day";
  const light = golden ? 30 : 15;
  const midHigh = Math.round((metrics.cloudMid + metrics.cloudHigh) / 2);
  let sky;
  if (golden) {
    sky = 25 - Math.abs(midHigh - 45) * 0.32;
    if (metrics.cloudLow > 82) sky -= 10;
    if (metrics.cloud < 5) sky -= 4;
  } else {
    sky = 25 - Math.abs(metrics.cloud - 45) * 0.22;
    if (metrics.cloudLow > 90) sky -= 5;
  }
  sky = clamp(sky, 0, 25);
  const rain = clamp(20 * (1 - metrics.rain / 100) - Math.min(metrics.precipitation, 5) * 2.5, 0, 20);
  const visibility = clamp(metrics.visibility / 2e4 * 15, 0, 15);
  const windScore = metrics.wind <= 12 ? 5 : metrics.wind <= 24 ? 3 : metrics.wind <= 36 ? 1 : 0;
  const tempScore = metrics.temp >= 8 && metrics.temp <= 28 ? 5 : metrics.temp >= 2 && metrics.temp <= 33 ? 3 : 1;
  const score = Math.round(clamp(light + sky + rain + visibility + windScore + tempScore));
  const sea = slot === "sunrise" ? cloudSeaIndex(metrics) : null;
  const grade = score >= 82 ? "\u6781\u4F73" : score >= 70 ? "\u63A8\u8350" : score >= 58 ? "\u53EF\u5C1D\u8BD5" : "\u4E0D\u5EFA\u8BAE";
  const confidenceValue = clamp(0.9 - dayIndex * 0.12 - (metrics.visibility ? 0 : 0.05), 0.5, 0.92);
  const reasons = [];
  reasons.push(golden ? slot === "sunrise" ? "\u65E5\u51FA\u524D\u540E 90 \u5206\u949F\u67D4\u548C\u5149\u7EBF" : "\u65E5\u843D\u524D\u540E 90 \u5206\u949F\u6696\u8272\u5149\u7EBF" : "\u4E0A\u5348\u5149\u7EBF\u4E0E\u6E38\u89C8\u4F53\u611F\u8F83\u5747\u8861");
  reasons.push(`\u964D\u6C34\u6982\u7387 ${Math.round(metrics.rain)}% \xB7 \u80FD\u89C1\u5EA6 ${(metrics.visibility / 1e3).toFixed(1)}km`);
  if (golden) reasons.push(`\u4E2D\u9AD8\u4E91 ${midHigh}% \xB7 ${midHigh >= 20 && midHigh <= 70 ? "\u4E91\u971E\u6761\u4EF6\u8F83\u597D" : midHigh < 20 ? "\u5929\u7A7A\u504F\u6674" : "\u4E91\u5C42\u504F\u539A"}`);
  if (sea !== null) reasons.push(`\u4E91\u6D77\u6761\u4EF6\u6307\u6570 ${sea}/100`);
  const risks = [];
  if (metrics.rain >= 50 || metrics.precipitation >= 1) risks.push("\u964D\u96E8\u98CE\u9669");
  if (metrics.cloudLow >= 82) risks.push("\u4F4E\u4E91\u53EF\u80FD\u906E\u6321");
  if (metrics.visibility < 5e3) risks.push("\u80FD\u89C1\u5EA6\u504F\u4F4E");
  if (metrics.wind > 30) risks.push("\u5C71\u9876\u98CE\u5927");
  return {
    score,
    grade,
    reasons: reasons.slice(0, 4),
    risks,
    cloudSea: sea,
    confidence: Math.round(confidenceValue * 100),
    confidenceLabel: confidenceValue >= 0.82 ? "\u8F83\u9AD8" : confidenceValue >= 0.68 ? "\u4E2D\u7B49" : "\u53C2\u8003",
    metrics: {
      rain: Math.round(metrics.rain),
      visibilityKm: Number((metrics.visibility / 1e3).toFixed(1)),
      cloud: Math.round(metrics.cloud),
      cloudLow: Math.round(metrics.cloudLow),
      midHighCloud: midHigh,
      wind: Math.round(metrics.wind),
      temp: Math.round(metrics.temp)
    }
  };
}
__name(scoreWindow, "scoreWindow");
__name2(scoreWindow, "scoreWindow");
__name22(scoreWindow, "scoreWindow");
function isRainFriendly(spot) {
  const text = [spot.name, spot.kind, spot.bestTime, (spot.tags || []).join(" ")].join(" ");
  return /古村|溶洞|美食|农家|文化|博物馆|室内/.test(text);
}
__name(isRainFriendly, "isRainFriendly");
__name2(isRainFriendly, "isRainFriendly");
__name22(isRainFriendly, "isRainFriendly");
function rainFallback(primary, pois) {
  if (isRainFriendly(primary.spot)) return null;
  const candidate = pois.find((p) => p.id !== primary.spot.id && isRainFriendly(p));
  if (candidate) return { name: candidate.name, reason: "\u8F6C\u4E3A\u53E4\u6751 / \u6EB6\u6D1E\u7B49\u4F4E\u66B4\u9732\u573A\u666F\uFF0C\u51CF\u5C11\u5C71\u9876\u7B49\u5F85\uFF0C\u5F85\u96E8\u52BF\u51CF\u5F31\u518D\u4E0A\u5C71\u3002" };
  return { name: "\u53E4\u6751\u6162\u6E38 + \u519C\u5BB6\u7528\u9910", reason: "\u5148\u6682\u505C\u5C71\u9876\u8FFD\u5149\uFF0C\u4EE5\u5BA4\u5185\u548C\u6751\u843D\u4F53\u9A8C\u4E3A\u4E3B\uFF1B\u662F\u5426\u5F00\u653E\u4EE5\u666F\u533A\u5F53\u65E5\u516C\u544A\u4E3A\u51C6\u3002" };
}
__name(rainFallback, "rainFallback");
__name2(rainFallback, "rainFallback");
__name22(rainFallback, "rainFallback");
function rankPhotoWindows(pois, forecast) {
  const valid = (pois || []).filter((p) => typeof p.lng === "number" && typeof p.lat === "number");
  const daily = forecast?.daily;
  if (!valid.length || !daily?.time?.length || !forecast?.hourly?.time?.length) return null;
  const windows = [];
  daily.time.forEach((date, dayIndex) => {
    const sunrise = daily.sunrise?.[dayIndex] || date + "T06:45";
    const sunset = daily.sunset?.[dayIndex] || date + "T17:45";
    valid.forEach((spot) => {
      slotsForSpot(spot).forEach((slot) => {
        const times = windowTimes(slot, date, sunrise, sunset);
        const metrics = sampleHour(forecast, date, times.sample);
        const scored = scoreWindow(spot, slot, metrics, dayIndex);
        if (!scored) return;
        windows.push({
          dayIndex,
          day: dayIndex + 1,
          date,
          spot,
          spotId: spot.id,
          spotName: String(spot.name || "").replace("\u89C2\u666F\u53F0", ""),
          slot,
          slotLabel: slotLabel(slot),
          start: times.start,
          end: times.end,
          sunrise: sunrise.slice(11, 16),
          sunset: sunset.slice(11, 16),
          ...scored
        });
      });
    });
  });
  if (!windows.length) return null;
  const bestByDay = daily.time.map((date, dayIndex) => {
    const candidates = windows.filter((w) => w.dayIndex === dayIndex).sort((a, b) => b.score - a.score);
    if (!candidates.length) return null;
    const best = { ...candidates[0] };
    const better = windows.find((w) => w.spotId === best.spotId && w.slot === best.slot && w.dayIndex !== best.dayIndex && w.score >= best.score + 8);
    if (better) best.betterAlternative = { day: better.day, date: better.date, start: better.start, end: better.end, score: better.score };
    best.fallback = rainFallback(best, valid);
    delete best.spot;
    return best;
  }).filter(Boolean);
  const globalBest = [...windows].sort((a, b) => b.score - a.score)[0];
  const headline = globalBest.score >= 58 ? `\u6700\u503C\u5F97\u8FFD\u5149\uFF1ADay ${globalBest.day} ${globalBest.start}\u2013${globalBest.end} \xB7 ${globalBest.spotName}\uFF08${globalBest.score} \u5206\uFF09` : "\u672A\u6765 72 \u5C0F\u65F6\u6237\u5916\u5149\u7EBF\u504F\u5F31\uFF0C\u5EFA\u8BAE\u964D\u4F4E\u8FFD\u5149\u9884\u671F\u5E76\u4FDD\u7559\u96E8\u5929\u65B9\u6848";
  return {
    ok: true,
    version: "light-1.0",
    scope: "\u672A\u6765 72 \u5C0F\u65F6",
    headline,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    source: "Open-Meteo \u9010\u5C0F\u65F6\u9884\u62A5",
    sourceUrl: "https://open-meteo.com/",
    bestByDay,
    factors: [
      { name: "\u5149\u7EBF\u65F6\u6BB5", weight: 30 },
      { name: "\u4E91\u971E\u6761\u4EF6", weight: 25 },
      { name: "\u964D\u6C34\u6982\u7387", weight: 20 },
      { name: "\u80FD\u89C1\u5EA6", weight: 15 },
      { name: "\u98CE\u4E0E\u4F53\u611F", weight: 10 }
    ],
    disclaimer: "\u51FA\u7247\u6307\u6570\u662F\u6C14\u8C61\u6761\u4EF6\u8BC4\u5206\uFF0C\u4E0D\u4EE3\u8868\u51FA\u7247\u4FDD\u8BC1\uFF1B\u4E91\u6D77\u6307\u6570\u4E3A\u542F\u53D1\u5F0F\u4F30\u8BA1\u3002\u5C71\u533A\u5929\u6C14\u591A\u53D8\uFF0C\u8BF7\u4EE5\u73B0\u573A\u548C\u666F\u533A\u516C\u544A\u4E3A\u51C6\u3002"
  };
}
__name(rankPhotoWindows, "rankPhotoWindows");
__name2(rankPhotoWindows, "rankPhotoWindows");
__name22(rankPhotoWindows, "rankPhotoWindows");
async function getForecast2(pois, fetchImpl) {
  const lng = pois.reduce((s, p) => s + p.lng, 0) / pois.length;
  const lat = pois.reduce((s, p) => s + p.lat, 0) / pois.length;
  const key = lat.toFixed(3) + "," + lng.toFixed(3);
  const cached = CACHE.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.data;
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(5) + "&longitude=" + lng.toFixed(5) + "&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,wind_speed_10m,weather_code&daily=sunrise,sunset&timezone=Asia%2FShanghai&forecast_days=3";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8e3);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, headers: { "User-Agent": "Quequ-Light-Planner/1.0" } });
    if (!response.ok) throw new Error("weather " + response.status);
    const data = await response.json();
    CACHE.set(key, { at: Date.now(), data });
    return data;
  } finally {
    clearTimeout(timer);
  }
}
__name(getForecast2, "getForecast2");
__name2(getForecast2, "getForecast2");
__name22(getForecast2, "getForecast");
async function buildPhotoPlan(pois, options = {}) {
  const valid = (pois || []).filter((p) => typeof p.lng === "number" && typeof p.lat === "number");
  if (!valid.length) return null;
  try {
    const forecast = options.forecast || await getForecast2(valid, options.fetchImpl || fetch);
    return rankPhotoWindows(valid, forecast);
  } catch (error) {
    return { ok: false, error: "\u9010\u5C0F\u65F6\u6C14\u8C61\u670D\u52A1\u6682\u4E0D\u53EF\u7528", detail: String(error?.message || error).slice(0, 100) };
  }
}
__name(buildPhotoPlan, "buildPhotoPlan");
__name2(buildPhotoPlan, "buildPhotoPlan");
__name22(buildPhotoPlan, "buildPhotoPlan");
var FIELDS = [
  ["morning", "\u4E0A\u5348"],
  ["noon", "\u5348\u9910"],
  ["afternoon", "\u4E0B\u5348"],
  ["evening", "\u508D\u665A"],
  ["lodging", "\u4F4F\u5BBF"],
  ["food", "\u7F8E\u98DF"]
];
function isRevisionRequest(text) {
  const value = String(text || "").trim();
  if (!value || /重新规划|重新生成|另做一份|全新行程/.test(value)) return false;
  return /^(把|将|请|帮我)?.*(修改|改一下|改成|改为|调整|换成|换掉|去掉|删除|减少|增加|提前|推迟|轻松一点|慢一点|低一点)|第[一二三四五六123456]天/.test(value);
}
__name(isRevisionRequest, "isRevisionRequest");
__name2(isRevisionRequest, "isRevisionRequest");
__name22(isRevisionRequest, "isRevisionRequest");
function compactItinerary(itinerary) {
  return (Array.isArray(itinerary) ? itinerary : []).slice(0, 5).map((day, index) => {
    const output = { day: String(day?.day || `Day ${index + 1}`).slice(0, 12) };
    const max = itinerary.length > 3 ? 12 : 24;
    FIELDS.forEach(([key]) => {
      const value = String(day?.[key] || "").replace(/\s+/g, " ").trim();
      if (value) output[key] = value.slice(0, max);
    });
    return output;
  });
}
__name(compactItinerary, "compactItinerary");
__name2(compactItinerary, "compactItinerary");
__name22(compactItinerary, "compactItinerary");
function buildRevisionBody(body) {
  if (!isRevisionRequest(body?.message) || !Array.isArray(body?.previousItinerary) || !body.previousItinerary.length) return body;
  const compact = compactItinerary(body.previousItinerary);
  const request = String(body.message).trim().slice(0, 180);
  let message = `\u8BF7\u57FA\u4E8E\u539F\u884C\u7A0B\u505A\u5C40\u90E8\u4FEE\u6539\uFF0C\u4E0D\u8981\u63A8\u5012\u91CD\u6392\u3002\u4FEE\u6539\u8981\u6C42\uFF1A${request}
\u539F\u884C\u7A0B\uFF1A${JSON.stringify(compact)}
\u8981\u6C42\uFF1A\u8FD4\u56DE\u4FEE\u6539\u540E\u7684\u5B8C\u6574\u884C\u7A0B\uFF1B\u672A\u63D0\u53CA\u7684\u5929\u6570\u5C3D\u91CF\u4E0D\u53D8\uFF1B\u6BCF\u5929\u4E0D\u8D85\u8FC73\u4E2A\u70B9\u4F4D\uFF1B\u51CF\u5C11\u70B9\u4F4D\u65F6\u8865\u5165\u4F11\u606F\u6216\u7528\u9910\uFF1B\u4E0D\u5F97\u7F16\u9020\u70B9\u4F4D\u3002`;
  if (message.length > 960) {
    const lean = compact.map((day) => ({
      day: day.day,
      morning: String(day.morning || "").slice(0, 8),
      afternoon: String(day.afternoon || "").slice(0, 8),
      evening: String(day.evening || "").slice(0, 8)
    }));
    message = `\u8BF7\u5C40\u90E8\u4FEE\u6539\u539F\u884C\u7A0B\u3002\u8981\u6C42\uFF1A${request.slice(0, 120)}
\u539F\u884C\u7A0B\uFF1A${JSON.stringify(lean)}
\u8FD4\u56DE\u5B8C\u6574\u884C\u7A0B\uFF1B\u672A\u63D0\u53CA\u7684\u5929\u6570\u4FDD\u6301\u4E0D\u53D8\uFF1B\u4E0D\u5F97\u7F16\u9020\u70B9\u4F4D\u3002`;
  }
  const { previousItinerary, previousPois, ...rest } = body;
  return { ...rest, message };
}
__name(buildRevisionBody, "buildRevisionBody");
__name2(buildRevisionBody, "buildRevisionBody");
__name22(buildRevisionBody, "buildRevisionBody");
function preserveUnmentionedDays(previous, next, request) {
  if (!Array.isArray(previous) || !Array.isArray(next) || previous.length !== next.length) {
    return { itinerary: next, lockedDays: [] };
  }
  const text = String(request || "");
  if (/每天|全部|所有|整个行程|整份行程/.test(text)) return { itinerary: next, lockedDays: [] };
  const targets = /* @__PURE__ */ new Set();
  const chinese = { \u4E00: 1, \u4E8C: 2, \u4E24: 2, \u4E09: 3, \u56DB: 4, \u4E94: 5, \u516D: 6 };
  for (const match of text.matchAll(/第([一二两三四五六123456])天/g)) {
    const token = match[1];
    targets.add(chinese[token] || Number(token));
  }
  if (!targets.size) return { itinerary: next, lockedDays: [] };
  const lockedDays = [];
  const itinerary = next.map((day, index) => {
    const number = index + 1;
    if (!targets.has(number) && previous[index]) {
      lockedDays.push(number);
      return { ...previous[index] };
    }
    return day;
  });
  return { itinerary, lockedDays };
}
__name(preserveUnmentionedDays, "preserveUnmentionedDays");
__name2(preserveUnmentionedDays, "preserveUnmentionedDays");
__name22(preserveUnmentionedDays, "preserveUnmentionedDays");
function dayLabel(day, index) {
  return String(day?.day || `Day ${index + 1}`);
}
__name(dayLabel, "dayLabel");
__name2(dayLabel, "dayLabel");
__name22(dayLabel, "dayLabel");
function diffItineraries(previous, next, request = "") {
  if (!Array.isArray(previous) || !previous.length || !Array.isArray(next) || !next.length) return null;
  const changes = [];
  const unchangedDays = [];
  const changedDayNumbers = /* @__PURE__ */ new Set();
  const max = Math.max(previous.length, next.length);
  for (let i = 0; i < max; i++) {
    const before = previous[i];
    const after = next[i];
    const label = dayLabel(after || before, i);
    if (!before && after) {
      changes.push(`${label}\uFF1A\u65B0\u589E\u4E00\u5929\u5B89\u6392`);
      changedDayNumbers.add(i + 1);
      continue;
    }
    if (before && !after) {
      changes.push(`${label}\uFF1A\u79FB\u9664\u8FD9\u4E00\u5929\uFF0C\u884C\u7A0B\u7F29\u77ED`);
      changedDayNumbers.add(i + 1);
      continue;
    }
    let changed = false;
    FIELDS.forEach(([key, text]) => {
      const a = String(before?.[key] || "").trim();
      const b = String(after?.[key] || "").trim();
      if (a !== b) {
        changed = true;
        if (changes.length < 8) changes.push(`${label} \xB7 ${text}\uFF1A${a || "\u672A\u5B89\u6392"} \u2192 ${b || "\u7559\u7A7A\u4F11\u606F"}`);
      }
    });
    if (changed) changedDayNumbers.add(i + 1);
    else unchangedDays.push(i + 1);
  }
  return {
    isRevision: true,
    request: String(request).slice(0, 180),
    summary: changes.length ? `\u5DF2\u6309\u4F60\u7684\u8981\u6C42\u91CD\u6392 ${changedDayNumbers.size} \u5929\uFF0C\u4FDD\u7559 ${unchangedDays.length} \u5929\u4E0D\u53D8` : "\u65E5\u7A0B\u5B89\u6392\u672A\u53D8\uFF1B\u9884\u7B97\u6216\u8D34\u58EB\u53EF\u80FD\u5DF2\u8C03\u6574",
    changes: changes.slice(0, 8),
    changedDays: [...changedDayNumbers],
    unchangedDays,
    truncated: changes.length > 8
  };
}
__name(diffItineraries, "diffItineraries");
__name2(diffItineraries, "diffItineraries");
__name22(diffItineraries, "diffItineraries");
function jsonResponse(data, source) {
  const headers = new Headers(source?.headers || {});
  headers.set("Content-Type", "application/json; charset=UTF-8");
  return new Response(JSON.stringify(data), { status: source?.status || 200, headers });
}
__name(jsonResponse, "jsonResponse");
__name2(jsonResponse, "jsonResponse");
__name22(jsonResponse, "jsonResponse");
async function fullSpots(request, env) {
  if (!env?.ASSETS?.fetch) return [];
  try {
    const url = new URL("/api/spots", request.url);
    const response = await env.ASSETS.fetch(new Request(url.toString()));
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.spots) ? data.spots : [];
  } catch (_) {
    return [];
  }
}
__name(fullSpots, "fullSpots");
__name2(fullSpots, "fullSpots");
__name22(fullSpots, "fullSpots");
function selectPhotoPois(resultPois, available, message) {
  const selected = [];
  const seen = /* @__PURE__ */ new Set();
  const add = /* @__PURE__ */ __name22((spot) => {
    if (!spot || typeof spot.lng !== "number" || typeof spot.lat !== "number") return;
    const key = spot.id || spot.name;
    if (seen.has(key) || selected.length >= 7) return;
    seen.add(key);
    selected.push(spot);
  }, "add");
  (resultPois || []).forEach(add);
  const wantsLight = /日出|日落|云海|摄影|拍照|出片|追光|观景/.test(message || "");
  if (wantsLight && selected.length < 5) {
    const relevant = available.filter((spot) => {
      const text = [spot.name, spot.bestTime, (spot.tags || []).join(" ")].join(" ");
      return /日出|日落|清晨|傍晚|云海|夕阳/.test(text);
    });
    relevant.forEach(add);
  }
  return selected;
}
__name(selectPhotoPois, "selectPhotoPois");
__name2(selectPhotoPois, "selectPhotoPois");
__name22(selectPhotoPois, "selectPhotoPois");
var agent_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/agent" || request.method !== "POST") {
      return worker_default.fetch(request, env, ctx);
    }
    let body;
    try {
      body = await request.clone().json();
    } catch (_) {
      return worker_default.fetch(request, env, ctx);
    }
    const originalMessage = String(body?.message || "");
    const previous = Array.isArray(body?.previousItinerary) ? body.previousItinerary : null;
    const revisionRequested = !!(previous && isRevisionRequest(originalMessage));
    const upstreamBody = revisionRequested ? buildRevisionBody(body) : body;
    const upstreamRequest = revisionRequested ? new Request(request, { body: JSON.stringify(upstreamBody) }) : request;
    const response = await worker_default.fetch(upstreamRequest, env, ctx);
    if (!response.ok) return response;
    const result = await response.clone().json().catch(() => null);
    if (!result || !Array.isArray(result.itinerary) || !result.itinerary.length) return response;
    if (revisionRequested) {
      result.itinerary = preserveUnmentionedDays(previous, result.itinerary, originalMessage).itinerary;
    }
    const revision = revisionRequested ? diffItineraries(previous, result.itinerary, originalMessage) : null;
    let photoPlan = null;
    try {
      const available = revisionRequested && Array.isArray(body.previousPois) && body.previousPois.length ? body.previousPois : await fullSpots(request, env);
      const pois = selectPhotoPois(result.pois, available, originalMessage);
      photoPlan = await buildPhotoPlan(pois);
    } catch (_) {
      photoPlan = { ok: false, error: "\u8FFD\u5149\u5F15\u64CE\u6682\u4E0D\u53EF\u7528\uFF0C\u5DF2\u4FDD\u7559\u539F\u884C\u7A0B" };
    }
    return jsonResponse({
      ...result,
      ...photoPlan ? { photoPlan } : {},
      ...revision ? { revision } : {},
      meta: {
        ...result.meta || {},
        lightEngine: photoPlan?.ok ? "light-1.0" : "unavailable",
        revision: revisionRequested
      }
    }, response);
  }
};
var clamp2 = /* @__PURE__ */ __name2((n, min, max) => Math.max(min, Math.min(max, n)), "clamp");
function shanghaiNow(input) {
  if (input) {
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) {
      const shifted2 = new Date(parsed.getTime() + 8 * 3600 * 1e3);
      return {
        date: shifted2.toISOString().slice(0, 10),
        time: shifted2.toISOString().slice(11, 16),
        source: "client"
      };
    }
  }
  const shifted = new Date(Date.now() + 8 * 3600 * 1e3);
  return { date: shifted.toISOString().slice(0, 10), time: shifted.toISOString().slice(11, 16), source: "server" };
}
__name(shanghaiNow, "shanghaiNow");
__name2(shanghaiNow, "shanghaiNow");
var toMinutes = /* @__PURE__ */ __name2((text) => {
  const match = String(text || "").match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}, "toMinutes");
var toClock = /* @__PURE__ */ __name2((minutes) => {
  const value = (Math.round(minutes) % 1440 + 1440) % 1440;
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}, "toClock");
function humanGap(minutes) {
  const value = Math.max(0, Math.round(minutes));
  if (value < 60) return `${value} \u5206\u949F`;
  return `${Math.floor(value / 60)} \u5C0F\u65F6 ${value % 60 ? value % 60 + " \u5206" : ""}`.trim();
}
__name(humanGap, "humanGap");
__name2(humanGap, "humanGap");
function findDay(plan, date) {
  const days = plan?.bestByDay || [];
  return days.find((item) => item.date === date) || null;
}
__name(findDay, "findDay");
__name2(findDay, "findDay");
function nextDay(plan, date) {
  return (plan?.bestByDay || []).find((item) => item.date > date) || null;
}
__name(nextDay, "nextDay");
__name2(nextDay, "nextDay");
function windowStatus(window, nowMinutes, travelMinutes) {
  const start = toMinutes(window.start);
  const end = toMinutes(window.end);
  if (start === null || end === null) return { status: "none", leaveBy: null, minutesToLeave: null };
  const leaveBy = start - travelMinutes - 10;
  if (nowMinutes > end) return { status: "passed", leaveBy, minutesToLeave: null };
  if (nowMinutes >= start) return { status: "now", leaveBy, minutesToLeave: 0 };
  if (nowMinutes >= leaveBy) return { status: "prepare", leaveBy, minutesToLeave: 0 };
  return { status: "before", leaveBy, minutesToLeave: leaveBy - nowMinutes };
}
__name(windowStatus, "windowStatus");
__name2(windowStatus, "windowStatus");
function statusText(status, window, leaveBy, minutesToLeave, fallback) {
  const spot = window.spotName || "\u76EE\u6807\u673A\u4F4D";
  const range = `${window.start}\u2013${window.end}`;
  if (status === "now") return `\u73B0\u5728\u5C31\u662F\u9EC4\u91D1\u5149\u7EBF\uFF08${range}\uFF09\uFF0C\u76F4\u63A5\u524D\u5F80 ${spot}\uFF0C\u4F18\u5148\u5360\u673A\u4F4D\u3002`;
  if (status === "prepare") return `\u73B0\u5728\u51FA\u53D1\uFF0C\u9884\u8BA1 ${window.start} \u524D\u5230\u8FBE ${spot}\uFF1B\u5230\u70B9\u5148\u627E\u524D\u666F\uFF0C\u518D\u7B49\u5149\u3002`;
  if (status === "before") return `\u5EFA\u8BAE ${toClock(leaveBy)} \u524D\u51FA\u53D1\uFF0C\u8FD8\u6709 ${humanGap(minutesToLeave)}\uFF1B\u5148\u5B89\u6392\u7528\u9910\u6216\u8FD1\u5904\u6162\u6E38\u3002`;
  if (status === "passed") {
    if (fallback?.name) return `\u4ECA\u65E5\u7A97\u53E3\u5DF2\u8FC7\u3002\u82E5\u4ECD\u60F3\u62CD\uFF0C\u6267\u884C\u96E8\u5929/\u5907\u9009\uFF1A${fallback.name}\uFF1B\u5426\u5219\u4FDD\u7559\u4F53\u529B\uFF0C\u660E\u5929\u518D\u8FFD\u3002`;
    return "\u4ECA\u65E5\u7A97\u53E3\u5DF2\u8FC7\uFF0C\u5EFA\u8BAE\u6536\u5DE5\u7528\u9910\uFF0C\u4FDD\u7559\u4F53\u529B\u7ED9\u660E\u5929\u3002";
  }
  return "\u4ECA\u5929\u6CA1\u6709\u53EF\u7528\u7684\u8FFD\u5149\u7A97\u53E3\uFF0C\u6309\u884C\u7A0B\u6162\u6E38\u5373\u53EF\u3002";
}
__name(statusText, "statusText");
__name2(statusText, "statusText");
function weatherAdvice(window) {
  const m = window?.metrics;
  if (!m) return "";
  const bits = [`\u964D\u6C34 ${m.rain}%`, `\u80FD\u89C1\u5EA6 ${m.visibilityKm}km`, `\u4E91\u91CF ${m.cloud}%`];
  if (m.rain >= 50) bits.push("\u964D\u96E8\u6982\u7387\u504F\u9AD8\uFF0C\u4F18\u5148\u51C6\u5907 B \u6848");
  else if (m.rain <= 15) bits.push("\u964D\u6C34\u98CE\u9669\u4F4E\uFF0C\u503C\u5F97\u4E0A\u5C71");
  if (m.visibilityKm < 5) bits.push("\u80FD\u89C1\u5EA6\u504F\u4F4E\uFF0C\u964D\u4F4E\u8FDC\u666F\u9884\u671F");
  return bits.join(" \xB7 ");
}
__name(weatherAdvice, "weatherAdvice");
__name2(weatherAdvice, "weatherAdvice");
function dayTitle(itinerary, index) {
  return String(itinerary?.[index]?.day || `Day ${index + 1}`).slice(0, 20);
}
__name(dayTitle, "dayTitle");
__name2(dayTitle, "dayTitle");
function buildRunbook(body = {}) {
  const plan = body.photoPlan;
  const itinerary = Array.isArray(body.itinerary) ? body.itinerary : [];
  const travelMinutes = clamp2(Number(body.travelMinutes) || 40, 5, 180);
  const now = shanghaiNow(body.now);
  const nowMinutes = toMinutes(now.time);
  const today = findDay(plan, now.date);
  const days = plan?.bestByDay || [];
  const timeline = days.map((item, index) => {
    const status = item.date < now.date ? "past" : item.date > now.date ? "upcoming" : "today";
    return {
      day: item.day,
      date: item.date,
      start: item.start,
      end: item.end,
      score: item.score,
      spot: item.spotName,
      grade: item.grade,
      status,
      label: status === "today" ? "\u4ECA\u5929" : status === "past" ? "\u5DF2\u8FC7" : `Day ${item.day}`
    };
  });
  if (!today) {
    const upcoming = nextDay(plan, now.date);
    return {
      ok: true,
      timezone: "Asia/Shanghai",
      now,
      travelMinutes,
      state: upcoming ? "upcoming" : "none",
      today: null,
      next: upcoming ? {
        day: upcoming.day,
        date: upcoming.date,
        start: upcoming.start,
        end: upcoming.end,
        spot: upcoming.spotName,
        score: upcoming.score,
        advice: `\u4ECA\u5929\u4E0D\u5728\u8FFD\u5149\u8BA1\u5212\u5185\uFF1B\u6700\u8FD1\u7684\u597D\u7A97\u53E3\u662F ${upcoming.date} ${upcoming.start}\u2013${upcoming.end} \xB7 ${upcoming.spotName}\u3002`
      } : null,
      timeline,
      clock: { date: now.date, time: now.time }
    };
  }
  const info = windowStatus(today, nowMinutes, travelMinutes);
  const fallback = today.fallback || null;
  const advice = statusText(info.status, today, info.leaveBy, info.minutesToLeave, fallback);
  const tomorrow = nextDay(plan, now.date);
  const tomorrowLeave = tomorrow ? toMinutes(tomorrow.start) - travelMinutes - 10 : null;
  const minutesToTomorrowLeave = tomorrowLeave === null ? null : 1440 - nowMinutes + tomorrowLeave;
  const dayIndex = Math.max(0, Number(today.day) - 1);
  return {
    ok: true,
    timezone: "Asia/Shanghai",
    now,
    travelMinutes,
    state: info.status,
    clock: { date: now.date, time: now.time, minutes: nowMinutes },
    today: {
      day: today.day,
      date: today.date,
      title: dayTitle(itinerary, dayIndex),
      window: {
        start: today.start,
        end: today.end,
        score: today.score,
        grade: today.grade,
        spot: today.spotName,
        slot: today.slotLabel,
        confidence: today.confidenceLabel
      },
      status: info.status,
      leaveBy: info.leaveBy === null ? null : toClock(info.leaveBy),
      minutesToLeave: info.minutesToLeave,
      countdown: info.status === "before" ? `\u8DDD\u5EFA\u8BAE\u51FA\u53D1 ${humanGap(info.minutesToLeave)}` : info.status === "now" ? "\u9EC4\u91D1\u7A97\u53E3\u8FDB\u884C\u4E2D" : info.status === "prepare" ? "\u73B0\u5728\u5C31\u8BE5\u51FA\u53D1" : "\u4ECA\u65E5\u7A97\u53E3\u5DF2\u8FC7",
      advice,
      weather: weatherAdvice(today),
      risks: today.risks || [],
      fallback,
      tomorrow: tomorrow ? {
        date: tomorrow.date,
        start: tomorrow.start,
        end: tomorrow.end,
        spot: tomorrow.spotName,
        score: tomorrow.score,
        leaveBy: tomorrowLeave === null ? null : toClock(tomorrowLeave),
        countdown: minutesToTomorrowLeave === null ? null : `\u8DDD\u660E\u5929\u51FA\u53D1 ${humanGap(minutesToTomorrowLeave)}`,
        note: `\u660E\u5929 ${tomorrow.start}\u2013${tomorrow.end} \xB7 ${tomorrow.spotName}\uFF08${tomorrow.score} \u5206\uFF09`
      } : null
    },
    timeline,
    actions: [
      { key: "navigate", label: `\u5BFC\u822A\u5230${today.spotName}` },
      { key: "refresh", label: "\u5237\u65B0\u72B6\u6001" },
      { key: "fallback", label: "\u67E5\u770B\u96E8\u5929 B \u6848" }
    ],
    disclaimer: "\u6267\u884C\u65F6\u95F4\u6309\u5C71\u8DEF\u9884\u7559\u4F30\u7B97\uFF0C\u51FA\u53D1\u524D\u8BF7\u4EE5\u5B9E\u65F6\u8DEF\u51B5\u548C\u666F\u533A\u516C\u544A\u4E3A\u51C6\u3002"
  };
}
__name(buildRunbook, "buildRunbook");
__name2(buildRunbook, "buildRunbook");
var json2 = /* @__PURE__ */ __name2((data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=UTF-8" }
}), "json");
var agent_default2 = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/runbook") {
      if (request.method === "GET") return json2({ ok: true, service: "runbook", usage: "POST { itinerary, photoPlan, travelMinutes, now }" });
      if (request.method !== "POST") return json2({ error: "method not allowed" }, 405);
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return json2({ error: "invalid json" }, 400);
      }
      try {
        return json2(buildRunbook(body));
      } catch (error) {
        return json2({ ok: false, error: "runbook failed", detail: String(error?.message || error).slice(0, 120) }, 500);
      }
    }
    return agent_default.fetch(request, env, ctx);
  }
};
export {
  agent_default2 as default
};
//# sourceMappingURL=agent.js.map
