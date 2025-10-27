// Lightweight DOMMatrix polyfill for Node.js runtime used by pdf-parse/pdfjs
// This file is plain JavaScript to avoid TypeScript linting/type issues.
(function () {
    if (typeof globalThis.DOMMatrix !== 'undefined') return;

    globalThis.DOMMatrix = class {
        static fromFloat32Array(arr) {
            try { return new globalThis.DOMMatrix(Array.from(arr)); } catch { return new globalThis.DOMMatrix(); }
        }
        static fromFloat64Array(arr) {
            try { return new globalThis.DOMMatrix(Array.from(arr)); } catch { return new globalThis.DOMMatrix(); }
        }
        static fromMatrix(other) {
            try { return new globalThis.DOMMatrix(other); } catch { return new globalThis.DOMMatrix(); }
        }
        constructor(init) {
            var vals = [1, 0, 0, 1, 0, 0];
            if (typeof init === 'string') {
                var m = init.match(/matrix\((.+)\)/);
                if (m) vals = m[1].split(',').map(function (s) { return parseFloat(s.trim()); });
            } else if (Array.isArray(init)) {
                vals = init.map(function (n) { return Number(n); });
            } else if (init && typeof init === 'object') {
                vals[0] = Number(init.a ?? vals[0]);
                vals[1] = Number(init.b ?? vals[1]);
                vals[2] = Number(init.c ?? vals[2]);
                vals[3] = Number(init.d ?? vals[3]);
                vals[4] = Number(init.e ?? vals[4]);
                vals[5] = Number(init.f ?? vals[5]);
            }
            this._m = vals;
        }
        transformPoint(pt) {
            var m = this._m;
            var x = (pt.x ?? pt[0] ?? 0) * m[0] + (pt.y ?? pt[1] ?? 0) * m[2] + m[4];
            var y = (pt.x ?? pt[0] ?? 0) * m[1] + (pt.y ?? pt[1] ?? 0) * m[3] + m[5];
            return { x: x, y: y };
        }
        get a() { return this._m[0]; }
        get b() { return this._m[1]; }
        get c() { return this._m[2]; }
        get d() { return this._m[3]; }
        get e() { return this._m[4]; }
        get f() { return this._m[5]; }
    };
})();
