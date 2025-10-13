var mini = (function() {
        var snack = /(?:[\w\-\\.#]+)+(?:\[\w+?=([\'"])?(?:\\\1|.)+?\1\])?|\*|>/ig
            , exprClassName = /^(?:[\w\-_]+)?\.([\w\-_]+)/
            , exprId = /^(?:[\w\-_]+)?#([\w\-_]+)/
            , exprNodeName = /^([\w\*\-_]+)/
            , na = [null, null];
        function _find(selector, context) {
            context = context || document;
            var simple = /^[\w\-_#]+$/.test(selector);
            if (!simple && context.querySelectorAll) {
                return realArray(context.querySelectorAll(selector))
            }
            if (selector.indexOf(",") > -1) {
                var split = selector.split(/,/g)
                    , ret = []
                    , sIndex = 0
                    , len = split.length;
                for (; sIndex < len; ++sIndex) {
                    ret = ret.concat(_find(split[sIndex], context))
                }
                return unique(ret)
            }
            var parts = selector.match(snack), part = parts.pop(), id = (part.match(exprId) || na)[1], className = !id && (part.match(exprClassName) || na)[1], nodeName = !id && (part.match(exprNodeName) || na)[1], collection;
            if (className && !nodeName && context.getElementsByClassName) {
                collection = realArray(context.getElementsByClassName(className))
            } else {
                collection = !id && realArray(context.getElementsByTagName(nodeName || "*"));
                if (className) {
                    collection = filterByAttr(collection, "className", RegExp("(^|\\s)" + className + "(\\s|$)"))
                }
                if (id) {
                    var byId = context.getElementById(id);
                    return byId ? [byId] : []
                }
            }
            return parts[0] && collection[0] ? filterParents(parts, collection) : collection
        }
        function realArray(c) {
            try {
                return Array.prototype.slice.call(c)
            } catch (e) {
                var ret = []
                    , i = 0
                    , len = c.length;
                for (; i < len; ++i) {
                    ret[i] = c[i]
                }
                return ret
            }
        }
        function filterParents(selectorParts, collection, direct) {
            var parentSelector = selectorParts.pop();
            if (parentSelector === ">") {
                return filterParents(selectorParts, collection, true)
            }
            var ret = [], r = -1, id = (parentSelector.match(exprId) || na)[1], className = !id && (parentSelector.match(exprClassName) || na)[1], nodeName = !id && (parentSelector.match(exprNodeName) || na)[1], cIndex = -1, node, parent, matches;
            nodeName = nodeName && nodeName.toLowerCase();
            while ((node = collection[++cIndex])) {
                parent = node.parentNode;
                do {
                    matches = !nodeName || nodeName === "*" || nodeName === parent.nodeName.toLowerCase();
                    matches = matches && (!id || parent.id === id);
                    matches = matches && (!className || RegExp("(^|\\s)" + className + "(\\s|$)").test(parent.className));
                    if (direct || matches) {
                        break
                    }
                } while ((parent = parent.parentNode));
                if (matches) {
                    ret[++r] = node
                }
            }
            return selectorParts[0] && ret[0] ? filterParents(selectorParts, ret) : ret
        }
        var unique = (function() {
                var uid = +new Date();
                var data = (function() {
                        var n = 1;
                        return function(elem) {
                            var cacheIndex = elem[uid]
                                , nextCacheIndex = n++;
                            if (!cacheIndex) {
                                elem[uid] = nextCacheIndex;
                                return true
                            }
                            return false
                        }
                    }
                )();
                return function(arr) {
                    var length = arr.length, ret = [], r = -1, i = 0, item;
                    for (; i < length; ++i) {
                        item = arr[i];
                        if (data(item)) {
                            ret[++r] = item
                        }
                    }
                    uid += 1;
                    return ret
                }
            }
        )();
        function filterByAttr(collection, attr, regex) {
            var i = -1, node, r = -1, ret = [];
            while ((node = collection[++i])) {
                if (regex.test(node[attr])) {
                    ret[++r] = node
                }
            }
            return ret
        }
        return _find
    }
)();
(function(w, d) {
        (function(exports) {
                function Promise() {
                    this._callbacks = []
                }
                Promise.prototype.then = function(func, context) {
                    var p;
                    if (this._isdone) {
                        p = func.apply(context, this.result)
                    } else {
                        p = new Promise();
                        this._callbacks.push(function() {
                            var res = func.apply(context, arguments);
                            if (res && typeof res.then === "function") {
                                res.then(p.done, p)
                            }
                        })
                    }
                    return p
                }
                ;
                Promise.prototype.done = function() {
                    this.result = arguments;
                    this._isdone = true;
                    for (var i = 0; i < this._callbacks.length; i++) {
                        this._callbacks[i].apply(null, arguments)
                    }
                    this._callbacks = []
                }
                ;
                function join(promises) {
                    var p = new Promise();
                    var results = [];
                    if (!promises || !promises.length) {
                        p.done(results);
                        return p
                    }
                    var numdone = 0;
                    var total = promises.length;
                    function notifier(i) {
                        return function() {
                            numdone += 1;
                            results[i] = Array.prototype.slice.call(arguments);
                            if (numdone === total) {
                                p.done(results)
                            }
                        }
                    }
                    for (var i = 0; i < total; i++) {
                        promises[i].then(notifier(i))
                    }
                    return p
                }
                function chain(funcs, args) {
                    var p = new Promise();
                    if (funcs.length === 0) {
                        p.done.apply(p, args)
                    } else {
                        funcs[0].apply(null, args).then(function() {
                            funcs.splice(0, 1);
                            chain(funcs, arguments).then(function() {
                                p.done.apply(p, arguments)
                            })
                        })
                    }
                    return p
                }
                function _encode(data, fontObj) {
                    var payload = "";
                    if (typeof data === "string") {
                        payload = data
                    } else {
                        var e = encodeURIComponent;
                        var params = [];
                        for (var k in data) {
                            if (data.hasOwnProperty(k)) {
                                try {
                                    params.push(e(k) + "=" + e(data[k]))
                                } catch (error) {}
                            }
                        }
                        payload = params.join("&")
                    }
                    return payload
                }
                function new_xhr() {
                    var xhr;
                    if (window.XMLHttpRequest) {
                        xhr = new XMLHttpRequest()
                    } else {
                        if (window.ActiveXObject) {
                            try {
                                xhr = new ActiveXObject("Msxml2.XMLHTTP")
                            } catch (e) {
                                xhr = new ActiveXObject("Microsoft.XMLHTTP")
                            }
                        }
                    }
                    return xhr
                }
                function ajax(method, url, data, headers) {
                    var p = new Promise();
                    var xhr, payload;
                    data = data || {};
                    headers = headers || {};
                    try {
                        xhr = new_xhr()
                    } catch (e) {
                        p.done(promise.ENOXHR, "");
                        return p
                    }
                    payload = _encode(data);
                    if (method === "GET" && payload) {
                        url.indexOf("?") < 0 ? url += "?" + payload : url += "&" + payload;
                        payload = null
                    }
                    xhr.open(method, url);
                    var content_type = "application/x-www-form-urlencoded";
                    for (var h in headers) {
                        if (headers.hasOwnProperty(h)) {
                            if (h.toLowerCase() === "content-type") {
                                content_type = headers[h]
                            } else {
                                xhr.setRequestHeader(h, headers[h])
                            }
                        }
                    }
                    xhr.setRequestHeader("Content-type", content_type);
                    function onTimeout() {
                        xhr.abort();
                        p.done(promise.ETIMEOUT, "", xhr)
                    }
                    var timeout = promise.ajaxTimeout;
                    if (timeout) {
                        var tid = setTimeout(onTimeout, timeout)
                    }
                    xhr.onreadystatechange = function() {
                        if (timeout) {
                            clearTimeout(tid)
                        }
                        if (xhr.readyState === 4) {
                            var err = (!xhr.status || (xhr.status < 200 || xhr.status >= 300) && xhr.status !== 304);
                            p.done(err, xhr.responseText, xhr)
                        }
                    }
                    ;
                    xhr.send(payload);
                    return p
                }
                function _jsonp(url, data, fontObj) {
                    var supportLoad;
                    var onEvent;
                    var timeout = promise.ajaxTimeout;
                    var p = new Promise();
                    var tag = d.createElement("script");
                    var l = d.getElementsByTagName("script")[0];
                    var k, m = !1;
                    var funName = "ftfontCallBack" + Math.floor(Math.random() * 100000);
                    data.callback = funName;
                    var payload = _encode(data, fontObj);
                    url.indexOf("?") < 0 ? url += "?" + payload : url += "&" + payload;
                    tag.loaded = false;
                    var noop = function() {};
                    var isTimeout = false;
                    w[funName] = function(data) {
                        if (data) {
                            p.done(data.success, data)
                        } else {
                            p.done(false, "data is " + data)
                        }
                        tag.loaded = true
                    }
                    ;
                    tag.async = "async";
                    tag.src = url;
                    l.parentNode.insertBefore(tag, l);
                    supportLoad = "onload"in tag;
                    onEvent = supportLoad ? "onload" : "onreadystatechange";
                    tag[onEvent] = function() {
                        if (tag.readyState && tag.readyState != "loaded") {
                            return
                        }
                        if (tag.readyState == "loaded" && !tag.loaded) {
                            tag.onerror();
                            return
                        }
                        clearUp()
                    }
                    ;
                    tag.onerror = function(e) {
                        if (isTimeout) {
                            p.done(false, "The request timeout")
                        } else {
                            p.done(false, "The script " + e.target.src + " is not accessible.")
                        }
                        clearUp()
                    }
                    ;
                    function clearUp() {
                        if (tag && tag.parentNode) {
                            tag.parentNode.removeChild(tag)
                        }
                        tag = tag[onEvent] = tag.onerror = null;
                        w[funName] = noop;
                        if (k) {
                            clearTimeout(k)
                        }
                    }
                    if (timeout) {
                        k = setTimeout(function() {
                            if (tag && !tag.loaded) {
                                isTimeout = true;
                                w[funName] = noop;
                                tag.onerror()
                            }
                        }, timeout)
                    }
                    return p
                }
                function _ajaxer(method) {
                    return function(url, data, headers) {
                        return ajax(method, url, data, headers)
                    }
                }
                var promise = {
                    Promise: Promise,
                    join: join,
                    chain: chain,
                    ajax: ajax,
                    get: _ajaxer("GET"),
                    post: _ajaxer("POST"),
                    put: _ajaxer("PUT"),
                    del: _ajaxer("DELETE"),
                    jsonp: _jsonp,
                    ENOXHR: 1,
                    ETIMEOUT: 2,
                    ajaxTimeout: 10000
                };
                if (typeof define === "function" && define.amd) {
                    define(function() {
                        return promise
                    })
                } else {
                    exports.promise = promise
                }
            }
        )(this);
        if (typeof JSON !== "object") {
            JSON = {}
        }
        (function() {
            var rx_one = /^[\],:{}\s]*$/;
            var rx_two = /\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g;
            var rx_three = /"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g;
            var rx_four = /(?:^|:|,)(?:\s*\[)+/g;
            var rx_escapable = /[\\\"\u0000-\u001f\u007f-\u009f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;
            var rx_dangerous = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g;
            function f(n) {
                return n < 10 ? "0" + n : n
            }
            function this_value() {
                return this.valueOf()
            }
            if (typeof Date.prototype.toJSON !== "function") {
                Date.prototype.toJSON = function() {
                    return isFinite(this.valueOf()) ? this.getUTCFullYear() + "-" + f(this.getUTCMonth() + 1) + "-" + f(this.getUTCDate()) + "T" + f(this.getUTCHours()) + ":" + f(this.getUTCMinutes()) + ":" + f(this.getUTCSeconds()) + "Z" : null
                }
                ;
                Boolean.prototype.toJSON = this_value;
                Number.prototype.toJSON = this_value;
                String.prototype.toJSON = this_value
            }
            var gap;
            var indent;
            var meta;
            var rep;
            function quote(string) {
                rx_escapable.lastIndex = 0;
                return rx_escapable.test(string) ? '"' + string.replace(rx_escapable, function(a) {
                    var c = meta[a];
                    return typeof c === "string" ? c : "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4)
                }) + '"' : '"' + string + '"'
            }
            function str(key, holder) {
                var i;
                var k;
                var v;
                var length;
                var mind = gap;
                var partial;
                var value = holder[key];
                if (value && typeof value === "object" && typeof value.toJSON === "function") {
                    value = value.toJSON(key)
                }
                if (typeof rep === "function") {
                    value = rep.call(holder, key, value)
                }
                switch (typeof value) {
                    case "string":
                        return quote(value);
                    case "number":
                        return isFinite(value) ? String(value) : "null";
                    case "boolean":
                    case "null":
                        return String(value);
                    case "object":
                        if (!value) {
                            return "null"
                        }
                        gap += indent;
                        partial = [];
                        if (Object.prototype.toString.apply(value) === "[object Array]") {
                            length = value.length;
                            for (i = 0; i < length; i += 1) {
                                partial[i] = str(i, value) || "null"
                            }
                            v = partial.length === 0 ? "[]" : gap ? "[\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "]" : "[" + partial.join(",") + "]";
                            gap = mind;
                            return v
                        }
                        if (rep && typeof rep === "object") {
                            length = rep.length;
                            for (i = 0; i < length; i += 1) {
                                if (typeof rep[i] === "string") {
                                    k = rep[i];
                                    v = str(k, value);
                                    if (v) {
                                        partial.push(quote(k) + (gap ? ": " : ":") + v)
                                    }
                                }
                            }
                        } else {
                            for (k in value) {
                                if (Object.prototype.hasOwnProperty.call(value, k)) {
                                    v = str(k, value);
                                    if (v) {
                                        partial.push(quote(k) + (gap ? ": " : ":") + v)
                                    }
                                }
                            }
                        }
                        v = partial.length === 0 ? "{}" : gap ? "{\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "}" : "{" + partial.join(",") + "}";
                        gap = mind;
                        return v
                }
            }
            if (typeof JSON.stringify !== "function") {
                meta = {
                    "\b": "\\b",
                    "\t": "\\t",
                    "\n": "\\n",
                    "\f": "\\f",
                    "\r": "\\r",
                    '"': '\\"',
                    "\\": "\\\\"
                };
                JSON.stringify = function(value, replacer, space) {
                    var i;
                    gap = "";
                    indent = "";
                    if (typeof space === "number") {
                        for (i = 0; i < space; i += 1) {
                            indent += " "
                        }
                    } else {
                        if (typeof space === "string") {
                            indent = space
                        }
                    }
                    rep = replacer;
                    if (replacer && typeof replacer !== "function" && (typeof replacer !== "object" || typeof replacer.length !== "number")) {
                        throw new Error("JSON.stringify")
                    }
                    return str("", {
                        "": value
                    })
                }
            }
            if (typeof JSON.parse !== "function") {
                JSON.parse = function(text, reviver) {
                    var j;
                    function walk(holder, key) {
                        var k;
                        var v;
                        var value = holder[key];
                        if (value && typeof value === "object") {
                            for (k in value) {
                                if (Object.prototype.hasOwnProperty.call(value, k)) {
                                    v = walk(value, k);
                                    if (v !== undefined) {
                                        value[k] = v
                                    } else {
                                        delete value[k]
                                    }
                                }
                            }
                        }
                        return reviver.call(holder, key, value)
                    }
                    text = String(text);
                    rx_dangerous.lastIndex = 0;
                    if (rx_dangerous.test(text)) {
                        text = text.replace(rx_dangerous, function(a) {
                            return "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4)
                        })
                    }
                    if (rx_one.test(text.replace(rx_two, "@").replace(rx_three, "]").replace(rx_four, ""))) {
                        j = eval("(" + text + ")");
                        return (typeof reviver === "function") ? walk({
                            "": j
                        }, "") : j
                    }
                    throw new SyntaxError("JSON.parse")
                }
            }
        }());
        var FTF = w.FTFont;
        var customFilter = null;
        var globalFilterFn = null;
        var countTime = 0;
        var totalStyle = "";
        FTF.totalFontCount = 0;
        FTF.Font = function(config) {
            if (!config || !config.fontName) {
                console.log("create font miss param fontName");
                return false
            }
            config.fontName = config.fontName.replace(/\s+/g, "");
            var def = {};
            def.oneRequestCharCount = 240;
            def.fontName = "deffont";
            def.fontFamily = [];
            def.className = [];
            def.selecters = [];
            def.beforeLoad = function() {}
            ;
            def.loading = function() {}
            ;
            def.loaded = function() {}
            ;
            def.onError = function() {}
            ;
            FTF.extend(def, config, true);
            FTF.extend(this, def, true);
            this.chars = [];
            this.cache = {};
            this.cacheTime = 24 * 60 * 60 * 1000;
            this.getAllChar();
            var charsStr = this.chars.join("");
            charsStr = this.filterChar(charsStr);
            charsStr = this.unique(charsStr);
            charsStr = this.sortByUnicode(charsStr);
            this.chars = charsStr
        }
        ;
        FTF.Font.prototype = {
            setFontName: function(fontName) {
                return this.fontName = fontName
            },
            getFontName: function() {
                return this.fontName
            },
            setFontFamily: function(fontFamily) {
                return this.fontFamily = fontFamily
            },
            getFontFamily: function() {
                return this.fontFamily
            },
            setClassName: function(className) {
                return this.className = className
            },
            getClassName: function() {
                return this.className
            },
            _charCode: function(str) {
                var chars = str || this.chars;
                var chr, hash = 0;
                if (typeof chars == "undefined") {
                    return ""
                }
                var len = chars.length;
                if (len === 0) {
                    return 0
                }
                for (var i = 0; i < len; i++) {
                    chr = chars.charCodeAt(i);
                    hash = ((hash << 5) - hash) + chr;
                    hash |= 0
                }
                return this.getFontName() + (len + "_" + hash).replace("-", "_")
            },
            fireEvent: function(event, obj) {
                if (obj) {
                    return !!this[event] ? this[event].call(this, obj) : false
                } else {
                    return !!this[event] ? this[event].call(this) : false
                }
            },
            getChar: function(dom) {
                var str = "";
                var tabName = dom.tagName.toLowerCase();
                if (tabName === "input" || tabName === "textarea") {
                    str = dom.value ? dom.value : dom.innerHTML
                } else {
                    if (typeof dom.textContent == "string") {
                        str = dom.textContent
                    } else {
                        if (dom.innerText) {
                            str = dom.innerText
                        } else {
                            str = dom.innerContent
                        }
                    }
                }
                return str
            },
            unique: function(str) {
                return str.replace(/(.)(?=.*\1)/g, "")
            },
            sortByUnicode: function(str) {
                return str.split("").sort(function(n, t) {
                    return n.charCodeAt(0) - t.charCodeAt(0)
                }).join("")
            },
            filterChar: function(str) {
                var cmRegFn = customFilter;
                var Fa = /^[\s]+|[\s]+|&nbsp;|\u3000+/gi;
                var Ga = /^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g;
                var ka = "".trim;
                var xa = ka && !ka.call("\ufeff\u00a0") ? function(b) {
                            return null == b ? "" : ka.call(b)
                        }
                        : function(b) {
                            return null == b ? "" : (b + "").replace(Ga, "")
                        }
                ;
                str = str.replace(Fa, "");
                str = xa(str);
                str = str.replace(/\"/g, "");
                var arrMg = ["&amp;", "&lt;", "&gt;", "&", "<", ">"];
                for (var i = 0; i < arrMg.length; i++) {
                    var r = new RegExp(arrMg[i],"ig");
                    str = str.replace(r, "")
                }
                cmRegFn && (str = str.replace(cmRegFn, ""));
                str = globalFilterFn ? (globalFilterFn(str) ? globalFilterFn(str) : str) : str;
                str = this.outFilterFn ? (this.outFilterFn(str) ? this.outFilterFn(str) : str) : str;
                return str
            },
            getAllChar: function() {
                var charsStr = "";
                var fcLen = this.className.length;
                for (var i = 0; i < fcLen; i++) {
                    var els = mini(this.className[i]);
                    for (var j = 0; j < els.length; j++) {
                        var str = this.getChar(els[j]);
                        charsStr += str
                    }
                }
                var ffLen = this.fontFamily.length;
                var tags = d.getElementsByTagName("*");
                var tagsLen = tags.length;
                for (var i = 0; ffLen > 0 && i < tagsLen; i++) {
                    var tag = tags[i];
                    if (tag.nodeType == 1) {
                        var fontFamilyName = tag ? (tag = !!d.body.currentStyle ? tag.currentStyle : w.getComputedStyle(tag, null)) ? tag.fontFamily.replace(/(\'|\")/g, "") || "" : "" : "";
                        for (var j = 0; j < ffLen; j++) {
                            if (fontFamilyName == this.fontFamily[j]) {
                                var str = this.getChar(tags[i]);
                                charsStr += str
                            }
                        }
                    }
                }
                var selectersLen = this.selecters.length;
                for (var i = 0; i < selectersLen; i++) {
                    var els = mini(this.selecters[i]);
                    for (var j = 0; j < els.length; j++) {
                        var str = this.getChar(els[j]);
                        charsStr += str
                    }
                }
                this.chars = charsStr.split("")
            },
            getConversObjList: function() {
                var orcc = this.oneRequestCharCount;
                var chars = this.chars.split("");
                var charCount = chars.length;
                var obj = {
                    p: this.p || "test",
                    ft: this.fontName,
                    cc: charCount,
                    ul: this.userUrl,
                    k: this._charCode() + "_" + new Date().getTime(),
                    oc: this.oneRequestCharCount
                };
                var objs = new Array();
                if (charCount > orcc) {
                    var len = Math.ceil(charCount / orcc);
                    var begin = 0;
                    for (var i = 0; i < len; i++) {
                        var o = {};
                        FTF.extend(o, obj, true);
                        o.ct = chars.splice(0, orcc).join("");
                        objs.push(o);
                        begin += orcc
                    }
                } else {
                    obj.ct = this.chars;
                    objs.push(obj)
                }
                return objs
            },
            getCharsObj: function() {
                var chars = this.chars.split("");
                var charCount = chars.length;
                var obj = {
                    fontname: this.fontName,
                    charsCount: charCount,
                    chars: this.chars
                };
                return obj
            },
            getFontFace: function(url, fontName) {
                var ff = fontName ? [fontName] : this.fontFamily;
                var ffLen = ff.length;
                var str = "";
                for (var i = 0; i < ffLen; i++) {
                    var fn = ff[i];
                    str += ("@font-face {" + "font-family: '{{fontName}}';" + "src: url('{{url}}.eot'); /* IE9 Compat Modes */" + "src: url('{{url}}.eot?#iefix') format('embedded-opentype'), /* IE6-IE8 */" + "url('{{url}}.woff') format('woff'), /* Modern Browsers */" + "url('{{url}}.ttf')  format('truetype'), /* Safari, Android, iOS */" + "url('{{url}}.svg#{{fontName}}') format('svg'); /* Legacy iOS */" + "}").replace(/\{\{fontName\}\}/g, fn).replace(/\{\{url\}\}/g, url)
                }
                return str
            },
            applyFont: function() {
                ++countTime;
                var thisFontStyle = "";
                var _this = this;
                thisFontStyle += this.getFontFace(this.url);
                var ffLen = this.selecters;
                if (ffLen) {
                    thisFontStyle += this.getFontFace(this.url, this.ft)
                }
                var cn = this.getClassName();
                var cnLen = cn.length;
                var str = "";
                for (var i = 0; i < cnLen; i++) {
                    str += ("{{className}}{font-family:{{fontName}};}").replace(/\{\{className\}\}/g, cn[i]).replace(/\{\{fontName\}\}/g, fn)
                }
                str && FTF.css(str);
                FTF.css(thisFontStyle, countTime);
                var ser = this.selecters;
                var sLen = this.selecters.length;
                var ser = this.selecters;
                var sLen = this.selecters.length;
                for (var i = 0; i < sLen; i++) {
                    var doms = mini(ser[i]);
                    var dLen = doms.length;
                    for (var j = 0; j < dLen; j++) {
                        doms[j].style.fontFamily = this.ft
                    }
                }
            },
            setCache: function() {
                var code = this._charCode();
                var timeout = new Date().getTime() + this.cacheTime;
                var c = {
                    "url": this.url,
                    "timeout": timeout,
                    "ft": this.ft
                };
                var nowjson = {};
                nowjson[code] = c;
                this.cache["url" + this.urlMd5] = nowjson;
                this._cacheDrive("set")
            },
            getCache: function(md5url, md5code) {
                this._cacheDrive("get");
                if (this.cache[md5url]) {
                    var fontJson = this.cache[md5url];
                    if (fontJson[md5code]) {
                        var cache = fontJson[md5code];
                        var isTimeOut = cache.timeout && (cache.timeout > new Date().getTime());
                        return isTimeOut ? cache : false
                    } else {
                        return false
                    }
                } else {
                    return false
                }
            },
            _cacheDrive: function(action) {
                var fontCacheKey = "ftfontCache" + this.getFontName();
                if (!window.localStorage || !JSON) {
                    return
                }
                if (action == "get") {
                    var ls = JSON.parse(window.localStorage.getItem(fontCacheKey));
                    this.cache = ls === null ? this.cache : ls
                } else {
                    window.localStorage.setItem(fontCacheKey, JSON.stringify(this.cache))
                }
            }
        };
        FTF.fontManager = function(config) {
            var _this = this;
            var user_url = window.location.href;
            var fonts = config && config.fonts || [];
            var person = config && config.p || "test";
            var fontCount = fonts.length;
            FTF.totalFontCount = fonts.length;
            customFilter = config.filterReg ? config.filterReg : null;
            globalFilterFn = config.globalFilterFn ? config.globalFilterFn : null;
            this.fontObj = [];
            this._apiUrl = "https://wfp.foundertype.com/webfont";
            for (var i = 0; i < fontCount; i++) {
                var fo = new FTF.Font(fonts[i]);
                fo && fo.fontName && this.fontObj.push(fo);
                this.fontObj[i].p = person;
                this.fontObj[i].userUrl = user_url;
                this.fontObj[i].urlMd5 = this.fontObj[i]._charCode(user_url);
                this.fontObj[i].fireEvent("beforeLoad")
            }
            this.events = config && config.events || {};
            this.initFonts()
        }
        ;
        FTF.fontManager.prototype = {
            _fireEvent: function(event) {
                return !!this.events[event] ? this.events[event].call(this) : false
            },
            _getFontByName: function(fontName) {
                var fonts = this.fontObj;
                var fontsLen = fonts.length;
                for (var i = 0; i < fontsLen; i++) {
                    var f = fonts[i];
                    var fn = f.getFontName();
                    if (fontName == fn) {
                        return f
                    }
                }
                return false
            },
            setEvent: function(newEvent) {
                this.events = TFT.extend(this.events, newEvent, true)
            },
            setFonts: function(newFont) {
                if (typeof newFont == "Array") {
                    var nfLen = newFont.length;
                    for (var i = 0; i < nfLen; i++) {
                        fObj = this._getFontByName(newFont[i].fontName);
                        if (fObj) {
                            fObj = new FTF.Font(newFont[i])
                        } else {
                            this.fontObj.push(new FTF.Font(newFont[i]))
                        }
                    }
                } else {
                    fObj = this._getFontByName(newFont.fontName);
                    if (fObj) {
                        fObj = new FTF.Font(newFont)
                    } else {
                        this.fontObj.push(new FTF.Font(newFont))
                    }
                }
            },
            initFonts: function() {
                var _self = this;
                var fontPromises = [];
                _self._fireEvent("loading");
                for (var i = 0; i < this.fontObj.length; i++) {
                    var fontCode = this.fontObj[i]._charCode();
                    var cache = this.fontObj[i].getCache("url" + this.fontObj[i].urlMd5, fontCode);
                    if (!cache) {
                        var lfp = this.loadFont(this.fontObj[i]);
                        fontPromises.push(lfp)
                    } else {
                        var loadedPromoise = new promise.Promise();
                        fontPromises.push(loadedPromoise);
                        this.fontObj[i].url = cache.url;
                        this.fontObj[i].ft = cache.ft;
                        loadedPromoise.done(true, cache)
                    }
                }
                promise.join(fontPromises).then(function(results) {
                    _self._applyFont()
                })
            },
            loadFont: function(fontObj) {
                fontObj.fireEvent("loading");
                var url = this._apiUrl;
                var fontPromise = new promise.Promise();
                var cFont = function(opt) {
                    return promise.jsonp(url, opt, fontObj)
                };
                var promoiseObjs = [];
                var params = fontObj.getConversObjList();
                for (var i = 0; i < params.length; i++) {
                    promoiseObjs.push(cFont(params[i]))
                }
                promise.join(promoiseObjs).then(function(ret) {
                    var retLen = ret.length;
                    var url = false;
                    if (retLen > 0) {
                        for (var i = 0; i < retLen; i++) {
                            var r = ret[i]
                                , nr = r[1];
                            if (!r[0]) {
                                var errmsg = "";
                                fontObj.fireEvent("onError");
                                if (Object.prototype.toString.call(nr) === "[object Object]") {
                                    errmsg = nr.errmsg;
                                    console.log("Error message：" + nr.errmsg)
                                } else {
                                    errmsg = nr;
                                    console.log("Error message：" + nr)
                                }
                                fontPromise.done(false, errmsg)
                            } else {
                                if (nr.url) {
                                    fontObj.url = nr.url;
                                    fontObj.ft = nr.ft;
                                    fontObj.setCache();
                                    fontPromise.done(nr.success, nr.url);
                                    var jsonObj = {
                                        "cssUrl": nr.url,
                                        "ft": nr.ft
                                    };
                                    fontObj.fireEvent("requestCallBack", jsonObj)
                                }
                            }
                        }
                    }
                });
                return fontPromise
            },
            _applyFont: function() {
                var _self = this;
                var charsLen = this.fontObj.length;
                for (var i = 0; i < charsLen; i++) {
                    _self.fontObj[i].applyFont();
                    var jsonObj = {
                        "cssUrl": _self.fontObj[i].url,
                        "ft": _self.fontObj[i].ft
                    };
                    _self.fontObj[i].fireEvent("loaded", jsonObj)
                }
                _self._fireEvent("loaded")
            }
        };
        FTF.css = function(c, index) {
            c = c + " ";
            totalStyle += c;
            if (index == this.totalFontCount) {
                if (totalStyle == "") {
                    return
                }
                var obj = document.getElementById("ft");
                if (obj == undefined) {
                    var t = document.createElement("style");
                    t.setAttribute("type", "text/css");
                    t.setAttribute("id", "ft");
                    document.getElementsByTagName("head")[0].appendChild(t);
                    obj = document.getElementById("ft")
                }
                if (obj.styleSheet) {
                    var csstxt = obj.styleSheet.cssText;
                    csstxt += totalStyle;
                    obj.styleSheet.cssText = csstxt
                } else {
                    if (document.getBoxObjectFor) {
                        var css_html = obj.innerHTML;
                        css_html += totalStyle;
                        obj.innerHTML = css_html
                    } else {
                        obj.appendChild(document.createTextNode(totalStyle))
                    }
                }
            }
        }
    }
)(window, window.document);
