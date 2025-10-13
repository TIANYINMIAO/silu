(function(w, doc) {
        w.FTFont = function(cfg) {
            var _self = this;
            this.emptyFn = function() {}
            ;
            var ftFontVer = {
                "default": "https://cdn1.foundertype.com/webfont/js/ftfont-main.js?v=1.1.0",
                "jqplus": "https://cdn1.foundertype.com/webfont/js/ftfont-main.js?v=1.1.0"
            };
            var ver = !(typeof $ == "undefined") ? "jqplus" : "default";
            this.mainObj = null;
            this.res = [];
            _self.mainInit = function() {
                _self.mainObj = new w.FTFont.fontManager(cfg)
            }
            ;
            cfg && cfg.events && cfg.events.beforeLoad && cfg.events.beforeLoad();
            w.FTFont.loadScript(ftFontVer[ver], false, "async", 0, _self.mainInit, _self.emptyFn)
        }
        ;
        w.FTFont.prototype = {
            initFonts: function(param) {
                return this.mainObj.initFonts(param)
            },
            setEvent: function(param) {
                return this.mainObj.setEvent(param)
            },
            setFonts: function(param) {
                return this.mainObj.setFont(param)
            }
        };
        w.FTFont.emptyFn = function() {}
        ;
        w.FTFont.loadScript = function(url, type, async, timeout, callback, onerror) {
            callback = callback || this.emptyFn;
            onerror = onerror || this.emptyFn;
            async = async || "async";
            var tag = doc.createElement("script");
            var l = doc.getElementsByTagName("script")[0];
            var k, m = !1;
            var clearTag = function() {
                tag.src = "";
                tag.parentNode.removeChild(tag);
                tag = tag.onerror = tag.onload = tag.onreadystatechange = null
            };
            timeout && (k = setTimeout(function() {
                clearTag();
                onerror()
            }, timeout));
            tag.type = type || "text/javascript";
            tag.async = async;
            tag.onload = tag.onreadystatechange = function(b, a) {
                m || tag.readyState && !/loaded|complete/.test(tag.readyState) || (m = !0,
                timeout && clearTimeout(k),
                    clearTag(),
                type || callback())
            }
            ;
            tag.onerror = function(a, b, c) {
                timeout && clearTimeout(k);
                clearTag();
                onerror();
                return !0
            }
            ;
            tag.src = url;
            l.parentNode.insertBefore(tag, l)
        }
        ;
        w.FTFont.extend = function(o, n, override) {
            for (var p in n) {
                if (n.hasOwnProperty(p) && (!o.hasOwnProperty(p) || override)) {
                    o[p] = n[p]
                }
            }
        }
    }
)(window, window.document);
