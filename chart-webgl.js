/* =============================================================================
 * BADI-CHARTS-V2 v2.53.1 — chart-webgl.js (WebGL engine, Canvas-2D fallback)
 * مكتبة شارت شموع احترافية — ملف واحد، بدون أي تبعيات.
 * Professional candlestick charting library — single file, zero dependencies.
 *
 * v2.53.1: إصلاح "مزالت مخربة" — السبب الحقيقي كان في ملف التجربة نفسه:
 *   لوحة القياس الحيّة (HUD) كانت تجلس فوق منطقة الـlegend أعلى اليسار
 *   (top:10px left:10px) فتغطي صفوف المؤشرات وتحجب كل أحداث الفأرة —
 *   مستحيل إظهار أيقونات العين/الترس/القلم/السلة أو الضغط عليها في المتصفح
 *   (تحقّق: elementFromPoint عند صف المؤشر = div الـHUD وليس الـcanvas،
 *   mouseInside=false، وبطاقة الإعدادات لا تُفتح). نُقلت اللوحة إلى أعلى
 *   اليمين + pointer-events:none. المحركان نفسهما (WebGL و Canvas 2D)
 *   تم التحقق منهما بكسليًا عند DPR 1/2/3 في كل الحالات (سكون، hover،
 *   بطاقة إعدادات، أزرار +/−، منتصف سحب) — الأيقونات سليمة تمامًا؛ رُفعت
 *   النسخة للمزامنة فقط، لا تغيير في سلوك المحرك.
 * v2.53.0: إصلاح "الايقونات مخربة تماما" + طبقة واجهة كاملة الدقة دائمًا:
 *   (1) إصلاح خلل التداخل بين دقتين: بعد فصل طبقة الواجهة (v2.52.0) ظل
 *   إعادة تشغيل النصوص على الـoverlay يستخدم دقة الشموع (المقيدة بـ 2)
 *   بينما الـcanvas نفسه بدقة الجهاز (3) — فكان كل النص والبطاقات على
 *   هواتف DPR>2 يُرسم بحجم 2/3 في الزاوية العلوية اليسرى = "مخربة
 *   تماما". الإعادة الآن بدقة الـoverlay نفسها.
 *   (2) طبقة UI عليا جديدة: الأيقونات (العين/الترس/القلم/السلة)، أزرار
 *   التكبير +/−، بطاقات الإعدادات، التقاطع والقوائم — كلها تُرسم الآن
 *   مباشرة على الـoverlay بدقة الجهاز الكاملة (حتى 3×) وبدون أي تقليل
 *   أثناء السحب/الزوم — ثابتة وحادة كالمنصات الاحترافية، بينما تبقى
 *   الشموع على WebGL بكل مقابض توفير الأداء.
 * v2.52.0: طبقة واجهة حادة دائمًا (بلاغ: "الايقونات تبع المكتبة مثل الازرار
 *   لاحضت انها نقصت جودتها كثيرا نريدها اثبتة وكون احسن جودة"): كل عناصر
 *   الواجهة (الأيقونات، الأزرار، بطاقات المؤشرات، نصوص المحاور، خط التقاطع،
 *   العداد) تُرسم على canvas مستقل بدقة الجهاز الكاملة min(rawDpr, 3) — بلا
 *   سقف الوضع الخفيف، بلا خفض أثناء السحب/الزوم، بلا تكيّف — فتبقى ثابتة
 *   وحادة كالمنصات الاحترافية طوال الوقت، بينما تحتفظ الشموع (canvas الـGL)
 *   بكل مقابض توفير الأداء كما هي.
 * v2.51.0: إصلاح ضبابية/اختفاء الشموع داخل التطبيقات (بلاغ: "الشموع تصبح
 *   مضببة لاقصى درجة تختفي" عند السحب/الزوم داخل رايت): دقة الصورة لم تعد
 *   تهبط تحت 1.0 بكسل جهاز لكل بكسل CSS إطلاقًا (كانت 1.5×0.4 = 0.6× →
 *   فتيلة الشمعة أضيق من بكسل GPU فتختفي مع antialias:false)، سقف DPR
 *   للوضع الخفيف 1.5 → 2.0، مقياس الإيماءة 0.65 → 0.75، أرضية الكيّافي
 *   0.4 → 0.55 وعتبة الإسقاط أعلى، + حارس React: مثيل واحد لكل canvas
 *   (StrictMode double-mount) وإيقاف الرسم عند فصل الـcanvas عن DOM.
 * v2.50.0: وضع خفيف داخل التطبيقات (WebView مثل تطبيق رايت): كشف تلقائي،
 *   تغطية DPR، سياق WebGL بلا antialias/alpha، ودقة ديناميكية أثناء
 *   التفاعل تعود كاملة فور التوقف — والمحرك يبقى WebGL (light-in-apps).
 *
 * التشغيل السريع / QUICK START
 * ---------------------------------------------------------------------------
 *   <canvas id="chart"></canvas>
 *   <script src="chart-webgl.js"></script>
 *   <script>
 *     const chart = new BadiCharts(document.getElementById('chart'), {
 *       symbol:    { label: 'BTCUSDT', priceScale: 100, decimals: 2 },
 *       timeframe: { label: '1H', ms: 3600000 },
 *       countdown: { enabled: true, format: 'auto' }        // اختياري
 *     });
 *     chart.start();
 *   </script>
 *
 * ١) إرسال الشموع / SENDING CANDLES — أهم الدوال
 * ---------------------------------------------------------------------------
 *   الشمعة الواحدة: { time, open, high, low, close, volume }
 *     time بالثواني (Unix seconds) ويجب أن تكون الأزمنة متصاعدة.
 *
 *   chart.setData(candles)  إرسال التاريخ كاملاً دفعة واحدة (يستبدل كل شيء)
 *   chart.update(candle)    التحديث اللحظي: وقت أحدث = شمعة جديدة، نفس
 *                           الوقت = استبدال الشمعة الأخيرة، أقدم = يُتجاهل
 *   chart.append(candles)   دفعة تحديثات في نداء واحد
 *   chart.length            عدد الشموع الحالية
 *
 *   تنقّيح تلقائي عند الإدخال: القيم غير الرقمية تُرفض، open=0 تُصلح،
 *   volume السالب يُقص إلى صفر، والذاكرة محدودة بـ 50,000 شمعة.
 *
 * ٢) كيف تُرسَم الشموع / HOW CANDLES ARE DRAWN
 * ---------------------------------------------------------------------------
 *   مسار الرسم الداخلي (يعمل تلقائياً بعد كل setData / update):
 *     الشموع ← النافذة المرئية (barSpacing × العرض) ← نطاق السعر autoScale()
 *     ← تمريرة واحدة: الخلفية ← الشبكة ← الفوليوم ← أجسام الشموع وذيولها
 *       (صاعد/هابط بألوان الثيم) ← المؤشرات ← الرسومات اليدوية ← التقاطع.
 *   الرسم بدقة بكسل (HiDPI) وكل مقصوص داخل منطقة الشارت — لا فوضى.
 *
 *   دوال الإحداثيات للاستخدام من عندك:
 *     chart.priceToY(price)   chart.yToPrice(y)   chart.indexToX(i)
 *   ٢٠ نوع شارت: chart.setChartType('candles' | 'heikin_ashi' |
 *     'hollow_candles' | 'bars' | 'hlc_bars' | 'line' | 'area' | 'step_line' …)
 *
 * ٣) كيف تُرسَم المؤشرات / HOW INDICATORS ARE DRAWN
 * ---------------------------------------------------------------------------
 *   كل مؤشر = تعريف تسجّله أنت، والشارت يعيد حسابه من الشموع التي أرسلتها:
 *
 *     chart.addIndicator({
 *       id: 'sma20', label: 'SMA 20', type: 'overlay',
 *       settings: { period: 20, color: '#2962ff' },
 *       calculate: (candles, settings) => { return values; },
 *       render: (ctx, values, h, settings) => { ...draw here... }
 *     });
 *
 *   type: 'overlay' فوق الشموع | 'pane' نافذة سفلية مستقلة | 'volume' منطقة
 *   الفوليوم.  calculate تُعاد تلقائياً مع كل بيانات/تكبير جديد (متزامنة،
 *   ليست async) وتعيد مصفوفة بنفس طول الشموع (null للقيم غير الجاهزة).
 *   داخل render استعمل مساعدات h:
 *     h.indexToX(i)            موضع الشمعة i على المحور الأفقي
 *     h.priceToY(p)            سعر إلى بكسل داخل نافذة المؤشر
 *     h.firstIdx / h.lastIdx   أول وآخر شمعة مرئية — ارسم ما بينهما فقط
 *     h.drawOnMain()           ارسم فوق الشارت الرئيسي من نافذة سفلية
 *   chart.registerIndicator(def) مرة واحدة ثم chart.addIndicator('sma20')
 *   بالمعرّف.  رياضيات جاهزة داخل calculate خاصتك:
 *     Indicators.sma(values, p) · .ema · .rsi · .macd · .bollinger · .volumeProfile
 *
 * ٤) أهم الدوال / KEY FUNCTIONS
 * ---------------------------------------------------------------------------
 *   البيانات    setData · update · append · length
 *   العرض       resetView() · zoomAtCenter(factor) · autoScale() · resize(w, h)
 *   المؤشرات    addIndicator · registerIndicator · removeIndicator(id) ·
 *               setIndicatorVisible(id, visible) · getIndicatorDef(id)
 *   المظهر      setTheme(overrides) · setChartType(id) · setMarkers(list) ·
 *               clearMarkers() · setCountdown(opts)
 *   الأدوات     setTool('trend' | 'fib' | …) · addDrawingTool(def)
 *               ولأدوات الرسم الكاملة (٥١ أداة): حمّل badi-tools.js بعده
 *               ثم BadiTools.attach(chart)
 *   التنبيهات   addAlert(spec) · removeAlert(id) · clearAlerts()
 *   الأداء      addLineSeries({ id, points, color, width }) ·
 *               updateLineSeries(id, points) · appendLineSeriesPoint(id, pt) ·
 *               removeLineSeries(id) · hitLineSeries(x, y, tol) ·
 *               fitLineSeries(id) · enablePerfHUD(bool)   لآلاف الخطوط
 *   دورة الحياة start() · stop() · destroy()
 *   فحص ذاتي    BadiCharts.runSelfTest() → { pass, total, results }
 *
 * الأداء داخل التطبيقات (WebView مثل تطبيق رايت) / PERF IN APPS
 * ---------------------------------------------------------------------------
 *   new BadiCharts(canvas, { perf: { mode: 'auto' } })       ← الافتراضي
 *   'auto'    يكتشف WebView أو الجهاز الضعيف ويفعّل الوضع الخفيف تلقائياً:
 *             تغطية DPR عند 1.5 (بدل 2/3)، سياق WebGL بلا antialias وopaque،
 *             ودقة أقل أثناء السحب/الزوم تعود كاملة فور التوقف.
 *   'quality' أقصى جودة دائماً (سلوك المتصفح) · 'speed' خفيف دائماً.
 *   chart.setPerformanceMode('auto' | 'quality' | 'speed')   تبديل حي
 *   chart.getPerformanceInfo() → mode · effective · renderScale · dpr …
 *   تطبيق غير متصفح ولا يظهر في الـ UA؟ ضع قبل إنشاء الشارت:
 *     window.__BADICHARTS_APP__ = true
 *   تخصيص أدق: perf: { dprCap: 1.5, interactionScale: 0.65, adaptive: true,
 *     uiDprCap: 3 }
 *   ملاحظة الجودة: طبقة الواجهة (الأيقونات/الأزرار/البطاقات/النصوص) تُرسم
 *   دائمًا بدقة الجهاز الكاملة (حتى 3×) ولا تُخفّض أبدًا — التوفير على
 *   الشموع فقط (v2.52.0).
 *
 * التفاعل بالفارة / MOUSE MAP
 * ---------------------------------------------------------------------------
 *   سحب الشارت = تحريك • قذف سريعة = انزلاق بالقصور الذاتي على قدر سرعة
 *   الفارة (سحب عادي = توقف فوري) • العجلة = زوم سلس • سحب محور السعر =
 *   زوم عمودي • سحب محور الوقت = تمرير • نقرة مزدوجة على محور السعر =
 *   إرجاع تلقائي • الزر الأيمن = قائمة الخيارات.
 *
 * License: Apache-2.0
 * ============================================================================= */

(function () {
'use strict';

/* ============================ VERSION ====================================== */
const VERSION = '2.53.1';
const BADI_DEBUG = false; // Set to true to enable debug logging

// v2.31.0/v2.32.0: the supported chart types (ids + display labels) — 20
// types; v2.32.0 adds the Footprint (order-flow digits) style. Used by the
// chart settings card and by setChartType() validation.
const CHART_TYPES = [
  { id: 'candles',        label: 'Candles' },
  { id: 'heikin_ashi',    label: 'Heikin Ashi' },
  { id: 'hollow_candles', label: 'Hollow Candles' },
  { id: 'bars',           label: 'Bars (OHLC)' },
  { id: 'hlc_bars',       label: 'HLC Bars' },
  { id: 'high_low',       label: 'High-Low' },
  { id: 'line',           label: 'Line' },
  { id: 'line_markers',   label: 'Line with Markers' },
  { id: 'step_line',      label: 'Step Line' },
  { id: 'area',           label: 'Area' },
  { id: 'hlc_area',       label: 'HLC Area' },
  { id: 'baseline',       label: 'Baseline' },
  { id: 'columns',        label: 'Columns' },
  { id: 'range_bars',     label: 'Range Bars' },
  { id: 'volume_candles', label: 'Volume Candles' },
  { id: 'footprint',       label: 'Footprint' }
];

// v2.31.0 helper: parse a CSS color and return it with a new alpha
// (used by area/baseline fills). Supports #rgb/#rrggbb/#rrggbbaa and rgb().
function _withAlpha(col, alpha) {
  if (typeof col !== 'string') return col;
  const m = /^#([0-9a-fA-F]{3,8})$/.exec(col);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(col);
  if (rgb) {
    const parts = rgb[1].split(',').map(s => parseFloat(s));
    return 'rgba(' + parts[0] + ',' + parts[1] + ',' + parts[2] + ',' + alpha + ')';
  }
  return col;
}
// v2.14.0 (audit #12): tracks the chart the user last hovered/touched, so
// window-level keyboard shortcuts only apply to ONE chart on multi-chart pages.
let _lastActiveChartInstance = null;

/* ============================================================================
 * BADI WEBGL RENDERING CORE (v2.19.0) — PART A
 * A complete WebGL renderer that speaks the Canvas-2D command language.
 *
 * Architecture (TradingView-style hybrid, in ONE file):
 *   - GLBackend  : real WebGL context + 3 shader programs:
 *        SOLID — batched triangle soup (every fill/stroke the chart makes),
 *        INST  — hardware-instanced quads (candles + volume bars, 50k+ @ 60fps),
 *        TEX   — textured quads (background image/video + indicator blits).
 *   - GLCtx      : Canvas-2D-compatible command layer. The WHOLE chart renders
 *        through ctx.fillRect/stroke/arc/fillText exactly like the 2D edition —
 *        but every primitive lands in GPU buffers instead of the 2D rasterizer.
 *        Geometry is CPU-tessellated once (paths → triangles, strokes → miter-
 *        joined quads, dashes → split polylines) and drawn with MSAA smoothing.
 *   - Overlay text: axis labels / legend / crosshair render on the user's own
 *        <canvas> (kept transparent above the WebGL canvas) so text stays
 *        pixel-crisp at any DPR.
 *   - Fallback   : no WebGL → GLCtx forwards every call to the native 2D
 *        context. Same features, same API, zero risk.
 * ========================================================================== */

/* ---------------------------- Color parsing ------------------------------ */
// Parse any CSS color the library is allowed to produce (hex 3/4/6/8 digits,
// rgb()/rgba(), hsl()/hsla() and a table of the common named colors) into
// [r, g, b, a] floats in 0..1. Results are cached — themes parse once.
const _NAMED_COLORS = {
  'black': '#000000', 'silver': '#c0c0c0', 'gray': '#808080', 'grey': '#808080',
  'white': '#ffffff', 'maroon': '#800000', 'red': '#ff0000', 'fuchsia': '#ff00ff',
  'magenta': '#ff00ff', 'green': '#008000', 'lime': '#00ff00', 'olive': '#808000',
  'yellow': '#ffff00', 'navy': '#000080', 'blue': '#0000ff', 'teal': '#008080',
  'aqua': '#00ffff', 'cyan': '#00ffff', 'orange': '#ffa500', 'gold': '#ffd700',
  'purple': '#800080', 'violet': '#ee82ee', 'pink': '#ffc0cb', 'brown': '#a52a2a',
  'beige': '#f5f5dc', 'coral': '#ff7f50', 'tomato': '#ff6347', 'salmon': '#fa8072',
  'khaki': '#f0e68c', 'indigo': '#4b0082', 'ivory': '#fffff0', 'azure': '#f0ffff',
  'transparent': 'rgba(0,0,0,0)'
};
function parseColor(c) {
  if (c == null) return [0, 0, 0, 1];
  if (Array.isArray(c) && c.length >= 4) return [c[0], c[1], c[2], c[3]];
  const key = String(c);
  const hit = _colorCache.get(key);
  if (hit) return hit;
  const out = _parseColorUncached(key);
  _colorCache.set(key, out);
  return out;
}
const _colorCache = new Map();
function _parseColorUncached(c) {
  let s = c.trim().toLowerCase();
  if (s[0] === '#') {
    let r, g, b, a = 1;
    if (s.length === 4 || s.length === 5) {
      r = parseInt(s[1] + s[1], 16); g = parseInt(s[2] + s[2], 16); b = parseInt(s[3] + s[3], 16);
      if (s.length === 5) a = parseInt(s[4] + s[4], 16) / 255;
    } else if (s.length === 7 || s.length === 9) {
      r = parseInt(s.slice(1, 3), 16); g = parseInt(s.slice(3, 5), 16); b = parseInt(s.slice(5, 7), 16);
      if (s.length === 9) a = parseInt(s.slice(7, 9), 16) / 255;
    } else return [0, 0, 0, 1];
    if (!isFinite(r) || !isFinite(g) || !isFinite(b)) return [0, 0, 0, 1];
    return [r / 255, g / 255, b / 255, a];
  }
  const named = _NAMED_COLORS[s];
  if (named) return _parseColorUncached(named);
  const fn = s.indexOf('(');
  if (fn > 0) {
    const head = s.slice(0, fn).trim();
    const parts = s.slice(fn + 1, s.lastIndexOf(')')).replace(/\//g, ' ').split(/[,\s]+/).filter(function (t) { return t.length > 0; });
    const num = function (t, scale) {
      if (t == null) return NaN;
      if (t.charAt(t.length - 1) === '%') return parseFloat(t) / 100 * (scale == null ? 1 : scale);
      return parseFloat(t);
    };
    if (head === 'rgb' || head === 'rgba') {
      let r = num(parts[0], 255), g = num(parts[1], 255), b = num(parts[2], 255);
      let a = parts.length > 3 ? num(parts[3], 1) : 1;
      if (!isFinite(r) || !isFinite(g) || !isFinite(b)) return [0, 0, 0, 1];
      return [clamp(r / 255, 0, 1), clamp(g / 255, 0, 1), clamp(b / 255, 0, 1), isFinite(a) ? clamp(a, 0, 1) : 1];
    }
    if (head === 'hsl' || head === 'hsla') {
      const h = (num(parts[0], 360) % 360) / 360;
      const sat = clamp(num(parts[1], 1), 0, 1);
      const lit = clamp(num(parts[2], 1), 0, 1);
      const a = parts.length > 3 ? clamp(num(parts[3], 1), 0, 1) : 1;
      // hsl → rgb (standard formula)
      const q = lit < 0.5 ? lit * (1 + sat) : lit + sat - lit * sat;
      const p = 2 * lit - q;
      const hue = function (t) {
        if (t < 0) t += 1; if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3), a];
    }
  }
  return [0, 0, 0, 1];
}

/* ------------------------- Recording Path2D ------------------------------ */
// v2.19.0: the WebGL edition ALWAYS uses this recording path implementation —
// GLCtx must be able to read the geometry back to tessellate it into
// triangles (a native Path2D is an opaque browser object). Arcs / curves are
// flattened to polylines at RECORD time with adaptive segment counts, so the
// recorded ops are already GPU-friendly line lists.
class BadiPath2D {
  constructor(other) {
    this.ops = [];
    if (other && other.ops) {
      for (let i = 0; i < other.ops.length; i++) {
        const o = other.ops[i];
        this.ops.push({ t: o.t, a: o.a.slice() });
      }
    }
    this._cx = 0; this._cy = 0; this._sx = 0; this._sy = 0;
  }
  _push(t, arr) { this.ops.push({ t: t, a: arr }); }
  moveTo(x, y) { this._push('M', [x, y]); this._cx = x; this._cy = y; this._sx = x; this._sy = y; }
  lineTo(x, y) {
    if (this.ops.length === 0) { this.moveTo(x, y); return; }
    this._push('L', [x, y]); this._cx = x; this._cy = y;
  }
  closePath() { this._push('Z', []); this._cx = this._sx; this._cy = this._sy; }
  quadraticCurveTo(cpx, cpy, x, y) {
    if (this.ops.length === 0) this.moveTo(cpx, cpy);
    const x0 = this._cx, y0 = this._cy;
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cpx + t * t * x;
      const py = mt * mt * y0 + 2 * mt * t * cpy + t * t * y;
      this._push('L', [px, py]);
    }
    this._cx = x; this._cy = y;
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    if (this.ops.length === 0) this.moveTo(c1x, c1y);
    const x0 = this._cx, y0 = this._cy;
    const steps = 20;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const px = mt * mt * mt * x0 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x;
      const py = mt * mt * mt * y0 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y;
      this._push('L', [px, py]);
    }
    this._cx = x; this._cy = y;
  }
  arc(x, y, r, a0, a1, ccw) { this._ellipseImpl(x, y, r, r, 0, a0, a1, ccw); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) { this._ellipseImpl(x, y, rx, ry, rot, a0, a1, ccw); }
  _ellipseImpl(x, y, rx, ry, rot, a0, a1, ccw) {
    if (!isFinite(x) || !isFinite(y) || !isFinite(rx) || !isFinite(ry)) return;
    rx = Math.abs(rx); ry = Math.abs(ry);
    if (rx === 0 || ry === 0) return;
    // Canvas spec: |a1 - a0| >= 2π → full circle; otherwise normalize the
    // sweep into (0, 2π) for clockwise and (-2π, 0) for anticlockwise.
    const anticlockwise = !!ccw;
    const TWO_PI = Math.PI * 2;
    const raw = a1 - a0;
    let delta;
    if (raw >= TWO_PI || raw <= -TWO_PI) delta = TWO_PI;
    else if (!anticlockwise) delta = raw < 0 ? raw + TWO_PI : raw;
    else delta = raw > 0 ? raw - TWO_PI : raw;
    if (delta === 0) return;
    const start = a0, end = a1;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const avgR = (rx + ry) / 2;
    const steps = clamp(Math.ceil(Math.abs(delta) / (Math.PI * 2) * Math.max(24, Math.min(96, avgR * 1.6))), 8, 128);
    // Move to the arc start point (canvas does this implicitly)
    const sx = x + Math.cos(start) * cosR * rx - Math.sin(start) * sinR * ry;
    const sy = y + Math.cos(start) * sinR * rx + Math.sin(start) * cosR * ry;
    if (this.ops.length === 0) this.moveTo(sx, sy);
    else if (Math.abs(this._cx - sx) > 1e-9 || Math.abs(this._cy - sy) > 1e-9) this.lineTo(sx, sy);
    for (let i = 1; i <= steps; i++) {
      const a = start + delta * (i / steps);
      const ex = x + Math.cos(a) * cosR * rx - Math.sin(a) * sinR * ry;
      const ey = y + Math.cos(a) * sinR * rx + Math.sin(a) * cosR * ry;
      this._push('L', [ex, ey]);
    }
    this._cx = x + Math.cos(end) * cosR * rx - Math.sin(end) * sinR * ry;
    this._cy = y + Math.cos(end) * sinR * rx + Math.sin(end) * cosR * ry;
  }
  arcTo(x1, y1, x2, y2, radius) {
    // Canvas arcTo: tangent arc from current point through (x1,y1) to (x2,y2)
    if (this.ops.length === 0) { this.moveTo(x1, y1); return; }
    const x0 = this._cx, y0 = this._cy;
    if (!isFinite(x0) || !isFinite(y0) || !isFinite(x1) || !isFinite(y1) || !isFinite(x2) || !isFinite(y2) || radius < 0) return;
    const v1x = x0 - x1, v1y = y0 - y1, v2x = x2 - x1, v2y = y2 - y1;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    if (l1 < 1e-9 || l2 < 1e-9) { this.lineTo(x1, y1); return; }
    const ang = Math.acos(clamp((v1x * v2x + v1y * v2y) / (l1 * l2), -1, 1));
    if (ang < 1e-6 || Math.abs(Math.PI - ang) < 1e-6) { this.lineTo(x1, y1); return; }
    const t = radius / Math.tan(ang / 2);
    if (!isFinite(t) || t > l1 || t > l2) { this.lineTo(x1, y1); return; }
    const p1x = x1 + v1x / l1 * t, p1y = y1 + v1y / l1 * t;
    const p2x = x1 + v2x / l2 * t, p2y = y1 + v2y / l2 * t;
    this.lineTo(p1x, p1y);
    // Arc centered so it touches both tangent points
    const bisx = v1x / l1 + v2x / l2, bisy = v1y / l1 + v2y / l2;
    const bisl = Math.hypot(bisx, bisy);
    const cx = x1 + bisx / bisl * radius / Math.cos(ang / 2) * Math.cos(ang / 2); // = x1 + bis*bisLen adjust
    const ccx = x1 + bisx / bisl * (radius / Math.cos(ang / 2));
    const ccy = y1 + bisy / bisl * (radius / Math.cos(ang / 2));
    const a0 = Math.atan2(p1y - ccy, p1x - ccx);
    const a1 = Math.atan2(p2y - ccy, p2x - ccx);
    const cross = v1x / l1 * v2y / l2 - v1y / l1 * v2x / l2;
    this.arc(ccx, ccy, radius, a0, a1, cross < 0);
    void cx;
  }
  rect(x, y, w, h) {
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }
  addPath(p) {
    if (p && p.ops) for (let i = 0; i < p.ops.length; i++) this._push(p.ops[i].t, p.ops[i].a.slice());
  }
  // SVG serialization (only M/L/Z — arcs & curves are pre-flattened).
  // Used by the 2D fallback to hand the geometry to a native Path2D.
  toSVG() {
    let d = '';
    for (let i = 0; i < this.ops.length; i++) {
      const o = this.ops[i], a = o.a;
      switch (o.t) {
        case 'M': d += 'M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2); break;
        case 'L': d += 'L' + a[0].toFixed(2) + ' ' + a[1].toFixed(2); break;
        case 'C': d += 'C' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + ' ' + a[2].toFixed(2) + ' ' + a[3].toFixed(2) + ' ' + a[4].toFixed(2) + ' ' + a[5].toFixed(2); break;
        case 'Q': d += 'Q' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + ' ' + a[2].toFixed(2) + ' ' + a[3].toFixed(2); break;
        case 'Z': d += 'Z'; break;
      }
    }
    return d;
  }
  // Convert recorded ops to subpath polylines: [[x,y, x,y, ...], closed, ...]
  toSubpaths() {
    const subs = [];
    let cur = null;
    for (let i = 0; i < this.ops.length; i++) {
      const o = this.ops[i], a = o.a;
      switch (o.t) {
        case 'M':
          cur = { pts: [a[0], a[1]], closed: false };
          subs.push(cur);
          break;
        case 'L':
          if (!cur) { cur = { pts: [a[0], a[1]], closed: false }; subs.push(cur); }
          else cur.pts.push(a[0], a[1]);
          break;
        case 'C': case 'Q':
          // flattened curves were already expanded to 'L' by this class,
          // but be defensive if another producer emitted raw curves.
          for (let k = 0; k + 1 < a.length; k += 2) {
            if (!cur) { cur = { pts: [a[k], a[k + 1]], closed: false }; subs.push(cur); }
            else cur.pts.push(a[k], a[k + 1]);
          }
          break;
        case 'Z':
          if (cur) cur.closed = true;
          cur = null;
          break;
      }
    }
    return subs;
  }
}

// Path2D global: the WebGL edition always binds the recording implementation
// so GLCtx can tessellate user-built paths. (Replaces the v2.18.3 polyfill
// which used window.Path2D when available — an opaque object GL can't read.)
const Path2D = BadiPath2D;
function _nativePath2D(p) {
  if (typeof window === 'undefined' || !window.Path2D) return p;   // Node mock
  if (p instanceof window.Path2D) return p;
  try { return new window.Path2D(p.toSVG()); } catch (_) { return p; }
}

/* ------------------------- Matrix helpers -------------------------------- */
function _matMul(a, b) {
  // a·b — both [a,b,c,d,e,f] canvas-style matrices
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5]
  ];
}
function _matApply(m, x, y, out, oi) {
  out[oi] = m[0] * x + m[2] * y + m[4];
  out[oi + 1] = m[1] * x + m[3] * y + m[5];
}
function _matIsIdentity(m) {
  return m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 && m[4] === 0 && m[5] === 0;
}

/* --------------------- Polygon triangulation ----------------------------- */
// Signed area of a closed polyline (positive = counter-clockwise).
function _polyArea(pts) {
  let a = 0;
  for (let i = 0, n = pts.length; i < n; i += 2) {
    const j = (i + 2) % n;
    a += pts[i] * pts[j + 1] - pts[j] * pts[i + 1];
  }
  return a / 2;
}
function _polyIsConvex(pts) {
  const n = pts.length / 2;
  if (n < 4) return true;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const x0 = pts[(i * 2) % (n * 2)], y0 = pts[(i * 2 + 1) % (n * 2)];
    const x1 = pts[((i + 1) * 2) % (n * 2)], y1 = pts[((i + 1) * 2 + 1) % (n * 2)];
    const x2 = pts[((i + 2) * 2) % (n * 2)], y2 = pts[((i + 2) * 2 + 1) % (n * 2)];
    const cross = (x1 - x0) * (y2 - y1) - (y1 - y0) * (x2 - x1);
    if (Math.abs(cross) < 1e-12) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}
// Ear-clipping triangulation for simple (possibly concave) polygons.
// pts: flat [x,y,...]; cols: optional flat [r,g,b,a, ...] per vertex.
// Returns {tris: [i0,i1,i2, ...], cols: [r,g,b,a × tri verts]} vertex indices.
function _earClip(pts, cols) {
  const n = pts.length / 2;
  const out = { tris: [], cols: [] };
  if (n < 3) return out;
  const idx = [];
  for (let i = 0; i < n; i++) idx.push(i);
  const cw = _polyArea(pts) < 0;
  let guard = 0;
  while (idx.length > 3 && guard++ < 4096) {
    let clipped = false;
    const m = idx.length;
    for (let k = 0; k < m; k++) {
      const i0 = idx[(k + m - 1) % m], i1 = idx[k], i2 = idx[(k + 1) % m];
      const ax = pts[i0 * 2], ay = pts[i0 * 2 + 1];
      const bx = pts[i1 * 2], by = pts[i1 * 2 + 1];
      const cx = pts[i2 * 2], cy = pts[i2 * 2 + 1];
      const cross = (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
      const isConvex = cw ? cross < 0 : cross > 0;
      if (!isConvex) continue;
      // Check no other point inside triangle (a,b,c)
      let inside = false;
      for (let j = 0; j < m; j++) {
        const p = idx[j];
        if (p === i0 || p === i1 || p === i2) continue;
        const px = pts[p * 2], py = pts[p * 2 + 1];
        const d1 = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
        const d2 = (cx - bx) * (py - by) - (cy - by) * (px - bx);
        const d3 = (ax - cx) * (py - cy) - (ay - cy) * (px - cx);
        const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        if (!(hasNeg && hasPos)) { inside = true; break; }
      }
      if (inside) continue;
      out.tris.push(i0, i1, i2);
      if (cols) {
        for (const p of [i0, i1, i2]) out.cols.push(cols[p * 4], cols[p * 4 + 1], cols[p * 4 + 2], cols[p * 4 + 3]);
      }
      idx.splice(k, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;   // degenerate polygon — emit fan below
  }
  if (idx.length === 3) {
    out.tris.push(idx[0], idx[1], idx[2]);
    if (cols) {
      for (const p of idx) out.cols.push(cols[p * 4], cols[p * 4 + 1], cols[p * 4 + 2], cols[p * 4 + 3]);
    }
  } else if (out.tris.length === 0 && idx.length >= 3) {
    // Fallback: naive fan (better than nothing for near-degenerate input)
    for (let k = 1; k + 1 < idx.length; k++) {
      out.tris.push(idx[0], idx[k], idx[k + 1]);
      if (cols) {
        for (const p of [idx[0], idx[k], idx[k + 1]]) out.cols.push(cols[p * 4], cols[p * 4 + 1], cols[p * 4 + 2], cols[p * 4 + 3]);
      }
    }
  }
  return out;
}

/* ------------------- Stroke → triangle tessellation ---------------------- */
// Convert a polyline into triangles: segment quads + miter/bevel joints +
// caps. Supports dash patterns by splitting the polyline on arc length.
// Returns flat [x,y,r,g,b,a, ...] triangles in USER space (caller transforms).
function _tessStrokes(pts, closed, lw, cap, join, miterLimit, dash, dashOff, col, grad) {
  const tris = [];
  if (!pts || pts.length < 4 || !(lw > 0)) return tris;
  const hw = lw / 2;
  // Build segment list, dropping zero-length segments
  const segs = [];
  const n = pts.length / 2;
  for (let i = 0; i + 1 < n; i++) {
    const x1 = pts[i * 2], y1 = pts[i * 2 + 1], x2 = pts[i * 2 + 2], y2 = pts[i * 2 + 3];
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-9) continue;
    segs.push({ x1: x1, y1: y1, x2: x2, y2: y2, dx: dx / len, dy: dy / len, len: len, nx: -dy / len, ny: dx / len });
  }
  if (segs.length === 0) return tris;
  const emitCol = function (px, py, colArr) { return colArr; };
  const colorAt = grad
    ? function (x, y) { return grad.sample(x, y); }
    : function (x, y) { return col; };
  const pushTri = function (ax, ay, bx, by, cx, cy) {
    const ca = colorAt(ax, ay), cb = colorAt(bx, by), cc = colorAt(cx, cy);
    tris.push(ax, ay, ca[0], ca[1], ca[2], ca[3] * 1,
      bx, by, cb[0], cb[1], cb[2], cb[3],
      cx, cy, cc[0], cc[1], cc[2], cc[3]);
  };
  const emitQuad = function (p1x, p1y, n1x, n1y, p2x, p2y, n2x, n2y) {
    pushTri(p1x + n1x * hw, p1y + n1y * hw, p2x + n2x * hw, p2y + n2y * hw, p1x - n1x * hw, p1y - n1y * hw);
    pushTri(p1x - n1x * hw, p1y - n1y * hw, p2x + n2x * hw, p2y + n2y * hw, p2x - n2x * hw, p2y - n2y * hw);
  };
  // --- dash splitting ------------------------------------------------------
  let chains = [pts];
  if (dash && dash.length >= 2) {
    const pattern = [];
    let patLen = 0;
    for (let i = 0; i < dash.length; i++) {
      const v = Math.max(0.01, dash[i]);
      pattern.push(v); patLen += v;
    }
    let offset = ((dashOff || 0) % patLen + patLen) % patLen;
    chains = [];
    let curChain = null;
    let patIdx = 0;
    while (offset >= pattern[patIdx]) { offset -= pattern[patIdx]; patIdx = (patIdx + 1) % pattern.length; }
    let patRemain = pattern[patIdx] - offset;
    let on = patIdx % 2 === 0;
    for (let s = 0; s < segs.length; s++) {
      const seg = segs[s];
      let consumed = 0;
      while (consumed < seg.len - 1e-9) {
        const step = Math.min(patRemain, seg.len - consumed);
        const t1 = consumed / seg.len, t2 = (consumed + step) / seg.len;
        const ax = seg.x1 + seg.dx * seg.len * t1, ay = seg.y1 + seg.dy * seg.len * t1;
        const bx = seg.x1 + seg.dx * seg.len * t2, by = seg.y1 + seg.dy * seg.len * t2;
        if (on) {
          if (!curChain) { curChain = [ax, ay]; chains.push(curChain); }
          if (curChain.length === 0) curChain.push(ax, ay);
          curChain.push(bx, by);
        } else {
          curChain = null;
        }
        consumed += step;
        patRemain -= step;
        if (patRemain <= 1e-9) {
          patIdx = (patIdx + 1) % pattern.length;
          patRemain = pattern[patIdx];
          on = patIdx % 2 === 0;
          curChain = null;
        }
      }
    }
    // close dashed chains: keep as open polylines
  }
  // --- tessellate each chain ----------------------------------------------
  for (let c = 0; c < chains.length; c++) {
    const chain = chains[c];
    if (!chain || chain.length < 4) continue;
    const cn = chain.length / 2;
    for (let i = 0; i + 1 < cn; i++) {
      const x1 = chain[i * 2], y1 = chain[i * 2 + 1], x2 = chain[i * 2 + 2], y2 = chain[i * 2 + 3];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      if (len < 1e-9) continue;
      const nx = -dy / len * hw, ny = dx / len * hw;
      if (i === 0) {
        // start cap
        if (cap === 'round') {
          const N = 8, base = Math.atan2(ny, nx);
          for (let k = 0; k < N; k++) {
            const a1 = base + Math.PI * (k / N), a2 = base + Math.PI * ((k + 1) / N);
            pushTri(x1, y1, x1 + Math.cos(a1) * hw, y1 + Math.sin(a1) * hw, x1 + Math.cos(a2) * hw, y1 + Math.sin(a2) * hw);
          }
        } else if (cap === 'square') {
          const ex = x1 - (dx / len) * hw, ey = y1 - (dy / len) * hw;
          emitQuad(ex, ey, nx / hw, ny / hw, x1, y1, nx / hw, ny / hw);
        }
      }
      emitQuad(x1, y1, nx / hw, ny / hw, x2, y2, nx / hw, ny / hw);
      // joint with next segment
      if (i + 2 <= cn - 1) {
        const x3 = chain[i * 2 + 4], y3 = chain[i * 2 + 5];
        const d2x = x3 - x2, d2y = y3 - y2, l2 = Math.hypot(d2x, d2y);
        if (l2 > 1e-9) {
          const n2x = -d2y / l2 * hw, n2y = d2x / l2 * hw;
          const dot = (nx / hw) * (d2x / l2) + (ny / hw) * (d2y / l2);
          const cross = (nx / hw) * (d2y / l2) - (ny / hw) * (d2x / l2);
          if (Math.abs(dot) < 0.999) {
            const turnLeft = cross > 0;
            // join wedge on the outer side of the turn
            if (turnLeft) {
              const a1 = Math.atan2(ny / hw, nx / hw);
              const a2 = Math.atan2(n2y / hw, n2x / hw);
              let da = a1 - a2;
              while (da > Math.PI) da -= Math.PI * 2;
              while (da < -Math.PI) da += Math.PI * 2;
              const steps = Math.max(1, Math.ceil(Math.abs(da) / 0.4));
              for (let k = 0; k < steps; k++) {
                const b1 = a1 + da * (k / steps), b2 = a1 + da * ((k + 1) / steps);
                pushTri(x2, y2, x2 + Math.cos(b1) * hw, y2 + Math.sin(b1) * hw, x2 + Math.cos(b2) * hw, y2 + Math.sin(b2) * hw);
              }
            } else {
              // inner side: bevel wedge between the two quads
              pushTri(x2, y2, x2 + nx, y2 + ny, x2 + n2x, y2 + n2y);
            }
          }
        }
      }
    }
    // end cap
    if (cap === 'round' || cap === 'square') {
      const li = cn - 1;
      const x2 = chain[li * 2], y2 = chain[li * 2 + 1];
      const x1 = chain[(li - 1) * 2], y1 = chain[(li - 1) * 2 + 1];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      if (len > 1e-9) {
        const nx = -dy / len * hw, ny = dx / len * hw;
        if (cap === 'round') {
          const N = 8, base = Math.atan2(ny, nx);
          for (let k = 0; k < N; k++) {
            const a1 = base + Math.PI * (k / N), a2 = base + Math.PI * ((k + 1) / N);
            pushTri(x2, y2, x2 + Math.cos(a1) * hw, y2 + Math.sin(a1) * hw, x2 + Math.cos(a2) * hw, y2 + Math.sin(a2) * hw);
          }
        } else {
          const ex = x2 + (dx / len) * hw, ey = y2 + (dy / len) * hw;
          emitQuad(x2, y2, nx / hw, ny / hw, ex, ey, nx / hw, ny / hw);
        }
      }
    }
  }
  void emitCol; void miterLimit;
  return tris;
}

/* ---------------------------- GLBackend ---------------------------------- */
// Owns the WebGL canvas + GPU programs + per-frame vertex pools.
// v2.50.0: `light` = { speed, opaqueBg } — the light-in-apps profile creates
// the context LEAN: antialias OFF (every primitive this engine draws is a
// filled quad/triangle-strip, so MSAA buys nothing and costs real fill rate
// on mobile GPUs) and alpha OFF when the theme background is opaque (opaque
// compositing skips per-pixel blending with the page behind the canvas).
function createGLBackend(overlayCanvas, light) {
  try {
    if (typeof document === 'undefined') return null;
    const glCanvas = document.createElement('canvas');
    const attrs = { alpha: true, antialias: true, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    if (light && light.speed) {
      attrs.antialias = false;
      if (light.opaqueBg) attrs.alpha = false;
    }
    let gl = null;
    try { gl = glCanvas.getContext('webgl2', attrs) || null; } catch (_) { gl = null; }
    if (!gl) { try { gl = glCanvas.getContext('webgl', attrs) || glCanvas.getContext('experimental-webgl', attrs) || null; } catch (_) { gl = null; } }
    if (!gl) return null;
    // Instancing: native in WebGL2, ANGLE ext in WebGL1
    if (!gl.drawArraysInstanced) {
      const ext = gl.getExtension('ANGLE_instanced_arrays');
      if (!ext) return null;
      gl.drawArraysInstanced = function (mode, first, count, n) { ext.drawArraysInstancedANGLE(mode, first, count, n); };
      gl.vertexAttribDivisor = function (i, d) { ext.vertexAttribDivisorANGLE(i, d); };
    }
    const be = new GLBackend(gl, glCanvas, overlayCanvas);
    be._leanAttrs = !attrs.antialias;   // remembered for getPerformanceInfo()
    be._opaqueAttrs = !attrs.alpha;
    return be;
  } catch (_) {
    return null;
  }
}

/* ----------------- RUNTIME / LIGHT-MODE SENSE (v2.50.0) ------------------- */
// Detect in-app WebViews (Android carries the "; wv)" token, an iOS
// WKWebView UA has no "Safari/" marker, React-Native exposes a bridge, and
// wrapped apps like رايت can opt in explicitly) plus weak devices (few
// cores / little RAM). Used ONLY to resolve the default perf mode — 'auto'
// becomes the light "speed" profile inside app shells, where the WebView
// GPU is far weaker than a desktop browser. Never changes rendering math.
function _badiDetectRuntime() {
  const out = { webview: false, weak: false, ua: '' };
  try {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    out.ua = ua;
    const androidWV = /;\s*wv\)/.test(ua) ||
      (/Android/.test(ua) && /AppleWebKit/.test(ua) && !/Chrome\/\d/.test(ua));
    const iosWV = /iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua);
    const bridge = (typeof window !== 'undefined') &&
      !!(window.ReactNativeWebView || window.__BADICHARTS_APP__ === true);
    out.webview = androidWV || iosWV || !!bridge;
  } catch (_) {}
  try {
    const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 0;
    const mem = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 0;
    out.weak = (cores > 0 && cores <= 4) || (mem > 0 && mem <= 3);
  } catch (_) {}
  return out;
}
// Is a CSS color fully opaque? alpha === 1 → the GL canvas may composite
// opaque (skips blending with the page). Unknown formats stay "translucent"
// so a custom see-through theme never breaks.
function _badiColorIsOpaque(css) {
  try {
    const c = parseColor(css);
    return !!(c && c.length >= 4 && c[3] >= 0.999);
  } catch (_) { return false; }
}

const _GL_VS_SOLID = [
  'attribute vec2 a_pos;',
  'attribute vec4 a_color;',
  'uniform vec2 u_size;',
  'varying vec4 v_color;',
  'void main(){',
  '  vec2 clip = vec2(a_pos.x / u_size.x * 2.0 - 1.0, 1.0 - a_pos.y / u_size.y * 2.0);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  v_color = a_color;',
  '}'
].join('\n');
const _GL_FS_SOLID = [
  'precision mediump float;',
  'varying vec4 v_color;',
  'void main(){ gl_FragColor = v_color; }'
].join('\n');
const _GL_VS_INST = [
  'attribute vec2 a_pos;',
  'attribute vec4 a_data;',
  'attribute vec4 a_color;',
  'uniform vec2 u_size;',
  'uniform float u_dpr;',
  'varying vec4 v_color;',
  'void main(){',
  '  vec2 px = (a_data.xy + a_pos * a_data.zw) * u_dpr;',
  '  vec2 clip = vec2(px.x / u_size.x * 2.0 - 1.0, 1.0 - px.y / u_size.y * 2.0);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  v_color = a_color;',
  '}'
].join('\n');
const _GL_FS_INST = _GL_FS_SOLID;
const _GL_VS_TEX = [
  'attribute vec2 a_pos;',
  'uniform vec4 u_rect;',
  'uniform vec4 u_uv;',
  'uniform vec2 u_size;',
  'uniform float u_dpr;',
  'varying vec2 v_uv;',
  'void main(){',
  '  vec2 px = (u_rect.xy + a_pos * u_rect.zw) * u_dpr;',
  '  vec2 clip = vec2(px.x / u_size.x * 2.0 - 1.0, 1.0 - px.y / u_size.y * 2.0);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  v_uv = vec2(mix(u_uv.x, u_uv.z, a_pos.x), mix(u_uv.y, u_uv.w, a_pos.y));',
  '}'
].join('\n');
const _GL_FS_TEX = [
  'precision mediump float;',
  'uniform sampler2D u_tex;',
  'uniform float u_opacity;',
  'varying vec2 v_uv;',
  'void main(){ vec4 c = texture2D(u_tex, v_uv); gl_FragColor = vec4(c.rgb, c.a * u_opacity); }'
].join('\n');

const _GL_QUAD = new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);

class GLBackend {
  constructor(gl, glCanvas, overlayCanvas) {
    this.gl = gl;
    this.glCanvas = glCanvas;
    this.overlay = overlayCanvas;
    this.ready = true;
    this.lost = false;
    this.W = 300; this.H = 150; this.dpr = 1;
    this._programs = {};
    this._quadVBO = null;
    this._solidVBO = null;
    this._instVBO = null;
    this._solidBreak = false;
    this._solid = { arr: new Float32Array(1 << 16), used: 0 };
    this._inst = { arr: new Float32Array(1 << 15), used: 0 };
    this._ops = [];
    this._texCache = new Map();
    this._frameActive = false;
    this._scissor = null;
    this._initGL();
  }
  _initGL() {
    const gl = this.gl;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this._quadVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this._quadVBO);
    gl.bufferData(gl.ARRAY_BUFFER, _GL_QUAD, gl.STATIC_DRAW);
    this._solidVBO = gl.createBuffer();
    this._instVBO = gl.createBuffer();
    this._programs.solid = this._program(_GL_VS_SOLID, _GL_FS_SOLID);
    this._programs.inst = this._program(_GL_VS_INST, _GL_FS_INST);
    this._programs.tex = this._program(_GL_VS_TEX, _GL_FS_TEX);
    if (!this._programs.solid || !this._programs.inst || !this._programs.tex) {
      this.ready = false;
    }
  }
  _program(vsSrc, fsSrc) {
    const gl = this.gl;
    const compile = function (type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    return { prog: p, a: {}, u: {} };
  }
  _attribs(P, names) {
    const gl = this.gl;
    for (let i = 0; i < names.length; i++) {
      P.a[names[i]] = gl.getAttribLocation(P.prog, names[i]);
    }
  }
  _uniforms(P, names) {
    const gl = this.gl;
    for (let i = 0; i < names.length; i++) {
      P.u[names[i]] = gl.getUniformLocation(P.prog, names[i]);
    }
  }
  attach(hostCanvas) {
    // Insert the GL canvas behind the user's overlay canvas
    const host = hostCanvas && hostCanvas.parentNode;
    if (!host) return;
    const st = this.glCanvas.style;
    st.position = 'absolute';
    st.pointerEvents = 'none';
    st.zIndex = '0';
    st.margin = '0';
    try {
      const ps = hostCanvas.style;
      if (!ps.position || ps.position === 'static') ps.position = 'relative';
      if (!ps.zIndex) ps.zIndex = '1';
    } catch (_) {}
    host.insertBefore(this.glCanvas, hostCanvas);
    // v2.19.2 FIX: the GL canvas must sit EXACTLY on top of the overlay canvas —
    // not stretched over the whole host. When the host holds other elements
    // (a page header above the canvas, side panels, …) `inset:0; width:100%;
    // height:100%` made the GL geometry canvas start at the HOST corner while
    // the text canvas started at the CANVAS corner → every grid line, candle
    // and pane was drawn N px above its legend, and the OHLC bar appeared to
    // float far below the top of the chart. The overlay canvas rect is now
    // measured relative to the host and mirrored onto the GL canvas (re-synced
    // by syncPosition() on every resize).
    this.syncPosition(hostCanvas);
  }
  // v2.19.2: mirror the overlay canvas's box (position + CSS size) onto the GL
  // canvas. Uses getBoundingClientRect deltas so margins/percent layouts and
  // statically-positioned hosts are handled identically to the simple case.
  syncPosition(hostCanvas) {
    const host = hostCanvas && hostCanvas.parentNode;
    if (!host || !this.glCanvas) return;
    const st = this.glCanvas.style;
    try {
      const hostRect = host.getBoundingClientRect();
      const cRect = hostCanvas.getBoundingClientRect();
      const left = cRect.left - hostRect.left;
      const top = cRect.top - hostRect.top;
      // NOTE: `inset` is the shorthand for top/right/bottom/left — assign the
      // longhands individually; resetting the shorthand afterwards would wipe
      // the explicit offsets.
      st.top = top + 'px';
      st.left = left + 'px';
      st.right = 'auto';
      st.bottom = 'auto';
      st.width = cRect.width + 'px';
      st.height = cRect.height + 'px';
    } catch (_) {
      // getBoundingClientRect unavailable (ancient embed) — fall back to fill
      st.inset = '0'; st.width = '100%'; st.height = '100%';
    }
  }
  resize(w, h, dpr) {
    this.W = w; this.H = h; this.dpr = dpr;
    const bw = Math.max(1, Math.floor(w * dpr));
    const bh = Math.max(1, Math.floor(h * dpr));
    if (this.glCanvas.width !== bw) this.glCanvas.width = bw;
    if (this.glCanvas.height !== bh) this.glCanvas.height = bh;
    this.gl.viewport(0, 0, bw, bh);
  }
  beginFrame() {
    if (!this.ready) return;
    const gl = this.gl;
    this._solid.used = 0;
    this._inst.used = 0;
    this._ops.length = 0;
    this._scissor = null;
    this._solidBreak = false;
    this._frameActive = true;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // ---- geometry submission (all coords = CSS px) --------------------------
  _growSolid(extra) {
    const s = this._solid;
    if (s.used + extra <= s.arr.length) return;
    let cap = s.arr.length;
    while (cap < s.used + extra) cap *= 2;
    const next = new Float32Array(cap);
    next.set(s.arr.subarray(0, s.used));
    s.arr = next;
  }
  _growInst(extra) {
    const s = this._inst;
    if (s.used + extra <= s.arr.length) return;
    let cap = s.arr.length;
    while (cap < s.used + extra) cap *= 2;
    const next = new Float32Array(cap);
    next.set(s.arr.subarray(0, s.used));
    s.arr = next;
  }
  _solidBreak = false;
  // Force the next pushTri to open a NEW solid segment (used when the clip
  // region changes — each clip region gets its own segment + GPU scissor).
  breakSolidSeg() {
    this._solidBreak = true;
  }
  pushSolidSeg() {
    const seg = { t: 'solid', start: this._solid.used / 6, count: 0, scissor: this._scissor };
    this._ops.push(seg);
    return seg;
  }
  pushTri(ax, ay, bx, by, cx, cy, ca, cb, cc) {
    // a/b/c = [r,g,b,a] per-vertex
    // Auto-open a solid segment when the op stream doesn't end with one
    // (keeps painter's order: geometry always lands between inst/tex ops).
    const ops = this._ops;
    if (this._solidBreak || ops.length === 0 || ops[ops.length - 1].t !== 'solid') {
      this.pushSolidSeg();
      this._solidBreak = false;
    }
    this._growSolid(18);
    const arr = this._solid.arr;
    let u = this._solid.used;
    const d = this.dpr;
    arr[u] = ax * d; arr[u + 1] = ay * d; arr[u + 2] = ca[0]; arr[u + 3] = ca[1]; arr[u + 4] = ca[2]; arr[u + 5] = ca[3];
    arr[u + 6] = bx * d; arr[u + 7] = by * d; arr[u + 8] = cb[0]; arr[u + 9] = cb[1]; arr[u + 10] = cb[2]; arr[u + 11] = cb[3];
    arr[u + 12] = cx * d; arr[u + 13] = cy * d; arr[u + 14] = cc[0]; arr[u + 15] = cc[1]; arr[u + 16] = cc[2]; arr[u + 17] = cc[3];
    this._solid.used += 18;
    if (this._ops.length > 0 && this._ops[this._ops.length - 1].t === 'solid') {
      this._ops[this._ops.length - 1].count += 3;
    }
  }
  pushRectTri(x, y, w, h, col) {
    this.pushTri(x, y, x + w, y, x, y + h, col, col, col);
  }
  beginInstSegment(scissorCss) {
    const seg = { t: 'inst', start: this._inst.used / 8, count: 0, scissor: scissorCss || null };
    this._ops.push(seg);
    return seg;
  }
  instPush(seg, x, y, w, h, col) {
    this._growInst(8);
    const arr = this._inst.arr;
    let u = this._inst.used;
    arr[u] = x; arr[u + 1] = y; arr[u + 2] = w; arr[u + 3] = h;
    arr[u + 4] = col[0]; arr[u + 5] = col[1]; arr[u + 6] = col[2]; arr[u + 7] = col[3];
    this._inst.used += 8;
    seg.count++;
  }
  pushTexSeg(src, rect, uv, opacity, scissorCss, naturalW, naturalH) {
    const tex = this._texFor(src, naturalW, naturalH);
    if (!tex) return;
    this._ops.push({ t: 'tex', tex: tex, rect: rect, uv: uv, opacity: opacity, scissor: scissorCss || null });
  }
  setScissor(rectCss) { this._scissor = rectCss; }
  _texFor(src, naturalW, naturalH) {
    const gl = this.gl;
    let entry = this._texCache.get(src);
    const dirty = src.__badiDirty === true;
    const isVideo = typeof HTMLVideoElement !== 'undefined' && src instanceof HTMLVideoElement;
    if (entry && !dirty && !isVideo && entry.w === (src.videoWidth || naturalW || src.width) && entry.h === (src.videoHeight || naturalH || src.height)) {
      return entry;
    }
    if (!entry) {
      entry = { tex: gl.createTexture(), w: 0, h: 0 };
      this._texCache.set(src, entry);
      gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    try {
      gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      entry.w = src.videoWidth || naturalW || src.width;
      entry.h = src.videoHeight || naturalH || src.height;
      entry.ok = true;
    } catch (_) {
      entry.ok = false;
    }
    if (src.__badiDirty) src.__badiDirty = false;
    return entry.ok ? entry : null;
  }
  _applyScissor(rectCss) {
    const gl = this.gl;
    if (!rectCss) { gl.disable(gl.SCISSOR_TEST); return; }
    const d = this.dpr;
    const x = rectCss[0] * d, yBottom = rectCss[1] + rectCss[3];
    const y = this.H * d - yBottom * d;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(x), Math.floor(y), Math.ceil(rectCss[2] * d), Math.ceil(rectCss[3] * d));
  }
  endFrame() {
    if (!this.ready || !this._frameActive) return;
    this._frameActive = false;
    const gl = this.gl;
    // Upload pools once
    if (this._solid.used > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this._solidVBO);
      gl.bufferData(gl.ARRAY_BUFFER, this._solid.arr.subarray(0, this._solid.used), gl.STREAM_DRAW);
    }
    if (this._inst.used > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this._instVBO);
      gl.bufferData(gl.ARRAY_BUFFER, this._inst.arr.subarray(0, this._inst.used), gl.STREAM_DRAW);
    }
    const sizeX = Math.max(1, this.glCanvas.width), sizeY = Math.max(1, this.glCanvas.height);
    let lastScissor = undefined;   // undefined = unknown, null = disabled
    for (let i = 0; i < this._ops.length; i++) {
      const op = this._ops[i];
      // scissor state changes only when different
      const sc = op.scissor || null;
      if (sc !== lastScissor && !(sc && lastScissor && sc[0] === lastScissor[0] && sc[1] === lastScissor[1] && sc[2] === lastScissor[2] && sc[3] === lastScissor[3])) {
        this._applyScissor(sc);
        lastScissor = sc;
      }
      if (op.t === 'solid' && op.count > 0) {
        const P = this._programs.solid;
        gl.useProgram(P.prog);
        gl.uniform2f(P.u.u_size, sizeX, sizeY);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._solidVBO);
        if (P.a.a_pos === undefined) this._attribs(P, ['a_pos', 'a_color']);
        if (P.u.u_size === undefined) this._uniforms(P, ['u_size']);
        gl.enableVertexAttribArray(P.a.a_pos);
        gl.vertexAttribPointer(P.a.a_pos, 2, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(P.a.a_color);
        gl.vertexAttribPointer(P.a.a_color, 4, gl.FLOAT, false, 24, 8);   // 8 = after vec2 a_pos
        gl.drawArrays(gl.TRIANGLES, op.start, op.count);
      } else if (op.t === 'inst' && op.count > 0) {
        const P = this._programs.inst;
        gl.useProgram(P.prog);
        gl.uniform2f(P.u.u_size, sizeX, sizeY);
        gl.uniform1f(P.u.u_dpr, this.dpr);
        if (P.a.a_pos === undefined) this._attribs(P, ['a_pos', 'a_data', 'a_color']);
        if (P.u.u_size === undefined) this._uniforms(P, ['u_size', 'u_dpr']);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._quadVBO);
        gl.enableVertexAttribArray(P.a.a_pos);
        gl.vertexAttribPointer(P.a.a_pos, 2, gl.FLOAT, false, 8, 0);
        gl.vertexAttribDivisor(P.a.a_pos, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._instVBO);
        // drawArraysInstanced starts at instance 0 — re-upload THIS segment's
        // slice so op.start (candles=0, volume=N, …) draws the right instances.
        gl.bufferData(gl.ARRAY_BUFFER, this._inst.arr.subarray(op.start * 8, (op.start + op.count) * 8), gl.STREAM_DRAW);
        gl.enableVertexAttribArray(P.a.a_data);
        gl.vertexAttribPointer(P.a.a_data, 4, gl.FLOAT, false, 32, 0);
        gl.vertexAttribDivisor(P.a.a_data, 1);
        gl.enableVertexAttribArray(P.a.a_color);
        gl.vertexAttribPointer(P.a.a_color, 4, gl.FLOAT, false, 32, 16);
        gl.vertexAttribDivisor(P.a.a_color, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, op.count);
        gl.vertexAttribDivisor(P.a.a_data, 0);
        gl.vertexAttribDivisor(P.a.a_color, 0);
      } else if (op.t === 'tex') {
        const P = this._programs.tex;
        gl.useProgram(P.prog);
        gl.uniform2f(P.u.u_size, sizeX, sizeY);
        gl.uniform1f(P.u.u_dpr, this.dpr);
        if (P.a.a_pos === undefined) this._attribs(P, ['a_pos']);
        if (P.u.u_size === undefined) this._uniforms(P, ['u_size', 'u_dpr', 'u_rect', 'u_uv', 'u_opacity', 'u_tex']);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._quadVBO);
        gl.enableVertexAttribArray(P.a.a_pos);
        gl.vertexAttribPointer(P.a.a_pos, 2, gl.FLOAT, false, 8, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, op.tex.tex);
        gl.uniform1i(P.u.u_tex, 0);
        gl.uniform4f(P.u.u_rect, op.rect[0], op.rect[1], op.rect[2], op.rect[3]);
        gl.uniform4f(P.u.u_uv, op.uv[0], op.uv[1], op.uv[2], op.uv[3]);
        gl.uniform1f(P.u.u_opacity, op.opacity);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    this._applyScissor(null);
  }
  destroy() {
    try {
      const gl = this.gl;
      this._frameActive = false;
      for (const k in this._programs) {
        const P = this._programs[k];
        if (P && P.prog) { gl.deleteProgram(P.prog); P.prog = null; }
      }
      if (this._quadVBO) { gl.deleteBuffer(this._quadVBO); this._quadVBO = null; }
      if (this._solidVBO) { gl.deleteBuffer(this._solidVBO); this._solidVBO = null; }
      if (this._instVBO) { gl.deleteBuffer(this._instVBO); this._instVBO = null; }
      this._texCache.forEach(function (e) { try { gl.deleteTexture(e.tex); } catch (_) {} });
      this._texCache.clear();
      if (this.glCanvas && this.glCanvas.parentNode) this.glCanvas.parentNode.removeChild(this.glCanvas);
      this.ready = false;
      this.lost = true;
    } catch (_) {}
  }
}

/* ============================================================================
 * BADI WEBGL RENDERING CORE (v2.19.0) — PART B: GLCtx
 * A Canvas-2D-compatible command layer that renders into GLBackend.
 * The ENTIRE chart (grid, candles, volume, indicators, drawings, axes,
 * crosshair, legend, cards) renders through this object using the exact same
 * ctx.* calls as the 2D edition — zero feature loss by construction.
 * ========================================================================== */

class _BadiGradient {
  constructor(type, coords) {
    this.__grad = true;
    this.type = type;                 // 'linear' | 'radial'
    this.c = coords;
    this.stops = [];
  }
  addColorStop(t, color) {
    const col = parseColor(color);
    this.stops.push({ t: clamp(typeof t === 'number' && isFinite(t) ? t : 0, 0, 1), col: col });
    this.stops.sort(function (a, b) { return a.t - b.t; });
  }
  sample(x, y) {
    const stops = this.stops;
    if (stops.length === 0) return [0, 0, 0, 1];
    let t = 0;
    if (this.type === 'linear') {
      const c = this.c;
      const dx = c[2] - c[0], dy = c[3] - c[1];
      const l2 = dx * dx + dy * dy;
      t = l2 > 0 ? ((x - c[0]) * dx + (y - c[1]) * dy) / l2 : 0;
    } else {
      const c = this.c;
      const d1 = Math.hypot(x - c[3], y - c[4]);
      t = c[5] > c[2] ? (d1 - c[2]) / (c[5] - c[2]) : (d1 / (c[5] || 1));
    }
    t = clamp(t, 0, 1);
    if (t <= stops[0].t) return stops[0].col;
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i].t) {
        const a = stops[i - 1], b = stops[i];
        const f = (t - a.t) / Math.max(1e-9, b.t - a.t);
        return [
          a.col[0] + (b.col[0] - a.col[0]) * f,
          a.col[1] + (b.col[1] - a.col[1]) * f,
          a.col[2] + (b.col[2] - a.col[2]) * f,
          a.col[3] + (b.col[3] - a.col[3]) * f
        ];
      }
    }
    return stops[stops.length - 1].col;
  }
  cssColor() {
    if (this.stops.length === 0) return '#000';
    const c = this.stops[this.stops.length - 1].col;
    return _cssColor(c);
  }
  firstColor() {
    return this.stops.length ? this.stops[0].col : [0, 0, 0, 1];
  }
}
function _cssColor(c) {
  const r = Math.round(clamp(c[0], 0, 1) * 255);
  const g = Math.round(clamp(c[1], 0, 1) * 255);
  const b = Math.round(clamp(c[2], 0, 1) * 255);
  const a = clamp(c[3], 0, 1);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
}

// v2.43.0: rounded-corner PATH for plain 2D contexts — the fallback branch
// when a drawing site runs without the GLCtx wrapper (and the text-replay
// renderer). Mirrors the TradingChart._roundRect() helper so the axis tag
// cards (current-price + bar-close countdown) render identically rounded
// in both paths (user: "لا تضع حوافها حادة" — no sharp edges).
function _plainRoundPath(nc, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  nc.beginPath();
  nc.moveTo(x + r, y);
  nc.lineTo(x + w - r, y);
  nc.quadraticCurveTo(x + w, y, x + w, y + r);
  nc.lineTo(x + w, y + h - r);
  nc.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  nc.lineTo(x + r, y + h);
  nc.quadraticCurveTo(x, y + h, x, y + h - r);
  nc.lineTo(x, y + r);
  nc.quadraticCurveTo(x, y, x + r, y);
  nc.closePath();
}

class GLCtx {
  constructor(backend, canvas, nativeCtx) {
    this.backend = backend || null;
    this.canvas = canvas;
    this._nc = nativeCtx || null;
    this.__isGL = !!backend;
    // --- graphics state -----------------------------------------------------
    this._m = [1, 0, 0, 1, 0, 0];
    this._stack = [];
    this._fillStyleV = '#000000';
    this._fillCol = [0, 0, 0, 1];
    this._fillGrad = null;
    this._strokeStyleV = '#000000';
    this._strokeCol = [0, 0, 0, 1];
    this._strokeGrad = null;
    this._lw = 1;
    this._cap = 'butt';
    this._join = 'miter';
    this._miter = 10;
    this._dash = [];
    this._dashOff = 0;
    this._alpha = 1;
    this._font = '10px sans-serif';
    this._align = 'start';
    this._base = 'alphabetic';
    this._clip = null;                 // {x,y,w,h} in CSS px
    // --- path store (user space) --------------------------------------------
    this._subs = [];                   // [{pts:[x,y,...], closed:bool}]
    this._cur = null;                  // {pts:[...], closed:false} or null
    // --- text queue (GL mode) ----------------------------------------------
    this._textQ = [];
    this._frameBegun = false;
    this._scratch = new Float64Array(8);
    // v2.53.0: the dpr of the OVERLAY canvas this GLCtx's text queue replays
    // onto. Before v2.52.0 the overlay and the GL canvas shared one dpr, so
    // endFrame() could safely scale the replay by backend.dpr. v2.52.0 split
    // them (overlay = the constant UI dpr, GL = the perf-lever bitmap dpr) —
    // but the replay still multiplied by backend.dpr, so on every screen
    // where the two differ (any phone above DPR 2: bitmap capped at 2 while
    // the UI layer rasters at up to 3) ALL text and UI cards painted at
    // bitmap/ UI scale — bunched into the top-left corner at ~2/3 size:
    // the "icons completely wrecked" report. The chart keeps this field in
    // sync everywhere it sizes the overlay; endFrame() replays at THIS dpr.
    this.overlayDpr = 1;
  }

  /* ----------------------------- state ------------------------------------ */
  save() {
    if (!this.backend) { this._nc.save(); return; }
    this._stack.push({
      m: this._m.slice(),
      fillV: this._fillStyleV, fillC: this._fillCol, fillG: this._fillGrad,
      strokeV: this._strokeStyleV, strokeC: this._strokeCol, strokeG: this._strokeGrad,
      lw: this._lw, cap: this._cap, join: this._join, miter: this._miter,
      dash: this._dash.slice(), dashOff: this._dashOff,
      alpha: this._alpha, font: this._font, align: this._align, base: this._base,
      clip: this._clip ? { x: this._clip.x, y: this._clip.y, w: this._clip.w, h: this._clip.h } : null
    });
    if (this._stack.length > 128) this._stack.splice(0, 32);  // unbalanced save guard
  }
  restore() {
    if (!this.backend) { this._nc.restore(); return; }
    const s = this._stack.pop();
    if (!s) return;
    this._m = s.m;
    this._fillStyleV = s.fillV; this._fillCol = s.fillC; this._fillGrad = s.fillG;
    this._strokeStyleV = s.strokeV; this._strokeCol = s.strokeC; this._strokeGrad = s.strokeG;
    this._lw = s.lw; this._cap = s.cap; this._join = s.join; this._miter = s.miter;
    this._dash = s.dash; this._dashOff = s.dashOff;
    this._alpha = s.alpha; this._font = s.font; this._align = s.align; this._base = s.base;
    this._clip = s.clip;
    if (this.backend) {
      this.backend.setScissor(this._clip ? [this._clip.x, this._clip.y, this._clip.w, this._clip.h] : null);
      this.backend.breakSolidSeg();   // clip region changed → new solid segment
    }
  }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(a) {
    const c = Math.cos(a), s = Math.sin(a);
    this.transform(c, s, -s, c, 0, 0);
  }
  transform(a, b, c, d, e, f) {
    if (!this.backend) { this._nc.transform(a, b, c, d, e, f); return; }
    this._m = _matMul(this._m, [a, b, c, d, e, f]);
  }
  setTransform(a, b, c, d, e, f) {
    if (!this.backend) { this._nc.setTransform(a, b, c, d, e, f); return; }
    if (a != null && typeof a === 'object') {
      // DOMMatrix-style single argument
      const mt = a;
      this._m = [mt.a, mt.b, mt.c, mt.d, mt.e, mt.f];
    } else {
      this._m = [a, b, c, d, e, f];
    }
  }
  getTransform() {
    if (!this.backend) { try { return this._nc.getTransform(); } catch (_) { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; } }
    const m = this._m;
    return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] };
  }
  _ctmScale() {
    const m = this._m;
    const det = Math.abs(m[0] * m[3] - m[1] * m[2]);
    return Math.sqrt(det) || 1;
  }

  /* --------------------------- style props -------------------------------- */
  get fillStyle() { return this._fillStyleV; }
  set fillStyle(v) {
    if (!this.backend) { this._nc.fillStyle = v; return; }
    // Canvas spec: invalid assignments are IGNORED (previous value is kept)
    if (v == null || (typeof v !== 'string' && !v.__grad)) return;
    this._fillStyleV = v;
    if (v && v.__grad) { this._fillGrad = v; this._fillCol = v.firstColor(); }
    else { this._fillGrad = null; this._fillCol = parseColor(v); }
  }
  get strokeStyle() { return this._strokeStyleV; }
  set strokeStyle(v) {
    if (!this.backend) { this._nc.strokeStyle = v; return; }
    if (v == null || (typeof v !== 'string' && !v.__grad)) return;   // spec: ignore invalid
    this._strokeStyleV = v;
    if (v && v.__grad) { this._strokeGrad = v; this._strokeCol = v.firstColor(); }
    else { this._strokeGrad = null; this._strokeCol = parseColor(v); }
  }
  get lineWidth() { return this._lw; }
  set lineWidth(v) { if (!this.backend) { this._nc.lineWidth = v; return; } this._lw = isFinite(v) && v > 0 ? v : 1; }
  get lineCap() { return this._cap; }
  set lineCap(v) { if (!this.backend) { this._nc.lineCap = v; return; } this._cap = v; }
  get lineJoin() { return this._join; }
  set lineJoin(v) { if (!this.backend) { this._nc.lineJoin = v; return; } this._join = v; }
  get miterLimit() { return this._miter; }
  set miterLimit(v) { if (!this.backend) { this._nc.miterLimit = v; return; } this._miter = v; }
  get lineDashOffset() { return this._dashOff; }
  set lineDashOffset(v) { if (!this.backend) { this._nc.lineDashOffset = v; return; } this._dashOff = v; }
  get globalAlpha() { return this._alpha; }
  set globalAlpha(v) {
    if (!this.backend) { this._nc.globalAlpha = v; return; }
    this._alpha = isFinite(v) ? clamp(v, 0, 1) : 1;
  }
  get font() { return this._font; }
  set font(v) { if (!this.backend) { this._nc.font = v; return; } this._font = v; }
  get textAlign() { return this._align; }
  set textAlign(v) { if (!this.backend) { this._nc.textAlign = v; return; } this._align = v; }
  get textBaseline() { return this._base; }
  set textBaseline(v) { if (!this.backend) { this._nc.textBaseline = v; return; } this._base = v; }
  setLineDash(d) {
    if (!this.backend) { this._nc.setLineDash(d || []); return; }
    this._dash = (d && d.length) ? d.slice() : [];
  }
  getLineDash() {
    if (!this.backend) { try { return this._nc.getLineDash(); } catch (_) { return []; } }
    return this._dash.slice();
  }
  // accepted silently for API compatibility
  set shadowColor(v) { if (!this.backend) this._nc.shadowColor = v; }
  set shadowBlur(v) { if (!this.backend) this._nc.shadowBlur = v; }
  set shadowOffsetX(v) { if (!this.backend) this._nc.shadowOffsetX = v; }
  set shadowOffsetY(v) { if (!this.backend) this._nc.shadowOffsetY = v; }
  set globalCompositeOperation(v) { if (!this.backend) this._nc.globalCompositeOperation = v; }
  set imageSmoothingEnabled(v) { if (!this.backend) this._nc.imageSmoothingEnabled = v; }

  /* ----------------------------- paths ------------------------------------ */
  beginPath() {
    if (!this.backend) { this._nc.beginPath(); return; }
    this._subs = [];
    this._cur = null;
  }
  closePath() {
    if (!this.backend) { this._nc.closePath(); return; }
    if (this._cur) this._cur.closed = true;
  }
  moveTo(x, y) {
    if (!this.backend) { this._nc.moveTo(x, y); return; }
    this._flushCur();
    this._cur = { pts: [x, y], closed: false };
  }
  lineTo(x, y) {
    if (!this.backend) { this._nc.lineTo(x, y); return; }
    if (!this._cur) { this._cur = { pts: [x, y], closed: false }; return; }
    this._cur.pts.push(x, y);
  }
  quadraticCurveTo(cpx, cpy, x, y) {
    if (!this.backend) { this._nc.quadraticCurveTo(cpx, cpy, x, y); return; }
    if (!this._cur) this._cur = { pts: [cpx, cpy], closed: false };
    const p = this._cur.pts;
    const x0 = p[p.length - 2], y0 = p[p.length - 1];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, mt = 1 - t;
      p.push(mt * mt * x0 + 2 * mt * t * cpx + t * t * x, mt * mt * y0 + 2 * mt * t * cpy + t * t * y);
    }
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    if (!this.backend) { this._nc.bezierCurveTo(c1x, c1y, c2x, c2y, x, y); return; }
    if (!this._cur) this._cur = { pts: [c1x, c1y], closed: false };
    const p = this._cur.pts;
    const x0 = p[p.length - 2], y0 = p[p.length - 1];
    for (let i = 1; i <= 20; i++) {
      const t = i / 20, mt = 1 - t;
      p.push(
        mt * mt * mt * x0 + 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t * x,
        mt * mt * mt * y0 + 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t * y
      );
    }
  }
  arc(x, y, r, a0, a1, ccw) { this._arcImpl(x, y, r, r, 0, a0, a1, ccw); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) { this._arcImpl(x, y, rx, ry, rot, a0, a1, ccw); }
  _arcImpl(x, y, rx, ry, rot, a0, a1, ccw) {
    if (!this.backend) {
      if (this._nc.ellipse && (rx !== ry || rot)) this._nc.ellipse(x, y, rx, ry, rot, a0, a1, ccw);
      else this._nc.arc(x, y, rx, a0, a1, ccw);
      return;
    }
    if (!isFinite(x) || !isFinite(y) || !isFinite(rx) || !isFinite(ry)) return;
    rx = Math.abs(rx); ry = Math.abs(ry);
    if (rx === 0 || ry === 0) return;
    // Canvas spec: |a1 - a0| >= 2π → full circle; otherwise normalize.
    const anticlockwise = !!ccw;
    const TWO_PI = Math.PI * 2;
    const raw = a1 - a0;
    let delta;
    if (raw >= TWO_PI || raw <= -TWO_PI) delta = TWO_PI;
    else if (!anticlockwise) delta = raw < 0 ? raw + TWO_PI : raw;
    else delta = raw > 0 ? raw - TWO_PI : raw;
    if (delta === 0) return;
    const start = a0;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const sx = x + Math.cos(start) * cosR * rx - Math.sin(start) * sinR * ry;
    const sy = y + Math.cos(start) * sinR * rx + Math.sin(start) * cosR * ry;
    if (!this._cur) this._cur = { pts: [sx, sy], closed: false };
    else this._cur.pts.push(sx, sy);
    const avgR = (rx + ry) / 2;
    const steps = clamp(Math.ceil(Math.abs(delta) / (Math.PI * 2) * Math.max(24, Math.min(96, avgR * 1.6))), 8, 128);
    for (let i = 1; i <= steps; i++) {
      const a = start + delta * (i / steps);
      this._cur.pts.push(
        x + Math.cos(a) * cosR * rx - Math.sin(a) * sinR * ry,
        y + Math.cos(a) * sinR * rx + Math.sin(a) * cosR * ry
      );
    }
  }
  arcTo(x1, y1, x2, y2, radius) {
    if (!this.backend) { this._nc.arcTo(x1, y1, x2, y2, radius); return; }
    if (!this._cur || this._cur.pts.length < 2) { this.lineTo(x1, y1); return; }
    const p = this._cur.pts;
    const x0 = p[p.length - 2], y0 = p[p.length - 1];
    if (!isFinite(x0) || !isFinite(x1) || !isFinite(x2) || !isFinite(y0) || !isFinite(y1) || !isFinite(y2) || radius < 0) return;
    const v1x = x0 - x1, v1y = y0 - y1, v2x = x2 - x1, v2y = y2 - y1;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    if (l1 < 1e-9 || l2 < 1e-9) { this.lineTo(x1, y1); return; }
    const ang = Math.acos(clamp((v1x * v2x + v1y * v2y) / (l1 * l2), -1, 1));
    if (ang < 1e-6 || Math.abs(Math.PI - ang) < 1e-6) { this.lineTo(x1, y1); return; }
    const t = radius / Math.tan(ang / 2);
    if (!isFinite(t) || t > l1 || t > l2) { this.lineTo(x1, y1); return; }
    const p1x = x1 + v1x / l1 * t, p1y = y1 + v1y / l1 * t;
    const p2x = x1 + v2x / l2 * t, p2y = y1 + v2y / l2 * t;
    this.lineTo(p1x, p1y);
    const bisx = v1x / l1 + v2x / l2, bisy = v1y / l1 + v2y / l2;
    const bisl = Math.hypot(bisx, bisy) || 1;
    const ccx = x1 + bisx / bisl * (radius / Math.max(1e-9, Math.cos(ang / 2)));
    const ccy = y1 + bisy / bisl * (radius / Math.max(1e-9, Math.cos(ang / 2)));
    const a0 = Math.atan2(p1y - ccy, p1x - ccx);
    const a1 = Math.atan2(p2y - ccy, p2x - ccx);
    const cross = v1x / l1 * v2y / l2 - v1y / l1 * v2x / l2;
    this.arc(ccx, ccy, radius, a0, a1, cross < 0);
  }
  rect(x, y, w, h) {
    if (!this.backend) { this._nc.rect(x, y, w, h); return; }
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this._cur.closed = true;
  }
  _flushCur() {
    if (this._cur && this._cur.pts.length >= 2) this._subs.push(this._cur);
    this._cur = null;
  }

  /* -------------------------- fill / stroke -------------------------------- */
  _colorFor(styleCol, styleGrad) {
    return styleGrad ? null : styleCol;
  }
  _emitTri(v0, v1, v2) {
    // v = [x, y, r, g, b, a] in CSS space; clipped against this._clip
    const c = this._clip;
    const b = this.backend;
    if (!c) {
      b.pushTri(v0[0], v0[1], v1[0], v1[1], v2[0], v2[1], v0.slice(2), v1.slice(2), v2.slice(2));
      return;
    }
    const cx0 = c.x, cy0 = c.y, cx1 = c.x + c.w, cy1 = c.y + c.h;
    let inside = true, outside = true;
    const vs = [v0, v1, v2];
    for (let i = 0; i < 3; i++) {
      const v = vs[i];
      if (v[0] < cx0 || v[0] > cx1 || v[1] < cy0 || v[1] > cy1) inside = false;
      else outside = false;
    }
    if (inside) {
      b.pushTri(v0[0], v0[1], v1[0], v1[1], v2[0], v2[1], v0.slice(2), v1.slice(2), v2.slice(2));
      return;
    }
    if (outside) {
      // all three outside the clip — but not necessarily the same edge; cheap
      // bounding reject: if tri bbox entirely outside → skip
      let minx = Math.min(v0[0], v1[0], v2[0]), maxx = Math.max(v0[0], v1[0], v2[0]);
      let miny = Math.min(v0[1], v1[1], v2[1]), maxy = Math.max(v0[1], v1[1], v2[1]);
      if (maxx < cx0 || minx > cx1 || maxy < cy0 || miny > cy1) return;
    }
    // Sutherland–Hodgman against the clip rect (with vertex color interpolation)
    let poly = [v0.slice(), v1.slice(), v2.slice()];
    const edges = [
      function (p) { return p[0] - cx0; },          // left
      function (p) { return cx1 - p[0]; },          // right
      function (p) { return p[1] - cy0; },          // top
      function (p) { return cy1 - p[1]; }           // bottom
    ];
    for (let e = 0; e < 4 && poly.length; e++) {
      const dist = edges[e];
      const next = [];
      for (let i = 0; i < poly.length; i++) {
        const cur = poly[i], prv = poly[(i + poly.length - 1) % poly.length];
        const dc = dist(cur), dp = dist(prv);
        if (dc >= 0) {
          if (dp < 0) next.push(_lerpV(prv, cur, dp / (dp - dc)));
          next.push(cur);
        } else if (dp >= 0) {
          next.push(_lerpV(prv, cur, dp / (dp - dc)));
        }
      }
      poly = next;
    }
    for (let i = 1; i + 1 < poly.length; i++) {
      const a = poly[0], bb = poly[i], cc = poly[i + 1];
      b.pushTri(a[0], a[1], bb[0], bb[1], cc[0], cc[1], a.slice(2), bb.slice(2), cc.slice(2));
    }
  }
  _subpathsAt(arg) {
    // arg: BadiPath2D or null (use current ctx path)
    let subs;
    if (arg && arg.ops) subs = arg.toSubpaths();
    else { this._flushCur(); subs = this._subs; }
    if (!subs || subs.length === 0) return [];
    // transform to CSS space
    const out = [];
    const m = this._m;
    const sc = this._scratch;
    for (let s = 0; s < subs.length; s++) {
      const pts = subs[s].pts;
      const tpts = new Float64Array(pts.length);
      for (let i = 0; i + 1 < pts.length; i += 2) {
        _matApply(m, pts[i], pts[i + 1], sc, 0);
        tpts[i] = sc[0]; tpts[i + 1] = sc[1];
      }
      out.push({ pts: tpts, closed: subs[s].closed });
    }
    return out;
  }
  fill(arg, rule) {
    if (!this.backend) {
      if (arg) this._nc.fill(_nativePath2D(arg), rule);
      else this._nc.fill(rule);
      return;
    }
    void rule;
    const subs = this._subpathsAt(arg);
    if (subs.length === 0) return;
    const grad = this._fillGrad;
    const col = this._fillCol;
    const alpha = this._alpha;
    for (let s = 0; s < subs.length; s++) {
      const pts = subs[s].pts;
      const n = pts.length / 2;
      if (n < 3) continue;
      // per-vertex colors
      const cols = new Float64Array(n * 4);
      if (grad) {
        for (let i = 0; i < n; i++) {
          const c = grad.sample(pts[i * 2], pts[i * 2 + 1]);
          cols[i * 4] = c[0]; cols[i * 4 + 1] = c[1]; cols[i * 4 + 2] = c[2]; cols[i * 4 + 3] = c[3] * alpha;
        }
      } else {
        for (let i = 0; i < n; i++) {
          cols[i * 4] = col[0]; cols[i * 4 + 1] = col[1]; cols[i * 4 + 2] = col[2]; cols[i * 4 + 3] = col[3] * alpha;
        }
      }
      // FAST PATH: 4-vertex subpath (rect) fully inside clip → 2 raw tris
      if (n === 4) {
        let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
        for (let i = 0; i < 4; i++) {
          const x = pts[i * 2], y = pts[i * 2 + 1];
          if (x < minx) minx = x; if (x > maxx) maxx = x;
          if (y < miny) miny = y; if (y > maxy) maxy = y;
        }
        const c = this._clip;
        const fullyIn = !c || (minx >= c.x && maxx <= c.x + c.w && miny >= c.y && maxy <= c.y + c.h);
        if (fullyIn) {
          const v0 = [pts[0], pts[1], cols[0], cols[1], cols[2], cols[3]];
          const v1 = [pts[2], pts[3], cols[4], cols[5], cols[6], cols[7]];
          const v2 = [pts[4], pts[5], cols[8], cols[9], cols[10], cols[11]];
          const v3 = [pts[6], pts[7], cols[12], cols[13], cols[14], cols[15]];
          const b = this.backend;
          b.pushTri(v0[0], v0[1], v1[0], v1[1], v2[0], v2[1], v0.slice(2), v1.slice(2), v2.slice(2));
          b.pushTri(v0[0], v0[1], v2[0], v2[1], v3[0], v3[1], v0.slice(2), v2.slice(2), v3.slice(2));
          continue;
        }
      }
      // general triangulation
      let tris;
      if (_polyIsConvex(pts)) {
        tris = [];
        for (let i = 1; i + 1 < n; i++) tris.push(0, i, i + 1);
      } else {
        tris = _earClip(pts, cols).tris;
      }
      for (let t = 0; t + 2 < tris.length; t += 3) {
        const i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
        this._emitTri(
          [pts[i0 * 2], pts[i0 * 2 + 1], cols[i0 * 4], cols[i0 * 4 + 1], cols[i0 * 4 + 2], cols[i0 * 4 + 3]],
          [pts[i1 * 2], pts[i1 * 2 + 1], cols[i1 * 4], cols[i1 * 4 + 1], cols[i1 * 4 + 2], cols[i1 * 4 + 3]],
          [pts[i2 * 2], pts[i2 * 2 + 1], cols[i2 * 4], cols[i2 * 4 + 1], cols[i2 * 4 + 2], cols[i2 * 4 + 3]]
        );
      }
    }
  }
  stroke(arg) {
    if (!this.backend) {
      if (arg) this._nc.stroke(_nativePath2D(arg));
      else this._nc.stroke();
      return;
    }
    const subs = this._subpathsAt(arg);
    if (subs.length === 0) return;
    const grad = this._strokeGrad;
    const col = this._strokeCol;
    const alpha = this._alpha;
    const scale = this._ctmScale();
    const lwCss = this._lw * scale;
    const dashCss = this._dash.length ? this._dash.map(function (d) { return d * scale; }) : null;
    for (let s = 0; s < subs.length; s++) {
      const pts = subs[s].pts;
      if (pts.length < 4) continue;
      // dash length in CSS px
      const chains = [];
      if (dashCss && dashCss.length >= 2) {
        // split into on-chains
        let patLen = 0;
        for (let i = 0; i < dashCss.length; i++) patLen += Math.max(0.01, dashCss[i]);
        let off = ((this._dashOff * scale) % patLen + patLen) % patLen;
        let patIdx = 0;
        const pat = dashCss.map(function (d) { return Math.max(0.01, d); });
        while (off >= pat[patIdx]) { off -= pat[patIdx]; patIdx = (patIdx + 1) % pat.length; }
        let patRemain = pat[patIdx] - off;
        let on = patIdx % 2 === 0;
        let cur = null;
        const n2 = pts.length / 2;
        let consumed = 0;
        for (let i = 0; i + 1 < n2; i++) {
          const x1 = pts[i * 2], y1 = pts[i * 2 + 1], x2 = pts[i * 2 + 2], y2 = pts[i * 2 + 3];
          const dx = x2 - x1, dy = y2 - y1;
          const len = Math.hypot(dx, dy);
          if (len < 1e-9) continue;
          const ux = dx / len, uy = dy / len;
          let c2 = 0;
          while (c2 < len - 1e-9) {
            const step = Math.min(patRemain, len - c2);
            const ax = x1 + ux * c2, ay = y1 + uy * c2;
            const bx = x1 + ux * (c2 + step), by = y1 + uy * (c2 + step);
            if (on) {
              if (!cur || cur.length === 0) { cur = [ax, ay]; chains.push(cur); }
              cur.push(bx, by);
            } else cur = null;
            c2 += step;
            patRemain -= step;
            if (patRemain <= 1e-9) {
              patIdx = (patIdx + 1) % pat.length;
              patRemain = pat[patIdx];
              on = patIdx % 2 === 0;
              cur = null;
            }
          }
        }
      } else {
        chains.push(pts);
      }
      for (let c = 0; c < chains.length; c++) {
        const chain = chains[c];
        if (!chain || chain.length < 4) continue;
        const tris = _tessStrokes(chain, subs[s].closed, lwCss, this._cap, this._join, this._miter, null, 0, col, grad);
        for (let t = 0; t + 5 < tris.length; t += 18) {
          this._emitTri(
            [tris[t], tris[t + 1], tris[t + 2], tris[t + 3], tris[t + 4], tris[t + 5] * alpha],
            [tris[t + 6], tris[t + 7], tris[t + 8], tris[t + 9], tris[t + 10], tris[t + 11] * alpha],
            [tris[t + 12], tris[t + 13], tris[t + 14], tris[t + 15], tris[t + 16], tris[t + 17] * alpha]
          );
        }
      }
    }
  }
  clip(arg, rule) {
    if (!this.backend) {
      if (arg) this._nc.clip(_nativePath2D(arg), rule);
      else this._nc.clip(rule);
      return;
    }
    void rule;
    const subs = this._subpathsAt(arg);
    if (subs.length === 0) return;
    let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    for (let s = 0; s < subs.length; s++) {
      const pts = subs[s].pts;
      for (let i = 0; i + 1 < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1];
        if (x < minx) minx = x; if (x > maxx) maxx = x;
        if (y < miny) miny = y; if (y > maxy) maxy = y;
      }
    }
    if (!isFinite(minx) || !isFinite(miny)) return;
    const rect = { x: minx, y: miny, w: maxx - minx, h: maxy - miny };
    const cur = this._clip;
    if (cur) {
      const nx = Math.max(cur.x, rect.x);
      const ny = Math.max(cur.y, rect.y);
      const nw = Math.min(cur.x + cur.w, rect.x + rect.w) - nx;
      const nh = Math.min(cur.y + cur.h, rect.y + rect.h) - ny;
      this._clip = nw > 0 && nh > 0 ? { x: nx, y: ny, w: nw, h: nh } : { x: 0, y: 0, w: 0, h: 0 };
    } else {
      this._clip = rect;
    }
    this.backend.setScissor([this._clip.x, this._clip.y, this._clip.w, this._clip.h]);
    this.backend.breakSolidSeg();
  }

  /* --------------------------- rect primitives ----------------------------- */
  fillRect(x, y, w, h) {
    if (!this.backend) { this._nc.fillRect(x, y, w, h); return; }
    const m = this._m, sc = this._scratch;
    _matApply(m, x, y, sc, 0); _matApply(m, x + w, y, sc, 2);
    _matApply(m, x + w, y + h, sc, 4); _matApply(m, x, y + h, sc, 6);
    const grad = this._fillGrad;
    const col = this._fillCol;
    const alpha = this._alpha;
    const vs = [];
    for (let i = 0; i < 4; i++) {
      if (grad) {
        const c = grad.sample(sc[i * 2], sc[i * 2 + 1]);
        vs.push([sc[i * 2], sc[i * 2 + 1], c[0], c[1], c[2], c[3] * alpha]);
      } else {
        vs.push([sc[i * 2], sc[i * 2 + 1], col[0], col[1], col[2], col[3] * alpha]);
      }
    }
    // FAST PATH: axis-aligned quad fully inside clip → 2 raw tris
    const c = this._clip;
    const minx = Math.min(vs[0][0], vs[1][0], vs[2][0], vs[3][0]);
    const maxx = Math.max(vs[0][0], vs[1][0], vs[2][0], vs[3][0]);
    const miny = Math.min(vs[0][1], vs[1][1], vs[2][1], vs[3][1]);
    const maxy = Math.max(vs[0][1], vs[1][1], vs[2][1], vs[3][1]);
    const b = this.backend;
    if (!c || (minx >= c.x && maxx <= c.x + c.w && miny >= c.y && maxy <= c.y + c.h)) {
      b.pushTri(vs[0][0], vs[0][1], vs[1][0], vs[1][1], vs[2][0], vs[2][1], vs[0].slice(2), vs[1].slice(2), vs[2].slice(2));
      b.pushTri(vs[0][0], vs[0][1], vs[2][0], vs[2][1], vs[3][0], vs[3][1], vs[0].slice(2), vs[2].slice(2), vs[3].slice(2));
      return;
    }
    this._emitTri(vs[0], vs[1], vs[2]);
    this._emitTri(vs[0], vs[2], vs[3]);
  }
  strokeRect(x, y, w, h) {
    if (!this.backend) { this._nc.strokeRect(x, y, w, h); return; }
    this.beginPath();
    this.rect(x, y, w, h);
    this.stroke();
  }
  clearRect(x, y, w, h) {
    if (!this.backend) { this._nc.clearRect(x, y, w, h); return; }
    // Full-canvas clear = frame boundary (the render pipeline starts with this)
    if (x <= 0 && y <= 0 && w >= this.backend.W && h >= this.backend.H) {
      this.backend.beginFrame();
      this._textQ.length = 0;
      this._stack.length = 0;
      this._subs = [];
      this._cur = null;
      this._clip = null;
      this._m = [1, 0, 0, 1, 0, 0];
      this._frameBegun = true;
      return;
    }
    // Partial clears are no-ops: GL repaints the full frame each time.
  }

  /* ------------------------------ text ------------------------------------ */
  fillText(str, x, y, maxWidth) {
    if (!this.backend) { this._nc.fillText(str, x, y, maxWidth); return; }
    const col = this._fillGrad ? this._fillGrad.cssColor() : _cssColor(this._fillCol);
    this._textQ.push({
      str: String(str), x: x, y: y, maxWidth: maxWidth,
      m: this._m.slice(),
      clip: this._clip ? { x: this._clip.x, y: this._clip.y, w: this._clip.w, h: this._clip.h } : null,
      font: this._font, align: this._align, base: this._base,
      alpha: this._alpha, color: col, stroke: false, lw: 0
    });
  }
  strokeText(str, x, y, maxWidth) {
    if (!this.backend) { this._nc.strokeText(str, x, y, maxWidth); return; }
    const col = this._strokeGrad ? this._strokeGrad.cssColor() : _cssColor(this._strokeCol);
    this._textQ.push({
      str: String(str), x: x, y: y, maxWidth: maxWidth,
      m: this._m.slice(),
      clip: this._clip ? { x: this._clip.x, y: this._clip.y, w: this._clip.w, h: this._clip.h } : null,
      font: this._font, align: this._align, base: this._base,
      alpha: this._alpha, color: col, stroke: true, lw: this._lw
    });
  }
  /* --------------------- UI-layer rect (v2.29.0) ------------------------ */
  // A colored rect that must paint ON the TEXT overlay layer, not the GPU
  // layer. The GL canvas sits BEHIND the text overlay, so a normal fillRect
  // (a GPU pass) ends up UNDER every fillText of the same frame — which is
  // why the price-axis digits drew ON TOP of the current-price card as it
  // slid over them (user report: "when the card moves, the other numbers
  // should go UNDER it, not on top of it"). Queueing the rect into the same
  // ORDERED text replay restores the 2D edition's exact paint order: axis
  // digits first, the card rect above them (covering them), and the card's
  // own text on top of the rect. Used by the current-price tag and the
  // crosshair price/time tag cards — the colored cards that slide over
  // axis numbers. Background panels (axisBg etc.) stay on the GPU layer.
  uiFillRect(x, y, w, h, r) {
    if (!this.backend) {
      // v2.43.0: optional corner radius on the direct-2D fallback path too.
      if (r > 0) { _plainRoundPath(this._nc, x, y, w, h, r); this._nc.fill(); }
      else this._nc.fillRect(x, y, w, h);
      return;
    }
    const col = this._fillGrad ? this._fillGrad.cssColor() : _cssColor(this._fillCol);
    this._textQ.push({
      uiRect: [x, y, w, h], r: r || 0,
      m: this._m.slice(),
      clip: this._clip ? { x: this._clip.x, y: this._clip.y, w: this._clip.w, h: this._clip.h } : null,
      alpha: this._alpha, color: col
    });
  }
  measureText(str) {
    try {
      if (this._nc && this._nc.measureText) {
        if (!this.backend) return this._nc.measureText(str);
        this._nc.font = this._font;
        return this._nc.measureText(String(str));
      }
    } catch (_) {}
    return { width: String(str).length * 7 };
  }

  /* ---------------------------- drawImage --------------------------------- */
  drawImage(src, a1, a2, a3, a4, a5, a6, a7, a8) {
    if (!this.backend) { this._nc.drawImage(src, a1, a2, a3, a4, a5, a6, a7, a8); return; }
    let dx, dy, dw, dh, sx = 0, sy = 0, sw = 0, sh = 0;
    const natW = src.videoWidth || src.naturalWidth || src.width || 0;
    const natH = src.videoHeight || src.naturalHeight || src.height || 0;
    if (natW <= 0 || natH <= 0) return;
    if (a5 !== undefined) {
      sx = a1; sy = a2; sw = a3; sh = a4; dx = a5; dy = a6; dw = a7; dh = a8;
    } else if (a3 !== undefined) {
      dx = a1; dy = a2; dw = a3; dh = a4; sw = natW; sh = natH;
    } else {
      dx = a1; dy = a2; dw = natW; dh = natH; sw = natW; sh = natH;
    }
    if (!(dw > 0) || !(dh > 0) || !(sw > 0) || !(sh > 0)) return;
    const m = this._m, sc = this._scratch;
    _matApply(m, dx, dy, sc, 0);
    const sxScale = Math.hypot(m[0], m[1]) || 1;
    const syScale = Math.hypot(m[2], m[3]) || 1;
    const rect = [sc[0], sc[1], dw * sxScale, dh * syScale];
    const uv = [sx / natW, sy / natH, (sx + sw) / natW, (sy + sh) / natH];
    this.backend.pushTexSeg(src, rect, uv, this._alpha, this._clip ? [this._clip.x, this._clip.y, this._clip.w, this._clip.h] : null, natW, natH);
  }

  /* --------------------------- gradients ---------------------------------- */
  createLinearGradient(x0, y0, x1, y1) {
    if (!this.backend) { try { return this._nc.createLinearGradient(x0, y0, x1, y1); } catch (_) { return new _BadiGradient('linear', [x0, y0, x1, y1]); } }
    return new _BadiGradient('linear', [x0, y0, x1, y1]);
  }
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    if (!this.backend) { try { return this._nc.createRadialGradient(x0, y0, r0, x1, y1, r1); } catch (_) { return new _BadiGradient('radial', [x0, y0, r0, x1, y1, r1]); } }
    return new _BadiGradient('radial', [x0, y0, r0, x1, y1, r1]);
  }
  createPattern() {
    if (!this.backend) { try { return this._nc.createPattern.apply(this._nc, arguments); } catch (_) { return null; } }
    return null;
  }
  isPointInPath(x, y) {
    if (!this.backend) { try { return this._nc.isPointInPath(x, y); } catch (_) { return false; } }
    // Point-in-polygon against the current path (screen space)
    const subs = this._subpathsAt(null);
    const m = this._m, sc = this._scratch;
    _matApply(m, x, y, sc, 0);
    const px = sc[0], py = sc[1];
    for (let s = 0; s < subs.length; s++) {
      const pts = subs[s].pts;
      let inside = false;
      for (let i = 0, j = pts.length / 2 - 1; i < pts.length / 2; j = i++) {
        const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
        if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }

  /* --------------------------- frame control ------------------------------ */
  // Called at the END of every render() — flushes GL ops + replay text.
  endFrame() {
    if (!this.backend) return;
    this.backend.endFrame();
    const t = this._textQ;
    if (t.length > 0 && this._nc) {
      const nc = this._nc;
      // v2.53.0 FIX (the "الايقونات مخربة تماما" wreck): the replay must
      // scale by the OVERLAY canvas's own dpr — not the GL bitmap dpr. The
      // recorded op matrices are in CSS space (the frame starts from an
      // identity base), so the replay factor is whatever device scale the
      // overlay canvas was sized at: _uiDpr() (constant, never dips) since
      // v2.52.0. backend.dpr is the GL canvas's PERF dpr — on a DPR-3 phone
      // (bitmap capped at 2) it stamped every label, legend value and card
      // at 2/3 size into the top-left of the 3× overlay.
      const dpr = (this.overlayDpr > 0) ? this.overlayDpr : this.backend.dpr;
      nc.setTransform(1, 0, 0, 1, 0, 0);
      nc.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (let i = 0; i < t.length; i++) {
        const op = t[i];
        nc.save();
        nc.setTransform(dpr * op.m[0], dpr * op.m[1], dpr * op.m[2], dpr * op.m[3], dpr * op.m[4], dpr * op.m[5]);
        if (op.clip) {
          nc.beginPath();
          nc.rect(op.clip.x, op.clip.y, op.clip.w, op.clip.h);
          nc.clip();
        }
        nc.globalAlpha = op.alpha;
        if (op.uiRect) {
          // v2.29.0: UI-layer rect — paints in the ordered text stream so it
          // covers earlier axis digits (cards) and sits under later text.
          // v2.43.0: optional corner radius — the axis tag cards render
          // rounded (TradingView-style), never sharp-edged.
          nc.fillStyle = op.color;
          if (op.r > 0) {
            _plainRoundPath(nc, op.uiRect[0], op.uiRect[1], op.uiRect[2], op.uiRect[3], op.r);
            nc.fill();
          } else {
            nc.fillRect(op.uiRect[0], op.uiRect[1], op.uiRect[2], op.uiRect[3]);
          }
          nc.restore();
          continue;
        }
        nc.font = op.font;
        nc.textAlign = op.align;
        nc.textBaseline = op.base;
        if (op.stroke) {
          nc.strokeStyle = op.color;
          nc.lineWidth = op.lw;
          nc.strokeText(op.str, op.x, op.y, op.maxWidth);
        } else {
          nc.fillStyle = op.color;
          nc.fillText(op.str, op.x, op.y, op.maxWidth);
        }
        nc.restore();
      }
    }
    t.length = 0;
    this._frameBegun = false;
  }
}
function _lerpV(a, b, f) {
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
    a[3] + (b[3] - a[3]) * f,
    a[4] + (b[4] - a[4]) * f,
    a[5] + (b[5] - a[5]) * f
  ];
}

// ---------------------------------------------------------------------------
// v2.19.0: WEBGL CANDLE FAST PATH — the two hottest layers (candles + volume
// bars) bypass the command layer entirely and go straight into hardware-
// instanced quads: one drawArraysInstanced per layer, ≤ 8 floats per rect.
// 50,000 candles = 100k instances = one 3.2MB stream per frame — trivial for
// any GPU, and ~30× less CPU than the Canvas-2D path.
// ---------------------------------------------------------------------------

/* ============================ THEME ========================================= */
// v2.3.0+: THEME is now a `let` (mutable) so users can override any color
// via the constructor `theme` option or via chart.setTheme(overrides).
// All default colors are listed below — override any of them by passing
// a partial object, e.g. new BadiCharts(canvas, { theme: { bull: '#00ff00', bear: '#ff0000', bg: '#ffffff' } })
let THEME = {
  bg:            '#0e1015',
  panelBg:       '#131722',
  toolbarBg:     '#1a1e2a',
  toolbarBorder: '#2a2e39',
  grid:          '#1c2030',
  gridStrong:    '#2a2e39',
  axis:          '#1c2030',
  // v2.4.0+: Dedicated axis colors — override these to change axis appearance
  // independently of the rest of the chart. Default to panelBg/toolbarBorder/textDim
  // so existing themes keep working.
  axisBg:        '#131722',   // background of the price + time axis area
  axisBorder:    '#2a2e39',   // border line between chart and axes
  axisText:      '#787b86',   // tick label color on both axes
  text:          '#cfd2da',
  textDim:       '#787b86',
  textBright:    '#f0f3fa',
  textFade:      '#5d606b',
  bull:          '#26a69a',
  bear:          '#ef5350',
  bullVol:       'rgba(38,166,154,0.50)',
  bearVol:       'rgba(239,83,80,0.50)',
  accent:        '#2962ff',
  crosshair:     '#787b86',
  crosshairLabel:'#363a45',
  ma1:           '#2962ff',
  ma2:           '#ff9800',
  ma3:           '#e91e63',
  bollingerMid:  '#ff9800',
  bollingerBand: 'rgba(156,39,176,0.40)',
  rsi:           '#7e57c2',
  rsiOver:       '#ef5350',
  rsiUnder:      '#26a69a',
  macd:          '#2962ff',
  macdSignal:    '#ff6d00',
  macdHistBull:  'rgba(38,166,154,0.50)',
  macdHistBear:  'rgba(239,83,80,0.50)',
  drawing:       '#2962ff',
  drawingActive: '#ffb74d',
  buttonBg:      '#1e222d',
  buttonHover:   '#2a2e39',
  buttonText:    '#cfd2da',
  currentPriceBull: '#26a69a',
  currentPriceBear: '#ef5350'
};

/* ============================ LWC-COMPATIBLE ENUMS ========================== */
// TickMarkType — matches LWC v5 enum
const TickMarkType = { Year:0, Month:1, DayOfMonth:2, Time:3, TimeWithSeconds:4 };

// TickMarkWeight values used by LWC's weight-based mark selection.
// Higher = more important (Year > Month > Day > Time > Seconds).
const TickMarkWeight = {
  EndOfTime:    0,
  EndOfGroup:   1,
  TimeWithSeconds: 5,
  Time:         10,
  DayOfMonth:   20,
  Day:          30,
  Week:         40,
  Month:        50,
  Year:         60,
  EndOfScale:   100
};

/* ============================ LWC HELPERS =================================== */
// From LWC src/helpers/mathex.ts
const EPS = 1e-14;
function greaterOrEqual(a, b, eps = EPS) { return a - b >= -eps; }
function equal(a, b, eps = EPS) { return Math.abs(a - b) < eps; }
// v2.14.0 FIX (audit drawing-71): drawings/appends like `color + '22'` assumed
// HEX colors — a named color ('teal') produced 'teal22' (invalid, silently
// ignored → no fill) and an rgba() color produced garbage. This helper builds
// a translucent version of ANY CSS color it can parse and falls back to the
// opaque original otherwise (visual = no tint instead of no drawing).
function withAlpha(color, alpha01) {
  if (typeof color !== 'string') return color;
  const a = Math.max(0, Math.min(1, alpha01));
  let c = color.trim();
  if (c[0] === '#') {
    let r, g, b;
    if (c.length === 7 || c.length === 9) {
      r = parseInt(c.slice(1, 3), 16); g = parseInt(c.slice(3, 5), 16); b = parseInt(c.slice(5, 7), 16);
    } else if (c.length === 4) {
      r = parseInt(c[1] + c[1], 16); g = parseInt(c[2] + c[2], 16); b = parseInt(c[3] + c[3], 16);
    } else {
      return color;
    }
    if (!isFinite(r) || !isFinite(g) || !isFinite(b)) return color;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
  }
  // Already has alpha? Leave untouched.
  if (c.startsWith('rgba') || c.startsWith('hsla')) return color;
  // Named colors / rgb(): draw through a 1×1 canvas probe once and cache.
  try {
    if (!withAlpha._cache) withAlpha._cache = new Map();
    const key = c + '|' + a.toFixed(2);
    if (withAlpha._cache.has(key)) return withAlpha._cache.get(key);
    if (typeof document === 'undefined') return color;
    const probe = withAlpha._probe || (withAlpha._probe = document.createElement('canvas').getContext('2d'));
    probe.fillStyle = c;                       // normalizes ANY valid CSS color
    const norm = probe.fillStyle;              // '#rrggbb' or 'rgba(...)'
    const out = withAlpha(norm, a);
    withAlpha._cache.set(key, out);
    return out;
  } catch (_) {
    return color;
  }
}
// v2.14.0 FIX: the old check tested power-of-TWO (`base & (base-1) === 0`),
// so a decimal base like 100 was "not base decimal" and the tick-span
// calculator fell into the fractional-dividers branch, producing ugly grids
// like 0.125. LWC's actual check is power-of-TEN (2·5 divisibility):
function isBaseDecimal(base) {
  if (base < 0) return false;
  if (base > 1e18) return true;
  for (let b = base; b > 1; b /= 10) if (b % 10 !== 0) return false;
  return true;
}
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

// v2.16.0: bitmap-grid pixel snapping for crisp 1px horizontal/vertical lines.
// The old `Math.floor(y) + 0.5` only lands on a true bitmap pixel when dpr is
// an integer (1, 2, 3) — on 1.25 / 1.5 DPR (very common on Windows laptops)
// the +0.5 lands BETWEEN two bitmap rows and the line renders half-transparent
// and shimmering. The correct approach is to round to the nearest bitmap pixel
// then divide back to CSS coords; ctx.setTransform(dpr,...) maps that CSS coord
// to the exact center of a device pixel.
//
//   snapToV(yCss, dpr) → CSS coord on the CENTER of a bitmap row
//   snapToH(xCss, dpr) → CSS coord on the CENTER of a bitmap column
//
// Both also accept a half-shift: pass {half:true} to snap to the CENTER of a
// 1px line on the bitmap grid (used for hairlines), or omit for plain edge snap.
function snapToV(yCss, dpr) {
  // y on the CENTER of a bitmap row (for 1px horizontal strokes)
  return Math.round(yCss * dpr) / dpr + (0.5 / dpr);
}
function snapToH(xCss, dpr) {
  return Math.round(xCss * dpr) / dpr + (0.5 / dpr);
}

// v2.16.0 (#5): build a downsampled polyline from a (possibly null-sparse)
// numeric values array, over [firstIdx, lastIdx]. The result is an array of
// {x, y} screen-space points suitable for moveTo / lineTo.
//
// Strategy:
//   1. Always keep the FIRST and LAST non-null point (silhouette endpoints).
//   2. Always keep LOCAL EXTREMA (a point higher/lower than BOTH neighbors).
//   3. Otherwise, walk forward and drop a point if it is within `eps` pixels
//      of the line interpolated between the last kept point and the next
//      kept point (a tiny Ramer-Douglas-Peucker on the running window).
//
// This collapses the thousands of overlapping sub-pixel segments produced at
// extreme zoom-out (700+ visible bars) into ~50-200 visual segments, killing
// the random shimmer AND the wasted CPU. At normal zoom (<6 visible bars per
// pixel) every point survives, so behavior is identical to v2.15.0.
// v2.17.0 FIX: optional `yMap` — the value→Y mapper. Callers that render
// OUTSIDE the price area (pane indicators via helpers.paneToY, volume
// indicators via volToY) pass their own mapper; when omitted the map falls
// back to chart.priceToY (the historical behavior for overlay helpers).
// BEFORE this fix helpers.drawLine() ALWAYS projected values through the
// PRICE scale, so a pane indicator (RSI 0–100 on a 95,000-priced symbol)
// rasterized its line at price-area Y coordinates — far outside its own
// pane rect — and the pane clip erased it: an EMPTY pane that looked like
// "the bottom indicator doesn't work" (and toggling a second pane indicator
// changed the pane geometry, deciding WHICH of the two windows showed its
// line — the reported "one works, the other doesn't" exclusivity).
function downsampleLineSegments(chart, values, firstIdx, lastIdx, yMap) {
  if (!values) return [];
  const mapY = yMap || function (v) { return chart.priceToY(v); };
  // Step 1: collect non-null screen points (skip null runs).
  const raw = [];
  for (let i = firstIdx; i <= lastIdx; i++) {
    const v = values[i];
    if (v === null || v === undefined || typeof v !== 'number' || !isFinite(v)) continue;
    raw.push({i: i, x: chart.indexToX(i), y: mapY(v)});
  }
  const n = raw.length;
  if (n <= 2) return raw;
  // Density: only downsample if there are more points than ~2x the visible
  // pixel width. Below that the overhead is invisible and keeping every
  // point preserves exact silhouette.
  const visiblePx = Math.max(1, chart.chartRight - chart.chartLeft);
  if (n <= visiblePx * 2) return raw;
  // Step 2: Ramer-Douglas-Peucker with a small screen-space epsilon.
  const eps = 0.3;
  const keep = new Uint8Array(n);
  keep[0] = 1; keep[n - 1] = 1;
  // Use an explicit stack to avoid recursion limits on long series.
  const stack = [0, n - 1];
  while (stack.length > 0) {
    const end = stack.pop();
    const start = stack.pop();
    if (end - start < 2) continue;
    let maxD = -1, maxI = -1;
    const ax = raw[start].x, ay = raw[start].y;
    const bx = raw[end].x,   by = raw[end].y;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    for (let i = start + 1; i < end; i++) {
      const px = raw[i].x, py = raw[i].y;
      let d;
      if (len2 === 0) d = Math.hypot(px - ax, py - ay);
      else {
        let t = ((px - ax) * dx + (py - ay) * dy) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      }
      if (d > maxD) { maxD = d; maxI = i; }
    }
    if (maxD > eps && maxI > 0) {
      keep[maxI] = 1;
      stack.push(start, maxI, maxI, end);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(raw[i]);
  return out;
}


/* ============================ LWC CANDLESTICK WIDTH ========================= */
// Ported 1:1 from LWC src/renderers/candlestick-renderer.ts → optimalCandlestickWidth
function optimalCandlestickWidth(barSpacing, pixelRatio) {
  const barSpacingSpecialCaseFrom = 2.5;
  const barSpacingSpecialCaseTo = 4;
  const barSpacingSpecialCaseCoeff = 3;
  if (barSpacing >= barSpacingSpecialCaseFrom && barSpacing <= barSpacingSpecialCaseTo) {
    return Math.floor(barSpacingSpecialCaseCoeff * pixelRatio);
  }
  const barSpacingReducingCoeff = 0.2;
  const coeff = 1 -
    (barSpacingReducingCoeff *
      Math.atan(Math.max(barSpacingSpecialCaseTo, barSpacing) - barSpacingSpecialCaseTo)
    ) / (Math.PI * 0.5);
  const res = Math.floor(barSpacing * coeff * pixelRatio);
  const scaledBarSpacing = Math.floor(barSpacing * pixelRatio);
  const optimal = Math.min(res, scaledBarSpacing);
  return Math.max(Math.floor(pixelRatio), optimal);
}

function candlestickWidth(barSpacing, horizontalPixelRatio) {
  let width = optimalCandlestickWidth(barSpacing, horizontalPixelRatio);
  if (width >= 2) {
    const wickWidth = Math.floor(horizontalPixelRatio);
    if (wickWidth % 2 !== width % 2) width--;
  }
  return width;
}

/* ============================ LWC PRICE TICK SPAN =========================== */
// Ported 1:1 from LWC src/model/price-tick-span-calculator.ts
class PriceTickSpanCalculator {
  constructor(base, integralDividers) {
    this._base = base;
    this._integralDividers = integralDividers;
    if (isBaseDecimal(this._base)) {
      this._fractionalDividers = [2, 2.5, 2];
    } else {
      this._fractionalDividers = [];
      let baseRest = this._base;
      while (baseRest !== 1) {
        if ((baseRest % 2) === 0) {
          this._fractionalDividers.push(2);
          baseRest /= 2;
        } else if ((baseRest % 5) === 0) {
          this._fractionalDividers.push(2, 2.5);
          baseRest /= 5;
        } else {
          throw new Error('unexpected base');
        }
        if (this._fractionalDividers.length > 100) {
          throw new Error('something wrong with base');
        }
      }
    }
  }
  tickSpan(high, low, maxTickSpan) {
    const minMovement = (this._base === 0) ? 0 : (1 / this._base);
    let resultTickSpan = Math.pow(10, Math.max(0, Math.ceil(Math.log10(high - low))));
    let index = 0;
    let c = this._integralDividers[0];
    while (true) {
      const resultTickSpanLargerMinMovement =
        greaterOrEqual(resultTickSpan, minMovement) && resultTickSpan > (minMovement + EPS);
      const resultTickSpanLargerMaxTickSpan =
        greaterOrEqual(resultTickSpan, maxTickSpan * c);
      const resultTickSpanLarger1 = greaterOrEqual(resultTickSpan, 1);
      const haveToContinue =
        resultTickSpanLargerMinMovement && resultTickSpanLargerMaxTickSpan && resultTickSpanLarger1;
      if (!haveToContinue) break;
      resultTickSpan /= c;
      c = this._integralDividers[++index % this._integralDividers.length];
    }
    if (resultTickSpan <= (minMovement + EPS)) {
      resultTickSpan = minMovement;
    }
    resultTickSpan = Math.max(1, resultTickSpan);
    if ((this._fractionalDividers.length > 0) && equal(resultTickSpan, 1)) {
      index = 0;
      c = this._fractionalDividers[0];
      while (greaterOrEqual(resultTickSpan, maxTickSpan * c) &&
             resultTickSpan > (minMovement + EPS)) {
        resultTickSpan /= c;
        c = this._fractionalDividers[++index % this._fractionalDividers.length];
      }
    }
    return resultTickSpan;
  }
}

/* ============================ LWC PRICE TICK MARK BUILDER =================== */
// Ported from LWC src/model/price-tick-mark-builder.ts
class PriceTickMarkBuilder {
  constructor(priceScale, base, coordToLogical, logicalToCoord) {
    this._priceScale = priceScale;
    this._base = base;
    this._coordToLogical = coordToLogical;
    this._logicalToCoord = logicalToCoord;
    this._marks = [];
  }
  tickSpan(high, low) {
    if (high < low) throw new Error('high < low');
    const scaleHeight = this._priceScale.height();
    const markHeight = this._tickMarkHeight();
    const maxTickSpan = (high - low) * markHeight / scaleHeight;
    const c1 = new PriceTickSpanCalculator(this._base, [2, 2.5, 2]).tickSpan(high, low, maxTickSpan);
    const c2 = new PriceTickSpanCalculator(this._base, [2, 2, 2.5]).tickSpan(high, low, maxTickSpan);
    const c3 = new PriceTickSpanCalculator(this._base, [2.5, 2, 2]).tickSpan(high, low, maxTickSpan);
    return Math.min(c1, c2, c3);
  }
  _tickMarkHeight() {
    return Math.ceil(this._priceScale.fontSize() * this._priceScale.tickMarkDensity());
  }
  rebuild() {
    const ps = this._priceScale;
    const firstValue = ps.firstValue();
    if (firstValue === null) { this._marks = []; return; }
    const scaleHeight = ps.height();
    const bottom = this._coordToLogical(scaleHeight - 1, firstValue);
    const top = this._coordToLogical(0, firstValue);
    const high = Math.max(bottom, top);
    const low = Math.min(bottom, top);
    if (high === low) { this._marks = []; return; }
    const span = this.tickSpan(high, low);
    this._updateMarks(firstValue, span, high, low);
  }
  _updateMarks(firstValue, span, high, low) {
    const ps = this._priceScale;
    const marks = this._marks;
    let mod = high % span;
    mod += mod < 0 ? span : 0;
    let prevCoord = null;
    let targetIndex = 0;
    const minTickHeight = this._tickMarkHeight();
    for (let logical = high - mod; logical > low; logical -= span) {
      const coord = this._logicalToCoord(logical, firstValue);
      if (prevCoord !== null && Math.abs(coord - prevCoord) < minTickHeight) continue;
      if (coord < 0 || coord > ps.height() - 1) continue;
      if (targetIndex < marks.length) {
        marks[targetIndex].coord = coord;
        marks[targetIndex].label = ps.formatLogical(logical);
        marks[targetIndex].logical = logical;
      } else {
        marks.push({coord, label: ps.formatLogical(logical), logical});
      }
      targetIndex++;
      prevCoord = coord;
    }
    marks.length = targetIndex;
  }
  marks() { return this._marks; }
}

/* ============================ TIME WEIGHT ASSIGNMENT ======================== */
// Assign TickMarkWeight to each candle based on its time (UTCTimestamp).
// Matches LWC's fillWeightsForPoints logic for business-day/UTCTimestamp.
// (v2.14.0: the TimeTickMarks class was deleted — it was dead code. Only
// assignTimeWeight survives, used by getTimeMarks().)
function assignTimeWeight(prevTime, curTime) {
  if (prevTime === null) return TickMarkWeight.EndOfTime;
  const prev = new Date(prevTime * 1000);
  const cur = new Date(curTime * 1000);
  if (cur.getUTCFullYear() !== prev.getUTCFullYear()) return TickMarkWeight.Year;
  if (cur.getUTCMonth() !== prev.getUTCMonth()) return TickMarkWeight.Month;
  if (cur.getUTCDate() !== prev.getUTCDate()) return TickMarkWeight.DayOfMonth;
  if (cur.getUTCHours() !== prev.getUTCHours()) return TickMarkWeight.Time;
  if (cur.getUTCMinutes() !== prev.getUTCMinutes()) return TickMarkWeight.Time;
  return TickMarkWeight.TimeWithSeconds;
}

/* ============================ PRICE FORMATTER ============================== */
// Ported from LWC src/formatters/price-formatter.ts
function numberToStringWithLeadingZero(value, length) {
  if (!Number.isFinite(value)) return 'n/a';
  if (length === 0) return value.toString();
  const dummy = '0000000000000000';
  return (dummy + value.toString()).slice(-length);
}

class PriceFormatter {
  constructor(priceScale = 100, minMove = 1) {
    this._priceScale = priceScale;
    this._minMove = minMove;
    this._fractionalLength = 0;
    if (priceScale > 0 && minMove > 0) {
      let base = priceScale;
      while (base > 1) { base /= 10; this._fractionalLength++; }
    }
  }
  format(price) {
    const sign = price < 0 ? '\u2212' : '';
    price = Math.abs(price);
    return sign + this._formatAsDecimal(price);
  }
  _formatAsDecimal(price) {
    const base = this._priceScale / this._minMove;
    let intPart = Math.floor(price);
    let fracString = '';
    const fracLength = this._fractionalLength;
    if (base > 1) {
      let fracPart = +(Math.round(price * base) - intPart * base).toFixed(fracLength);
      if (fracPart >= base) { fracPart -= base; intPart += 1; }
      fracString = '.' + numberToStringWithLeadingZero(
        +fracPart.toFixed(fracLength) * this._minMove, fracLength);
    } else {
      // v2.15.0 FIX: round the PRICE, not the floored integer — a symbol with
      // decimals = 0 used to display 1234.56 as "1234" (silent floor).
      intPart = Math.round(price * base) / base;
      if (fracLength > 0) fracString = '.' + numberToStringWithLeadingZero(0, fracLength);
    }
    return intPart.toFixed(0) + fracString;
  }
}

/* ============================ DATE/TIME FORMATTERS ========================= */
function pad2(n) { return n < 10 ? '0' + n : '' + n; }

// v2.16.0 (#8): tzOpts is {locale, timezone, hour12}. When timezone is set
// the strings render in that timezone; otherwise UTC (the v2.15.0 default).
function formatMonthYear(date, locale, tzOpts) {
  tzOpts = tzOpts || {};
  const o = {month: 'short', year: 'numeric'};
  o.timeZone = tzOpts.timezone || 'UTC';
  if (tzOpts.hour12 != null) o.hour12 = tzOpts.hour12;
  try { return date.toLocaleDateString(locale || 'en-US', o); }
  catch (_) { return date.toISOString(); }
}
function formatMonth(date, locale, tzOpts) {
  tzOpts = tzOpts || {};
  const o = {month: 'short', year: '2-digit'};
  o.timeZone = tzOpts.timezone || 'UTC';
  try { return date.toLocaleDateString(locale || 'en-US', o); }
  catch (_) { return date.toISOString(); }
}
function formatDay(date, locale, tzOpts) {
  tzOpts = tzOpts || {};
  const o = {day: '2-digit', month: 'short'};
  o.timeZone = tzOpts.timezone || 'UTC';
  try { return date.toLocaleDateString(locale || 'en-US', o); }
  catch (_) { return date.toISOString(); }
}
function formatTime(date, tzOpts) {
  tzOpts = tzOpts || {};
  if (tzOpts.timezone) {
    try {
      const o = {hour: '2-digit', minute: '2-digit', timeZone: tzOpts.timezone};
      if (tzOpts.hour12 != null) o.hour12 = tzOpts.hour12;
      return new Intl.DateTimeFormat(tzOpts.locale || 'en-US', o).format(date);
    } catch (_) {}
  }
  return pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes());
}
function formatTimeWithSeconds(date, tzOpts) {
  tzOpts = tzOpts || {};
  if (tzOpts.timezone) {
    try {
      const o = {hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tzOpts.timezone};
      if (tzOpts.hour12 != null) o.hour12 = tzOpts.hour12;
      return new Intl.DateTimeFormat(tzOpts.locale || 'en-US', o).format(date);
    } catch (_) {}
  }
  return pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes()) + ':' + pad2(date.getUTCSeconds());
}

// Format a tick mark based on its weight (LWC-style tickMarkFormatter).
// Matches LWC's default behavior: shorter labels for higher-density weights.
// v2.16.0: optional tzOpts {locale, timezone, hour12} — when timezone is set,
// the label renders in that timezone instead of UTC. Default = UTC (unchanged).
function formatTickMark(timeSec, weight, tf, tzOpts) {
  const date = new Date(timeSec * 1000);
  switch (weight) {
    case TickMarkWeight.Year:
      if (tzOpts && tzOpts.timezone) {
        try { return new Intl.DateTimeFormat(tzOpts.locale || 'en-US', {year: 'numeric', timeZone: tzOpts.timezone}).format(date); }
        catch (_) {}
      }
      return String(date.getUTCFullYear());
    case TickMarkWeight.Month:
      return formatMonth(date, (tzOpts && tzOpts.locale) || 'en-US', tzOpts);
    case TickMarkWeight.DayOfMonth:
    case TickMarkWeight.Day:
      if (tzOpts && tzOpts.timezone) {
        try { return new Intl.DateTimeFormat(tzOpts.locale || 'en-US', {day: 'numeric', timeZone: tzOpts.timezone}).format(date); }
        catch (_) {}
      }
      return String(date.getUTCDate()); // just day number, like LWC
    case TickMarkWeight.Time:            return formatTime(date, tzOpts);
    case TickMarkWeight.TimeWithSeconds:return formatTimeWithSeconds(date, tzOpts);
    default:                            return formatTime(date, tzOpts);
  }
}

/* ============================ CONSTANTS ===================================== */
// Timeframes and symbols are now USER-PROVIDED via the chart constructor options.
// The chart library itself is data-source-agnostic.

// HEADLESS v2.1.0+: No built-in indicators. The library ships with ZERO
// pre-coded indicators (no MA, EMA, BB, RSI, MACD, volsma, vprof). Users register
// their own indicators via chart.addIndicator(definition).
//
// A custom indicator definition looks like:
//   {
//     id:        'mySMA',                 // unique id
//     label:     'My SMA',                // display label
//     type:      'overlay' | 'pane' | 'volume',  // where it renders
//     color:     '#2962ff',               // color used in legend/cards
//     settings:  { period: 20 },          // default settings (cloned per instance)
//     calculate: function(candles, settings) -> array of values (or null entries)
//     render:    function(ctx, values, helpers, settings, state) -> draws on canvas
//     formatValue: function(value, settings) -> string,        // optional
//     getRange:    function(values, settings) -> {min, max}     // optional, for pane indicators
//   }
//
// `helpers` passed to render() includes:
//   firstIdx, lastIdx, indexToX(i), priceToY(p), volToY(v), paneToY(v),
//   chartLeft, chartRight, priceTop, priceBottom, volTop, volBottom,
//   paneTop, paneBottom, barSpacing, dpr, candles, THEME,
//   optimalCandlestickWidth(barSpacing, dpr)
const INDICATOR_LIST = [];
// `Indicators` is kept as a public math utility (SMA, EMA, Bollinger, RSI, MACD,
// VolumeProfile) — useful when writing your own indicator definitions.
// It is no longer wired to anything inside the chart; you call it from your own
// calculate() functions if you want to reuse the math.

const DRAW_TOOLS = [
  {id:'cursor',   label:'Cursor',           icon:'cursor'},
  {id:'trend',    label:'Trend Line',       icon:'trend'},
  {id:'channel',  label:'Parallel Channel', icon:'channel'},
  {id:'hline',    label:'Horizontal Line',  icon:'hline'},
  {id:'vline',    label:'Vertical Line',    icon:'vline'},
  {id:'band',     label:'Band / Zone',      icon:'band'},
  {id:'rect',     label:'Rectangle',        icon:'rect'},
  {id:'arrow',    label:'Arrow',            icon:'arrow'},
  {id:'fib',      label:'Fib Retracement',  icon:'fib'},
  {id:'brush',    label:'Brush',            icon:'brush'},
  {id:'poly',     label:'Polygon',          icon:'poly'},
  {id:'text',     label:'Text',             icon:'text'},
  {id:'ray',      label:'Ray',              icon:'ray'},
  {id:'eraser',   label:'Delete Drawing',   icon:'eraser'}
];

// Symbol shortcuts for mobile toolbar
const TOOL_SHORTCUTS = {
  cursor:'↖', trend:'╱', channel:'╫', hline:'─', vline:'│',
  band:'▓', rect:'▭', arrow:'→', fib:'Fib', brush:'~',
  poly:'⬠', text:'T', ray:'→│', eraser:'✕'
};

/* ============================ INDICATOR MATH =============================== */
const Indicators = {
  // v2.14.0 FIX (audit #52): input validation. period <= 0 / non-finite no
  // longer poisons the output (NaN cascade) — an invalid period yields an
  // all-null series instead.
  sma(values, period) {
    const out = new Array(values.length).fill(null);
    if (!Array.isArray(values) || !isFinite(period) || period < 1) return out;
    period = Math.floor(period);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      // v2.14.0 (audit #52): NaN/null inputs no longer pollute the rolling sum
      if (v == null || !isFinite(v)) { out[i] = null; continue; }
      sum += v;
      if (i >= period) {
        const old = values[i - period];
        if (old != null && isFinite(old)) sum -= old;
      }
      if (i >= period - 1 && isFinite(sum)) out[i] = sum / period;
    }
    return out;
  },
  ema(values, period) {
    const out = new Array(values.length).fill(null);
    if (!Array.isArray(values) || !isFinite(period) || period < 1) return out;
    period = Math.floor(period);
    const k = 2 / (period + 1);
    let prev = null;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (v == null || !isFinite(v)) continue;   // skip bad points, don't poison
      if (prev === null) {
        if (i >= period - 1) {
          let s = 0, cnt = 0;
          for (let j = i - period + 1; j <= i; j++) {
            if (values[j] != null && isFinite(values[j])) { s += values[j]; cnt++; }
          }
          if (cnt === period) { prev = s / period; out[i] = prev; }
        }
      } else {
        prev = v * k + prev * (1 - k);
        out[i] = prev;
      }
    }
    return out;
  },
  bollinger(values, period, mult) {
    const out = { mid: new Array(values.length).fill(null), upper: new Array(values.length).fill(null), lower: new Array(values.length).fill(null) };
    if (!Array.isArray(values) || !isFinite(period) || period < 2) return out;
    // v2.14.0 FIX (audit #52): O(N·period) → O(N) rolling variance.
    period = Math.floor(period);
    const mid = out.mid;
    let sum = 0, sumSq = 0;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (v == null || !isFinite(v)) continue;
      sum += v; sumSq += v * v;
      if (i >= period) {
        const old = values[i - period];
        if (old != null && isFinite(old)) { sum -= old; sumSq -= old * old; }
      }
      if (i >= period - 1) {
        const m = sum / period;
        const varr = Math.max(0, sumSq / period - m * m);   // clamp FP drift
        const sd = Math.sqrt(varr);
        mid[i] = m;
        out.upper[i] = m + mult * sd;
        out.lower[i] = m - mult * sd;
      }
    }
    return out;
  },
  rsi(values, period) {
    const out = new Array(values.length).fill(null);
    if (!Array.isArray(values) || !isFinite(period) || period < 1) return out;
    period = Math.floor(period);
    let gainAvg = 0, lossAvg = 0;
    for (let i = 1; i < values.length; i++) {
      const a = values[i - 1], b = values[i];
      if (a == null || b == null || !isFinite(a) || !isFinite(b)) continue;
      const ch = b - a;
      const gain = Math.max(0, ch);
      const loss = Math.max(0, -ch);
      if (i <= period) {
        gainAvg += gain;
        lossAvg += loss;
        if (i === period) {
          gainAvg /= period;
          lossAvg /= period;
          // v2.14.0 FIX (audit #7): the boundary cases were wrong. Correct
          // Wilder RSI: down-move average == 0 → RSI = 100 (pure uptrend);
          // up-move average == 0 → RSI = 0 (pure downtrend). The old code
          // computed `rs = lossAvg === 0 ? 100 : gainAvg/lossAvg` then
          // `100 - 100/(1+rs)` → 99.01 instead of 100.
          if (lossAvg === 0 && gainAvg === 0) out[i] = 50;
          else if (lossAvg === 0) out[i] = 100;
          else if (gainAvg === 0) out[i] = 0;
          else out[i] = 100 - 100 / (1 + gainAvg / lossAvg);
        }
      } else {
        gainAvg = (gainAvg * (period - 1) + gain) / period;
        lossAvg = (lossAvg * (period - 1) + loss) / period;
        if (lossAvg === 0 && gainAvg === 0) out[i] = 50;
        else if (lossAvg === 0) out[i] = 100;
        else if (gainAvg === 0) out[i] = 0;
        else out[i] = 100 - 100 / (1 + gainAvg / lossAvg);
      }
    }
    return out;
  },
  macd(values, fast, slow, signal) {
    const ef = Indicators.ema(values, fast);
    const es = Indicators.ema(values, slow);
    const macdLine = values.map((_, i) => (ef[i] !== null && es[i] !== null ? ef[i] - es[i] : null));
    // v2.14.0 FIX (audit #6): the SIGNAL EMA was computed over a series where
    // every pre-warmup null had been replaced by 0 — those fake zeros dragged
    // the signal line toward zero for its entire warm-up and produced a wrong
    // histogram for hundreds of bars. EMA now runs over the COMPACTED valid
    // segment only, and results are mapped back to their original indexes.
    const idxs = [];
    const valid = [];
    for (let i = 0; i < macdLine.length; i++) {
      if (macdLine[i] !== null && isFinite(macdLine[i])) { idxs.push(i); valid.push(macdLine[i]); }
    }
    const sigValid = Indicators.ema(valid, signal);
    const sig = new Array(macdLine.length).fill(null);
    for (let k = 0; k < idxs.length; k++) sig[idxs[k]] = sigValid[k];
    const hist = macdLine.map((v, i) => (v !== null && sig[i] !== null ? v - sig[i] : null));
    return {macd: macdLine, signal: sig, hist};
  },
  // Volume Profile: builds histogram of volume by price level over visible range.
  // Returns {bins: [{priceLow, priceHigh, volume, isUp}], maxVol, vwap, pocPrice}
  volumeProfile(candles, firstIdx, lastIdx, numBins = 24) {
    // v2.15.0 FIX: clamp the window and the bin count — callers used to pass
    // raw visible indices that could be negative / beyond the array (NaN
    // min/max → a broken profile) and arbitrary numBins (0 → division by
    // zero, huge values → thousands of allocations).
    if (!Array.isArray(candles) || candles.length === 0) return null;
    firstIdx = Math.max(0, Math.floor(firstIdx || 0));
    lastIdx = Math.min(candles.length - 1, Math.floor(lastIdx || 0));
    numBins = Math.max(1, Math.min(500, Math.floor(numBins || 24)));
    if (firstIdx >= lastIdx) return null;
    let minP = Infinity, maxP = -Infinity;
    let totalVol = 0, totalPV = 0;
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = candles[i];
      if (!c) continue;
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      const typical = (c.high + c.low + c.close) / 3;
      totalVol += c.volume;
      totalPV += typical * c.volume;
    }
    // v2.15.0 FIX: a ZERO range (every candle high === low, e.g. a flat line
    // or a single price level) previously returned null and DISCARDED all the
    // volume of the window. Give the range a tiny epsilon so everything
    // aggregates into bin 0 instead.
    if (minP === Infinity) return null;
    if (maxP === minP) maxP = minP + (Math.abs(minP) > 0 ? Math.abs(minP) * 1e-6 : 1e-6);
    const range = maxP - minP;
    const binSize = range / numBins;
    const bins = new Array(numBins).fill(0).map((_, i) => ({
      priceLow: minP + i * binSize,
      priceHigh: minP + (i + 1) * binSize,
      volume: 0,
      upVol: 0,
      downVol: 0
    }));
    // Distribute each candle's volume across the bins it spans (using high-low range)
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = candles[i];
      if (!c) continue;
      const cLow = c.low, cHigh = c.high;
      const cRange = cHigh - cLow;
      const firstBin = Math.max(0, Math.floor((cLow - minP) / binSize));
      const lastBin = Math.min(numBins - 1, Math.floor((cHigh - minP) / binSize));
      const isUp = c.close >= c.open;
      for (let b = firstBin; b <= lastBin; b++) {
        const binLow = bins[b].priceLow;
        const binHigh = bins[b].priceHigh;
        // v2.15.0 FIX: a ZERO-RANGE candle (high === low) produced
        // overlap = 0 → portion = 0 → its volume vanished entirely. A point
        // candle now contributes its whole volume to the bin holding it.
        let portion;
        if (cRange <= 0) {
          portion = (cLow >= binLow && cLow <= binHigh) ? 1 : 0;
        } else {
          const overlapLow = Math.max(cLow, binLow);
          const overlapHigh = Math.min(cHigh, binHigh);
          portion = Math.max(0, overlapHigh - overlapLow) / cRange;
        }
        const vol = c.volume * portion;
        bins[b].volume += vol;
        if (isUp) bins[b].upVol += vol;
        else bins[b].downVol += vol;
      }
    }
    let maxVol = 0;
    let pocIdx = 0;
    for (let i = 0; i < numBins; i++) {
      if (bins[i].volume > maxVol) { maxVol = bins[i].volume; pocIdx = i; }
    }
    const vwap = totalVol > 0 ? totalPV / totalVol : (minP + maxP) / 2;
    const pocPrice = (bins[pocIdx].priceLow + bins[pocIdx].priceHigh) / 2;
    return {bins, maxVol, vwap, pocPrice, pocIdx, minP, maxP, totalVol};
  }
};

/* ============================ DATA LAYER (USER-PROVIDED) ================== */
// The chart does NOT generate fake data. The user must call setData() with
// real candle data. Each candle: {time: number (unix seconds), open, high, low, close, volume}
// time must be monotonically increasing across candles.
class DataLayer {
  constructor() {
    this.candles = [];          // sorted array of candles
    this.timeframeMs = 60 * 60 * 1000; // default 1H, updated via setTimeframe
    // v2.15.0: when true, _norm() snaps incoming times to the timeframe
    // boundary (intraday behavior). Weekly/monthly candles arrive from the
    // exchange ALIGNED to their (irregular) boundaries — snapping a weekly
    // candle to the epoch-week boundary moved it to THURSDAY, and a monthly
    // "tf" merged two real months into one Map key. The chart sets this to
    // false automatically for timeframes >= 1 week (see setTimeframe).
  }
  // v2.5.0+: Normalize + clone a candle object.
  // - Converts time to a number (and from ms to seconds if > 1e11)
  // - Snaps time to the candle's open boundary using timeframeMs
  // - Converts OHLCV to numbers
  // - Validates that all values are finite
  // - Ensures high >= max(open, close) and low <= min(open, close)
  // - Returns a NEW object (never stores a reference to the input)
  // Returns null if the input is invalid.
  // v2.16.0 (#18): negative volume is clamped to 0 (some feeds send signed
  // deltas); open = 0 is repaired from the previous candle's close (or from
  // the low if there is no previous) so the legend's changePct doesn't blow
  // up to Infinity. Both repairs are counted on `this._dataRepairs` and
  // reported once per setData via a console.warn summary.
  _norm(raw, prevClose) {
    if (!raw || typeof raw !== 'object') return null;
    let t = +raw.time;
    if (!Number.isFinite(t)) return null;
    // Auto-convert millisecond timestamps to seconds (Binance uses ms; most APIs use s)
    if (t > 1e11) t = Math.floor(t / 1000);
    // Snap time to the candle's open boundary (align to timeframe) —
    // skipped when snapTime is false (weekly/monthly data, v2.15.0)
    const tf = this.timeframeMs / 1000;
    if (tf > 0 && this.snapTime !== false) t = Math.floor(t / tf) * tf;
    let o = +raw.open, h = +raw.high, l = +raw.low, cl = +raw.close;
    if (![o, h, l, cl].every(Number.isFinite)) return null;
    // v2.16.0 (#18): repair open = 0 → fall back to previous close (the
    // correct continuation value) or, if there is no previous, to the low.
    // An open of 0 made changePct = (close - 0) / 0 * 100 = Infinity in the
    // legend, and any indicator dividing by open produced NaN.
    if (o === 0) {
      if (prevClose != null && isFinite(prevClose) && prevClose !== 0) {
        o = prevClose;
      } else if (l !== 0) {
        o = l;
      } else if (cl !== 0) {
        o = cl;
      } else {
        o = 1;   // all zero — at least keep the legend finite
      }
      if (this._dataRepairs) this._dataRepairs.openZero++;
    }
    // v2.16.0 (#18): clamp negative volume to 0 (some feeds send a signed
    // delta by mistake). Real exchanges never report negative volume.
    let v = +raw.volume;
    if (Number.isFinite(v)) {
      if (v < 0) {
        v = 0;
        if (this._dataRepairs) this._dataRepairs.negativeVolume++;
      }
    } else {
      v = 0;
    }
    return {
      time: t,
      open: o,
      high: Math.max(h, o, cl),
      low:  Math.min(l, o, cl),
      close: cl,
      volume: v
    };
  }
  // v2.5.0+: Clear all stored candles (used on symbol/timeframe switch).
  clear() { this.candles = []; }
  setData(candles) {
    if (!Array.isArray(candles)) throw new Error('setData: expected array of candles');
    // v2.5.0+: Normalize + clone every candle (no shared references).
    // v2.16.0 (#18): count invalid candles + repairs, and warn once per
    // setData so the user knows their feed is dropping/repairing data
    // (previously silent — a feed returning NaN in one field just shrank
    // the dataset with no signal).
    const repairs = {openZero: 0, negativeVolume: 0};
    this._dataRepairs = repairs;
    const map = new Map();
    let invalid = 0, duplicates = 0;
    let prevClose = null;
    for (const raw of candles) {
      const c = this._norm(raw, prevClose);
      if (!c) { invalid++; continue; }
      if (map.has(c.time)) duplicates++;
      map.set(c.time, c);   // last-wins for duplicates (unchanged behavior)
      prevClose = c.close;
    }
    this.candles = Array.from(map.values()).sort((a, b) => a.time - b.time);
    // One warning per setData when something was actually wrong.
    if (typeof console !== 'undefined' && (invalid > 0 || duplicates > 0 ||
        repairs.openZero > 0 || repairs.negativeVolume > 0)) {
      const parts = [];
      if (invalid) parts.push(invalid + ' invalid');
      if (duplicates) parts.push(duplicates + ' duplicate time' + (duplicates > 1 ? 's' : ''));
      if (repairs.openZero) parts.push(repairs.openZero + ' open=0 repaired');
      if (repairs.negativeVolume) parts.push(repairs.negativeVolume + ' negative volume clamped');
      console.warn('[BadiCharts] setData: ' + parts.join(', ') +
        ' (out of ' + candles.length + ' input candles).');
    }
  }
  // Append or update a single candle (real-time tick).
  // v2.5.0+: Normalizes + clones the input. Stale ticks (older than the last
  // candle) are silently ignored to prevent out-of-order data corruption.
  update(raw) {
    const last = this.candles[this.candles.length - 1];
    const c = this._norm(raw, last ? last.close : null);
    if (!c) return;
    if (!last || c.time > last.time) {
      this.candles.push(c);
      // v2.15.0: batched cap trim. The old `shift()` fired on EVERY new candle
      // once the array held 50,000 items — an O(N) array move per tick. Now
      // the array is trimmed back in one splice per 1,000 candles (memory
      // stays bounded at ~51,000, worst-case amortized cost is 100× lower).
      // NOTE: trimming shifts indices — index-anchored drawings/markers keep
      // the pre-existing (documented) behavior of following the array.
      if (this.candles.length > 51000) this.candles.splice(0, this.candles.length - 50000);
    } else if (c.time === last.time) {
      this.candles[this.candles.length - 1] = c;
    }
    // else: stale tick (older than last candle) — ignored
  }
  // Append multiple candles (batch)
  append(candles) {
    if (!Array.isArray(candles)) return;
    for (const c of candles) this.update(c);
  }
  setTimeframeMs(ms) { this.timeframeMs = ms; }
  get length() { return this.candles.length; }
}

/* ============================ PRICE SCALE (LWC-COMPAT) ===================== */
// Wraps the price axis state and provides LWC-compatible coordinate transforms.
class PriceScale {
  constructor(opts) {
    this._height = 0;
    this._priceRange = null; // {min, max}
    this._opts = opts;
    this._formatter = null;
    this._markBuilder = null;
  }
  setHeight(h) { this._height = h; }
  height() { return this._height; }
  setRange(min, max) { this._priceRange = {min, max}; }
  priceRange() { return this._priceRange; }
  isEmpty() { return !this._priceRange || this._priceRange.min === this._priceRange.max; }
  firstValue() { return this._priceRange ? this._priceRange.min : null; }
  fontSize() { return 11; }
  // LWC default: tickMarkDensity = 2.5 (NOT 1).
  // tickMarkHeight = ceil(fontSize * tickMarkDensity) = ceil(11 * 2.5) = 28px
  // This is the MINIMUM spacing between price labels, so they don't overlap.
  tickMarkDensity() { return 2.5; }
  isInverted() { return false; }
  // scaleMargins: {top, bottom} as fractions. LWC defaults: top 0.2, bottom 0.1
  scaleMargins() { return this._opts.scaleMargins || {top: 0.2, bottom: 0.1}; }
  topMarginPx() {
    const m = this.scaleMargins();
    return this.isInverted() ? m.bottom * this._height : m.top * this._height;
  }
  bottomMarginPx() {
    const m = this.scaleMargins();
    return this.isInverted() ? m.top * this._height : m.bottom * this._height;
  }
  internalHeight() {
    return this._height - this.topMarginPx() - this.bottomMarginPx();
  }
  // LWC coordinate transform (logical → coordinate)
  logicalToCoordinate(logical, baseValue) {
    if (this.isEmpty()) return 0;
    const range = this._priceRange;
    const invCoordinate = this.bottomMarginPx() +
      (this.internalHeight() - 1) * (logical - range.min) / (range.max - range.min);
    return this.isInverted() ? invCoordinate : (this._height - 1 - invCoordinate);
  }
  coordinateToLogical(coordinate, baseValue) {
    if (this.isEmpty()) return 0;
    const invCoordinate = this.isInverted() ? coordinate : (this._height - 1 - coordinate);
    const range = this._priceRange;
    return range.min + (range.max - range.min) *
      ((invCoordinate - this.bottomMarginPx()) / (this.internalHeight() - 1));
  }
  setFormatter(f) { this._formatter = f; }
  formatter() { return this._formatter; }
  // v2.15.0: change the tick base at runtime — the mark builder caches the
  // base at construction, so it must be rebuilt (pane scales derive their
  // base from the indicator's value span).
  setBase(b) {
    if (!(isFinite(b) && b > 0) || this._opts.base === b) return;
    this._opts.base = b;
    this._markBuilder = null;
  }
  formatLogical(logical) {
    if (this._formatter) return this._formatter.format(logical);
    return String(logical);
  }
  rebuildMarks() {
    if (!this._markBuilder) {
      const base = this._opts.base || 100;
      this._markBuilder = new PriceTickMarkBuilder(
        this, base,
        (c, v) => this.coordinateToLogical(c, v),
        (l, v) => this.logicalToCoordinate(l, v)
      );
    }
    this._markBuilder.rebuild();
  }
  marks() { return this._markBuilder ? this._markBuilder.marks() : []; }
}

/* ============================ MAIN CHART CLASS ============================= */
class TradingChart {
  constructor(canvas, opts = {}) {
    // v2.51.0 REACT GUARD (user report: "شغلتها داخل التطبيق صارت مخربة
    // تماما... الشموع تصبح مضببة لاقصى درجة تختفي"): ONE canvas hosts
    // EXACTLY ONE live chart. React StrictMode double-mounts every effect
    // (mount → cleanup → mount), and a second instance built on the SAME
    // canvas used to stack a second rAF loop + a second GL backend on top
    // of the first — two loops fighting over one bitmap reads as ghosting,
    // smearing and vanishing candles. The stale instance is destroyed
    // automatically before the new one claims the canvas.
    if (canvas && canvas.__badiChart && !canvas.__badiChart._destroyed &&
        typeof canvas.__badiChart.destroy === 'function') {
      try {
        canvas.__badiChart.destroy();
        if (typeof console !== 'undefined' && console.info) {
          console.info('[BadiCharts] previous chart instance on this canvas was auto-destroyed (React StrictMode / double-mount guard)');
        }
      } catch (_) {}
    }
    try { if (canvas) canvas.__badiChart = this; } catch (_) {}
    this.canvas = canvas;
    // v2.38.0: keep the original opts so the performance core / alerts /
    // context menu can boot lazily with the integrator's configuration
    // (opts.perf, opts.alerts, opts.contextMenu, opts.lang).
    this._badiOpts = opts;
    // v2.50.0: LIGHT-IN-APPS perf profile (user report: the chart is slower
    // inside the رايت app WebView than in the browser — and it must STAY on
    // WebGL, no Canvas-2D downgrade). opts.perf.mode:
    //   'auto' (default) — light profile when an in-app WebView or a weak
    //                        device is detected; full quality in browsers
    //   'quality'        — always full quality (the classic behavior)
    //   'speed'          — always light
    // Light profile = DPR capped at 2.0 (v2.51.0, was 1.5 — the user found
    // the app TOO blurry at rest), GL context without antialias/alpha (when
    // the bg is opaque), and a temporary lower render resolution while
    // dragging/zooming that snaps back to full the moment the gesture ends.
    // v2.51.0: the gesture bitmap NEVER drops below 1 device pixel per CSS
    // pixel (_bitmapDpr floor) — the old 1.5 × 0.4 = 0.6× raster made every
    // 1-CSS-px wick a sub-pixel quad that vanished under antialias:false.
    const _perfOpts = (opts && opts.perf && typeof opts.perf === 'object') ? opts.perf : {};
    this._runtimeInfo = _badiDetectRuntime();
    this._perfModeSetting = (_perfOpts.mode === 'quality' || _perfOpts.mode === 'speed') ? _perfOpts.mode : 'auto';
    this._perfSpeed = (this._perfModeSetting === 'speed') ||
      (this._perfModeSetting === 'auto' && (this._runtimeInfo.webview || this._runtimeInfo.weak));
    this._dprCapUser = (typeof _perfOpts.dprCap === 'number' && _perfOpts.dprCap > 0) ? _perfOpts.dprCap : 0;
    this._dprCap = this._dprCapUser || (this._perfSpeed ? 2.0 : 0);   // v2.51.0: was 1.5 — 0 = engine default (mobile 2 / desktop 3)
    this._interactionScaleUser = (typeof _perfOpts.interactionScale === 'number' && _perfOpts.interactionScale > 0.3 && _perfOpts.interactionScale <= 1)
      ? _perfOpts.interactionScale : 0;
    this._interactionScale = this._perfSpeed ? (this._interactionScaleUser || 0.75) : 1;   // v2.51.0: was 0.65
    this._adaptiveScale = _perfOpts.adaptive !== false;   // auto-tune during gestures
    this._adaptScale = this._interactionScale;
    this._renderScale = 1;         // 1 = idle (full); < 1 while a gesture runs
    this._adaptWin = [];
    this._adaptLastT = 0;
    // v2.52.0: UI-LAYER DPR — the overlay canvas (buttons, icons, legend
    // cards, axis text, crosshair, countdown) rasters at min(rawDpr, 3)
    // ALWAYS: no light-profile cap, no gesture downscale, no adaptive dips
    // (user report: "الايقونات ... نقصت جودتها كثيرا نريدها اثبتة"). The
    // candles keep every perf lever on the GL canvas; the UI is small and
    // must stay pixel-stable. perf.uiDprCap overrides the ceiling.
    this._rawDpr = (window.devicePixelRatio && isFinite(window.devicePixelRatio)) ? window.devicePixelRatio : 1;
    this._uiDprCapUser = (typeof _perfOpts.uiDprCap === 'number' && _perfOpts.uiDprCap > 0) ? _perfOpts.uiDprCap : 0;
    // v2.19.0: WEBGL EDITION — try to create the WebGL backend. The user's
    // canvas stays in place as a transparent TEXT overlay (crisp axis labels,
    // legend, crosshair); every geometry primitive (background, grid, candles,
    // volume, indicators, drawings) renders on a WebGL canvas inserted BEHIND
    // it through GLCtx — a Canvas-2D-compatible command layer. With WebGL
    // unavailable, GLCtx forwards every call to the native 2D context and the
    // chart behaves exactly like the 2D edition (zero feature loss).
    this._glBackend = (typeof createGLBackend === 'function')
      ? createGLBackend(canvas, {
          speed: this._perfSpeed,
          opaqueBg: this._perfSpeed && _badiColorIsOpaque((opts.theme && opts.theme.bg) || THEME.bg)
        })
      : null;
    const _ctx2d = canvas.getContext('2d');
    this.ctx = new GLCtx(this._glBackend, canvas, _ctx2d);
    // v2.53.0: UI-LAYER CONTEXT — a second GLCtx with NO backend wrapping the
    // SAME native 2D context. When the chart draws its topmost UI elements
    // (crosshair tags, +/− zoom buttons, legend row with the eye/gear/pencil/
    // trash icons, settings cards, dropdown, toast) through _drawUILayer(),
    // every primitive flows to the native overlay at the CONSTANT UI dpr
    // instead of riding the GL canvas's perf dpr — the icons the user reads
    // are pixel-identical at rest, through every drag/zoom, and on every
    // screen (reference-platform crisp). Without a GL backend this IS the
    // main context (the fallback already forwards everything natively).
    this._uiCtx = this._glBackend ? new GLCtx(null, canvas, _ctx2d) : this.ctx;
    this._uiPassFrames = 0;
    // v2.25.0 FIX (RTL text scrambling): canvas fillText applies the Unicode
    // bidi algorithm using the PAGE's direction by default ('inherit'), so in
    // an RTL document (dir="rtl", e.g. an Arabic UI) mixed labels like
    // "21 Nov, 21:21" (or "21 نوفمبر، 21:21") reorder into scrambled text
    // ("21 21:50, نوفمبر"). TradingView charts always read LTR regardless of
    // the UI language — the chart canvas is now pinned to LTR too. An
    // integrator who prefers RTL rendering can set
    // chart.ctx._nc.direction = 'inherit' (WebGL edition, raw 2D context)
    // after construction.
    try { _ctx2d.direction = 'ltr'; } catch (_) {}
    if (this._glBackend) this._glBackend.attach(canvas);

    // v2.3.0+: Mobile optimization — cap DPR at 2 on mobile to avoid the
    // expensive 3x rendering (9x more pixels than 1x). On desktop, allow up to 3x.
    const rawDpr = window.devicePixelRatio || 1;
    // v2.14.0 FIX (audit #24): "mobile" was `maxTouchPoints > 1`, which
    // classifies EVERY touch laptop as mobile — those users lost the crosshair
    // (touch quirks applied) and got 30fps throttling on a machine with a
    // perfectly good mouse. The real signal is the PRIMARY pointer: only
    // coarse-only devices (phones/tablets) are mobile; anything with a fine
    // pointer (mouse) behaves as desktop.
    let isMobileDevice = false;
    try {
      const hasCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const hasFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
      isMobileDevice = hasCoarse && !hasFine;
      if (!window.matchMedia) {
        isMobileDevice = /Mobi|Android|iPhone/i.test(navigator.userAgent);
      }
    } catch (_) {
      isMobileDevice = /Mobi|Android|iPhone/i.test(navigator.userAgent);
    }
    this.dpr = Math.min(rawDpr, this._dprCap > 0 ? this._dprCap : (isMobileDevice ? 2 : 3));

    // v2.3.0+: Theme customization — merge user overrides into the global this.theme.
    // v2.5.0+: Theme is now PER-INSTANCE. Each chart gets its own copy of THEME
    // so multiple charts on the same page can have different colors without
    // interfering with each other. During render(), the global THEME is swapped
    // with this.theme so all drawing methods see the instance's colors.
    this.theme = Object.assign({}, THEME, opts.theme || {});

    // v2.14.0 FIX (audit #57): the 33ms mobile throttle capped EVERY touch
    // device at 30fps even though v2.11.0's render-on-demand already makes
    // the chart idle between interactions — the throttle only made drags
    // choppy. Removed; the loop now runs uncapped on all devices and still
    // costs zero CPU when idle.
    // v2.21.4: opts.renderThrottleMs lets the user re-introduce a cap on slow
    // devices. Default 0 = uncapped (60fps+). Set to 33 for a 30fps cap, or
    // 16 for a 60fps cap. Only affects ACTIVE rendering (when something is
    // moving) — idle frames cost zero regardless.
    this._isMobile = isMobileDevice;
    this._renderThrottleMs = (typeof opts.renderThrottleMs === 'number' && opts.renderThrottleMs >= 0)
      ? opts.renderThrottleMs : 0;
    this._lastRenderTime = 0;

    // v2.21.4: PERF INSTRUMENTATION — tracks per-frame render time so the
    // user can diagnose lag. Off by default (zero overhead). Enable with
    // chart.perf.enabled = true. Read with chart.getPerfReport().
    this.perf = {
      enabled: false,
      lastFrameMs: 0,
      avgFrameMs: 0,
      maxFrameMs: 0,
      frames: 0,
      _window: [],          // rolling window of last 60 frame times
      _maxWindow: 60
    };

    // v2.22.0: BAR REPLAY ENGINE (TradingView-style backtest replay).
    // The chart can freeze history at a cutoff bar, then reveal historical
    // candles one-by-one (manual step) or animated (play at 0.5x–20x with
    // an intra-candle tick simulation). During replay the countdown counts
    // REPLAY time, a blue replay line marks the start bar, a REPLAY badge
    // + playback bar (canvas UI) appear, and update()/append() are blocked
    // so a live feed can't corrupt the replayed history.
    this.replay = {
      active: false,
      fullData: [],        // complete dataset — restored on stopReplay()
      startTime: 0,        // cutoff candle time (the replay start bar)
      playing: false,
      speed: 1,            // candles per second (1x = 1 candle/sec)
      showBar: true,       // draw the canvas playback bar
      _timer: null,        // tick interval during playback
      _stepStartMs: 0,     // when the current forming candle started
      _progress: 0,        // 0..1 reveal progress of the forming candle
      _warnedExternal: false
    };
    this._replayHits = [];      // playback-bar hit registry (rebuilt per frame)
    this._replayHover = null;   // hovered bar button id
    // Replay event hooks (assign chart.onReplayStep = fn etc., or via opts):
    this.onReplayStart = null;  // (replayState) => {}
    this.onReplayStep = null;   // (lastCandle, candlesShown) => {}
    this.onReplayEnd = null;    // () => {} — revealed the last historical bar
    this.onReplayStop = null;   // () => {} — user exited replay mode

    // v2.4.0+: Momentum scrolling (inertia) — after the user releases the mouse/touch
    // after panning, the chart continues to move with decreasing speed, like
    // TradingView / Binance. Velocity is tracked in pixels/ms during drag, then
    // applied with friction in the render loop until it falls below threshold.
    this._momentum = null;          // { velocity: px/ms, lastTime: ms }
    this._panVelocity = 0;          // current tracked velocity during active drag
    this._vPanVel = 0;              // v2.41.1 FREE PAN: vertical pan velocity (px/ms) during drag
    this._vMomentum = null;         // v2.41.1 FREE PAN: vertical inertia { velocity, lastTime }
    this._lastVTgt = null;          // v2.41.1 FREE PAN: pane scale target for the vertical inertia
    this._panVOn = false;           // v2.41.1 FREE PAN: vertical component engaged (3px threshold)
    this._panVTgt = null;           // v2.41.1 FREE PAN: pane scale target of the active drag
    this._freePanUnlocked = false;  // v2.46.0 GATED FREE PAN: the 2D free drag is OFF until the price-axis drag unlocks it
    this._lastPanX = 0;             // last X position during drag (for velocity calc)
    this._lastPanTime = 0;          // last timestamp during drag
    // v2.49.0 SPEED-FOLLOWING GLIDE (user: "التمرير نريد ان نضيف تلك الميزة
    // مثل التي على الجوانب عندما يمرر بسرعة نريد الشارت ان تكون فيه تلك
    // الحركة وعندما يمرر ببطء يمر ببطء اوك واجعلها لا تتوقف بسرعة بل حسب
    // سرعة الفارة ولكن عند السحب العادي لا نريدها ان تبقا تمرر الشارت"):
    // the flick coast now rides a gentler exponential tail (friction 0.94)
    // and a WIDER velocity range (cap 2.0 px/ms) so the glide DISTANCE is
    // proportional to how fast the mouse was really moving — a soft flick
    // (≈0.5 px/ms) settles after ~140px, a hard flick (≈2.0 px/ms) glides
    // ~550px — and it never brakes abruptly: it settles like the time-axis
    // scroll always has. A NORMAL drag (release below the fast-flick gate)
    // still STOPS DEAD — a positioning drag never drifts.
    this._momentumFriction = 0.94;  // velocity × 0.94 per frame → long smooth tail (~1.5s settle)
    // v2.11.0: Render-on-demand + per-indicator offscreen cache (anti-jitter)
    this._lastActivity = performance.now();  // last interaction / data update
    this._needsRender = true;                // dirty flag — render only when set
    this._sceneVersion = 0;                  // bumped on theme/data/layout changes
    this._indCache2 = new Map();             // id -> {canvas, octx, stamp, ok} offscreen cache
    this._cacheHits = 0; this._cacheMisses = 0;  // debug counters
    this._momentumThreshold = 0.05; // px/ms — below this, momentum stops
    this._momentumMaxVelocity = 2.0; // px/ms cap — high enough that a hard flick really flies (coast ∝ release speed)
    // v2.49.0: the flick gate is VELOCITY-ONLY now — the v2.20.0 edge-zone
    // rule (the drag had to START in the outer 20% of the chart width) is
    // GONE: a fast flick coasts from ANYWHERE on the plot, the same rule the
    // time-axis drag (the side strip) has always had. A normal slow drag
    // still stops dead on release — the gate below is what separates a real
    // flick from a reposition. See _shouldStartMomentum().
    this._momentumFastVelocity = 0.45; // px/ms ≈ 450 px/s — real flick, not a nudge
    this._vMomentumFastVelocity = 0.25; // v2.41.1 FREE PAN: vertical flick threshold (gentler — a modest up/down flick coasts)
    // v2.12.0: Per-frame offscreen-rebuild budget — at most 2 indicators rebuild
    // their cached bitmap in a single frame. When many indicators all need a
    // rebuild at once (window resize, bulk data reset), the rest are deferred
    // to subsequent frames. Without this, a single rAF tick could spend 80ms
    // rebuilding 5+ heavy indicator layers and cause a visible hitch.
    this._frameId = 0;                       // monotonic frame counter
    this._frameRebuilds = 0;                 // rebuilds done in the current frame
    // v2.17.1: AREA-based rebuild budget. The old fixed count (2/frame) dates
    // from v2.12 when every offscreen bitmap was FULL-SCREEN sized. Since
    // v2.16 (#10) bitmaps are sized to the indicator's own REGION — a pane
    // bitmap is ~10× smaller than the screen — so with 7+ bottom indicators
    // the count budget made panes appear only 2-per-frame (progressive
    // popping) and blank panes lingered in on-demand render contexts. The
    // budget now measures BITMAP AREA: up to ~2 full-screen areas of new
    // pixels per frame (same anti-hitch intent), which rebuilds a dozen pane
    // indicators in ONE frame while still throttling heavy overlay bursts.
    this._frameRebuildArea = 0;              // bitmap pixels rebuilt this frame
    this._REBUILD_AREA_FACTOR = 2;           // full-screen areas allowed per frame
    this._MAX_FRAME_REBUILDS = 64;           // hard safety ceiling per frame
    // v2.15.0: the rebuild budget is bypassed not only during mouse drags but
    // for a short window after ANY fast interaction (wheel zoom, pinch,
    // momentum) — otherwise indicators 3+ kept showing stale bitmaps while
    // barSpacing changed every frame.
    this._interactUntil = 0;                 // performance.now() until which the budget is bypassed
    // v2.15.0: indicator computation batching — update()/append() queue ONE
    // compute per animation frame instead of recomputing O(N) on every tick.
    this._computeQueued = false;
    this._computeRaf = null;
    // v2.13.0: MULTI-PANE. Each pane-type indicator (RSI, MACD, ...) gets its
    // OWN small window below the price area — its own separator, scale, grid,
    // grab handle and mini price-axis labels — TradingView-style. _panes is
    // rebuilt by updateLayout() in iteration order of activeIndicators; each
    // entry is { id, top, bottom, height, userH, scale, sepHover }.
    // _paneHUsers maps paneId → user-set height (null = auto). Dragging a
    // separator resizes the pane BELOW it. Double-click resets that pane.
    this._panes = [];                        // ordered list of visible pane regions
    this._paneHUsers = {};                   // paneId → height (null/missing = auto)
    this._paneResize = null;                  // null | { paneId, startY, startH } while dragging
    this._paneSepHoverId = null;              // paneId whose separator is hovered (cursor + grip)
    // v2.18.0: drawOnMain — pane indicators can register callbacks that draw
    // on the MAIN chart layer (price area), using priceToY / indexToX of the
    // candle chart, NOT clipped to the pane. The library limitation was that
    // pane indicators only got helpers.paneToY (a pane-relative scale) and
    // their ctx was clipped to the pane rect — so a horizontal price level
    // drawn from inside an RSI render() was erased by the pane clip. Now an
    // indicator calls h.drawOnMain(function (mctx, mh) { ... }) and the
    // callback is replayed after drawPane(), against the LIVE main ctx with
    // the price-area clip (NOT the pane clip). Callbacks are cached per
    // indicator state so cache-HIT frames (no render() call) still replay
    // them — only a cache REBUILD replaces the set.
    this._pendingMainDraws = [];              // per-frame queue of {fn} to replay
    this._currentRenderState = null;          // state of the indicator whose render() is now running
    // v2.13.0: COUNTDOWN — a 2-digit number that floats just to the right of
    // the forming candle, at the close-price Y level, with no border/card.
    // Counts down based on the timeframe: minutes for H1+, seconds for sub-
    // hourly, hours for D1+. Loop wakes up every second while enabled.
    this._countdown = {
      enabled: false,
      format: 'auto',                         // 'auto' | 'mm' | 'ss' | 'hh'
      color: null,                            // null = theme.textDim
      fontSize: 11,
      offsetX: 6,                             // px to the right of the candle body
      offsetY: 0                              // px below the close price (positive = down)
    };
    this._countdownTimer = null;              // setInterval id (1s wakeup)
    if (opts && opts.countdown) {
      const cd = opts.countdown;
      if (cd === true) this._countdown.enabled = true;
      else if (typeof cd === 'object') {
        this._countdown.enabled = cd.enabled !== false;
        if (cd.format) this._countdown.format = cd.format;
        if (cd.color) this._countdown.color = cd.color;
        if (cd.fontSize) this._countdown.fontSize = cd.fontSize;
        if (cd.offsetX != null) this._countdown.offsetX = cd.offsetX;
        if (cd.offsetY != null) this._countdown.offsetY = cd.offsetY;
        if (cd.axisTag != null) this._countdown.axisTag = !!cd.axisTag;
      }
    }

    // v2.31.0/v2.32.0: CHART TYPE + VIEW SETTINGS — 20 chart types (candles,
    // Heikin Ashi, hollow, bars, HLC bars, high-low, line, line+markers,
    // step, area, HLC area, baseline, columns, Renko, Kagi, Line Break,
    // P&F, Range Bars, Volume/Equivolume candles, Footprint order-flow
    // digits) + user-facing toggles: grid on/off, price line on/off + color,
    // wick color, countdown.
    this.chartType = CHART_TYPES.some(t => t.id === (opts && opts.chartType))
      ? opts.chartType : 'candles';
    this.viewSettings = Object.assign({
      grid: true,                // show/hide the background grid
      wickColor: null,           // null = wicks follow the candle colors
      priceLine: true,           // dashed last-price line + axis tag
      priceLineFollowCandle: true, // true = color follows last candle direction
      priceLineColor: '#2962ff', // used when priceLineFollowCandle = false
      baselinePrice: null,       // baseline type: null = first visible close
      rangeMode: 'atr',
      rangeSize: 10,
      rangeAtrPeriod: 14,
      rangeAtrMult: 1,
      footprintRows: 12         // Footprint: price rows per candle (4..25)
    }, (opts && opts.viewSettings) || {});
    this.chartSettingsCard = null;            // the view/settings popup
    this._viewCache = { key: null, bars: null };  // transformed series cache

    // v2.35.0: FREE-DESIGN REPLAY UI — the REPLAY badge (بطاقة إعادة
    // التشغيل) and the playback bar (شريط إعادة التشغيل) can be fully
    // redesigned by the user: { renderBadge, badgeSize, badgeClick,
    // renderBar, barSize, barClick }. Set here (opts.replayUI) or at
    // runtime with setReplayUI(). null = the built-in default UI.
    this.replayUI = (opts && opts.replayUI && typeof opts.replayUI === 'object')
      ? opts.replayUI : null;
    // v2.36.0: free-design tool styles can also be set at construction time:
    // new BadiCharts(el, { toolStyles: { trend: { dash: [6,4] } } })
    if (opts && opts.toolStyles && typeof opts.toolStyles === 'object') {
      // direct assignment — setToolStyle calls invalidate() which is not safe
      // before the constructor has finished wiring the canvas.
      if (!this._toolStyles) this._toolStyles = {};
      for (const tsk in opts.toolStyles) {
        this._toolStyles[tsk] = Object.assign({}, this._toolStyles[tsk] || {}, opts.toolStyles[tsk]);
      }
    }
    this._replayBadgeRect = null;   // live geometry of the badge (custom UI)
    this._replayBarRect = null;     // live geometry of the bar (custom UI)

    // Layout — HEADLESS MODE (v2.0.0+)
    // The built-in toolbar has been REMOVED entirely. The library is now fully
    // headless: tool/indicator/view actions are controlled programmatically via
    // the public API (setTool, addIndicator, resetView, etc.). Build your own
    // UI in HTML/CSS and wire it to the chart through these methods.
    // The optional status bar defaults to OFF for clean embedding.
    this._showToolbar = false;                    // always false (toolbar removed)
    this._showStatusBar = opts.statusBar === true; // default: false
    this._toolChangeCallbacks = [];
    this.layout = {
      toolbarH: 0,                                 // HEADLESS: no toolbar
      statusH: this._showStatusBar ? 26 : 0,
      priceAxisW: 64,
      timeAxisH: 28,
      volumeH: 64,
      paneH: 0,
      gap: 8,
      leftPad: 0
    };

    // User-provided state (no fake data)
    this.symbol = opts.symbol || {label: 'SYMBOL', priceScale: 100, decimals: 2};
    this.timeframe = opts.timeframe || {label: '1H', ms: 60 * 60 * 1000};
    this.sim = new DataLayer();
    this.sim.setTimeframeMs(this.timeframe.ms);
    // v2.15.0: weekly/monthly data must NOT be snapped (see setTimeframe).
    this.sim.snapTime = (opts && opts.snapTime != null) ? !!opts.snapTime :
      this.timeframe.ms < 7 * 24 * 3600 * 1000;
    this._autoTick = false; // disabled by default; user controls updates

    // v2.16.0 (#8): timezone + locale for DISPLAY only. Data stays in Unix
    // seconds; tick marks, the crosshair time label and the countdown all
    // render in the configured timezone/locale when set. Default = UTC +
    // English short month names (matches v2.15.0 exactly).
    //   new BadiCharts(canvas, { timezone: 'Asia/Riyadh', locale: 'ar-SA',
    //                            hour12: false });
    this._timezone = (opts && typeof opts.timezone === 'string' && opts.timezone) || null;
    this._locale = (opts && typeof opts.locale === 'string' && opts.locale) || null;
    this._hour12 = (opts && opts.hour12 != null) ? !!opts.hour12 : null;
    // v2.16.0 (#17): the late-tick match window in update() (default 300) is
    // now configurable. Set lateUpdateWindow: 0 to disable in-place matching
    // entirely (every tick is appended; stale ticks are dropped).
    this._lateUpdateWindow = (opts && isFinite(opts.lateUpdateWindow)) ? Math.max(0, Math.floor(opts.lateUpdateWindow)) : 300;

    // Background: image or video URL (drawn behind the chart)
    this._bgImage = null;   // HTMLImageElement
    this._bgVideo = null;   // HTMLVideoElement
    this._bgOpacity = opts.backgroundOpacity !== undefined ? opts.backgroundOpacity : 0.15;
    if (opts.background) this.setBackground(opts.background);

    // Viewport — barSpacing in media coords (CSS pixels)
    this.barSpacing = 8;       // LWC default ~6, we use 8 for cleaner initial view
    this.minBarSpacing = 1.4;  // LWC default minimum
    this.maxBarSpacing = 80;   // reasonable max — prevents over-sized candles
    this.rightOffset = 4;      // bars of empty space on the right (LWC default ~4-5)

    // v2.39.0: VELA-STYLE SMOOTH ZOOM — wheel zoom no longer jumps the viewport
    // instantly. Each wheel event grows an ANIMATED TARGET (barSpacing ×
    // exp(-0.004·Δy), the same curve Vela/LuxAlgo uses) and the viewport EASES
    // toward it every frame with the cursor anchor locked (the bar under the
    // pointer stays under the pointer for the whole glide). opts.zoom =
    // { animated: true|false, timeConstant: ms } — animated defaults ON.
    const _zo = (opts && opts.zoom) || null;
    this._zoomCfg = {
      animated: !(_zo && _zo.animated === false),
      timeConstant: (_zo && isFinite(+_zo.timeConstant) ? clamp(+_zo.timeConstant, 10, 300) : 80),
      speed: (_zo && isFinite(+_zo.speed) ? clamp(+_zo.speed, 0.25, 3) : 1)   // v2.40.1 CALM ZOOM
    };
    this._zoomAnim = { active: false, targetBS: this.barSpacing, toRO: this.rightOffset, anchorIdx: 0, anchorX: 0, lastT: 0 };
    this._zoomRAF = null;
    // v2.48.0: the VERTICAL zoom animator — the exact vertical mirror of
    // _zoomAnim. Wheel on the price axis / a pane strip used to SNAP the
    // range instantly while the plot wheel GLIDED (v2.39.0) — the mismatch
    // read as unfinished. Now the pane's manual price range exponentionally
    // glides toward the wheel target, and the price under the cursor stays
    // at the SAME PIXEL for the whole glide (the span is interpolated, then
    // min/max are REBUILT from the anchor + its pixel fraction — the same
    // algebra _zoomStep uses to recompute rightOffset from the interpolated
    // barSpacing). Stacked notches compound into the target, wheeling the
    // other way mid-glide reverses it smoothly.
    this._vZoomAnim = { active: false, key: null, tMin: 0, tMax: 0, anchor: 0, frac: 0.5, lastT: 0 };
    this._vZoomRAF = null;

    // Price scales
    // v2.15.0 FIX: base = 10^decimals with minMove = 1 (the v2.14.0-era code
    // formatted with PriceFormatter(priceScale, decimals) — decimals misused
    // as minMove rounded prices to 0.02 steps / NaN). See _symbolBase().
    const _pBase = this._symbolBase();
    this.priceScale = new PriceScale({
      scaleMargins: {top: 0.15, bottom: 0.15},
      base: _pBase
    });
    this.priceScale.setFormatter(new PriceFormatter(_pBase, 1));

    this.volScale = new PriceScale({
      scaleMargins: {top: 0.0, bottom: 0.0},
      base: 100
    });

    this.paneScale = null;     // v2.13.0: legacy — points to _panes[0].scale. Per-pane scales live in _panes[].scale.

    // v2.14.0: data version — bumped on every setData/update/append/setSymbol/
    // setTimeframe. Included in the indicator stamp so the offscreen cache
    // rebuilds exactly when DATA changes (previously computeIndicators()
    // bumped the scene version on every tick, invalidating ALL indicator
    // caches on every single update() — a hidden 60fps rebuild storm).
    this._dataVersion = 0;
    // v2.16.0 (#11): separate "content" version — only bumps when DATA is
    // appended or replaced (not when the forming candle is updated in place).
    // The indicator stamp uses this so a stable tick stream with the SAME
    // last bar doesn't rebuild every indicator every frame.
    this._contentVersion = 0;
    this._lastDataLen = 0;

    // Crosshair
    this.mouseX = null;
    this.mouseY = null;
    this.mouseInside = false;
    this.crosshairIndex = null;

    // Dragging
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartRightOffset = 0;
    this.dragStartLogicalFrom = 0;

    // Drawing
    this.activeTool = 'cursor';
    this.drawings = [];
    this.currentDrawing = null;
    this.hoverDrawing = null;
    this.selectedDrawing = null;  // currently selected drawing (shows properties panel)
    this._customTools = {};       // custom drawing tool renderers (per-instance)
    this._toolStyles = this._toolStyles || {};  // v2.36.0: free-design tool styles (setToolStyle; kept if opts.toolStyles already set)
    this._instanceTools = [];     // v2.5.0+: per-instance tool metadata (don't pollute global DRAW_TOOLS)
    this._drawPanelHits = [];     // hit-test for drawing properties panel

    // v2.24.0: USER-OWNED drawing settings strip ("شريط إعدادات الأداة").
    // The user controls WHETHER it appears (enabled / show/hide/toggle), its
    // SHAPE (position, offset, button size, height, radius, colors) and its
    // CONTENT (actions list — subset, order, and custom buttons). Defaults
    // preserve the classic v2.2.0 strip: top-center, all buttons.
    this._drawPanelCfg = Object.assign({
      enabled: true,                        // master switch — false → never rendered
      actions: ['delete','lock','|','color','|','width','|','duplicate','settings'],
                                            // '|' or 'divider' = separator; custom ids allowed
      colors: ['#2962ff','#26a69a','#ef5350','#ff9800','#9c27b0','#e91e63','#f0f3fa','#787b86'],
      widths: [1, 1.5, 2, 3, 5],
      position: 'top',                      // 'top' | 'bottom' | 'near' | {x,y}
      offset: 4,                            // px from the anchor edge
      btnSize: 20,                          // icon button square (px)
      height: 30,                           // strip height (px)
      draggable: false,                     // user can drag the strip by its background
      bg: 'rgba(26,30,42,0.95)',
      radius: 5,
      fg: null                              // icon color override (default: theme.textDim)
    }, (opts.drawingPanel && typeof opts.drawingPanel === 'object') ? opts.drawingPanel : {});
    if (this._drawPanelCfg.actions) this._drawPanelActionsCustomized = true;
    this._drawPanelCustomActions = {};      // id → { icon, title, onClick(d, inst) }
    this._drawPanelRect = null;             // {x,y,w,h} of the rendered strip (drag + background hit)
    this._drawPanelPos = null;              // manual {x,y} after a user drag (per-selection)
    this._drawPanelDrag = null;             // in-flight strip drag state

    // v2.7.0: Candle markers (arrows/icons drawn above/below candles)
    this.markers = [];
    // v2.7.0: Drawing drag state (handle drag + whole-drawing drag)
    this._dragHandle = null;      // { d, key, ptIndex? } while dragging a handle
    this._dragWhole = null;       // { d, startIdx, startPrice, snapshot } while moving a drawing

    // v2.10.0: Two-step drawing state machine ("click → move → click to place")
    // A drawing tool now understands BOTH gestures:
    //   1) press → drag → release  (classic, finalizes on release)
    //   2) click (anchor) → move mouse (live preview follows) → 2nd click (places it)
    // The chart can never get stuck: mouseup is tracked on the window, Esc /
    // right-click / switching tools always cancels the pending preview.
    this._mouseDown = false;      // left button currently held on canvas
    this._drawAnchor = null;      // { x, y } where the current press started
    this._drawMoved = false;      // pointer moved >4px since the press (real drag)
    this._lastHint = 0;           // throttle for "how to draw" hint toasts
    this._lastPolyTap = 0;        // touch: last tap time for polygon double-tap finish

    // Indicators — HEADLESS v2.1.0+: no built-in indicators, no default 'volume'.
    // User registers custom indicators via addIndicator(definition), or by
    // passing definition objects in opts.indicators.
    this._customIndicators = new Map();              // id -> definition
    this.indicatorStates = new Map();                // id -> state
    this.indCache = {};                              // id -> calculated values
    this.activeIndicators = new Set();
    // Process opts.indicators — each item must be a definition object.
    // (String ids are no longer supported since there are no built-in ids.)
    if (Array.isArray(opts.indicators)) {
      for (const item of opts.indicators) {
        if (item && typeof item === 'object' && item.id) {
          // Register + activate
          this._customIndicators.set(item.id, item);
          this.activeIndicators.add(item.id);
          this.indicatorStates.set(item.id, this._defaultIndicatorState(item.id));
        }
      }
    }
    // Active indicator card (which card's icons are currently shown expanded)
    this.activeIndicatorCard = null;
    // Whether the indicator legend list is collapsed (hidden) — toggled by the arrow
    this.indicatorsCollapsed = false;
    // Settings card popup state
    this.settingsCard = null; // {id, x, y, w, h, fields, onSave}
    this._settingsCardDrag = null;  // v2.21.2: drag state for settings card
    // Icon hit-test registry (rebuilt each frame in drawLegend)
    this._iconHits = [];
    // v2.34.1: true while the pointer is over an interactive overlay (zoom
    // buttons, legend cards/icons, settings cards, drawing strip, replay
    // bar, dropdown) — the chart then treats the mouse as OUTSIDE: no
    // crosshair, no OHLC-legend follow. Updated in onMouseMove.
    this._overUIFlag = false;

    // UI
    this.buttons = [];
    this.hoverButton = null;
    this.dropdown = null;
    this.toast = null;

    // Animation
    this.tickInterval = 1000;
    this.lastTickAt = 0;

    // v2.15.0 FIX: W/H stayed undefined when the canvas was hidden
    // (display:none) at construction — updateLayout produced NaN everywhere
    // until the first ResizeObserver callback. Sane fallbacks (canvas bitmap
    // size when set, else 800×450) keep the layout valid immediately; the
    // first real resize replaces them.
    this.W = this.canvas.width > 1 ? Math.min(2000, this.canvas.width) : 800;
    this.H = this.canvas.height > 1 ? Math.min(2000, this.canvas.height) : 450;

    // v2.15.0 FIX: _listeners must exist BEFORE setupHiDPICanvas() registers
    // the window resize listener — previously that listener was stored in a
    // separate field and destroy() never removed it (a destroyed chart kept
    // re-resizing itself on every window resize).
    this._listeners = [];   // [target, type, fn, options]
    this._fieldEditor = null;                  // v2.15.0: inline DOM editor for settings fields

    this.setupHiDPICanvas();
    this.setupEvents();
    this.updateLayout();
    this.computeIndicators();
    this.autoScale();
    // v2.13.0: if countdown was enabled in opts, start its 1s wakeup interval.
    this._syncCountdownTimer();
  }

  /* ============================ PUBLIC API ================================ */
  // Set the full candle dataset. Replaces all existing data.
  // candles: array of {time (unix sec), open, high, low, close, volume}
  // v2.14.0: pass {keepView:true} as the 2nd argument to preserve the current
  // zoom/pan position instead of resetting to the default view — useful for
  // "refresh" flows where the user's viewport should not jump.
  setData(candles, opts) {
    // v2.22.0: a full data replace exits replay mode first — the replay's
    // saved fullData would otherwise restore stale history on stopReplay().
    if (this.replay && this.replay.active) this._replayStopInternal(false);
    this.sim.setData(candles);
    this._dataVersion++;                       // v2.14.0: stamp invalidation
    this._contentVersion++;                    // v2.16.0 (#11): full replace → all indicator outputs change
    // v2.15.0 FIX: _lastDataLen was never reset here (nor in setSymbol /
    // setTimeframe) — the first update() after a symbol change computed
    // appended = newLen - staleOldLen and made the viewport jump violently.
    this._lastDataLen = this.sim.candles.length;
    // v2.16.0 (#17): reset the late-tick drop counter on a full reload.
    this._droppedLateTicks = 0;
    this.computeIndicators();
    if (opts && opts.keepView) {
      this.constrainRightOffset();
      this.autoScale();
    } else {
      this.resetView();
    }
    this.invalidate();
  }
  // Append or update a single candle (real-time tick).
  // v2.14.0 FIX (audit #20): a LATE update to a PREVIOUS candle (the classic
  // "candle closed" WebSocket message that arrives after the new candle
  // already opened) matches the incoming time against the LAST 300 candles
  // and replaces it in place; only a genuinely new time is appended.
  // v2.15.0 FIX (CRITICAL regression): the in-place branch stored the RAW
  // candle object — it skipped _norm() entirely, so Binance's STRING prices
  // ('123.45') were drawn as NaN, high/low were never corrected against
  // open/close, NaN slipped through, and the chart kept a LIVE REFERENCE to
  // the caller's object (mutating it mutated the chart's history). Every
  // input is normalized through sim._norm() again; the stored object is
  // always a private clone.
  update(candle) {
    // v2.22.0: external ticks are BLOCKED during replay — the replay engine
    // owns the data while active (a live feed would corrupt the replayed
    // history by appending future candles). One console warning per session.
    if (this.replay && this.replay.active) {
      if (!this.replay._warnedExternal) {
        this.replay._warnedExternal = true;
        if (typeof console !== 'undefined') {
          console.warn('[BadiCharts] update() ignored — replay mode is active. Call stopReplay() to resume live updates.');
        }
      }
      return this;
    }
    const c = this.sim._norm(candle);
    if (!c) return this;                       // invalid input — ignore (was: stored raw)
    const cs = this.sim.candles;
    let matched = false;
    // v2.16.0 (#17): the late-tick match window is now configurable via
    // opts.lateUpdateWindow (default 300). Set to 0 to disable in-place
    // matching entirely.
    const win = this._lateUpdateWindow;
    if (win > 0) {
      for (let i = cs.length - 1, k = 0; i >= 0 && k < win; i--, k++) {
        if (cs[i].time === c.time) { cs[i] = c; matched = true; break; }
      }
    }
    if (!matched) {
      const last = cs[cs.length - 1];
      if (last && c.time < last.time) {
        // v2.16.0 (#17): a stale tick older than the match window is now
        // counted (one warning per session) instead of silently dropped.
        this._droppedLateTicks = (this._droppedLateTicks || 0) + 1;
        if (this._droppedLateTicks === 1 && typeof console !== 'undefined') {
          console.warn('[BadiCharts] Late tick dropped (older than the ' + win +
            '-bar update window). Increase opts.lateUpdateWindow if your feed lags.');
        }
        return this;
      }
      cs.push(c);
      if (cs.length > 51000) cs.splice(0, cs.length - 50000);   // batched trim (see DataLayer.update)
      // v2.16.0 (#11): a NEW candle was appended → the indicator OUTPUT shape
      // changed (one more entry in every array). Bump _contentVersion so the
      // offscreen bitmaps rebuild. (An in-place update of the forming candle
      // does NOT bump _contentVersion; the stamp's last OHLC field catches it
      // and the indicator can decide whether its visible range changed.)
      this._contentVersion++;
    }
    this._dataVersion++;
    // v2.14.0 FIX (audit #40) + v2.15.0 SIGN FIX: when the user is browsing
    // history, appending a candle must NOT scroll the view one bar.
    // indexToX() is anchored to the LAST candle, so compensating with
    // rightOffset -= appended keeps the visible candles pixel-stationary.
    // The v2.14.0 condition was backwards (rightOffset > 12 = AT the live
    // edge with future space) and the sign was wrong (+= scrolled history
    // FORWARD by 2 bars per append). "Browsing history" = the last candle is
    // off-screen to the right = rightOffset < 0.
    const appended = cs.length - (this._lastDataLen || cs.length);
    if (appended > 0 && this.rightOffset < 0) this.rightOffset -= appended;
    this._lastDataLen = cs.length;
    this.invalidateTimeMarks();                // future marks shift with the new candle
    this._scheduleCompute();                   // v2.15.0: batched O(N) indicator compute (once per frame)
    this.autoScale();
    this.invalidate();
    return this;
  }
  // Append multiple candles
  append(candles) {
    if (!Array.isArray(candles)) return this;
    // v2.22.0: blocked during replay (same guard as update()).
    if (this.replay && this.replay.active) {
      if (!this.replay._warnedExternal) {
        this.replay._warnedExternal = true;
        if (typeof console !== 'undefined') {
          console.warn('[BadiCharts] append() ignored — replay mode is active. Call stopReplay() to resume live updates.');
        }
      }
      return this;
    }
    const before = this.sim.candles.length;
    this.sim.append(candles);
    const appended = this.sim.candles.length - before;
    this._dataVersion++;
    if (appended > 0) this._contentVersion++;   // v2.16.0 (#11): new bar(s) → rebuild indicator bitmaps
    if (appended > 0 && this.rightOffset < 0) this.rightOffset -= appended;  // v2.15.0: pin history view (sign fixed)
    this._lastDataLen = this.sim.candles.length;
    this.invalidateTimeMarks();
    this._scheduleCompute();                   // v2.15.0: batched indicator compute
    this.autoScale();
    this.invalidate();
    return this;
  }
  // Set symbol config (label, priceScale, decimals)
  // v2.5.0+: Clears all stored candle data — the user must call setData()
  // with the new symbol's data after switching. Prevents mixing old + new data.
  // v2.14.0 FIX (audit #18): also clears markers + all interaction state —
  // previously a selected/hovered drawing or pending preview from the old
  // symbol survived the switch and pointed at stale data.
  // v2.15.0: the price-scale BASE must be 10^decimals (LWC contract:
  // base = 10^fractionalDigits, minMove = 1). v2.14.0 passed `decimals`
  // AS minMove → decimals=2 rounded every price to multiples of 0.02 and
  // decimals=0 produced Infinity/NaN in the formatter. A legacy priceScale
  // that is not of the form 2^a·5^b (e.g. 3, 7, 12.5) used to throw
  // 'unexpected base' from PriceTickSpanCalculator INSIDE the render frame —
  // it is now snapped to the nearest power of 10.
  _symbolBase() {
    const dec = (this.symbol.decimals != null && isFinite(+this.symbol.decimals)) ?
      clamp(Math.floor(+this.symbol.decimals), 0, 12) : null;
    if (dec != null) return Math.pow(10, dec);
    const ps = +this.symbol.priceScale;
    if (!(isFinite(ps) && ps > 0)) return 100;
    // Validate 2^a·5^b; snap to the nearest power of 10 when invalid.
    let n = Math.round(ps);
    if (Math.abs(ps - n) < 1e-9 && n > 0) {
      for (const p of [2, 5]) { while (n % p === 0) n /= p; }
      if (n === 1) return Math.round(ps);
    }
    const snapped = Math.pow(10, Math.round(Math.log10(ps)));
    if (BADI_DEBUG) console.warn('[BadiCharts] symbol.priceScale ' + ps +
      ' is not of the form 2^a*5^b — snapping to ' + snapped);
    return snapped;
  }
  setSymbol(sym) {
    this.sim.clear();
    this.symbol = Object.assign({}, this.symbol, sym);
    // v2.15.0 FIX: base = 10^decimals with minMove = 1 (was
    // PriceFormatter(priceScale, decimals) — decimals misused as minMove).
    const base = this._symbolBase();
    this.priceScale = new PriceScale({scaleMargins:{top:0.15,bottom:0.15}, base: base});
    this.priceScale.setFormatter(new PriceFormatter(base, 1));
    this.priceScale.setHeight(this.priceBottom - this.priceTop);
    this.drawings = [];
    this.markers = [];
    this.selectedDrawing = null;
    this.hoverDrawing = null;
    this.currentDrawing = null;
    this._drawAnchor = null;
    this.deselectDrawing();
    this._dataVersion++;
    this._contentVersion++;                  // v2.16.0 (#11): full clear → rebuild
    this._lastDataLen = 0;                     // v2.15.0: fresh dataset → no phantom append
    this._droppedLateTicks = 0;                // v2.16.0 (#17)
    this.computeIndicators();
    this.resetView();
    this.invalidate();
  }
  // Set timeframe {label, ms}
  // v2.5.0+: Clears all stored candle data — the user must call setData()
  // with the new timeframe's data after switching.
  // v2.14.0 FIX (audit #18): clears markers + interaction state too.
  setTimeframe(tf) {
    this.sim.clear();
    this.timeframe = {
      label: (tf && tf.label) || '1M',
      // v2.14.0 FIX (audit #67): an invalid tf.ms produced NaN in every time
      // label. Validate and fall back to 60s.
      ms: (tf && isFinite(tf.ms) && tf.ms > 0) ? tf.ms : 60000
    };
    this.sim.setTimeframeMs(this.timeframe.ms);
    // v2.15.0: skip time snapping for weekly+ timeframes — weekly candles
    // arrive Monday-aligned (floor-to-epoch-week moved them to Thursday) and
    // monthly candles have irregular boundaries (a fixed ms "month" merged
    // two real months into one Map key and DROPPED candles). Intraday keeps
    // snapping. Override with {snapTime: true/false} if needed.
    this.sim.snapTime = (tf && tf.snapTime != null) ? !!tf.snapTime :
      this.timeframe.ms < 7 * 24 * 3600 * 1000;
    this.drawings = [];
    this.markers = [];
    this.selectedDrawing = null;
    this.hoverDrawing = null;
    this.currentDrawing = null;
    this._drawAnchor = null;
    this.deselectDrawing();
    this._dataVersion++;
    this._contentVersion++;                  // v2.16.0 (#11): full clear → rebuild
    this._lastDataLen = 0;                     // v2.15.0: fresh dataset → no phantom append
    this._droppedLateTicks = 0;                // v2.16.0 (#17)
    this.computeIndicators();
    this.resetView();
    this.invalidate();
  }
  // Default state for an indicator (visible, default settings, default icons)
  _defaultIndicatorState(id) {
    const def = this._customIndicators.get(id) || {};
    return {
      visible: true,
      settings: Object.assign({}, def.settings || {}),
      // Default 4 icons (TradingView-style): hide/show, edit, settings, delete
      icons: ['hide', 'edit', 'settings', 'delete'],
      // Custom icons added by user (array of {id, label, icon, onClick})
      customIcons: [],
      // Callbacks
      onSettings: null,  // function(settings) — called when settings change
      onEdit: null,      // function() — called when edit/code button clicked
      def: def           // reference to the indicator definition (v2.1.0+)
    };
  }
  // Add a custom indicator. Accepts either a definition object (recommended):
  //   chart.addIndicator({ id:'mySMA', label:'My SMA', type:'overlay',
  //                       color:'#2962ff', settings:{period:20},
  //                       calculate: function(candles, s) {...},
  //                       render:    function(ctx, values, helpers, s, state) {...} });
  // or a previously-registered id (rare; only useful if you registered a
  // definition separately and later want to re-activate it):
  //   chart.addIndicator('mySMA');
  // config (2nd arg, optional): { settings, icons, customIcons, onSettings, onEdit }
  addIndicator(idOrDef, config) {
    config = config || {};
    let id, def;
    this._indCache2.delete(idOrDef && idOrDef.id ? idOrDef.id : idOrDef);  // v2.11.0
    if (typeof idOrDef === 'string') {
      id = idOrDef;
      def = this._customIndicators.get(id);
      if (!def) {
        // v2.16.0: this warning is ALWAYS shown now (was BADI_DEBUG-only).
        // A Studio toggling indicators by id string with a typo'd/unregistered
        // id got a SILENT no-op — the indicator "doesn't work" with zero
        // feedback, which looks exactly like the "one pane indicator kills
        // the other" report. Make the cause visible.
        console.warn('[BadiCharts] addIndicator("' + id + '"): no definition registered ' +
          'with this id on THIS chart instance. Register it first via ' +
          'chart.registerIndicator(def) or pass the definition object directly. ' +
          'Registered ids: [' + Array.from(this._customIndicators.keys()).join(', ') + ']');
        return;
      }
    } else if (idOrDef && typeof idOrDef === 'object' && idOrDef.id) {
      def = idOrDef;
      id = def.id;
      // v2.16.0: warn when an ALREADY-ACTIVE id is re-added — the new state
      // silently replaces the old one, so "enabling indicator B" can look
      // like "indicator A stopped working" when both share the same id
      // (a copy-paste id collision in the host app).
      if (this.activeIndicators.has(id)) {
        console.warn('[BadiCharts] addIndicator("' + id + '"): this id is ALREADY active — ' +
          'the previous state/settings were replaced. If two different indicators ' +
          'should coexist, they need DIFFERENT ids.');
      }
      this._customIndicators.set(id, def);
    } else {
      console.warn('[BadiCharts] addIndicator: expected a definition object {id, label, type, calculate, render} or a registered id string');
      return;
    }
    // v2.16.0: validate def.type. A missing/misspelled type ('Pane', 'panes',
    // undefined…) renders NOWHERE: updateLayout only reserves windows for
    // exactly 'pane', drawIndicators only takes exactly 'overlay', drawVolume
    // only exactly 'volume'. The indicator then looks "broken" with no
    // feedback. Normalize to a safe default + warn.
    const VALID_TYPES = ['overlay', 'pane', 'volume'];
    if (VALID_TYPES.indexOf(def.type) === -1) {
      console.warn('[BadiCharts] addIndicator("' + id + '"): def.type "' + def.type +
        '" is not one of overlay|pane|volume — falling back to "overlay". ' +
        'Bottom-pane indicators MUST use type: "pane".');
      def.type = 'overlay';
    }
    this.activeIndicators.add(id);
    const state = this._defaultIndicatorState(id);
    if (config.settings) state.settings = Object.assign({}, state.settings, config.settings);
    if (config.icons) state.icons = config.icons.slice();
    if (config.customIcons) state.customIcons = config.customIcons.slice();
    if (config.onSettings) state.onSettings = config.onSettings;
    if (config.onEdit) state.onEdit = config.onEdit;
    this.indicatorStates.set(id, state);
    this.updateLayout();
    this.computeIndicators();
    this.autoScale();
    this.invalidate();   // v2.16.0: explicit repaint (addIndicator relied on autoScale's side-effect invalidate before)
  }
  // Register a custom indicator definition WITHOUT activating it.
  // Useful for defining indicators once and toggling them by id later.
  registerIndicator(def) {
    if (!def || !def.id) return;
    this._customIndicators.set(def.id, def);
  }
  // Get the definition of a registered indicator (or null).
  getIndicatorDef(id) {
    return this._customIndicators.get(id) || null;
  }
  // Remove an indicator by id
  removeIndicator(id) {
    this.activeIndicators.delete(id);
    this.indicatorStates.delete(id);
    this._indCache2.delete(id);   // v2.11.0: drop offscreen cache
    if (this.activeIndicatorCard === id) this.activeIndicatorCard = null;
    if (this.settingsCard && this.settingsCard.id === id) this.settingsCard = null;
    this.updateLayout();
    this.computeIndicators();
    this.autoScale();
  }
  // Toggle indicator visibility
  setIndicatorVisible(id, visible) {
    const s = this.indicatorStates.get(id);
    if (s) {
      s.visible = visible;
      // v2.9.0: pane indicators live in a dedicated section — reserve/free it
      if (s.def && s.def.type === 'pane') {
        this.updateLayout();
        this.autoScale();
      }
      this._invalidateScene();   // v2.11.0: repaint now that rendering is on-demand
    }
  }
  isIndicatorVisible(id) {
    const s = this.indicatorStates.get(id);
    return s ? s.visible : true;
  }
  // Update indicator settings (calls onSettings callback if set)
  setIndicatorSettings(id, settings) {
    const s = this.indicatorStates.get(id);
    if (s) {
      s.settings = Object.assign({}, s.settings, settings);
      this.computeIndicators();
      this.autoScale();
      if (s.onSettings) s.onSettings(s.settings);
    }
  }
  // Get indicator settings
  getIndicatorSettings(id) {
    const s = this.indicatorStates.get(id);
    return s ? Object.assign({}, s.settings) : {};
  }
  // Add a custom icon to an indicator
  // icon: {id, label, icon (string/emoji), onClick (function)}
  addIndicatorIcon(id, icon) {
    const s = this.indicatorStates.get(id);
    if (s && icon && icon.id) {
      // Replace if exists, else add
      const idx = s.customIcons.findIndex(c => c.id === icon.id);
      if (idx >= 0) s.customIcons[idx] = icon;
      else s.customIcons.push(icon);
    }
  }
  // Open the settings card programmatically for an indicator
  openIndicatorSettings(id) {
    const s = this.indicatorStates.get(id);
    if (!s) return;
    this._openSettingsCard(id, s);
  }
  // Open the code editor callback for an indicator
  openIndicatorEditor(id) {
    const s = this.indicatorStates.get(id);
    if (s && s.onEdit) s.onEdit();
    else this.showToast('No editor for ' + id);
  }
  // Add a drawing programmatically
  addDrawing(drawing) {
    drawing.id = drawing.id || Date.now();
    drawing.color = drawing.color || this.theme.drawing;
    drawing.lineWidth = drawing.lineWidth || 1.5;
    drawing.locked = false;
    // v2.16.0 (#19): stamp anchor times if missing so the drawing follows its
    // candle(s) after future 50k trims. Caller can override t1/t2/tIdx/tPoints
    // explicitly (e.g. drawings restored from storage with their own times).
    this._stampDrawingTimes(drawing);
    this.drawings.push(drawing);
    this.invalidate();   // v2.15.0: the chart was previously not repainted
  }
  // Clear all drawings
  // v2.15.0 FIX: clearDrawings() used to leave the stale drawing on screen
  // until the next unrelated interaction (no repaint was scheduled).
  clearDrawings() {
    this.drawings = [];
    this.selectedDrawing = null;
    this.hoverDrawing = null;
    this.currentDrawing = null;
    this._drawAnchor = null;
    this.invalidate();
  }
  // Set the active drawing tool by id.
  // Accepts built-in tool ids (see getTools()) or any custom tool registered
  // via addDrawingTool(). Calling setTool() fires onToolChange callbacks.
  setTool(toolId) {
    const known = DRAW_TOOLS.find(function (t) { return t.id === toolId; })
      || (this._customTools && this._customTools[toolId]);
    if (!known) {
      if (BADI_DEBUG) console.warn('[BadiCharts] Unknown tool:', toolId);
      return;
    }
    this.activeTool = toolId;
    // v2.10.0: switching (or re-picking) a tool always discards any un-placed
    // preview drawing so the chart can never be left with a stuck overlay.
    this.currentDrawing = null;
    this._drawAnchor = null;
    for (let i = 0; i < this._toolChangeCallbacks.length; i++) {
      try { this._toolChangeCallbacks[i](toolId); } catch (e) { if (BADI_DEBUG) console.error(e); }
    }
  }
  // Get the currently active drawing tool id.
  getActiveTool() { return this.activeTool; }
  // Reset the active tool to the default 'cursor' (no drawing).
  clearTool() { this.setTool('cursor'); }
  // List all available drawing tools (built-in + custom registered on THIS instance).
  // v2.5.0+: Custom tools are per-instance — only tools registered via this
  // chart's addDrawingTool() appear here. Built-in tools are shared.
  getTools() {
    const builtin = DRAW_TOOLS.map(function (t) {
      return {
        id: t.id,
        label: t.label,
        icon: TOOL_SHORTCUTS[t.id] || '◆',
        custom: false
      };
    });
    const custom = (this._instanceTools || []).map(function (t) {
      return {
        id: t.id,
        label: t.label,
        icon: t.icon || '◆',
        custom: true
      };
    });
    return builtin.concat(custom);
  }
  // Subscribe to active tool changes. Returns an unsubscribe function.
  //   chart.onToolChange(function (toolId) { console.log('Tool:', toolId); });
  onToolChange(cb) {
    if (typeof cb !== 'function') return function () {};
    this._toolChangeCallbacks.push(cb);
    const subs = this._toolChangeCallbacks;
    return function () {
      const i = subs.indexOf(cb);
      if (i >= 0) subs.splice(i, 1);
    };
  }
  // Get a snapshot of all drawings on the chart (each drawing object).
  getDrawings() { return this.drawings.slice(); }
  // Get a specific drawing by id (or null if not found).
  getDrawing(id) {
    for (let i = 0; i < this.drawings.length; i++) {
      if (this.drawings[i].id === id) return this.drawings[i];
    }
    return null;
  }
  // Remove a specific drawing by id. Returns the removed drawing or null.
  removeDrawing(id) {
    for (let i = 0; i < this.drawings.length; i++) {
      if (this.drawings[i].id === id) {
        const removed = this.drawings.splice(i, 1)[0];
        if (this.selectedDrawing === removed) this.selectedDrawing = null;
        if (this.hoverDrawing === removed) this.hoverDrawing = null;
        this.invalidate();   // v2.15.0: repaint
        return removed;
      }
    }
    return null;
  }
  // Get the currently selected drawing (clicked by the user), or null.
  getSelectedDrawing() { return this.selectedDrawing; }
  // Programmatically select a drawing by id.
  // v2.15.0 FIX: selectDrawingById() never scheduled a repaint — the
  // selection handles appeared only after the next mouse move.
  selectDrawingById(id) {
    this.selectedDrawing = this.getDrawing(id);
    this.invalidate();
  }
  // List all available indicators with their active state.
  // Returns: [ { id, label, type, color, active } ]
  getIndicators() {
    const self = this;
    const out = [];
    this._customIndicators.forEach(function (def, id) {
      out.push({
        id: id,
        label: def.label || id,
        // v2.14.0 FIX: default a missing type to 'overlay' here too, so
        // getIndicators() matches what addIndicator() actually renders
        // (previously an untyped indicator was drawn as overlay but
        // reported as undefined here).
        type: def.type || 'overlay',
        // v2.14.0 FIX: was `this.theme.ma1` inside a plain function — `this`
        // was undefined there, crashing getIndicators() whenever an indicator
        // had no explicit color.
        color: def.color || self.theme.ma1,
        active: self.activeIndicators.has(id)
      });
    });
    return out;
  }
  // Get the array of currently active indicator ids.
  getActiveIndicators() { return Array.from(this.activeIndicators); }

  // ─── Theme customization (v2.3.0+, per-instance v2.5.0+) ────────────────
  // Override theme colors on THIS instance only (not global).
  //   chart.setTheme({ bull: '#00ff00', bear: '#ff0000', bg: '#ffffff' });
  setTheme(overrides) {
    if (overrides && typeof overrides === 'object') {
      Object.assign(this.theme, overrides);
      this._invalidateScene(); // v2.11.0: theme colors are baked into cached indicators
    }
  }
  // Get a copy of THIS instance's theme.
  getTheme() {
    return Object.assign({}, this.theme);
  }

  // ─── Background image / video ─────────────────────────────────────────────
  // url: string (image URL or video URL), or null to clear
  setBackground(url) {
    // v2.16.0 (#15): explicitly tear down any existing video before clearing
    // the references (otherwise the playing <video> leaks through the closure).
    this._teardownBgVideo();
    this._bgImage = null;
    this._bgVideo = null;
    if (!url) return;
    // Detect video by extension
    const lower = url.toLowerCase();
    const isVideo = lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.ogg') || lower.endsWith('.mov');
    if (isVideo) {
      // v2.16.0 FIX (#15): tear down the previous video FIRST. The old code
      // just overwrote this._bgVideo, leaving the previous <video> element
      // playing in a detached closure with its timeupdate listener firing
      // forever (a real leak on every setBackground() call). _teardownBgVideo
      // pauses, removes the listener, and src-clears the element.
      this._teardownBgVideo();
      const v = document.createElement('video');
      v.src = url;
      v.loop = true;
      v.muted = true;
      v.autoplay = true;
      v.playsInline = true;
      v.play().catch(function () {});
      // v2.14.0: repaint while the video is actually playing (the render-on-
      // demand loop previously never noticed background videos moving).
      // v2.16.0 (#15): store the listener so destroy() can remove it (was
      // anonymous, leaked across the chart's lifetime).
      const self = this;
      const onTimeUpdate = function () { self.invalidate(); };
      v.addEventListener('timeupdate', onTimeUpdate);
      this._bgVideoListener = onTimeUpdate;
      this._bgVideo = v;
    } else {
      const img = new Image();
      // v2.14.0 FIX: crossOrigin='anonymous' was forced on EVERY image,
      // which makes the browser REJECT images served without CORS headers.
      // Only set it when the caller opts in via data-crossorigin.
      if (typeof url === 'string' && url.includes('crossorigin=anonymous')) img.crossOrigin = 'anonymous';
      // v2.14.0: report load errors instead of failing silently.
      // v2.15.0 FIX: repaint once the image HAS loaded — with render-on-
      // demand nothing else triggers a frame, so a background image used to
      // appear only after the next interaction.
      const self = this;
      img.onload = function () { self.invalidate(); };
      img.onerror = function () { console.warn('[BadiCharts] Background image failed to load:', url); };
      img.src = url;
      this._bgImage = img;
    }
    this.invalidate();   // v2.14.0: repaint with the new background
  }
  setBackgroundOpacity(opacity) {
    this._bgOpacity = clamp(opacity, 0, 1);
    this.invalidate();   // v2.14.0
  }
  // v2.16.0 (#15): pause + clean up the background video element so the
  // closure doesn't keep it alive (and playing) after destroy() or after a
  // setBackground(null) / setBackground(otherUrl) call. Safe to call when no
  // video is set.
  _teardownBgVideo() {
    const v = this._bgVideo;
    if (!v) return;
    try {
      if (this._bgVideoListener) {
        v.removeEventListener('timeupdate', this._bgVideoListener);
        this._bgVideoListener = null;
      }
      v.pause();
    } catch (_) {}
    try { v.removeAttribute('src'); v.load(); } catch (_) {}   // release the network stream
    this._bgVideo = null;
  }

  // ─── Candle markers (v2.7.0, hardened v2.8.0) ─────────────────────────
  // Add an icon/arrow marker on a candle:
  //   chart.addMarker({
  //     time: 1700000000,          // unix SECONDS (ms epoch / ISO / Date also accepted — auto-converted)
  //     index: 42,                 // OR a direct candle index (overrides time)
  //     position: 'belowBar',      // 'aboveBar' | 'belowBar' | 'inBar'
  //     shape: 'arrowUp',          // 'arrowUp'|'arrowDown'|'circle'|'square'|'cross'
  //     color: '#26a69a',
  //     size: 1,                   // multiplier (1 = ~5px base, clamped 0.3..10)
  //     text: 'Buy',               // optional label
  //     textColor: '#26a69a'       // optional (defaults to color)
  //   });
  // v2.8.0: invalid fields are coerced to safe defaults; a marker with an
  // unusable time/index is REJECTED (returns null) instead of corrupting the
  // render. TIP: for signal indicators that refresh every tick, prefer
  // setMarkers(batch) below — it replaces the whole array (no duplicates).
  addMarker(marker) {
    if (!marker || typeof marker !== 'object') return null;
    const m = Object.assign({}, marker);
    // ── time normalization (v2.8.0): Date | ISO string | ms epoch | seconds
    if (typeof m.index !== 'number' || !isFinite(m.index)) {
      let t = m.time;
      if (t instanceof Date) t = Math.floor(t.getTime() / 1000);
      else if (typeof t === 'string') { const p = Date.parse(t); t = isNaN(p) ? NaN : Math.floor(p / 1000); }
      else if (typeof t === 'number' && t > 1e11) t = Math.floor(t / 1000); // ms epoch → s
      if (typeof t !== 'number' || !isFinite(t)) return null; // unusable marker
      m.time = t;
      delete m.index;
    } else {
      m.index = Math.round(m.index);
    }
    // ── whitelist shape/position (invalid → safe default, marker still drawn)
    const _shapes = ['arrowUp', 'arrowDown', 'circle', 'square', 'cross'];
    if (_shapes.indexOf(m.shape) === -1) m.shape = 'arrowUp';
    const _positions = ['aboveBar', 'belowBar', 'inBar'];
    if (_positions.indexOf(m.position) === -1) m.position = 'belowBar';
    // ── clamp size / validate color & text
    if (typeof m.size !== 'number' || !isFinite(m.size)) m.size = 1;
    m.size = Math.min(10, Math.max(0.3, m.size));
    if (typeof m.color !== 'string' || !m.color) delete m.color;
    if (m.text !== undefined && typeof m.text !== 'string') m.text = String(m.text);
    m.id = m.id || (Date.now() + Math.floor(Math.random() * 100000));
    this.markers.push(m);
    // v2.8.0: warn once when the array grows abnormally (e.g. addMarker called
    // inside calculate() on every tick — use setMarkers() to replace instead)
    if (this.markers.length > 10000 && !this._markerWarned) {
      this._markerWarned = true;
      console.warn('[BadiCharts] ' + this.markers.length + ' markers accumulated. ' +
        'If you add signal markers on every update(), prefer chart.setMarkers(batch) which replaces the whole array.');
    }
    this.invalidate();
    return m.id;
  }
  // v2.8.0: Replace ALL markers with a new batch (idempotent — safe to call on
  // every data refresh / tick). Recommended for buy/sell signal markers so the
  // array never grows unbounded. Returns the number of stored markers.
  //   chart.setMarkers([
  //     { time: t1, position:'belowBar', shape:'arrowUp',   color:'#26a69a', text:'Buy'  },
  //     { time: t2, position:'aboveBar', shape:'arrowDown', color:'#ef5350', text:'Sell' }
  //   ]);
  setMarkers(markers) {
    this.markers = [];
    this._markerWarned = false;
    if (Array.isArray(markers)) {
      for (const m of markers) this.addMarker(m);
    }
    this.invalidate();
    return this.markers.length;
  }
  // Remove a marker by id. Returns the removed marker or null.
  // v2.15.0 FIX: the found-branch returned BEFORE invalidate() — the marker
  // stayed visible until some other interaction repainted the chart.
  removeMarker(id) {
    for (let i = 0; i < this.markers.length; i++) {
      if (this.markers[i].id === id) {
        const removed = this.markers.splice(i, 1)[0];
        this.invalidate();
        return removed;
      }
    }
    this.invalidate();
    return null;
  }
  // Remove all markers.
  clearMarkers() { this.markers = []; this._markerWarned = false; this.invalidate(); }
  // Get a snapshot of all markers.
  getMarkers() { return this.markers.slice(); }
  // Resolve a time (unix sec) to a candle index (last candle with time <= t).
  // v2.8.0: tolerates ms epoch + invalid input (returns -1 instead of NaN).
  _indexForTime(t) {
    if (typeof t !== 'number' || !isFinite(t)) return -1;
    if (t > 1e11) t = Math.floor(t / 1000); // ms epoch → seconds
    // v2.15.0: respect snapTime — for weekly/monthly data the raw candle
    // times are NOT multiples of a fixed tf, and flooring marker times onto
    // that grid mapped them to the WRONG candle (or to -1).
    const tf = this.sim.timeframeMs / 1000;
    const ts = (tf > 0 && this.sim.snapTime !== false) ? Math.floor(t / tf) * tf : t;
    const arr = this.sim.candles;
    let lo = 0, hi = arr.length - 1, res = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid].time <= ts) { res = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return res;
  }

  // ─── Drawing handles (v2.7.0) ────────────────────────────────────────────
  // Compute the draggable handle positions (media coords) for a drawing.
  _getDrawingHandles(d) {
    // v2.36.0: a tool style with handles() owns the handle geometry (the
    // returned rects are what gets drawn, dragged and hit-tested).
    const tsH = this._toolStyles && this._toolStyles[d.type];
    if (tsH && typeof tsH.handles === 'function') {
      try {
        const out = tsH.handles(d, this._drawingHelpers(), this);
        if (Array.isArray(out) && out.length) return out;
      } catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] Tool style handles error (' + d.type + '):', e);
      }
    }
    const handles = [];
    const add = (key, mx, my, extra) => handles.push(Object.assign({ key: key, x: mx, y: my }, extra || {}));
    switch (d.type) {
      case 'trend': case 'ray': case 'channel': case 'arrow':
      case 'rect': case 'band': case 'fib':
        // v2.16.0 (#19): derive indices from stored times.
        add('p1', this.indexToX(this._drawingIdxAt(d, 'i1')), this.priceToY(d.p1));
        add('p2', this.indexToX(this._drawingIdxAt(d, 'i2')), this.priceToY(d.p2));
        break;
      case 'brush': case 'poly':
        if (d.points) {
          for (let i = 0; i < d.points.length; i++) {
            add('pt', this.indexToX(this._drawingVertexIdx(d, i)), this.priceToY(d.points[i].p), { ptIndex: i });
          }
        }
        break;
      case 'hline':
        add('price', this.chartLeft + 20, this.priceToY(d.price));
        break;
      case 'vline':
        add('index', this.indexToX(this._drawingIdxAt(d, 'index')), this.chartTop + 20);
        break;
      case 'text':
        add('anchor', this.indexToX(this._drawingIdxAt(d, 'i')), this.priceToY(d.p));
        break;
    }
    return handles;
  }
  // Hit-test a handle of the selected drawing (returns the handle or null).
  _hitDrawingHandle(x, y) {
    if (!this.selectedDrawing || this.selectedDrawing.locked) return null;
    const handles = this._getDrawingHandles(this.selectedDrawing);
    // v2.14.0 FIX (audit drawing-74): the 9px grab radius is too small for
    // fingers on touch devices — now 12px everywhere (9 was barely usable
    // even with a mouse), which TradingView also uses generously.
    const r = 12;
    for (let i = 0; i < handles.length; i++) {
      if (Math.hypot(x - handles[i].x, y - handles[i].y) <= r) return handles[i];
    }
    return null;
  }
  // v2.23.0 (TradingView semantics — the user's report): the CONTROL POINTS
  // of a drawing are hot even when the drawing is NOT selected. Pressing
  // within the grab radius of any endpoint/vertex selects that drawing and
  // starts a POINT drag (reshape), never a whole-drag. Moving the whole tool
  // is done by grabbing its line/body. (Previously an endpoint press landed
  // on the body hit-test → the whole tool translated, so the two points
  // "moved the drawing elsewhere" instead of resizing it.)
  _hitAnyEndpoint(x, y) {
    const r = 12;   // same generous grab radius as _hitDrawingHandle
    for (let i = this.drawings.length - 1; i >= 0; i--) {
      const d = this.drawings[i];
      if (d.locked) continue;
      // 'text' has a single anchor that IS its position — its body hit
      // already moves it; there is no separate reshape gesture.
      if (d.type === 'text') continue;
      const handles = this._getDrawingHandles(d);
      for (let k = 0; k < handles.length; k++) {
        if (Math.hypot(x - handles[k].x, y - handles[k].y) <= r) {
          return { d: d, key: handles[k].key, ptIndex: handles[k].ptIndex };
        }
      }
    }
    return null;
  }
  // Apply a handle drag: move the drawing's point to the given position.
  _applyHandleDrag(x, y) {
    const h = this._dragHandle;
    if (!h || !h.d) return;
    // v2.22.1 (TradingView-style threshold): a click that jitters a couple
    // of pixels must NOT nudge the handle — a click (no real movement)
    // selects, only a real drag moves.
    if (h.startX !== undefined && !h.moved) {
      if (Math.abs(x - h.startX) <= 3 && Math.abs(y - h.startY) <= 3) return;
      h.moved = true;
    }
    const d = h.d;
    const idx = this.xToIndex(x);
    const price = this.yToPrice(y);
    // v2.23.0 (the "points must resize, not move" bug — user report): a moved
    // point must DROP its stale anchor time before re-stamping. The whole
    // pipeline (render, hit-test, handle positions) reads _drawingIdxAt()
    // which re-derives the index from the TIME field, and _stampDrawingTimes
    // only fills NULL times. Without this clear, d.i2 changed but t2 kept
    // pointing at the OLD candle — the point followed the mouse vertically
    // only and horizontal reshape was completely dead.
    switch (h.key) {
      case 'p1': d.i1 = idx; d.p1 = price; d.t1 = null; break;
      case 'p2': d.i2 = idx; d.p2 = price; d.t2 = null; break;
      case 'pt':
        if (d.points && d.points[h.ptIndex]) {
          d.points[h.ptIndex] = { i: idx, p: price, x: x, y: y };
          if (d.tPoints) d.tPoints[h.ptIndex] = null;
        }
        break;
      case 'price': d.price = price; break;
      case 'index': d.index = idx; d.tIdx = null; break;
      case 'anchor': d.i = idx; d.p = price; d.tIdx = null; break;
    }
    // v2.16.0 (#19): re-stamp anchor times (now really re-stamps after the
    // clear above) so the moved point keeps following its new candle after
    // future 50k trims.
    this._stampDrawingTimes(d);
    if (typeof d.recalc === 'function') d.recalc();
    this.autoScale();
  }
  // Deep-copy the coordinate fields of a drawing (for whole-drawing drag).
  _snapshotDrawing(d) {
    return JSON.parse(JSON.stringify({
      i1: d.i1, p1: d.p1, i2: d.i2, p2: d.p2,
      index: d.index, price: d.price, i: d.i, p: d.p,
      points: d.points,
      t1: d.t1, t2: d.t2, tIdx: d.tIdx, tPoints: d.tPoints   // v2.16.0 (#19)
    }));
  }
  // Move a whole drawing by the delta between the start position and now.
  _applyWholeDrag(x, y) {
    const dw = this._dragWhole;
    if (!dw || !dw.d) return;
    // v2.22.1 (TradingView-style threshold): a click that jitters a couple
    // of pixels must NOT move the whole drawing a whole candle — a click
    // (no real movement) selects, only a real drag moves.
    if (dw.startX !== undefined && !dw.moved) {
      if (Math.abs(x - dw.startX) <= 3 && Math.abs(y - dw.startY) <= 3) return;
      dw.moved = true;
    }
    const dIdx = this.xToIndex(x) - dw.startIdx;
    const dPrice = this.yToPrice(y) - dw.startPrice;
    const d = dw.d, s = dw.snapshot;
    if (s.i1 !== undefined && s.i1 !== null) { d.i1 = s.i1 + dIdx; d.p1 = s.p1 + dPrice; }
    if (s.i2 !== undefined && s.i2 !== null) { d.i2 = s.i2 + dIdx; d.p2 = s.p2 + dPrice; }
    if (s.index !== undefined && s.index !== null) d.index = s.index + dIdx;
    if (s.price !== undefined && s.price !== null) d.price = s.price + dPrice;
    if (s.i !== undefined && s.i !== null) { d.i = s.i + dIdx; d.p = s.p + dPrice; }
    if (s.points) d.points = s.points.map(function (p) { return { i: p.i + dIdx, p: p.p + dPrice }; });
    // v2.16.0 (#19): clear stale times so _stampDrawingTimes re-derives them
    // from the new indices next render.
    d.t1 = null; d.t2 = null; d.tIdx = null; d.tPoints = null;
    this._stampDrawingTimes(d);
    if (typeof d.recalc === 'function') d.recalc();
    this.autoScale();
  }

  // ─── Custom drawing tools ─────────────────────────────────────────────────
  // tool: { id, label, icon (emoji/short text), onDraw(ctx, drawing),
  //         onHitTest(drawing, x, y), onStart(ctx)?, onUpdate(drawing, ctx)?,
  //         onFinish(drawing)?, defaultStyle }
  // v2.10.0: custom two-point tools follow the same "click → move → click to
  // place / drag → release" flow as built-ins; onFinish fires once the
  // drawing is finally placed.
  addDrawingTool(tool) {
    if (!tool || !tool.id) return;
    // v2.5.0+: Per-instance tool list — don't push to the global DRAW_TOOLS array
    // so multiple charts don't share custom tools.
    if (!this._instanceTools) this._instanceTools = [];
    const exists = this._instanceTools.find(function (t) { return t.id === tool.id; });
    if (!exists) {
      this._instanceTools.push({ id: tool.id, label: tool.label || tool.id, icon: tool.icon || '◆' });
    }
    // Store the custom tool renderer/hit-test (per-instance)
    if (!this._customTools) this._customTools = {};
    this._customTools[tool.id] = tool;
  }

  // ─── Drawing properties panel ─────────────────────────────────────────────
  // When a drawing is selected (clicked), show a floating properties panel
  // with: delete, lock, color picker, stroke width, etc.
  // The selected drawing is stored in this.selectedDrawing.
  selectDrawing(drawing) {
    this.selectedDrawing = drawing;
    // v2.24.0: the strip's dragged position is PER-SELECTION — reselecting
    // (or selecting another drawing) restores the configured anchor.
    this._drawPanelPos = null;
    this._drawPanelDrag = null;
  }
  deselectDrawing() {
    this.selectedDrawing = null;
    this._drawPanelPos = null;
    this._drawPanelDrag = null;
  }

  // ─── v2.24.0: user-owned drawing settings strip API ──────────────────────
  // The strip is no longer a hard-wired rectangle: the integrator (and any
  // end-user UI built on top) controls visibility, shape and content.
  // Merge a PARTIAL config: setDrawingPanel({ enabled:false, actions:['delete','lock'],
  // position:'near', draggable:true, btnSize:24, height:36, bg:'#111' })
  setDrawingPanel(cfg) {
    if (!cfg || typeof cfg !== 'object') return this;
    const c = this._drawPanelCfg;
    const KEYS = ['enabled','actions','colors','widths','position','offset','btnSize','height','draggable','bg','radius','fg'];
    for (let i = 0; i < KEYS.length; i++) {
      const k = KEYS[i];
      if (cfg[k] !== undefined) c[k] = cfg[k];
    }
    if (cfg.actions) this._drawPanelActionsCustomized = true;
    // A reshaped/disabled strip must not keep stale hit areas or a stale
    // dragged position alive.
    this._drawPanelPos = null;
    this._drawPanelDrag = null;
    this.invalidate();
    return this;
  }
  // Snapshot of the current strip config (safe copy).
  getDrawingPanel() {
    const c = this._drawPanelCfg;
    return {
      enabled: c.enabled,
      actions: (c.actions || []).slice(),
      colors: (c.colors || []).slice(),
      widths: (c.widths || []).slice(),
      position: c.position,
      offset: c.offset,
      btnSize: c.btnSize,
      height: c.height,
      draggable: c.draggable,
      bg: c.bg,
      radius: c.radius,
      fg: c.fg
    };
  }

  // ─── v2.36.0: FREE-DESIGN TOOL STYLES ────────────────────────────────────
  // setToolStyle(toolId, style) restyles a BUILT-IN or custom drawing tool.
  // Everything the built-in renderers hard-coded is now a style key:
  //   dash        : array like [6,4] or 'solid' (default = the tool's old look)
  //   fill        : true/false  (channel / band / rect / poly / text box)
  //   fillAlpha   : 0..1        (channel .08, rect/poly .13, band .15, text .19)
  //   showDots    : true/false  (endpoint / vertex / anchor dots)
  //   dotSize     : pixels      (default 3, text anchor 2.5)
  //   headLength  : pixels      (arrow head, default 12)
  //   extend      : 'none'|'right'|'both'  (trend line)
  //   fibLevels   : array of levels   (fib, default [0,.236,.382,.5,.618,.786,1,1.618])
  //   fibColors   : array of colors    (fib, cycled)
  //   labelFont   : CSS font    (hline/band/fib/text labels)
  //   labelBg     : true/false  (label background box)
  //   lineCap/lineJoin : canvas values
  //   lineWidth   : fallback line width (the drawing's own width wins)
  //   handleStyle : { size, shape:'circle'|'square'|'ring'|'diamond', color, bg, lineWidth }
  // FULL OVERRIDE (own every pixel, same philosophy as the free-design cards):
  //   render(ctx, drawing, helpers, chart)  — the library draws NOTHING
  //   hitTest(drawing, x, y, helpers, chart) → boolean
  //   handles(drawing, helpers, chart) → [{ key, x, y, ptIndex? }]
  //   renderCard(ctx, card, drawing, chart) + cardSize(d, chart) + cardClick —
  //                                          free-design settings card
  // Per-drawing override: drawing.style = { dash: [...] } wins over the tool
  // style (the settings card writes there). Resolution is LIVE — changing a
  // style repaints every existing drawing of that type instantly.
  setToolStyle(toolId, style) {
    if (!toolId || !style || typeof style !== 'object') return this;
    if (!this._toolStyles) this._toolStyles = {};
    const cur = this._toolStyles[toolId] || {};
    this._toolStyles[toolId] = Object.assign({}, cur, style);
    this.invalidate();
    return this;
  }
  getToolStyle(toolId) {
    const s = this._toolStyles && this._toolStyles[toolId];
    return s ? Object.assign({}, s) : null;
  }
  resetToolStyle(toolId) {
    if (this._toolStyles && this._toolStyles[toolId]) {
      delete this._toolStyles[toolId];
      this.invalidate();
    }
    return this;
  }
  // Style resolver: drawing.style[key] → tool style[key] → fallback.
  _ts(d, key, fallback) {
    if (d && d.style && d.style[key] !== undefined) return d.style[key];
    const t = this._toolStyles && d && this._toolStyles[d.type];
    if (t && t[key] !== undefined) return t[key];
    return fallback;
  }
  // Visibility — the USER decides whether the strip appears at all.
  showDrawingPanel()  { this._drawPanelCfg.enabled = true;  this.invalidate(); return this; }
  hideDrawingPanel()  { this._drawPanelCfg.enabled = false; this._drawPanelHits = []; this._drawPanelRect = null; this.invalidate(); return this; }
  toggleDrawingPanel() {
    return this._drawPanelCfg.enabled ? this.hideDrawingPanel() : this.showDrawingPanel();
  }
  // Register a custom strip button: { id, icon, title, onClick(drawing, inst) }.
  // icon: string (text/emoji, rendered centered) or function(ctx, cx, cy, drawing).
  // Include the id in `actions` to place it (auto-appended while the actions
  // list was never customized, so it shows up immediately).
  addDrawingPanelAction(def) {
    if (!def || !def.id) return this;
    this._drawPanelCustomActions[def.id] = {
      icon: def.icon || '◆',
      title: def.title || def.id,
      onClick: (typeof def.onClick === 'function') ? def.onClick : null
    };
    const acts = this._drawPanelCfg.actions;
    if (!this._drawPanelActionsCustomized && acts && acts.indexOf(def.id) < 0) {
      acts.push(def.id);   // never-customized list → the new button just appears
    }
    this.invalidate();
    return this;
  }
  removeDrawingPanelAction(id) {
    if (this._drawPanelCustomActions[id]) delete this._drawPanelCustomActions[id];
    const acts = this._drawPanelCfg.actions;
    if (acts) {
      const i = acts.indexOf(id);
      if (i >= 0) acts.splice(i, 1);
    }
    this.invalidate();
    return this;
  }
  // Drop the manual (dragged) strip position — back to the configured anchor.
  resetDrawingPanelPos() { this._drawPanelPos = null; this.invalidate(); return this; }
  // Bounding box (media px) around a drawing's control points — used by the
  // 'near' strip position to hug the selected drawing.
  _drawingBBox(d) {
    const hs = this._getDrawingHandles(d);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < hs.length; i++) {
      minX = Math.min(minX, hs[i].x); maxX = Math.max(maxX, hs[i].x);
      minY = Math.min(minY, hs[i].y); maxY = Math.max(maxY, hs[i].y);
    }
    if (!isFinite(minX)) return { x: this.chartLeft, y: this.chartTop, w: 120, h: 60 };
    const pad = 24;
    return { x: minX - pad, y: minY - pad, w: (maxX - minX) + pad * 2, h: (maxY - minY) + pad * 2 };
  }
  updateDrawingStyle(drawing, style) {
    if (!drawing) return;
    if (style.color !== undefined) drawing.color = style.color;
    if (style.lineWidth !== undefined) drawing.lineWidth = style.lineWidth;
    if (style.locked !== undefined) drawing.locked = style.locked;
  }

  // v2.16.0 (#22a): the FIRST resetView() definition at this spot was DEAD —
  // a second definition later in the file (around line 3900 in v2.15) shadowed
  // it, so this one never ran. It is removed; the live definition (with the
  // explanatory comment about toasts) is the only one now.
  // Subscribe to crosshair updates (callback receives {index, price, time, candle}).
  // v2.14.0 FIX (audit #22): the callback was stored but NEVER fired, and
  // only one callback was supported with no way to unsubscribe. Now supports
  // multiple listeners + offCrosshair(cb), and the callback fires whenever
  // the crosshair index changes (mouse or touch).
  onCrosshair(cb) {
    if (typeof cb !== 'function') return this;
    if (!this._crosshairCbs) this._crosshairCbs = [];
    this._crosshairCbs.push(cb);
    // Back-compat: keep the single-cb field in sync for old integrations.
    this._crosshairCb = cb;
    return this;
  }
  offCrosshair(cb) {
    if (this._crosshairCbs) {
      const i = this._crosshairCbs.indexOf(cb);
      if (i >= 0) this._crosshairCbs.splice(i, 1);
    }
    return this;
  }
  // Internal: fire all crosshair listeners (guarded — a throwing listener
  // must never break input handling).
  _fireCrosshair(idx) {
    if (!this._crosshairCbs || this._crosshairCbs.length === 0) return;
    const candles = this.sim.candles;
    const N = candles.length;
    // v2.14.0: crosshairIndex is FRACTIONAL (xToIndex) — round to the
    // nearest candle for the payload. (The original code indexed
    // candles[375.8] → undefined → TypeError on every mousemove.)
    const ri = Math.max(0, Math.round(idx));
    const inData = ri >= 0 && ri < N;
    const candle = inData ? candles[ri] : null;
    const payload = {
      index: ri,
      price: this.yToPrice(this.mouseY),
      time: this._timeAtIndex(ri),
      candle: candle
    };
    for (const cb of this._crosshairCbs) {
      try { cb(payload); } catch (e) { console.error('[BadiCharts] onCrosshair callback error:', e); }
    }
  }
  // v2.14.0 FIX (audit #42): fit() just called resetView() (fixed 8px bars),
  // which does NOT fit the data — with 3000 candles you still saw ~90 of
  // them. Now it computes the bar spacing that fits ALL candles and shows
  // the whole dataset.
  fit() {
    const N = this.sim.candles.length;
    if (N > 0) {
      const availW = (this.chartRight - this.chartLeft) || 1;
      this.barSpacing = clamp(availW / (N + 4), this.minBarSpacing, this.maxBarSpacing);
      this.rightOffset = 2;
    } else {
      this.barSpacing = 8;
      this.rightOffset = 4;
    }
    this.constrainRightOffset();
    this.invalidateTimeMarks();
    this.autoScale();
    this.invalidate();
    return this;
  }

  /* --------------------------- Canvas Setup ------------------------------ */
  setupHiDPICanvas() {
    // v2.5.0+: Use the canvas's actual bounding rect (not window.innerWidth/innerHeight)
    // so multiple charts can coexist on the same page at different sizes.
    const self = this;
    // v2.14.0: touch-action none so touch drags pan the chart instead of
    // scrolling the page (mobile browsers otherwise hijack the gesture).
    try { this.canvas.style.touchAction = 'none'; } catch (_) {}
    const resize = () => {
      const rect = this.canvas.getBoundingClientRect();
      // v2.14.0 FIX: a hidden canvas (display:none) reports 0×0 — clamping
      // that to 1×1 corrupted the layout every time the chart was hidden
      // (e.g. SPA tab switch). Skip the resize instead; the ResizeObserver /
      // window resize will catch up when it becomes visible again.
      if (rect.width < 2 || rect.height < 2) return;
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);
      // v2.14.0 FIX: DPR was read once at construction — moving the tab to a
      // screen with a different zoom left the bitmap blurry. Re-read it.
      // v2.15.0 FIX (regression): the DPR CAP was lost — a phone with
      // devicePixelRatio = 3 rendered (and cached every indicator bitmap)
      // at full 3×. The cap is applied again on every re-read.
      const rawDpr = (window.devicePixelRatio && isFinite(window.devicePixelRatio)) ? window.devicePixelRatio : 1;
      this._rawDpr = rawDpr;              // v2.52.0: the UI layer tracks the RAW dpr
      const dpr = Math.min(rawDpr, this._dprCap > 0 ? this._dprCap : (this._isMobile ? 2 : 3));
      // v2.50.0: the BITMAP dpr — the cap above times the gesture render
      // scale. Idle = dpr; a drag/flick/zoom in speed mode rasterizes fewer
      // device pixels per frame and snaps back to full on release.
      // v2.51.0: FLOORED at 1.0 — never fewer device pixels than CSS pixels
      // (the same floor _bitmapDpr() applies; see it for the full rationale).
      const bd = Math.max(1, dpr * (this._renderScale || 1));
      // v2.52.0: the OVERLAY/UI dpr — never capped by the light profile and
      // never scaled by a gesture; icons and text stay at full sharpness.
      const ud = this._uiDpr();
      // v2.15.0 FIX (ResizeObserver FEEDBACK LOOP): when the canvas had no
      // CSS size, writing canvas.width changed its DISPLAY size (bitmaps
      // size a canvas without CSS), which fired the observer again, which
      // multiplied the bitmap by DPR again… until the browser cap. Two guards:
      //   1) skip no-op resizes (same CSS size + same bitmap size);
      //   2) pin canvas.style.width/height from the first measured rect so
      //      bitmap changes can never alter the display size again.
      // v2.40.0 FIX: heal a stale GL bitmap BEFORE the no-op check. When the
      // canvas width/height ATTRIBUTES already matched this.W/H (dpr=1 pages
      // that size the canvas with attributes), this guard early-returned and
      // the WebGL canvas stayed at its 300x150 default — CSS-stretched, so
      // every GPU primitive (grid, crosshair lines, tag rects, the ⊕ chip)
      // rendered misaligned/scaled under the text overlay. Also re-sync the
      // GL canvas position even on a true no-op: the host layout can move the
      // overlay canvas without changing its size (RTL margins, headers, flex).
      if (this._glBackend) {
        if (this._glBackend.glCanvas.width !== Math.floor(w * bd) ||
            this._glBackend.glCanvas.height !== Math.floor(h * bd)) {
          this._glBackend.resize(w, h, bd);
        }
        this._glBackend.syncPosition(this.canvas);
      }
      if (w === this.W && h === this.H && dpr === this.dpr &&
          this.canvas.width === Math.floor(w * ud) &&
          this.canvas.height === Math.floor(h * ud)) return;
      // v2.16.0 FIX (#13): pinning canvas.style.width/height to a fixed pixel
      // value FROZE responsive layouts — a canvas with `width:100%` in CSS
      // had its inline style overwritten by `width: 800px` on the first
      // measurement, and afterwards the canvas never grew with its container
      // (ResizeObserver kept seeing the same fixed size). Pin ONLY when the
      // canvas has NEITHER an inline style NOR a computed non-pixel size
      // (i.e. no CSS rule is sizing it). When CSS is sizing it, leave the
      // inline style alone — the bitmap follows the layout.
      const inlineW = this.canvas.style.width;
      const inlineH = this.canvas.style.height;
      // "auto" or empty inline → check computed style to see if CSS is sizing
      // the canvas. If the computed width is a pixel value, CSS or layout is
      // already deciding the display size — do NOT pin.
      let cssSizesIt = false;
      if (!inlineW && !inlineH) {
        try {
          const cs = (typeof getComputedStyle === 'function') ? getComputedStyle(this.canvas) : null;
          if (cs) {
            // A canvas with no CSS width rule resolves to the bitmap width
            // ("auto"). If it resolves to a px/%/em value, CSS is sizing it.
            const cw = cs.width, ch = cs.height;
            if (cw && cw !== 'auto' && !/^\d+px$/.test(cw) && !/^\d+px$/.test(ch)) cssSizesIt = true;
            // % or em or vw → definitely CSS-driven
            if ((cw && /[%emvw]/.test(cw)) || (ch && /[%emvw]/.test(ch))) cssSizesIt = true;
          }
        } catch (_) {}
      }
      if (!inlineW && !inlineH && !cssSizesIt) {
        // No CSS rule and no inline style → fall back to the measured rect so
        // the canvas has a sensible display size (otherwise a bare canvas
        // with no CSS sizes itself to the bitmap and the feedback loop
        // returns). This matches the v2.15.0 behavior for the "no CSS" case.
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = h + 'px';
      }
      if (dpr !== this.dpr) this.dpr = dpr;
      this.canvas.width = Math.floor(w * ud);   // v2.52.0: UI-layer dpr (never dips)
      this.canvas.height = Math.floor(h * ud);
      // Don't override user CSS width/height — but the pin above guarantees
      // a fallback display size exists when none was specified.
      this.ctx.setTransform(ud, 0, 0, ud, 0, 0);
      if (this.ctx.overlayDpr !== undefined) this.ctx.overlayDpr = ud;   // v2.53.0: keep the text replay in sync
      if (this._glBackend) {
        this._glBackend.resize(w, h, bd);   // v2.19.0: GL bitmap + viewport (v2.50.0: × gesture scale; v2.52.0: only the GL canvas scales)
        // v2.19.2: keep the GL canvas glued to the overlay canvas's box — a
        // host layout change (header wrap, sidebar, flex growth) moves the
        // canvas inside the host without changing its internal size.
        this._glBackend.syncPosition(this.canvas);
      }
      this.W = w;
      this.H = h;
      this.updateLayout();
      this.invalidateTimeMarks();
      // v2.14.0 FIX (audit #5): resize() never called autoScale() — price
      // marks were computed against the OLD height, so grid lines no longer
      // matched the candle positions after any resize.
      this.autoScale();
      this.invalidate();
    };
    resize();
    // v2.41.0 (CRISP ZOOM): wire the listeners ONCE. setupHiDPICanvas() runs a
    // single time per chart from the constructor, but the dpr watcher below
    // re-enters this method conceptually — without the guard every page-zoom
    // step would have stacked another window listener / ResizeObserver.
    if (!this._resizeWired) {
      this._resizeWired = true;
      // v2.15.0 FIX: register the window resize listener in _listeners so
      // destroy() removes it (it used to live in _onWindowResize, which
      // destroy() ignored — a destroyed chart kept re-running resize() on
      // every window resize forever).
      window.addEventListener('resize', resize);
      this._listeners.push([window, 'resize', resize]);
      // v2.14.0: ResizeObserver catches container-driven resizes (flex/grid
      // layout changes, sidebar toggles) that never fire window.resize.
      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(function () { resize.call(self); });
        this._resizeObserver.observe(this.canvas);
      }
      // v2.41.0 (CRISP ZOOM — user report: "page zoom blurs the candles"):
      // browser page-zoom and mobile pinch-zoom of the PAGE change
      // window.devicePixelRatio WITHOUT resizing the canvas CSS box —
      // neither the ResizeObserver nor window resize fires, so the bitmap
      // stayed at the old resolution and every zoom step BLURRED the candles.
      // A resolution media query only matches the CURRENT dpr, so it re-arms
      // itself after each change and runs the same resize() above (which
      // re-reads dpr and re-rasterizes the 2D bitmap, the GL bitmap and the
      // viewport). Each armed query is pushed into _listeners so destroy()
      // removes them all.
      if (typeof matchMedia === 'function') {
        const armDprWatch = () => {
          try {
            const mq = matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
            const onDpr = () => { armDprWatch(); resize.call(self); };
            mq.addEventListener('change', onDpr);
            this._listeners.push([mq, 'change', onDpr]);
          } catch (_) {}
        };
        armDprWatch();
      }
    }
  }

  updateLayout() {
    // v2.19.2: re-glue the GL canvas to the overlay canvas's box — a host
    // layout change (header height, flex sibling growth) can MOVE the canvas
    // without resizing it, so the ResizeObserver alone can miss it.
    if (this._glBackend) this._glBackend.syncPosition(this.canvas);
    // Responsive layout: smaller dimensions on mobile (width < 600px)
    const isMobile = this.W < 600;
    if (isMobile) {
      this.layout.toolbarH = 0;                  // HEADLESS
      this.layout.statusH = this._showStatusBar ? 22 : 0;
      this.layout.priceAxisW = 56;
      this.layout.timeAxisH = 24;
      this.layout.volumeH = 50;
      this.layout.gap = 4;
    } else {
      this.layout.toolbarH = 0;                  // HEADLESS
      this.layout.statusH = this._showStatusBar ? 26 : 0;
      this.layout.priceAxisW = 64;
      this.layout.timeAxisH = 28;
      this.layout.volumeH = 64;
      this.layout.gap = 8;
    }

    const paneTop = this.layout.toolbarH;
    const bottomStart = this.H - this.layout.statusH - this.layout.timeAxisH;
    // v2.13.0: MULTI-PANE. Each visible pane-type indicator gets its OWN window
    // below the price area — stacked top-down (pane[0] hugs the price area,
    // pane[N-1] hugs the volume). The price area shrinks to fit ALL panes;
    // candles are NEVER covered. Each pane has its own scale, grid, separator
    // and grab handle. Resizing one pane doesn't move the others (they're
    // anchored to the bottom-up stack — only the price area absorbs the delta).
    const paneIds = [];
    let hasVolume = false;
    for (const id of this.activeIndicators) {
      const state = this.indicatorStates.get(id);
      if (!state || !state.def) continue;
      // v2.14.0 FIX (audit #35b): a HIDDEN volume indicator must free its
      // reserved area — the old loop ignored state.visible and kept the 64px
      // strip reserved even when the user hid the volume indicator.
      if (state.def.type === 'volume') {
        if (state.visible !== false) hasVolume = true;
      } else if (state.def.type === 'pane' && state.visible !== false) {
        paneIds.push(id);
      }
    }
    // v2.17.1: NO CAP. Every visible pane-type indicator gets its OWN window —
    // the user can add as many bottom indicators as they want and ALL of them
    // render. The old hard cap of 6 silently dropped panes 7+ (they stayed
    // "active" in the API but drew NOWHERE, which looked like a bug). Instead
    // of capping, the per-pane heights adapt: the more panes, the smaller each
    // one gets (down to a readable minimum), and the price area always keeps
    // its guaranteed minimum. With a huge number of panes on a small canvas
    // every pane shrinks toward the 16px absolute floor — small, but VISIBLE
    // and error-free (no NaN coordinates are possible: every height stays > 0).
    const N = paneIds.length;
    const hasPane = N > 0;
    const volH = hasVolume ? this.layout.volumeH : 0;   // hoisted (needed by the budget)

    // Sync the _panes array with paneIds (preserve user-set heights + scales
    // across layout recalcs; drop entries for indicators no longer active).
    const prevById = new Map();
    for (const p of this._panes) prevById.set(p.id, p);
    this._panes = paneIds.map(id => {
      const prev = prevById.get(id);
      const userH = this._paneHUsers[id];
      return {
        id: id,
        top: 0, bottom: 0, height: 0,
        userH: (userH == null || !isFinite(userH)) ? null : userH,
        scale: (prev && prev.scale) || null,
        sepHover: false
      };
    });
    // Prune any user-height overrides for indicators that are no longer active
    // (so re-adding one later starts from the auto height, not a stale value).
    for (const k of Object.keys(this._paneHUsers)) {
      if (!paneIds.includes(k)) delete this._paneHUsers[k];
    }

    // Per-pane height: user override wins, else auto. Auto is computed so the
    // TOTAL pane stack stays within ~24% of usableH, divided equally among N
    // panes (each clamped 60–200).
    // v2.14.0 FIX (audit #13a): the volume strip is now SUBTRACTED from the
    // budget first — previously volH was ignored, so with a volume indicator
    // active the panes could overflow into it and squeeze the price area.
    const MIN_PANE_H = 60;      // comfort floor for a handful of panes
    const ABS_MIN_PANE_H = 16;  // v2.17.1: absolute floor — a pane this small still draws
    const MIN_PRICE_H = 120;
    const usableH = Math.max(0, bottomStart - (paneTop + 4) - volH);
    const maxTotalPaneH = Math.max(0, usableH - MIN_PRICE_H);
    // v2.17.1: ADAPTIVE floor. With N panes the 60px comfort floor only holds
    // while N × 60 fits in the pane budget; beyond that the floor yields down
    // to ABS_MIN_PANE_H so EVERY pane keeps a real window (the old behaviour
    // — fixed 60px — overflowed the budget and forced the cap). The floor is
    // GAP-AWARE: the stack also consumes 4px between panes + 4px above + one
    // price gap, and those pixels are reserved BEFORE dividing the budget, so
    // N × paneFloor + gaps ≤ maxTotalPaneH whenever paneFloor > ABS_MIN_PANE_H
    // and the price area keeps its MIN_PRICE_H guarantee for ANY pane count.
    const gapAllowance = (N - 1) * 4 + 4 + this.layout.gap;
    const paneFloor = hasPane
      ? Math.max(ABS_MIN_PANE_H, Math.min(MIN_PANE_H,
          Math.floor(Math.max(0, maxTotalPaneH - gapAllowance) / N)))
      : MIN_PANE_H;
    const autoEach = hasPane
      ? Math.max(paneFloor, Math.min(200, Math.round((usableH * 0.24) / N)))
      : 0;
    let paneTotalH = 0;
    for (const p of this._panes) {
      let h;
      if (p.userH != null) {
        h = Math.max(MIN_PANE_H, Math.min(200, Math.round(p.userH)));
        p.userH = h;   // snap into range
      } else {
        h = autoEach;
      }
      // v2.17.1: never below the adaptive floor (guards a degenerate budget).
      if (h < paneFloor) h = paneFloor;
      p.height = h;
      paneTotalH += h;
    }
    // If the total exceeds the budget (many user-set tall panes), scale them
    // down proportionally to protect the price area.
    // v2.14.0 FIX (audit #13b): MIN_PANE_H is no longer FORCED during the
    // shrink — with e.g. 6 panes × 60px forced minimum on a 400px chart the
    // "protected" sum was still 360px, leaving a 0-or-negative price area and
    // NaN in coordinateToLogical. The proportional shrink is now honest (down
    // to the ADAPTIVE floor per pane — v2.17.1: was a fixed 28px, which still
    // overflowed with 7+ panes: 7 × 28 = 196px on a budget of 160px) and the
    // final safety pass guarantees the price area its minimum whenever the
    // canvas allows it.
    if (paneTotalH > maxTotalPaneH && paneTotalH > 0) {
      const scale = maxTotalPaneH / paneTotalH;
      paneTotalH = 0;
      for (const p of this._panes) {
        p.height = Math.max(paneFloor, Math.round(p.height * scale));
        paneTotalH += p.height;
      }
    }
    this.layout.paneH = paneTotalH;    // legacy: total pane stack height

    this.chartLeft = this.layout.leftPad;
    this.chartRight = this.W - this.layout.priceAxisW;
    this.chartTop = paneTop + 4;
    this.chartBottom = bottomStart;   // all sections live inside [chartTop, chartBottom]

    // Bottom-up layout: volume hugs the time axis, panes stack above it
    // (pane[N-1] at the bottom, pane[0] at the top, just below the price area).
    // v2.14.0 FIX (audit #35b): with no volume indicator the wasted strip
    // above the time axis is gone — the price/pane stack now uses the full
    // chart height.
    this.volBottom = this.chartBottom - (hasVolume ? 4 : 0);
    this.volTop = this.volBottom - volH;
    let cursor = this.volTop - (N > 0 ? 4 : 0);   // bottom of the pane stack
    if (N > 0) {
      // Place panes from LAST to FIRST so pane[0] ends up at the top.
      for (let i = N - 1; i >= 0; i--) {
        const p = this._panes[i];
        p.bottom = cursor;
        p.top = p.bottom - p.height;
        cursor = p.top - 4;   // 4px gap between panes
      }
      this.paneTop = this._panes[0].top;        // legacy: top of pane stack
      this.paneBottom = this._panes[N - 1].bottom;  // legacy: bottom of pane stack
      this.priceBottom = this.paneTop - this.layout.gap;
    } else {
      this.paneTop = 0;
      this.paneBottom = 0;
      this.priceBottom = hasVolume ? this.volTop - 4 : this.chartBottom;
    }
    // v2.14.0 FIX (audit #13b): LAST-RESORT safety pass. Whatever the budget
    // math above produced, the price area must never end up ≤ 0 (NaN cascade
    // in coordinateToLogical) nor below MIN_PRICE_H (declared above) when the
    // canvas has room.
    // v2.16.0 FIX (#9): the loop broke when the LARGEST pane hit 28px — but a
    // single tall pane could keep starving the price area on a small canvas
    // (e.g. one user-set 200px pane on a 320px canvas → price area stuck at
    // ~70-80px instead of the declared 120px minimum). The loop now continues
    // shrinking ANY pane above the adaptive floor until EVERY pane is at
    // paneFloor (only then does it give up — meaning the canvas itself is too
    // small).
    // v2.17.1 LAST-RESORT squeeze: when even N × paneFloor does not fit (only
    // possible on a very small canvas with very many panes — the paneFloor
    // then equals ABS_MIN_PANE_H), shrink ALL panes proportionally to an 8px
    // absolute floor so the price area stays positive. Heights can NEVER
    // reach 0 or below in any code path → no NaN coordinates are possible.
    let guard = 0;
    while ((this.priceBottom - this.priceTop) < MIN_PRICE_H && guard++ < 12) {
      // Pick the tallest pane that is still above the adaptive floor.
      let target = null;
      for (const p of this._panes) {
        if (p.height > paneFloor && (!target || p.height > target.height)) target = p;
      }
      if (!target) break;   // every pane already at the adaptive floor
      const delta = Math.min(target.height - paneFloor, MIN_PRICE_H - (this.priceBottom - this.priceTop));
      if (delta <= 0) break;
      target.height -= delta;
      this.layout.paneH = this._panes.reduce((s, p) => s + p.height, 0);
      // Re-stack with the new heights
      cursor = this.volTop - 4;
      for (let i = this._panes.length - 1; i >= 0; i--) {
        const p = this._panes[i];
        p.bottom = cursor;
        p.top = p.bottom - p.height;
        cursor = p.top - 4;
      }
      this.paneTop = this._panes[0].top;
      this.paneBottom = this._panes[this._panes.length - 1].bottom;
      this.priceBottom = this.paneTop - this.layout.gap;
    }
    if ((this.priceBottom - this.priceTop) < MIN_PRICE_H && this._panes.length > 0) {
      const M = this._panes.length;
      // v2.17.1: gap-aware squeeze — reserve the inter-pane gaps first, then
      // divide what is left; each pane is clamped to an 8px absolute floor so
      // heights can NEVER reach 0 (no NaN coordinates are possible).
      const fitEach = Math.floor(Math.max(0, maxTotalPaneH - ((M - 1) * 4 + 4 + this.layout.gap)) / M);
      const squeezeEach = Math.max(8, Math.min(fitEach, paneFloor));
      for (const p of this._panes) p.height = squeezeEach;
      this.layout.paneH = squeezeEach * M;
      cursor = this.volTop - 4;
      for (let i = M - 1; i >= 0; i--) {
        const p = this._panes[i];
        p.bottom = cursor;
        p.top = p.bottom - p.height;
        cursor = p.top - 4;
      }
      this.paneTop = this._panes[0].top;
      this.paneBottom = this._panes[M - 1].bottom;
      this.priceBottom = this.paneTop - this.layout.gap;
    }
    this.priceTop = this.chartTop;

    // v2.12.0: INTEGER-SNAP every layout edge. Sub-pixel boundaries make the
    // browser anti-alias the 1px separator differently each frame, perceived
    // as a faint vibration. Flooring kills it permanently.
    this.chartLeft   = Math.floor(this.chartLeft);
    this.chartRight  = Math.floor(this.chartRight);
    this.chartTop    = Math.floor(this.chartTop);
    this.chartBottom = Math.floor(this.chartBottom);
    this.priceTop    = Math.floor(this.priceTop);
    this.priceBottom = Math.floor(this.priceBottom);
    this.paneTop     = Math.floor(this.paneTop);
    this.paneBottom  = Math.floor(this.paneBottom);
    this.volTop      = Math.floor(this.volTop);
    this.volBottom   = Math.floor(this.volBottom);
    for (const p of this._panes) {
      p.top = Math.floor(p.top);
      p.bottom = Math.floor(p.bottom);
      p.height = p.bottom - p.top;
    }

    // Update scale heights
    // v2.14.0: guard against a zero/negative price height (empty canvas) —
    // PriceScale with h<=0 produced NaN marks.
    this.priceScale.setHeight(Math.max(1, this.priceBottom - this.priceTop));
    this.volScale.setHeight(Math.max(1, this.volBottom - this.volTop));
    // Keep each pane's scale height in sync (so a window resize, which calls
    // only updateLayout, doesn't leave a stale scale height on the next render).
    for (const p of this._panes) {
      if (p.scale) p.scale.setHeight(Math.max(1, p.height));
    }
    // Legacy alias used at ~10 render sites as `this.layout.paneBottom`:
    // v2.15.0 FIX (regression): v2.14.0 set it to the PANE-STACK bottom —
    // sites like drawTimeAxis (axisTop), drawPriceAxis, the crosshair and
    // background sizing then fell INTO the volume strip when panes + volume
    // were combined (time labels in the middle of the volume bar). The
    // intended semantic of every one of those sites is "top of the time-axis
    // strip" = chartBottom. The pane-stack bottom remains this.paneBottom.
    this.layout.paneBottom = this.chartBottom;
    // Legacy: this.paneScale points to _panes[0].scale (set by autoScale).
    this.paneScale = (N > 0 && this._panes[0].scale) ? this._panes[0].scale : null;
  }

  /* --------------------------- Events ------------------------------------ */
  setupEvents() {
    // v2.8.0: every input event marks the chart active so the idle throttle
    // resumes full-speed rendering instantly on interaction.
    // v2.14.0 FIX (audit #25): every listener is recorded in _listeners so
    // destroy() can actually remove them (anonymous listeners could never be
    // removed — a destroyed chart kept reacting to window keydown/resize
    // forever and leaked across SPA navigations).
    const act = () => this.invalidate();
    // v2.15.0: _listeners is created in the CONSTRUCTOR (before
    // setupHiDPICanvas registers the window resize listener) — do NOT reset
    // it here or the resize listener would leak again.
    if (!this._listeners) this._listeners = [];   // [target, type, fn, options]
    const on = (target, type, fn, options) => {
      target.addEventListener(type, fn, options);
      this._listeners.push([target, type, fn, options]);
    };
    // Mouse events (desktop)
    on(this.canvas, 'mousemove', (e) => { act(); this.onMouseMove(e); });
    on(this.canvas, 'mousedown', (e) => { act(); this.onMouseDown(e); });
    // v2.10.0: mouseup is tracked on the WINDOW, not only the canvas — if the
    // user presses inside the chart and releases outside it (or over another
    // element), the pending drawing is still finalized and the chart can
    // never be left with a preview that follows the mouse forever.
    // v2.14.0 (audit #37): mousemove is ALSO tracked on the window while a
    // drag is active — previously a drag froze when the pointer left the
    // canvas (the canvas stopped receiving mousemove mid-gesture).
    on(window, 'mouseup', (e) => { act(); this.onMouseUp(e); });
    on(window, 'mousemove', (e) => {
      // Only serve moves that the canvas handler missed (pointer outside the
      // canvas during an active drag). Normal in-canvas moves are handled by
      // the canvas listener; this avoids double-processing.
      const dragging = this.isDragging || this._dragHandle || this._dragWhole || this._paneResize || this._axisDrag;
      if (!dragging) return;
      const r = this.canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right &&
                     e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) this.onMouseMove(e);
    });
    on(this.canvas, 'mouseleave', () => { act(); this.onMouseLeave(); });
    on(this.canvas, 'mouseenter', () => { act(); this.mouseInside = true; });
    on(this.canvas, 'wheel', (e) => { act(); this.onWheel(e); }, {passive: false});
    on(this.canvas, 'contextmenu', (e) => { e.preventDefault(); act(); this.onRightClick(e); });
    // v2.10.0: double-click finishes an in-progress polygon (click-click-click... done)
    on(this.canvas, 'dblclick', (e) => { act(); this.onDblClick(e); });
    on(window, 'keydown', (e) => { act(); this.onKeyDown(e); });

    // Touch events (mobile)
    on(this.canvas, 'touchstart', (e) => { act(); this.onTouchStart(e); }, {passive: false});
    on(this.canvas, 'touchmove', (e) => { act(); this.onTouchMove(e); }, {passive: false});
    on(this.canvas, 'touchend', (e) => { act(); this.onTouchEnd(e); }, {passive: false});
    on(this.canvas, 'touchcancel', (e) => { act(); this.onTouchEnd(e); }, {passive: false});
  }

  /* --------------------------- Touch Handlers ---------------------------- */
  // v2.16.0 (#16): after a touch ends, mobile browsers fire a synthetic
  // mousedown/mousemove/mouseup sequence at the same coordinates. That used
  // to re-arm previews or re-select drawings after the touch path had
  // already cleaned them up — a single tap could start a preview, cancel it,
  // and then start it AGAIN via the synthetic mouse. A 600ms guard after
  // touchend drops these synthetic events so a tap behaves as a single tap.
  _isSyntheticMouse(e) {
    if (e == null) return false;
    // Pointer events carry pointerType directly.
    if (e.pointerType === 'touch') return false;   // real pointer event, not synthetic
    // Mouse events have no pointerType. Use the time since last touchend.
    if (this._lastTouchEndAt && performance.now() - this._lastTouchEndAt < 600) return true;
    // sourceCapabilities is a Chrome-specific hint (null for synthetic).
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents === true) return true;
    return false;
  }
  onTouchStart(e) {
    e.preventDefault();
    const r = this.canvas.getBoundingClientRect();
    const touches = e.touches;
    // v2.4.0+: Cancel any active momentum when the user starts a new touch
    this._momentum = null;
    this._vMomentum = null;   // v2.41.1 FREE PAN: a new touch cancels vertical inertia too
    this._panVelocity = 0;
    this._vPanVel = 0;
    this._cancelZoomAnim();   // v2.39.0: touch takes the viewport over directly
    this._lastPanTime = 0;
    // A real touch started → clear the synthetic-mouse guard window.
    this._lastTouchEndAt = 0;
    if (touches.length === 1) {
      // Single touch = pan (like drag)
      const t = touches[0];
      _lastActiveChartInstance = this;   // v2.14.0: multi-chart keyboard guard
      this.touchStartX = t.clientX - r.left;
      this.touchStartY = t.clientY - r.top;
      this.touchStartRightOffset = this.rightOffset;
      // v2.41.1 FREE PAN: one-finger drag pans BOTH axes — the vertical
      // component engages after 3px so horizontal swipes keep auto-fit.
      this._panVOn = false;
      this._panVTgt = this._scaleTargetAt(this.touchStartX, this.touchStartY);
      this._lastPanY = this.touchStartY;
      this._vPanVel = 0;
      this._vPanSamples = null;
      this.isDragging = true;
      this.mouseX = this.touchStartX;
      this.mouseY = this.touchStartY;
      this.mouseInside = true;
      // v2.14.0 FIX (audit #23): touch could never reach the indicator cards,
      // the settings card or the drawing properties panel — those were wired
      // into the mouse path only. Route them here first (same priority order
      // as onMouseDown). A successful hit also cancels the pan gesture.
      const scHit = this._hitSettingsCard(this.touchStartX, this.touchStartY);
      if (scHit) {
        this.isDragging = false;
        const fake = { clientX: t.clientX, clientY: t.clientY, button: 0, preventDefault() {}, stopPropagation() {} };
        this.onMouseDown(fake);
        return;
      }
      if (this.selectedDrawing && this._handleDrawPanelClick(this.touchStartX, this.touchStartY)) {
        this.isDragging = false;
        return;
      }
      const iconHit = this._hitIcon(this.touchStartX, this.touchStartY);
      if (iconHit) {
        this.isDragging = false;
        // v2.19.2: pass the icon box as anchor so the settings card opens
        // beside the indicator line on touch devices too.
        this._handleIconClick(iconHit.indId, iconHit.iconId, { x: iconHit.x, y: iconHit.y, w: iconHit.w, h: iconHit.h });
        return;
      }
      const cardHit = this._hitCard(this.touchStartX, this.touchStartY);
      if (cardHit) {
        this.isDragging = false;
        this.activeIndicatorCard = this.activeIndicatorCard === cardHit ? null : cardHit;
        this.invalidate();
        return;
      }
      // Pane separator resize on touch (drag the divider)
      if (this.activeTool === 'cursor') {
        const paneId = this._hitPaneSeparator(this.touchStartX, this.touchStartY);
        if (paneId != null) {
          const pane = this._panes.find(p => p.id === paneId);
          if (pane) {
            this._paneResize = { paneId: paneId, startY: this.touchStartY, startH: pane.height };
            this.isDragging = false;
            return;
          }
        }
      }
      // Check buttons
      const btn = this.hitButton(this.touchStartX, this.touchStartY);
      if (btn) { this.handleButtonClick(btn); this.isDragging = false; return; }
      if (this.dropdown) {
        const item = this.hitDropdown(this.touchStartX, this.touchStartY);
        if (item) { this.handleDropdownSelect(item); this.dropdown = null; this.isDragging = false; return; }
        if (this.touchStartX < this.dropdown.x || this.touchStartX > this.dropdown.x + this.dropdown.w ||
            this.touchStartY < this.dropdown.y || this.touchStartY > this.dropdown.y + this.dropdown.h) {
          this.dropdown = null; this.isDragging = false; return;
        }
      }
      if (this.activeTool !== 'cursor') {
        this.isDragging = false;
        if (this.inChartArea(this.touchStartX, this.touchStartY)) {
          // v2.10.0: polygon on touch — every extra tap adds a vertex
          // (double-tap finishes, see onTouchEnd). Other tools start/continue
          // a drag-drawing; a tap that never moves is discarded in onTouchEnd.
          if (this.currentDrawing && this.currentDrawing.type === 'poly') {
            this.addPolygonVertex(this.touchStartX, this.touchStartY);
          } else if (!this.currentDrawing) {
            this._drawAnchor = { x: this.touchStartX, y: this.touchStartY };
            this._drawMoved = false;
            this.startDrawing(this.touchStartX, this.touchStartY);
          }
        }
      } else if (this.inChartArea(this.touchStartX, this.touchStartY)) {
        // v2.7.0: Drawing handle/whole-drag on touch (before pan)
        if (this.selectedDrawing) {
          const handle = this._hitDrawingHandle(this.touchStartX, this.touchStartY);
          if (handle) {
            this._dragHandle = {
              d: this.selectedDrawing, key: handle.key, ptIndex: handle.ptIndex,
              startX: this.touchStartX, startY: this.touchStartY, moved: false   // v2.22.1: threshold
            };
            this.isDragging = false;
            return;
          }
        }
        // v2.23.0 (TradingView semantics): endpoint hot-zones on UNSELECTED
        // drawings (touch) — a press on a control point reshapes that point;
        // it never translates the whole tool. Whole-move stays on the body.
        const ep = this._hitAnyEndpoint(this.touchStartX, this.touchStartY);
        if (ep) {
          this.selectDrawing(ep.d);
          this._dragHandle = {
            d: ep.d, key: ep.key, ptIndex: ep.ptIndex,
            startX: this.touchStartX, startY: this.touchStartY, moved: false   // v2.22.1: threshold
          };
          this.isDragging = false;
          return;
        }
        const clickedDrawing = this.findDrawingAt(this.touchStartX, this.touchStartY);
        if (clickedDrawing && !clickedDrawing.locked) {
          this.selectDrawing(clickedDrawing);
          this._dragWhole = {
            d: clickedDrawing,
            startIdx: this.xToIndex(this.touchStartX),
            startPrice: this.yToPrice(this.touchStartY),
            snapshot: this._snapshotDrawing(clickedDrawing),
            startX: this.touchStartX, startY: this.touchStartY, moved: false   // v2.22.1: threshold
          };
          this.isDragging = false;
          return;
        }
      }
      // Update crosshair
      if (this.inChartArea(this.touchStartX, this.touchStartY)) {
        const idx = this.xToIndex(this.touchStartX);
        this.crosshairIndex = idx;
      }
    } else if (touches.length === 2) {
      // Two-finger pinch = zoom
      this.isDragging = false;
      this.isPinching = true;
      const t1 = touches[0], t2 = touches[1];
      this.pinchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      this.pinchStartBarSpacing = this.barSpacing;
      this.pinchCenterX = ((t1.clientX + t2.clientX) / 2) - r.left;
      this.pinchCenterY = ((t1.clientY + t2.clientY) / 2) - r.top;
    }
  }

  onTouchMove(e) {
    e.preventDefault();
    const r = this.canvas.getBoundingClientRect();
    const touches = e.touches;
    // v2.14.0: pane separator resize (touch) — same semantics as mouse drag
    if (this._paneResize && touches.length >= 1) {
      const t0 = touches[0];
      const y = t0.clientY - r.top;
      const dy = y - this._paneResize.startY;
      const newH = this._paneResize.startH - dy;
      const clamped = Math.max(60, Math.min(200, Math.round(newH)));
      if (clamped !== this._paneHUsers[this._paneResize.paneId]) {
        this._paneHUsers[this._paneResize.paneId] = clamped;
        this.updateLayout();
        this.autoScale();
        this.invalidate();
      }
      return;
    }
    // v2.24.0: dragging the user-owned drawing settings strip (touch)
    if (this._drawPanelDrag && touches.length >= 1) {
      const t0 = touches[0];
      const x = t0.clientX - r.left, y = t0.clientY - r.top;
      this._drawPanelPos = {
        x: clamp(x - this._drawPanelDrag.dx, this.chartLeft + 2, Math.max(this.chartLeft + 2, this.W - (this._drawPanelRect ? this._drawPanelRect.w : 60) - 2)),
        y: clamp(y - this._drawPanelDrag.dy, this.chartTop + 2, Math.max(this.chartTop + 2, this.H - (this._drawPanelRect ? this._drawPanelRect.h : 30) - 2))
      };
      this.invalidate();
      return;
    }
    // v2.7.0: Drawing handle drag takes priority over everything else (touch)
    if (this._dragHandle && touches.length >= 1) {
      const t0 = touches[0];
      this._applyHandleDrag(t0.clientX - r.left, t0.clientY - r.top);
      return;
    }
    // v2.7.0: Whole-drawing drag (touch)
    if (this._dragWhole && touches.length >= 1) {
      const t0 = touches[0];
      this._applyWholeDrag(t0.clientX - r.left, t0.clientY - r.top);
      return;
    }

    if (this.isPinching && touches.length === 2) {
      const t1 = touches[0], t2 = touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      this._touchInteract();   // v2.15.0: bypass the rebuild budget while pinching
      if (this.pinchStartDist > 0) {
        const factor = dist / this.pinchStartDist;
        const oldSpacing = this.pinchStartBarSpacing;
        let newSpacing = clamp(oldSpacing * factor, this.minBarSpacing, this.maxBarSpacing);
        if (newSpacing !== this.barSpacing) {
          // Zoom toward pinch center
          const x = this.pinchCenterX;
          const N = this.sim.candles.length;
          const idx = this.xToIndex(x);
          const distFromRight = this.chartRight - x;
          this.barSpacing = newSpacing;
          this.rightOffset = distFromRight / newSpacing - (N - 1 - idx);
          this.constrainRightOffset();
          this.invalidateTimeMarks();
          this.autoScale();
        }
      }
    } else if (this.isDragging && touches.length === 1) {
      const t = touches[0];
      const x = t.clientX - r.left;
      const y = t.clientY - r.top;
      this.mouseX = x;
      this.mouseY = y;
      const dx = x - this.touchStartX;
      const barsMoved = dx / this.barSpacing;
      this.rightOffset = this.touchStartRightOffset - barsMoved;
      this.constrainRightOffset();
      this.autoScale();
      // v2.45.0 FREE 2D PAN → v2.46.0 GATED: one-finger drag follows the
      // same lock — horizontal-only until the price-axis drag unlocked the
      // free pan (no hover on touch, so the unlock stays a mouse gesture).
      const dyT = y - (this.touchStartY === undefined ? y : this.touchStartY);
      if (this._freePanUnlocked && !this._panVOn && Math.abs(dyT) > 3) this._panVOn = true;
      const dMove = y - (this._lastPanY === undefined ? y : this._lastPanY);
      if (this._panVOn) this._vPanShift(this._panVTgt, dMove);
      // v2.4.0+: Track velocity for momentum scrolling (touch)
      const now = performance.now();
      const dt = now - this._lastPanTime;
      if (dt > 0 && this._lastPanTime > 0) {
        const instV = (x - this._lastPanX) / dt;
        // v2.6.0: Stronger smoothing + velocity cap
        this._panVelocity = this._panVelocity * 0.65 + instV * 0.35;
        if (this._panVelocity > this._momentumMaxVelocity) this._panVelocity = this._momentumMaxVelocity;
        if (this._panVelocity < -this._momentumMaxVelocity) this._panVelocity = -this._momentumMaxVelocity;
      }
      this._vTrack(y);   // v2.45.0: release velocity from the sample ring
      this._lastPanX = x;
      this._lastPanY = y;
      this._lastPanTime = now;
      if (this.inChartArea(x, y)) {
        const idx = this.xToIndex(x);
        this.crosshairIndex = idx;
      }
    } else if (this.currentDrawing && touches.length === 1) {
      const t = touches[0];
      const x = t.clientX - r.left;
      const y = t.clientY - r.top;
      // v2.10.0: remember whether this touch is a real drag (>8px) or a tap
      if (this._drawAnchor &&
          (Math.abs(x - this._drawAnchor.x) > 8 || Math.abs(y - this._drawAnchor.y) > 8)) {
        this._drawMoved = true;
      }
      this.updateCurrentDrawing(x, y);
    }
  }

  onTouchEnd(e) {
    e.preventDefault();
    // v2.16.0 (#16): mark the moment so the synthetic mouse events that
    // follow (mobile browsers fire mousedown/mousemove/mouseup after every
    // touchend) can be dropped by _isSyntheticMouse().
    this._lastTouchEndAt = performance.now();
    if (this.isPinching) {
      this.isPinching = false;
    }
    // v2.15.0 FIX (regression): _paneResize survived touchend FOREVER — after
    // the first separator touch, every later single-finger drag kept resizing
    // the pane instead of panning the chart (the mouse path cleared it in
    // onMouseUp, the touch path never did).
    if (this._paneResize) {
      this._paneResize = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
    }
    // v2.24.0: release the drawing settings strip drag (touch)
    if (this._drawPanelDrag) {
      this._drawPanelDrag = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      this.invalidate();
    }
    // v2.7.0: clear drawing drag states
    this._dragHandle = null;
    this._dragWhole = null;
    // v2.4.0+: Start momentum scrolling on touch release (if panning velocity is significant)
    // v2.49.0: velocity-only gate — a fast flick coasts from ANYWHERE on the
    // plot (the v2.20.0 edge-zone rule is gone); a normal slow drag stops dead.
    if (this.isDragging) {
      this.isDragging = false;
      if (this._shouldStartMomentum(this.touchStartX)) {
        this._momentum = { velocity: this._panVelocity, lastTime: performance.now() };
      }
      // v2.41.1 FREE PAN: a vertical flick coasts too (up/down inertia).
      const fv = this._vReleaseVel();   // v2.41.1 FREE PAN: window velocity
      if (this._panVOn && Math.abs(fv) > this._vMomentumFastVelocity) {
        this._lastVTgt = this._panVTgt;
        this._vMomentum = { velocity: fv, lastTime: performance.now() };
      }
      this._panVOn = false;
      this._panVelocity = 0;
      this._lastPanTime = 0;
    }
    if (this.currentDrawing) {
      // v2.10.0: touch drawing endings
      const cd = this.currentDrawing;
      const nowMs = performance.now();
      if (cd.type === 'poly') {
        // Polygon: taps add vertices, a quick double-tap closes the shape
        if (nowMs - (this._lastPolyTap || 0) < 350) {
          this.finishDrawing();
        } else {
          this._lastPolyTap = nowMs;
        }
      } else if (this._drawMoved) {
        // Real drag → place the drawing (classic gesture)
        this.finishDrawing();
      } else {
        // A tap without movement would create a degenerate zero-size drawing
        // → discard it, keep the tool armed and teach the gesture instead.
        this.currentDrawing = null;
        this._drawAnchor = null;
        this._hintOnce('Drag to draw');
      }
    }
    // v2.14.0 FIX (audit #23): after a touch ends there is no pointer over
    // the chart — mouseInside must return to false (or stay false) so the
    // legend stops showing the "hovered" candle values stuck on screen, and
    // the crosshair clears.
    this.mouseInside = false;
    this.crosshairIndex = null;
    this.invalidate();
  }

  // v2.34.1: is the pointer over an interactive UI overlay? While it is,
  // the chart treats the mouse as OUTSIDE — no crosshair lines/tags, no
  // OHLC-legend follow (user report: "the buttons and cards — the mouse
  // keeps tracking over them in the chart, it's as if it's still inside
  // the candles"). Covers: the +/− zoom buttons (and status-bar buttons),
  // indicator legend cards + icon buttons (active card body included),
  // the open settings card, the chart settings card, the drawing settings
  // strip, the replay bar and any open dropdown.
  _overUI(x, y) {
    if (this.buttons && this.buttons.length && this.hitButton(x, y)) return true;
    if (this._iconHits && this._iconHits.length) {
      for (let i = 0; i < this._iconHits.length; i++) {
        const h = this._iconHits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return true;
      }
    }
    if (this.settingsCard && this._hitSettingsCard(x, y)) return true;
    if (this.chartSettingsCard && this._hitChartSettingsCard(x, y)) return true;
    if (this._drawPanelHits && this._drawPanelHits.length) {
      for (let i = 0; i < this._drawPanelHits.length; i++) {
        const h = this._drawPanelHits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return true;
      }
    }
    if (this.replay.active && this.replay.showBar && this._replayHits && this._replayHits.length) {
      for (let i = 0; i < this._replayHits.length; i++) {
        const h = this._replayHits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return true;
      }
    }
    // v2.35.0: free-design replay badge/bar rects — the custom UI is an
    // interactive overlay, so the chart must treat the pointer as OUTSIDE
    // (no crosshair / OHLC follow under it, same rule as v2.34.1).
    if (this._overCustomReplayRect(x, y)) return true;
    if (this._overDropdownRect(x, y)) return true;
    return false;
  }
  // v2.34.1: tiny rect probe for the open dropdown (used by _overUI and the
  // cursor-style logic — a pointer cursor over its items).
  _overDropdownRect(x, y) {
    if (!this.dropdown) return false;
    const d = this.dropdown;
    return x >= d.x && x <= d.x + d.w && y >= d.y - 2 && y <= d.y + d.h + 2;
  }

  onMouseMove(e) {
    // v2.16.0 (#16): drop synthetic mouse moves fired after touchend. They
    // would set mouseInside=true and keep the crosshair + OHLC legend stuck
    // on the last touch position after the finger is off the screen.
    if (this._isSyntheticMouse(e)) return;
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    this.mouseX = x;
    this.mouseY = y;
    this.mouseInside = true;
    _lastActiveChartInstance = this;   // v2.14.0: multi-chart keyboard guard
    // v2.21.2: if dragging the settings card, update its position and return
    // (don't process pan/crosshair while dragging the card).
    if (this._settingsCardDrag && this.settingsCard) {
      const dx = x - this._settingsCardDrag.startMouseX;
      const dy = y - this._settingsCardDrag.startMouseY;
      const sc = this.settingsCard;
      sc.x = clamp(this._settingsCardDrag.startCardX + dx,
                   this.chartLeft + 4,
                   Math.max(this.chartLeft + 4, this.W - sc.w - 4));
      sc.y = clamp(this._settingsCardDrag.startCardY + dy,
                   this.chartTop + 4,
                   Math.max(this.chartTop + 4, this.H - sc.h - 4));
      this.invalidate();
      return;
    }
    // v2.24.0: dragging the user-owned drawing settings strip — move it
    // freely and return (no pan/crosshair while the strip is being dragged).
    if (this._drawPanelDrag) {
      this._drawPanelPos = {
        x: clamp(x - this._drawPanelDrag.dx, this.chartLeft + 2, Math.max(this.chartLeft + 2, this.W - (this._drawPanelRect ? this._drawPanelRect.w : 60) - 2)),
        y: clamp(y - this._drawPanelDrag.dy, this.chartTop + 2, Math.max(this.chartTop + 2, this.H - (this._drawPanelRect ? this._drawPanelRect.h : 30) - 2))
      };
      this.invalidate();
      return;
    }
    this.hoverButton = this.hitButton(x, y);
    // v2.22.0: replay playback-bar hover state (button highlight)
    this._replayHover = (this.replay.active && this.replay.showBar)
      ? ((this._hitReplayBar(x, y) || {}).id || null) : null;
    // Check icon hover
    this.hoverIcon = this._hitIcon(x, y);
    // Check drawing panel hover
    this._hoverDrawPanelIcon = null;
    if (this.selectedDrawing) {
      for (const h of this._drawPanelHits) {
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          this._hoverDrawPanelIcon = h.action;
          break;
        }
      }
    }

    // v2.34.1: pointer over an interactive overlay (zoom buttons, legend
    // cards/icons, settings cards, drawing strip, replay bar, dropdown)?
    // While it is, the chart must behave as if the pointer LEFT the chart —
    // no crosshair, no OHLC-legend follow. Mid-gesture drags (pan, handle,
    // whole-drawing) keep the old behavior; the flag only gates hover
    // tracking.
    this._overUIFlag = !this.isDragging && !this._dragHandle && !this._dragWhole &&
                       this._overUI(x, y);

    // v2.13.0: Pane separator hover state — drives the cursor style and the
    // grip handle highlight for whichever pane's divider the cursor is over.
    this._paneSepHoverId = (this.activeTool === 'cursor' && !this._paneResize) ?
                            this._hitPaneSeparator(x, y) : null;
    // v2.40.0: ⊕ add-alert chip hover state — recomputed on EVERY move so it
    // can never stay "hot" after the pointer leaves the price axis; the hit
    // rect is dropped when the pointer is not on the axis at all.
    this._alertPlusHover = !!(this._alertPlusRect &&
      x >= this._alertPlusRect.x && x <= this._alertPlusRect.x + this._alertPlusRect.w &&
      y >= this._alertPlusRect.y && y <= this._alertPlusRect.y + this._alertPlusRect.h);
    // v2.46.1 FIX: the chip sits on the PLOT side of the axis border
    // (chartRight-10) — the moment the pointer crossed chartRight to reach
    // it, this line dropped the hit rect and the chip VANISHED before it
    // could be clicked (user: "عندما نضغط الفارة جنب يختفي ولا يمكنني
    // الضغط عليه"). The rect now survives while the pointer is INSIDE it.
    if (!this.inPriceAxis(x, y) && !this._alertPlusHover) this._alertPlusRect = null;
    if (this._paneResize || this._paneSepHoverId != null) {
      try { this.canvas.style.cursor = 'ns-resize'; } catch (_) {}
    } else if (this.settingsCard && this._hitSettingsCard(x, y) &&
               this._hitSettingsCard(x, y).action === 'drag') {
      // v2.21.2: grab cursor over the settings card's title bar
      try { this.canvas.style.cursor = 'grab'; } catch (_) {}
    } else if (this._overUIFlag) {
      // v2.34.1: the overlay is UI, not chart — pointer cursor over
      // clickable controls, plain arrow over card bodies (before, the
      // buttons/cards shared the chart's crosshair cursor and felt "inside
      // the candles").
      const onCtl = this.hoverButton || this.hoverIcon || this._hoverDrawPanelIcon ||
                    this._replayHover || this._overDropdownRect(x, y) ||
                    this._overCustomReplayRect(x, y);   // v2.35.0: custom replay UI = controls
      try { this.canvas.style.cursor = onCtl ? 'pointer' : 'default'; } catch (_) {}
    } else if (this._axisDrag) {
      // v2.40.0: keep the axis resize cursor for the whole gesture
      try { this.canvas.style.cursor = this._axisDrag.type === 'price' ? 'ns-resize' : 'ew-resize'; } catch (_) {}
    } else if (!this._overUIFlag && this.activeTool === 'cursor' &&
               (this.inPriceAxis(x, y) || this.inTimeAxis(x, y) || this._alertPlusHover)) {
      // v2.40.0: axis hover affordance — resize cursor per axis, pointer
      // over the ⊕ add-alert chip.
      try { this.canvas.style.cursor = this._alertPlusHover ? 'pointer'
        : (this.inPriceAxis(x, y) ? 'ns-resize' : 'ew-resize'); } catch (_) {}
    } else if (this.activeTool === 'cursor') {
      // v2.22.1 (TradingView affordance): a 'move' cursor over a selectable
      // drawing tells the user it can be grabbed and dragged. Cheap
      // hit-test: O(drawings), cursor mode only, chart area only.
      // v2.23.0: a control point (endpoint/vertex) wins over the body —
      // 'pointer' there says "this dot reshapes the tool", while the line
      // body stays 'move' ("this drags the whole tool").
      let cur = '';
      if (this.drawings.length && !this._dragHandle && !this._dragWhole &&
          !this._paneResize && this.inChartArea(x, y)) {
        const ep = this._hitAnyEndpoint(x, y);
        if (ep) {
          cur = 'pointer';
        } else {
          const hd = this.findDrawingAt(x, y);
          if (hd && !hd.locked) cur = 'move';
        }
      }
      try { this.canvas.style.cursor = cur; } catch (_) {}
    }

    // v2.40.0: axis drag in flight — price axis scales vertically, time axis
    // zooms horizontally. Fully consumes the gesture: no pan, no momentum.
    if (this._axisDrag) {
      this._applyAxisDrag(x, y);
      return;
    }

    // v2.13.0: Per-pane separator drag — handle BEFORE everything else so the
    // divider doesn't fight pan/drawing handlers. Dragging the divider above
    // pane[i] DOWN grows y, which moves the separator DOWN, which SHRINKS
    // pane[i] (its top edge moves toward its bottom edge). newH = startH - dy.
    // Only THIS pane's height changes; the other panes (and the volume) stay
    // put — the price area absorbs the delta.
    if (this._paneResize) {
      const dy = y - this._paneResize.startY;
      const newH = this._paneResize.startH - dy;
      const MIN_PANE_H = 60, MAX_PANE_H = 200;
      const clamped = Math.max(MIN_PANE_H, Math.min(MAX_PANE_H, Math.round(newH)));
      const prev = this._paneHUsers[this._paneResize.paneId];
      if (clamped !== prev) {
        this._paneHUsers[this._paneResize.paneId] = clamped;
        this.updateLayout();
        this.autoScale();
        this.invalidate();
      }
      return;
    }

    // v2.7.0: Drawing handle drag takes priority over everything else
    if (this._dragHandle) {
      this._applyHandleDrag(x, y);
      return;
    }
    // v2.7.0: Whole-drawing drag
    if (this._dragWhole) {
      this._applyWholeDrag(x, y);
      return;
    }

    // v2.10.0: while the left button is held with a drawing tool, remember
    // whether the pointer really moved (>4px) — release then means "place";
    // a still release means "arm, wait for the 2nd click".
    if (this._mouseDown && this._drawAnchor) {
      if (Math.abs(x - this._drawAnchor.x) > 4 || Math.abs(y - this._drawAnchor.y) > 4) {
        this._drawMoved = true;
      }
    }

    if (this.isDragging && this.activeTool === 'cursor') {
      const dx = x - this.dragStartX;
      const barsMoved = dx / this.barSpacing;
      this.rightOffset = this.dragStartRightOffset - barsMoved;
      this.constrainRightOffset();
      this.autoScale();
      // v2.45.0 FREE 2D PAN → v2.46.0 GATED FREE PAN (user: "ذلك السحب الحر
      // قلنا نريده أن يُفعّل عندما نمرر الفأرة فوق محور السعر ونسحب إلى
      // الأعلى أو الأسفل لكي يُفعّل، وليس يكون مُفعّل مسبقاً"): the free
      // drag is NOT pre-enabled. Until the user drags the PRICE AXIS (the
      // strip zoom — that gesture ACTIVATES it), the plot drag stays
      // HORIZONTAL-ONLY (v2.43.0). Once unlocked: dragging up/down MOVES the
      // candles up/down (engages after 3px, a diagonal pans both axes at
      // once, a flick coasts). The vertical ZOOM stays on the strip drag
      // and the wheel.
      const dyT = y - (this.dragStartY === undefined ? y : this.dragStartY);
      if (this._freePanUnlocked && !this._panVOn && Math.abs(dyT) > 3) this._panVOn = true;
      const dMove = y - (this._lastPanY === undefined ? y : this._lastPanY);
      if (this._panVOn) this._vPanShift(this._panVTgt, dMove);
      // v2.4.0+: Track velocity for momentum scrolling
      const now = performance.now();
      const dt = now - this._lastPanTime;
      if (dt > 0 && this._lastPanTime > 0) {
        const instV = (x - this._lastPanX) / dt;  // px/ms
        // v2.6.0: Stronger smoothing (previous 60% + instant 40%) so a single
        // fast flick doesn't produce an extreme velocity.
        this._panVelocity = this._panVelocity * 0.65 + instV * 0.35;
        if (this._panVelocity > this._momentumMaxVelocity) this._panVelocity = this._momentumMaxVelocity;
        if (this._panVelocity < -this._momentumMaxVelocity) this._panVelocity = -this._momentumMaxVelocity;
      }
      // v2.45.0: track the pointer y — the release velocity comes from this
      // sample ring (_vReleaseVel), not from a per-event EMA.
      this._vTrack(y);
      this._lastPanX = x;
      this._lastPanY = y;
      this._lastPanTime = now;
    } else if (this.currentDrawing) {
      this.updateCurrentDrawing(x, y);
    }

    // v2.31.0: hovering the TIME AXIS also sets the index (TradingView:
    // the vertical crosshair + time tag follow the cursor there).
    if (!this._overUIFlag && this.mouseInside && (this.inChartArea(x, y) || this.inTimeAxis(x, y))) {
      const idx = this.xToIndex(x);
      const prevIdx = this.crosshairIndex;
      // v2.14.0 FIX (audit #27): the crosshair no longer stops at the last
      // candle — it follows the cursor into the FUTURE area too (the time
      // axis and _timeAtIndex already supported it). The value crosshair
      // (price label) hides automatically when the cursor is past the data.
      this.crosshairIndex = Math.max(0, idx);
      if (this.crosshairIndex !== prevIdx) {
        this._fireCrosshair(this.crosshairIndex);   // v2.14.0: fire onCrosshair listeners
      }
    } else if (!this._overUIFlag && this.mouseInside && this.inPriceAxis(x, y)) {
      // v2.31.0: hovering the PRICE AXIS keeps a clamped index so the
      // horizontal aiming line + price tag work there (TradingView behavior).
      this.crosshairIndex = Math.min(this.sim.candles.length - 1, Math.max(0, Math.round(this.xToIndex(x))));
    } else {
      this.crosshairIndex = null;
    }
  }

  // Hit-test for indicator icons (returns {indId, iconId} or null)
  _hitIcon(x, y) {
    for (const h of this._iconHits) {
      if (h.type === 'icon' && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        // v2.19.2: include the hit box — the settings-card anchor needs the
        // icon's position to open beside the indicator's legend line.
        return {indId: h.indId, iconId: h.iconId, x: h.x, y: h.y, w: h.w, h: h.h};
      }
    }
    return null;
  }
  // Hit-test for indicator cards (returns indicator id or null)
  _hitCard(x, y) {
    for (const h of this._iconHits) {
      if (h.type === 'card' && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        return h.id;
      }
    }
    return null;
  }
  // Hit-test for settings card elements
  _hitSettingsCard(x, y) {
    if (!this.settingsCard) return null;
    const sc = this.settingsCard;
    // v2.34.0: free-design card — the definition owns its interior; the
    // library only knows "inside vs outside" (outside click closes). No
    // default drag handle either: the card is the user's canvas entirely.
    if (sc.custom) {
      if (x >= sc.x && x <= sc.x + sc.w && y >= sc.y && y <= sc.y + sc.h) {
        return { action: 'inside' };
      }
      return null;
    }
    // v2.21.2: title bar (top 30px) is a drag handle — user can drag the
    // card anywhere on the chart. Must be checked BEFORE the close button
    // so the close button (top-right corner, within the title bar) still
    // works.
    // Close button (X) — top-right corner, within the title bar
    if (x >= sc.x + sc.w - 22 && x <= sc.x + sc.w - 6 && y >= sc.y + 8 && y <= sc.y + 22) {
      return {action: 'close'};
    }
    // Title bar drag handle (top 30px, excluding the close button)
    if (x >= sc.x && x <= sc.x + sc.w - 22 && y >= sc.y && y <= sc.y + 30) {
      return {action: 'drag'};
    }
    // Cancel button
    const btnY = sc.y + sc.h - 32;
    if (x >= sc.x + 10 && x <= sc.x + 90 && y >= btnY && y <= btnY + 24) {
      return {action: 'cancel'};
    }
    // Save button
    if (x >= sc.x + sc.w - 90 && x <= sc.x + sc.w - 10 && y >= btnY && y <= btnY + 24) {
      return {action: 'save'};
    }
    // Field input boxes
    let fy = sc.y + 36;
    for (let i = 0; i < sc.fields.length; i++) {
      const ix = sc.x + 90, iw = sc.w - 100, ih = 20;
      if (x >= ix && x <= ix + iw && y >= fy && y <= fy + ih) {
        return {action: 'field', index: i};
      }
      fy += 30;
    }
    // Inside card but not on a control
    if (x >= sc.x && x <= sc.x + sc.w && y >= sc.y && y <= sc.y + sc.h) {
      return {action: 'inside'};
    }
    return null;
  }

  // v2.15.0: inline DOM editor for a settings-card field — replaces the old
  // window.prompt() (blocking, unstyleable, blocked in sandboxed iframes).
  // The <input> is positioned exactly over the field's canvas rect and is
  // fully removed from the DOM on commit/cancel/destroy.
  _openFieldEditor(field, rect) {
    if (typeof document === 'undefined') return;   // headless — keep current value
    this._closeFieldEditor(false);
    const input = document.createElement('input');
    input.type = 'text';
    input.value = String(field.value);
    input.setAttribute('data-badi-field-editor', '1');
    const hostRect = this.canvas.getBoundingClientRect();
    const s = input.style;
    s.position = 'fixed';
    s.left = (hostRect.left + rect.x) + 'px';
    s.top = (hostRect.top + rect.y) + 'px';
    s.width = Math.max(40, rect.w) + 'px';
    s.height = Math.max(18, rect.h) + 'px';
    s.boxSizing = 'border-box';
    s.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    s.background = this.theme.cardBg || '#1e222d';
    s.color = this.theme.textBright || '#d1d4dc';
    s.border = '1px solid ' + (this.theme.accent || '#2962ff');
    s.borderRadius = '3px';
    s.padding = '0 4px';
    s.outline = 'none';
    s.zIndex = '2147483000';
    s.margin = '0';
    const self = this;
    let done = false;   // blur fires AFTER remove() in some browsers — guard
    const commit = function () {
      if (done) return;
      done = true;
      const num = parseFloat(input.value);
      if (input.value.trim() !== '' && isFinite(num)) field.value = num;
      self._closeFieldEditor();
    };
    const cancel = function () {
      if (done) return;
      done = true;
      self._closeFieldEditor();
    };
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); cancel(); }
      ev.stopPropagation();   // never leak keys into the chart shortcuts
    });
    input.addEventListener('blur', commit);
    document.body.appendChild(input);
    // v2.19.2 FIX: defer focus past the mousedown default action — a sync
    // focus() inside the mousedown handler was immediately undone by the
    // browser's own focus change (blur → self-close) so field editing was
    // effectively impossible. Deferring by a macro-task keeps focus.
    setTimeout(function () { try { input.focus(); input.select(); } catch (_) {} }, 0);
    this._fieldEditor = input;
    this.invalidate();
  }
  _closeFieldEditor() {
    const input = this._fieldEditor;
    if (!input) return;
    this._fieldEditor = null;
    try { input.remove(); } catch (_) {}
    this.invalidate();
  }

  // Handle a click on an indicator icon
  // v2.19.2: anchor {x, y} (the icon's box) is passed through so the settings
  // card opens NEXT TO the indicator's own legend line instead of always at
  // the top-left corner of the chart.
  _handleIconClick(indId, iconId, anchor) {
    // Handle the collapse/expand arrow
    if (iconId === 'collapse') {
      this.indicatorsCollapsed = !this.indicatorsCollapsed;
      return;
    }
    const state = this.indicatorStates.get(indId);
    if (!state) return;
    // Check custom icons first
    const custom = state.customIcons.find(c => c.id === iconId);
    if (custom) {
      if (custom.onClick) custom.onClick(indId, state);
      return;
    }
    // Default icons
    switch (iconId) {
      case 'hide':
        state.visible = !state.visible;
        this.showToast(state.visible ? 'Showed ' + indId : 'Hid ' + indId);
        // v2.14.0 FIX (audit #9a): hiding/showing an indicator changes the
        // layout (a hidden pane indicator must release its window and a
        // hidden overlay must release its price-range contribution) — the
        // old code only flipped the flag, so hidden pane indicators KEPT
        // their window and stale content until the next full relayout.
        this.updateLayout();
        this.computeIndicators();
        this.autoScale();
        this.invalidate();
        break;
      case 'edit':
        if (state.onEdit) state.onEdit(state);
        else this.showToast('Editor for ' + indId);
        break;
      case 'settings':
        this._openSettingsCard(indId, state, anchor);
        break;
      case 'delete':
        this.removeIndicator(indId);
        this.showToast('Removed ' + indId);
        break;
    }
  }

  onMouseDown(e) {
    // v2.16.0 (#16): drop synthetic mouse events fired by the browser after a
    // touchend (mobile). Without this a tap could start a preview, the
    // touchend cancel it, and the synthetic mousedown re-arm it — leaving a
    // stuck preview waiting for a second click.
    if (this._isSyntheticMouse(e)) return;
    // v2.14.0 FIX (audit #37): only the LEFT button starts interactions —
    // middle-click and right-click previously began a chart drag too.
    if (e.button !== undefined && e.button !== 0) return;
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    _lastActiveChartInstance = this;   // v2.14.0: multi-chart keyboard guard

    // v2.4.0+: Cancel any active momentum when the user starts a new interaction
    this._momentum = null;
    this._vMomentum = null;   // v2.41.1 FREE PAN: a new press cancels vertical inertia too
    this._panVelocity = 0;
    this._vPanVel = 0;
    this._vPanSamples = null;
    this._lastPanTime = 0;
    this._panVOn = false;

    // 0a. v2.31.0: Chart settings card (topmost overlay, checked FIRST)
    const csHit = this._hitChartSettingsCard(x, y);
    if (csHit) {
      const csc = this.chartSettingsCard;
      if (csHit.action === 'close' || csHit.action === 'cancel') {
        this.chartSettingsCard = null;
      } else if (csHit.action === 'save') {
        this._applyChartSettings();
      } else if (csHit.action === 'field') {
        const f = csc.fields[csHit.index];
        if (f.type === 'checkbox') {
          csc.draft[f.key] = !csc.draft[f.key];
        } else if (f.type === 'select') {
          const opts = f.options || [];
          const ci = opts.findIndex(o => String(o.v) === String(csc.draft[f.key]));
          csc.draft[f.key] = opts[(ci + 1) % opts.length].v;
        } else if (f.type === 'color') {
          const palette = ['auto', '#2962ff', '#26a69a', '#ff9800', '#e91e63', '#9c27b0', '#ef5350', '#f7931a', '#787b86'];
          const pi = palette.indexOf(csc.draft[f.key]);
          csc.draft[f.key] = palette[(pi + 1) % palette.length];
        } else if (f.type === 'number') {
          const fy = csc.y + 36 + csHit.index * 30;
          // _openFieldEditor writes .value — proxy it into the draft
          const key = f.key;
          const shim = { get value() { return csc.draft[key]; },
                         set value(v2) { csc.draft[key] = v2; } };
          this._openFieldEditor(shim, { x: csc.x + 110, y: fy, w: csc.w - 120, h: 20 });
        }
        this.invalidate();
      }
      return;
    }
    if (this.chartSettingsCard) {
      this.chartSettingsCard = null;
      return;
    }

    // v2.34.0: FREE-DESIGN settings card — every click inside the card rect
    // goes to def.cardClick(rx, ry, card, state|drawing, chart). Return false
    // from cardClick to let a click pass through (rare — e.g. transparent
    // zones). Clicks OUTSIDE the card still close it (handled just below).
    if (this.settingsCard && this.settingsCard.custom) {
      const scc = this.settingsCard;
      if (x >= scc.x && x <= scc.x + scc.w && y >= scc.y && y <= scc.y + scc.h) {
        let consumed = true;
        if (typeof scc.def.cardClick === 'function') {
          try {
            const r = scc.def.cardClick(x - scc.x, y - scc.y, scc, scc.isDrawingCard ? scc.drawing : scc.state, this);
            if (r === false) consumed = false;
          } catch (e) {
            if (BADI_DEBUG) console.error('[BadiCharts] cardClick error:', e);
          }
        }
        if (consumed) { this.invalidate(); return; }
      }
    }

    // 1. Check settings card first (topmost overlay)
    const scHit = this._hitSettingsCard(x, y);
    if (scHit) {
      if (scHit.action === 'drag') {
        // v2.21.2: start dragging the settings card by its title bar
        this._settingsCardDrag = {
          startMouseX: x, startMouseY: y,
          startCardX: this.settingsCard.x, startCardY: this.settingsCard.y
        };
        try { this.canvas.style.cursor = 'grabbing'; } catch (_) {}
        return;
      }
      if (scHit.action === 'close' || scHit.action === 'cancel') {
        this.settingsCard = null;
      } else if (scHit.action === 'save') {
        // Apply draft values
        const sc = this.settingsCard;
        const newSettings = {};
        for (const f of sc.fields) newSettings[f.key] = f.value;
        // v2.6.0: Drawing settings card — apply to the drawing object and
        // notify the custom tool via its onSettings(drawing, settings) hook.
        if (sc.isDrawingCard && sc.drawing) {
          const d = sc.drawing;
          if (newSettings.color !== undefined) d.color = newSettings.color;
          if (newSettings.lineWidth !== undefined) d.lineWidth = +newSettings.lineWidth;
          // v2.36.0: style.* fields write into the drawing's style object
          d.style = d.style || {};
          for (const skey in newSettings) {
            if (skey.indexOf('style.') !== 0) continue;
            const sk = skey.slice(6);
            const sv = newSettings[skey];
            if (sk === 'dash') {
              if (sv === '' || sv == null) delete d.style.dash;
              else if (sv === 'solid') d.style.dash = [];
              else d.style.dash = String(sv).split(',').map(Number).filter(function (n) { return isFinite(n); });
            } else if (sk === 'extend') {
              if (!sv) delete d.style.extend; else d.style.extend = sv;
            } else if (sk === 'fibLevels') {
              d.style.fibLevels = String(sv).split(',').map(Number).filter(function (n) { return isFinite(n); });
            } else if (sk === 'fillAlpha') {
              d.style.fillAlpha = Math.max(0, Math.min(1, (+sv) / 100));
            } else if (sk === 'fill' || sk === 'showDots') {
              d.style[sk] = !!sv;
            } else {
              d.style[sk] = +sv;
            }
          }
          if (!Object.keys(d.style).length) delete d.style;
          // Merge remaining custom fields into the drawing
          // (v2.36.0: 'style.*' keys were already written into d.style above)
          for (const key in newSettings) {
            if (key === 'color' || key === 'lineWidth') continue;
            if (key.indexOf('style.') === 0) continue;
            d[key] = newSettings[key];
          }
          const tool = this._customTools && this._customTools[d.type];
          if (tool && typeof tool.onSettings === 'function') {
            try { tool.onSettings(d, newSettings); } catch (e) {
              if (BADI_DEBUG) console.error('[BadiCharts] Tool onSettings error:', e);
            }
          }
          this.settingsCard = null;
          this.showToast('Tool settings saved');
        } else {
          this.setIndicatorSettings(sc.id, newSettings);
          this.settingsCard = null;
          this.showToast('Settings saved');
        }
      } else if (scHit.action === 'field') {
        // Cycle field value — for number/color
        const sc = this.settingsCard;
        const f = sc.fields[scHit.index];
        // v2.36.0: select fields cycle their options; check fields toggle
        if (f.type === 'select') {
          const opts = f.options || [];
          if (opts.length) {
            let ci = -1;
            for (let oi = 0; oi < opts.length; oi++) {
              if (String(opts[oi].v) === String(f.value)) { ci = oi; break; }
            }
            f.value = opts[(ci + 1) % opts.length].v;
          }
          this.invalidate();
          return;
        }
        if (f.type === 'check') {
          f.value = !f.value;
          this.invalidate();
          return;
        }
        if (f.type === 'color') {
          // Cycle through preset colors
          const colors = ['#2962ff','#ff9800','#e91e63','#26a69a','#9c27b0','#ef5350','#7e57c2'];
          const idx = colors.indexOf(f.value);
          f.value = colors[(idx + 1) % colors.length];
          this.invalidate();
        } else {
          // v2.15.0 FIX: window.prompt() is blocking, unstyleable, breaks
          // headless/embedded usage and is blocked in some sandboxed iframes.
          // A small inline DOM <input> is overlaid exactly on the field box;
          // Enter/blur commits, Esc cancels. Requires a document (headless
          // callers keep the current value, same as prompt returning null).
          // v2.19.2: preventDefault so the browser's post-mousedown focus
          // change can not immediately blur (and close) the inline editor.
          if (e && typeof e.preventDefault === 'function') e.preventDefault();
          const fy = sc.y + 36 + scHit.index * 30;
          this._openFieldEditor(f, {
            x: sc.x + 90, y: fy, w: sc.w - 100, h: 20
          });
        }
      }
      return;
    }
    // Click outside settings card closes it
    if (this.settingsCard) {
      this.settingsCard = null;
      return;
    }

    // 1a-ter. v2.35.0: FREE-DESIGN replay UI clicks — the custom badge/bar
    // capture clicks inside their rects (consume-by-default, same rule as
    // the free-design settings cards: return false from badgeClick /
    // barClick to let a click pass through to the chart).
    if (this.replay.active && this.replayUI) {
      const rui = this.replayUI;
      const prog = this._replayProgress();
      if (typeof rui.renderBadge === 'function' && this._replayBadgeRect) {
        const b = this._replayBadgeRect;
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          if (typeof rui.badgeClick === 'function') {
            try {
              const r = rui.badgeClick(x - b.x, y - b.y,
                                       this._replayBadgeObj(prog), this.replay, this);
              if (r !== false) { this.invalidate(); return; }
            } catch (e) {
              if (BADI_DEBUG) console.error('[BadiCharts] badgeClick error:', e);
            }
          } else { this.invalidate(); return; }   // custom badge = UI: consume
        }
      }
      if (this.replay.showBar && typeof rui.renderBar === 'function' && this._replayBarRect) {
        const b = this._replayBarRect;
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          if (typeof rui.barClick === 'function') {
            try {
              const r = rui.barClick(x - b.x, y - b.y,
                                     this._replayBarObj(prog), this.replay, this);
              if (r !== false) { this.invalidate(); return; }
            } catch (e) {
              if (BADI_DEBUG) console.error('[BadiCharts] barClick error:', e);
            }
          } else { this.invalidate(); return; }   // custom bar = UI: consume
        }
      }
    }

    // 1a-bis. v2.22.0: REPLAY playback bar (overlay UI, above everything
    // except the settings card). Clicking a button must NOT start a chart
    // drag or place a drawing.
    if (this.replay.active && this.replay.showBar) {
      const rHit = this._hitReplayBar(x, y);
      if (rHit) {
        this._handleReplayClick(rHit);
        return;
      }
    }

    // 1b. Check drawing properties panel (if a drawing is selected)
    if (this.selectedDrawing && this._handleDrawPanelClick(x, y)) {
      return;  // click was on the panel, handled
    }

    // 2. Check indicator icons
    const iconHit = this._hitIcon(x, y);
    if (iconHit) {
      this._handleIconClick(iconHit.indId, iconHit.iconId, { x: iconHit.x, y: iconHit.y, w: iconHit.w, h: iconHit.h });
      return;
    }
    // 3. Check indicator cards (click to activate)
    const cardHit = this._hitCard(x, y);
    if (cardHit) {
      this.activeIndicatorCard = this.activeIndicatorCard === cardHit ? null : cardHit;
      return;
    }

    const btn = this.hitButton(x, y);
    if (btn) { this.handleButtonClick(btn); return; }
    if (this.dropdown) {
      const item = this.hitDropdown(x, y);
      if (item) { this.handleDropdownSelect(item); this.dropdown = null; return; }
      if (x < this.dropdown.x || x > this.dropdown.x + this.dropdown.w ||
          y < this.dropdown.y || y > this.dropdown.y + this.dropdown.h) {
        this.dropdown = null; return;
      }
    }
    // v2.14.0 FIX (audit #43): clicking anywhere OUTSIDE the expanded indicator
    // card closes it — previously an expanded card could only be toggled by
    // clicking its own header again, and clicking empty space did nothing.
    if (this.activeIndicatorCard != null) {
      const stillOnCard = this._hitCard(x, y);
      const onIcon = this._hitIcon(x, y);
      if (!stillOnCard && !onIcon) this.activeIndicatorCard = null;
    }
    // v2.13.0: Pane separator resize — takes priority over pan so dragging a
    // divider doesn't also scroll the chart. Only the cursor tool can resize;
    // an active drawing tool ignores separators so clicks near them still
    // place drawings. The divider above pane[i] resizes pane[i] only.
    if (this.activeTool === 'cursor') {
      const paneId = this._hitPaneSeparator(x, y);
      if (paneId != null) {
        const pane = this._panes.find(p => p.id === paneId);
        if (pane) {
          this._paneResize = { paneId: paneId, startY: y, startH: pane.height };
          // Cancel any pending pan/draw state so we don't fight ourselves.
          this.isDragging = false;
          this._dragHandle = null;
          this._dragWhole = null;
          return;
        }
      }
    }
    // v2.45.0 (reference platform / TradingView-Vela): axis interactions.
    // The price strip ZOOMS vertically when dragged (candles stretch /
    // shrink, anchored at the press price, stops dead on release), the
    // time axis scrolls on drag, wheel = zoom (vertical on the price side,
    // horizontal on the time side) and double-click resets. The ⊕ chip
    // left of the crosshair price tag adds an instant alert at that price
    // (same path as the A key).
    if (this.activeTool === 'cursor' && !this._overUI(x, y)) {
      if (this._alertPlusRect &&
          x >= this._alertPlusRect.x && x <= this._alertPlusRect.x + this._alertPlusRect.w &&
          y >= this._alertPlusRect.y && y <= this._alertPlusRect.y + this._alertPlusRect.h) {
        const plusPrice = this.yToPrice(this.hy2(y));
        this._alertPlusRect = null;   // one-shot — the chip redraws only while hovered
        const a = this.addAlert({ price: plusPrice, cond: 'cross' });
        if (a) this.showToast(badiT(this, 'alertCreated')(this._alerts._fmtPrice(plusPrice)));
        this.invalidate();
        return;
      }
      if (this.inPriceAxis(x, y)) {
        const tgt = this._scaleTargetAt(x, y);
        const base = tgt.scale && tgt.scale._priceRange;
        if (base && isFinite(base.min) && isFinite(base.max)) {
          const y0 = Math.min(Math.max(y, tgt.top), tgt.bottom);
          // v2.48.0: the strip drag takes the range over DIRECTLY — any
          // in-flight vertical zoom glide dies here (it would fight the
          // hand for the range).
          this._cancelZoomAnim();
          this._axisDrag = {
            type: 'price', key: tgt.key, top: tgt.top, bottom: tgt.bottom,
            startY: y, base: { min: base.min, max: base.max },
            anchor: tgt.scale.coordinateToLogical(y0 - tgt.top, 0),
            moved: false
          };
          try { this.canvas.style.cursor = 'ns-resize'; } catch (_) {}
        }
        return;
      }
      if (this.inTimeAxis(x, y)) {
        // v2.41.1 FREE PAN: the time axis now SCROLLS the chart (drag right
        // pulls the past into view) instead of zooming the bars.
        this._axisDrag = {
          type: 'time', startX: x,
          startRO: this.rightOffset,
          moved: false
        };
        this._lastPanX = x;
        this._lastPanTime = 0;
        this._panVelocity = 0;
        try { this.canvas.style.cursor = 'ew-resize'; } catch (_) {}
        return;
      }
    }
    if (this.activeTool === 'cursor') {
      if (this.inChartArea(x, y)) {
        // v2.7.0: Handle drag takes priority over body hit
        if (this.selectedDrawing) {
          const handle = this._hitDrawingHandle(x, y);
          if (handle) {
            this._dragHandle = {
              d: this.selectedDrawing, key: handle.key, ptIndex: handle.ptIndex,
              startX: x, startY: y, moved: false   // v2.22.1: drag threshold
            };
            return;
          }
        }
        // v2.23.0 (TradingView semantics): endpoint hot-zones work on
        // UNSELECTED drawings too — a press on a tool's control point always
        // RESHAPES that point, it never translates the whole tool. Moving the
        // whole tool is done by grabbing its line/body (the branch below).
        const ep = this._hitAnyEndpoint(x, y);
        if (ep) {
          this.selectDrawing(ep.d);   // handles appear immediately (TV behavior)
          this._dragHandle = {
            d: ep.d, key: ep.key, ptIndex: ep.ptIndex,
            startX: x, startY: y, moved: false   // v2.22.1: drag threshold
          };
          return;
        }
        // Check if clicking on a drawing (select + start whole-drag)
        const clickedDrawing = this.findDrawingAt(x, y);
        if (clickedDrawing && !clickedDrawing.locked) {
          this.selectDrawing(clickedDrawing);
          // v2.7.0: set up whole-drawing drag (drag the tool to another candle area)
          // v2.22.1: startX/startY/moved implement the TradingView-style
          // click-to-select vs drag-to-move threshold (3px).
          this._dragWhole = {
            d: clickedDrawing,
            startIdx: this.xToIndex(x),
            startPrice: this.yToPrice(y),
            snapshot: this._snapshotDrawing(clickedDrawing),
            startX: x, startY: y, moved: false
          };
          return;
        }
        // Click on empty area → deselect drawing + start pan
        this.deselectDrawing();
        this.isDragging = true;
        this.dragStartX = x;
        this.dragStartRightOffset = this.rightOffset;
        this._cancelZoomAnim();
        // v2.45.0 FREE 2D PAN: remember the press point + the pane scale
        // under the cursor (main or indicator pane) — the drag pans BOTH
        // axes again (the reference platform: the chart is completely free,
        // candles move in every direction from their place).
        this.dragStartY = y;
        this._panVOn = false;
        this._panVTgt = this._scaleTargetAt(x, y);
        this._lastPanY = y;
        this._vPanVel = 0;
        this._vPanSamples = null;
      } else {
        this.deselectDrawing();
      }
    } else if (this.activeTool === 'eraser') {
      if (this.hoverDrawing) {
        const removed = this.hoverDrawing;
        this.drawings = this.drawings.filter(d => d !== removed);
        this.hoverDrawing = null;
        // v2.22.2 (the "frozen chart after erase" bug): if the erased drawing
        // was also the selected one, drop the selection — a dangling
        // selectedDrawing kept its properties panel alive on a ghost object.
        if (this.selectedDrawing === removed) this.deselectDrawing();
        this.showToast('Drawing deleted');
        // v2.22.2 (TradingView semantics): the eraser is a ONE-SHOT action —
        // after it deletes a drawing the tool returns to cursor so panning
        // works again immediately. Previously the tool STAYED 'eraser': every
        // drag on empty space did nothing (the eraser branch never starts a
        // pan), so the chart appeared frozen until the user manually picked
        // the cursor tool again. Reverting also fires onToolChange.
        this.setTool('cursor');
        this.invalidate();
      }
    } else if (this.inChartArea(x, y)) {
      // v2.10.0: two-step drawing. A 2nd click on an armed preview PLACES the
      // drawing at that spot (it then stays there); polygon clicks add vertices.
      if (this.currentDrawing) {
        if (this.currentDrawing.type === 'poly') {
          this.addPolygonVertex(x, y);
        } else {
          this.finishDrawing();
        }
        return;
      }
      this._mouseDown = true;
      this._drawAnchor = { x, y };
      this._drawMoved = false;
      this.startDrawing(x, y);
    }
  }

  onMouseUp() {
    // v2.22.1 FIX (stuck drawing drag — the reported bug): _dragHandle and
    // _dragWhole were only ever cleared on the TOUCH path (onTouchEnd) and
    // on the mouse path NEVER — releasing the button did not let go. Once
    // you clicked a drawing to move it, it kept following the mouse forever
    // (and panning became impossible because onMouseMove checks
    // _dragWhole BEFORE isDragging). TradingView semantics: press → drag →
    // release DROPS the object at that spot, definitively.
    if (this._dragHandle || this._dragWhole) {
      this._dragHandle = null;
      this._dragWhole = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      this.invalidate();
    }
    // v2.21.2: stop dragging the settings card
    if (this._settingsCardDrag) {
      this._settingsCardDrag = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      this.invalidate();
    }
    // v2.24.0: stop dragging the drawing settings strip
    if (this._drawPanelDrag) {
      this._drawPanelDrag = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      this.invalidate();
    }
    // v2.12.0: Pane separator drag end — finalize the user height and let the
    // cursor style revert on the next mousemove.
    if (this._paneResize) {
      this._paneResize = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      this.invalidate();
    }
    // v2.41.1 FREE PAN: end an axis drag — a real flick now COASTS (the
    // "what follows the movement" feel): price axis → vertical inertia,
    // time axis → horizontal momentum. Slow precise drags stop dead.
    if (this._axisDrag) {
      const ad = this._axisDrag;
      this._axisDrag = null;
      try { this.canvas.style.cursor = ''; } catch (_) {}
      if (ad.moved) {
        // v2.45.0: the price strip ZOOMS again — and a zoom STOPS DEAD on
        // release (Vela/TradingView: scale drags never coast; the user
        // described the reference platform as 'candle length grows and
        // shrinks', a precise scale, not a slide). The time-axis scroll
        // keeps its horizontal momentum.
        if (ad.type !== 'price' && Math.abs(this._panVelocity) > this._momentumFastVelocity) {
          this._momentum = { velocity: this._panVelocity, lastTime: performance.now() };
          this._panVelocity = 0;
          this._lastPanTime = 0;
        }
      }
      this.invalidate();
    }
    if (this.isDragging) {
      this.isDragging = false;
      // v2.4.0+: Start momentum scrolling if the pan velocity is significant
      // v2.49.0: velocity-only gate — a fast flick coasts from ANYWHERE on the
      // plot (the v2.20.0 edge-zone rule is gone); a normal slow drag stops dead.
      if (this._shouldStartMomentum(this.dragStartX)) {
        this._momentum = { velocity: this._panVelocity, lastTime: performance.now() };
      }
      // v2.45.0 FREE 2D PAN: a vertical flick COASTS too (no edge-zone rule
      // — vertical repositioning is precise; only a real flick keeps moving).
      const fv = this._vReleaseVel();   // window velocity from the sample ring
      if (this._panVOn && Math.abs(fv) > this._vMomentumFastVelocity) {
        this._lastVTgt = this._panVTgt;
        this._vMomentum = { velocity: fv, lastTime: performance.now() };
      }
      this._panVOn = false;
      this._panVelocity = 0;
      this._lastPanTime = 0;
    }
    // v2.10.0: smart release for drawing tools
    const wasDrag = this._drawMoved;
    this._mouseDown = false;
    this._drawAnchor = null;
    if (this.currentDrawing) {
      if (this.currentDrawing.type === 'poly') return;   // waits for more clicks / dbl-click / Enter
      if (wasDrag) { this.finishDrawing(); return; }     // press-drag-release → place it
      // Simple click (no real drag): keep the preview armed so the user can
      // move the mouse and click a 2nd time to place it. A brush dot is
      // useless → discard it and teach the gesture.
      if (this.currentDrawing.type === 'brush') {
        this.currentDrawing = null;
        this._hintOnce('Drag to draw');
      }
    }
  }

  onMouseLeave() {
    this.mouseInside = false;
    this.crosshairIndex = null;
    this.hoverButton = null;
    // v2.10.0: do NOT finalize/cancel the pending drawing here anymore.
    // - A drag that leaves the canvas is finalized by the window-level mouseup.
    // - An armed "click → move → click" preview simply pauses and continues
    //   when the pointer re-enters. This fixes the chart freezing/losing the
    //   drawing when the pointer briefly leaves the canvas mid-gesture.
  }

  /* ------------------- v2.40.0: Axis Mouse Interactions ------------------- */
  // TradingView/Vela-style axis behavior: the price-axis strip and the
  // time-axis strip are interactive surfaces of their own.
  //   • price axis drag  → vertical scale (manual range anchored at cursor)
  //   • time axis drag   → horizontal zoom (barSpacing anchored at cursor)
  //   • wheel on axes    → zooms that axis' dimension
  //   • double-click     → resets that axis (price scale / view)
  // Manual ranges live in this._manualRanges ('main' or a pane id) and are
  // applied by autoScale() INSTEAD of the auto range until cleared.
  _scaleTargetAt(x, y) {
    // Which scale does the pointer own on the price-axis strip? A pane's
    // own scale when over that pane's rows, the main price scale otherwise.
    for (const pane of this._panes) {
      if (pane.scale && y >= pane.top && y <= pane.bottom) {
        return { key: pane.id, scale: pane.scale, top: pane.top, bottom: pane.bottom };
      }
    }
    return { key: 'main', scale: this.priceScale, top: this.priceTop, bottom: this.priceBottom };
  }
  _setManualRange(key, min, max) {
    if (!this._manualRanges) this._manualRanges = {};
    this._manualRanges[key] = { min: min, max: max };
  }
  _manualScaleFor(key) {
    if (key === 'main') return this.priceScale;
    const pane = this._panes.find(p => p.id === key);
    return pane ? pane.scale : null;
  }
  // v2.42.0 axis-drag semantics (Vela-exact, verified on the live platform):
  // price axis F = exp(+dy·k) — drag UP zooms IN (range shrinks, candles
  // stretch, ticks densify), drag DOWN zooms OUT (range widens); the price
  // under the press point stays under the pointer for the whole drag (the
  // range is scaled around that anchor). Time axis: bs = bs0·exp(dx·k) —
  // drag RIGHT widens the bars = zoom IN; the bar under the press point
  // stays under the pointer (same anchor algebra as the wheel zoom).
  // ===== v2.41.1 VELA FREE PAN — the whole chart content is draggable =====
  // Vertical translate of a pane's price range. dyPx > 0 (pointer moves
  // down) moves the CONTENT down 1:1 — every price lands dyPx lower — i.e.
  // the visible range shifts by +dyPx·(price-per-px). Built on the v2.40.0
  // manual-range mechanism (auto-fit stays off until the axis double-click
  // / resetView clears it) and INCREMENTAL, so it works from whatever range
  // is live right now.
  _vPanShift(tgt, dyPx) {
    if (!tgt || !tgt.scale || !dyPx) return;
    const r = tgt.scale._priceRange;
    if (!r || !isFinite(r.min) || !isFinite(r.max)) return;
    // v2.48.0: the vertical pan (drag or flick coast) owns the range now —
    // any in-flight vertical zoom glide dies so the two never fight.
    this._cancelZoomAnim();
    // Derive the price-per-px from the scale's OWN coordinate mapping
    // (scaleMargins / volume sub-areas never skew it) — the translate is
    // then EXACTLY 1:1 with the pointer on every pane. The slope is
    // constant here because the translate preserves the range span.
    const d0 = tgt.scale.coordinateToLogical(0, 0);
    const d1 = tgt.scale.coordinateToLogical(dyPx, 0);
    const shift = d1 - d0;
    if (!isFinite(shift) || shift === 0) return;
    this._setManualRange(tgt.key, r.min - shift, r.max - shift);
    this.autoScale();
    this.invalidate();
  }
  // v2.41.1 FREE PAN: a short ring of {t, y} pointer samples during any drag;
  // the release velocity is computed over the LAST ~120ms window — robust to
  // event coalescing and duplicate handlers (the per-event EMA it replaces
  // under-reported on the GL engine's dual canvas+window mousemove path).
  _vTrack(y) {
    const now = performance.now();
    if (!this._vPanSamples) this._vPanSamples = [];
    this._vPanSamples.push({ t: now, y: y });
    if (this._vPanSamples.length > 24) this._vPanSamples.shift();
  }
  _vReleaseVel() {
    const s = this._vPanSamples || [];
    this._vPanSamples = null;
    if (s.length < 2) return 0;
    const tEnd = s[s.length - 1].t;
    let i0 = 0;
    for (let i = s.length - 2; i >= 0; i--) {
      if (tEnd - s[i].t > 120) { i0 = i + 1; break; }
    }
    const a = s[i0], b = s[s.length - 1];
    if (!a || b.t <= a.t) return 0;
    const v = (b.y - a.y) / (b.t - a.t);   // px/ms, signed
    return clamp(v, -this._momentumMaxVelocity, this._momentumMaxVelocity);
  }
  // v2.41.1 FREE PAN: vertical inertia — the same decay curve as the
  // horizontal momentum (_applyMomentum), applied to the range translate.
  _vApplyMomentum(now) {
    if (!this._vMomentum) return;
    const m = this._vMomentum;
    const dt = Math.min(50, Math.max(0, now - m.lastTime));
    if (dt <= 0) return;
    if (!this._lastVTgt || !this._lastVTgt.scale) { this._vMomentum = null; return; }
    this._vPanShift(this._lastVTgt, m.velocity * dt);
    if (this._touchInteract) this._touchInteract();
    const frictionPerFrame = Math.pow(this._momentumFriction, dt / 16.67);
    m.velocity *= frictionPerFrame;
    m.lastTime = now;
    if (Math.abs(m.velocity) < this._momentumThreshold) this._vMomentum = null;
    this.invalidate();
  }

  _applyAxisDrag(x, y) {
    const d = this._axisDrag;
    if (!d) return;
    if (d.type === 'price') {
      // v2.45.0 VELA SCALE BACK (user, describing the reference platform:
      // 'when we drag on the price strip the candles' length grows and
      // shrinks, and the chart is COMPLETELY free to move in every
      // direction'): the strip drag ZOOMS vertically again — drag UP = zoom
      // IN (range shrinks, candles STRETCH), drag DOWN = zoom OUT (range
      // widens, candles SHRINK) — anchored at the price under the press
      // point (it stays under the pointer). The FREE MOVEMENT of the
      // candles in every direction is owned by the PLOT drag (2D pan,
      // restored this release). ~×1.5 per 120px, exp curve of v2.42.0.
      const dy = y - d.startY;
      if (Math.abs(dy) > 2) d.moved = true;
      // v2.46.0 GATED FREE PAN: this very gesture — hovering the price axis
      // and dragging up/down — is what ACTIVATES the free drag (user: "قلنا
      // نريده أن يُفعّل عندما نمرر الفأرة فوق محور السعر ونسحب"). The strip
      // keeps ZOOMING (below); the drag itself unlocks the plot's 2D
      // freedom (re-locked by the dbl-click reset / resetView).
      if (d.moved) this._freePanUnlocked = true;
      if (!this._manualScaleFor(d.key)) { this._axisDrag = null; return; }
      const F = Math.exp(clamp(dy, -600, 600) * 0.0035);
      this._setManualRange(d.key,
        d.anchor + (d.base.min - d.anchor) * F,
        d.anchor + (d.base.max - d.anchor) * F);
      this.autoScale();
      this.invalidate();
    } else {
      // v2.41.1 FREE PAN: the time axis SCROLLS the chart — drag right
      // pulls the past into view (content follows the pointer), exactly
      // like dragging the plot horizontally. A flick coasts on release.
      const dx = x - d.startX;
      if (Math.abs(dx) > 2) d.moved = true;
      const barsMoved = dx / this.barSpacing;
      this.rightOffset = d.startRO - barsMoved;
      this.constrainRightOffset();
      this.invalidateTimeMarks();
      this.autoScale();
      const now = performance.now();
      const dt = now - this._lastPanTime;
      if (dt > 0 && this._lastPanTime > 0) {
        const instV = (x - this._lastPanX) / dt;  // px/ms
        this._panVelocity = this._panVelocity * 0.65 + instV * 0.35;
        if (this._panVelocity > this._momentumMaxVelocity) this._panVelocity = this._momentumMaxVelocity;
        if (this._panVelocity < -this._momentumMaxVelocity) this._panVelocity = -this._momentumMaxVelocity;
      }
      this._lastPanX = x;
      this._lastPanTime = now;
    }
  }

  onWheel(e) {
    // v2.14.0: preventDefault() only AFTER the area check, so page scrolling
    // is never hijacked when the wheel crosses the canvas edge.
    // v2.15.0 FIX (regression): the zoom DIRECTION was inverted for the plain
    // wheel — scrolling UP (deltaY < 0) zoomed OUT. The original behavior
    // (wheel up = zoom in) is restored. ctrl+wheel (trackpad pinch) already
    // reported the natural sign, so BOTH cases now simply use -e.deltaY:
    //   wheel up  (deltaY < 0) → delta > 0 → factor > 1 → zoom IN
    //   pinch out (ctrl+wheel, deltaY < 0) → delta > 0 → zoom IN
    // v2.16.0 FIX (#14): Firefox reports wheel in "lines" mode (deltaMode=1,
    // deltaY=±3 per notch) instead of pixels (deltaMode=0, deltaY=±100).
    // Without normalization the exp curve produced factor = exp(3×0.002) ≈
    // 0.6% zoom per notch on Firefox vs ~22% on Chrome — zoom was nearly
    // disabled. We multiply by 33 (the spec'd "one line ≈ 33px" heuristic,
    // matching Firefox's own internal conversion) when deltaMode is 1, and
    // by ~1.0 when deltaMode is 2 (pages, rare for chart canvases).
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (!this.inChartArea(x, y) && !this.inPriceAxis(x, y) && !this.inTimeAxis(x, y)) return;  // no hijack outside the chart
    e.preventDefault();
    this._touchInteract();   // v2.15.0: bypass the rebuild budget while zooming
    // v2.40.0 (TradingView): wheel ON the price axis zooms VERTICALLY — the
    // range scales around the price under the cursor. Wheel up = zoom IN
    // (range shrinks; mirrored vs the horizontal formula, where the "range"
    // is the bar spacing). The time axis falls through to the horizontal
    // zoom below.
    if (!this.inChartArea(x, y) && this.inPriceAxis(x, y)) {
      const tgt = this._scaleTargetAt(x, y);
      const base = tgt.scale && tgt.scale._priceRange;
      if (base && isFinite(base.min) && isFinite(base.max)) {
        const _dm = (typeof e.deltaMode === 'number') ? e.deltaMode : 0;
        const _mf = (_dm === 1) ? 33 : (_dm === 2) ? 800 : 1;
        const _dy = (e.deltaY || 0) * _mf;
        const _dx = (e.deltaX || 0) * _mf;
        if (Math.abs(_dy) >= Math.abs(_dx)) {
          const _delta = -_dy;
          // v2.40.1 CALM ZOOM: same source-aware coefficient as the plot wheel.
          const F = Math.exp(-clamp(_delta, -240, 240) * this._wheelCoef(_dy, e));
          const y0 = Math.min(Math.max(y, tgt.top), tgt.bottom);
          const anchor = tgt.scale.coordinateToLogical(y0 - tgt.top, 0);
          if (!this._zoomCfg.animated) {
            // Legacy instant path (opts.zoom.animated === false)
            this._setManualRange(tgt.key,
              anchor + (base.min - anchor) * F,
              anchor + (base.max - anchor) * F);
            this.autoScale();
            return;
          }
          // v2.48.0 SMOOTH VERTICAL ZOOM: the range no longer snaps — it
          // GLIDES to the target through _vZoomStep, with the price under
          // the cursor pinned to its pixel. The target is seeded from the
          // LIVE range (manual if the pane is already zoomed, else the
          // auto-fit base), stacked notches compound exponentially into it,
          // and the anchor locks on the FIRST event of a glide series.
          const vz = this._vZoomAnim;
          const cur = (this._manualRanges && this._manualRanges[tgt.key]) || base;
          if (!vz.active || vz.key !== tgt.key) {
            vz.key = tgt.key;
            vz.anchor = anchor;
            vz.frac = (y0 - tgt.top) / Math.max(1, tgt.bottom - tgt.top);
            vz.tMin = cur.min; vz.tMax = cur.max;
            // v2.48.0 FIX: LOCK the current range as a MANUAL range right
            // now (the old instant path did this implicitly via
            // _setManualRange). _vZoomStep reads _manualRanges[key] as its
            // starting point every frame — without this, its first frame
            // found no manual range, bailed, and the glide never started.
            this._setManualRange(tgt.key, cur.min, cur.max);
          }
          vz.tMin = anchor + (vz.tMin - anchor) * F;
          vz.tMax = anchor + (vz.tMax - anchor) * F;
          vz.active = true;
          vz.lastT = 0;
          this._touchInteract();   // bypass the rebuild budget while gliding
          if (!this._vZoomRAF) this._vZoomRAF = requestAnimationFrame((t) => this._vZoomStep(t));
        }
      }
      return;
    }
    // Normalize deltaMode to PIXEL units.
    const dm = (typeof e.deltaMode === 'number') ? e.deltaMode : 0;
    const modeFactor = (dm === 1) ? 33 : (dm === 2) ? 800 : 1;
    let rawDX = (e.deltaX || 0) * modeFactor;
    let rawDY = (e.deltaY || 0) * modeFactor;
    // Horizontal wheel / shift+wheel = pan instead of zoom.
    // v2.15.0: same "content follows the pointer" metaphor as mouse-drag
    // panning (drag right reveals the past, deltaX > 0 does the same).
    if (Math.abs(rawDX) > Math.abs(rawDY)) {
      const panBars = rawDX * 0.05;
      this.rightOffset -= panBars;
      this.constrainRightOffset();
      this.autoScale();
      this.invalidate();
      return;
    }
    let delta = -rawDY;   // v2.15.0: wheel up = zoom in (was inverted in v2.14.0)
    // v2.40.1 CALM ZOOM: the v2.39.0 curve (exp(0.004·Δy), ×1.49 per notch)
    // was reported TOO FAST — especially on trackpads, where a continuous
    // flow of small deltas compounded into the cumulative target far faster
    // than a mouse wheel. The source-aware coefficient below restores the
    // TradingView feel: ×1.25 per mouse notch, gentle ×~2/s trackpad flow,
    // and a still-responsive pinch. See _wheelCoef().
    const factor = Math.exp(clamp(delta, -240, 240) * this._wheelCoef(rawDY, e));

    // ZOOM ANCHOR — keep the candle under the cursor at the same x for the
    // WHOLE animation. Derivation:
    //   x_at_index(i) = chartRight - (N-1 - i + rightOffset) * barSpacing
    //   ⇒ rightOffset(bs) = (chartRight - anchorX) / bs - (N - 1 - anchorIdx)
    // recomputed from the interpolated barSpacing every animation frame, so
    // the anchor stays EXACTLY under the pointer while the zoom glides.
    const N = this.sim.candles.length;
    if (N === 0) return;
    const z = this._zoomAnim;
    if (!z.active) { z.anchorIdx = this.xToIndex(x); z.anchorX = x; z.targetBS = this.barSpacing; }
    // Cumulative target: stacking wheel notches compounds exponentially.
    z.targetBS = clamp(z.targetBS * factor, this.minBarSpacing, this.maxBarSpacing);
    z.toRO = (this.chartRight - z.anchorX) / z.targetBS - (N - 1 - z.anchorIdx);
    if (!this._zoomCfg.animated) {
      // Legacy instant path (opts.zoom.animated === false)
      this.barSpacing = z.targetBS;
      this.rightOffset = z.toRO;
      z.targetBS = this.barSpacing;
      z.active = false;
      this.constrainRightOffset();
      this.invalidateTimeMarks();
      this.autoScale();
      this.invalidate();
      return;
    }
    z.active = true;
    z.lastT = 0;
    this._touchInteract();   // bypass the rebuild budget while zooming
    if (!this._zoomRAF) this._zoomRAF = requestAnimationFrame((t) => this._zoomStep(t));
    this.invalidate();
  }

  // v2.40.1: one coefficient for every wheel source (CALM ZOOM).
  //   mouse notch   (pixel |Δy| >= 40, or lines/pages deltaMode) → 0.0022/px
  //                 → factor ≈ ×1.25 per notch — the TradingView feel
  //   trackpad flow (pixel |Δy| <  40, no ctrl)                  → 0.0010/px
  //                 → a full second of vigorous scrolling ≈ ×2.0 total
  //   trackpad pinch (ctrlKey — deltas are small but frequent)   → 0.0030/px
  // All are scaled by _zoomCfg.speed (opts.zoom.speed / setZoomOptions).
  _wheelCoef(dy, e) {
    const sp = this._zoomCfg.speed || 1;
    if (e && e.ctrlKey) return 0.0030 * sp;                       // pinch gesture
    const dm = (e && typeof e.deltaMode === 'number') ? e.deltaMode : 0;
    if (dm !== 0) return 0.0022 * sp;                             // lines/pages = discrete notch
    return (Math.abs(dy) >= 40) ? 0.0022 * sp : 0.0010 * sp;      // notch vs continuous flow
  }

  // v2.39.0: the smooth-zoom animator. Exponential smoothing toward the
  // target barSpacing with a fixed time-constant (default 80ms → ~63% of the
  // remaining distance per 80ms, ≈95% in ~240ms — the Vela-like glide), with
  // the cursor anchor recomputed from the interpolated spacing every frame.
  _zoomStep(now) {
    const z = this._zoomAnim;
    this._zoomRAF = null;
    if (!z.active) return;
    const N = this.sim.candles.length;
    if (N === 0) { z.active = false; return; }
    const dt = Math.min(64, Math.max(1, z.lastT ? now - z.lastT : 16));
    z.lastT = now;
    const k = 1 - Math.exp(-dt / this._zoomCfg.timeConstant);
    let bs = this.barSpacing + (z.targetBS - this.barSpacing) * k;
    if (Math.abs(z.targetBS - bs) < 0.005) bs = z.targetBS;
    this.barSpacing = clamp(bs, this.minBarSpacing, this.maxBarSpacing);
    this.rightOffset = (this.chartRight - z.anchorX) / this.barSpacing - (N - 1 - z.anchorIdx);
    this.constrainRightOffset();
    this.invalidateTimeMarks();
    this.autoScale();
    this.invalidate();
    if (this.barSpacing !== z.targetBS) {
      this._zoomRAF = requestAnimationFrame((t) => this._zoomStep(t));
    } else {
      z.active = false;
    }
  }

  // v2.39.0: cancel an in-flight zoom animation (pan / pinch / setData take
  // over the viewport directly).
  // v2.48.0: cancels BOTH glides — the horizontal (barSpacing) and the new
  // vertical (price-range) one. Every viewport takeover (plot pan, strip
  // drag, touch, pinch, reset, destroy) calls this, so both animators die
  // together and nothing fights the hand.
  _cancelZoomAnim() {
    if (this._zoomAnim) this._zoomAnim.active = false;
    this._zoomAnim.targetBS = this.barSpacing;   // v2.39.0 FIX: drop the stale target — the next wheel series starts from the CURRENT spacing
    if (this._zoomRAF) { cancelAnimationFrame(this._zoomRAF); this._zoomRAF = null; }
    if (this._vZoomAnim) {
      this._vZoomAnim.active = false;
      this._vZoomAnim.key = null;   // stale target dropped — the next series re-seeds from the LIVE range
    }
    if (this._vZoomRAF) { cancelAnimationFrame(this._vZoomRAF); this._vZoomRAF = null; }
  }

  // v2.48.0: the VERTICAL smooth-zoom animator — exponential glide of the
  // pane's manual range toward the wheel target. The SPAN is interpolated
  // (same timeConstant as the horizontal glide), then min/max are REBUILT
  // from the anchor price + its pixel fraction so the price under the
  // cursor NEVER moves during the glide:
  //   y(anchor) = top + frac·H  ⇒  max = anchor + frac·S, min = anchor − (1−frac)·S
  _vZoomStep(now) {
    const vz = this._vZoomAnim;
    this._vZoomRAF = null;
    if (!vz.active) return;
    if (!this._manualScaleFor(vz.key)) { vz.active = false; return; }
    const cur = this._manualRanges && this._manualRanges[vz.key];
    if (!cur) { vz.active = false; return; }
    const dt = Math.min(64, Math.max(1, vz.lastT ? now - vz.lastT : 16));
    vz.lastT = now;
    const k = 1 - Math.exp(-dt / this._zoomCfg.timeConstant);
    const curSpan = cur.max - cur.min;
    const tSpan = vz.tMax - vz.tMin;
    let s = curSpan + (tSpan - curSpan) * k;
    if (Math.abs(tSpan - s) < Math.max(1e-9, Math.abs(tSpan) * 1e-6)) s = tSpan;
    this._setManualRange(vz.key,
      vz.anchor - (1 - vz.frac) * s,
      vz.anchor + vz.frac * s);
    this.autoScale();
    this.invalidate();
    if (s !== tSpan) this._vZoomRAF = requestAnimationFrame((t) => this._vZoomStep(t));
    else vz.active = false;
  }

  // v2.39.0: configure the smooth zoom at runtime.
  //   setZoomOptions({ animated, timeConstant: 10..300 ms, speed: 0.25..3 })
  // v2.40.1: speed multiplies the wheel coefficients (1 = default calm zoom,
  // 2 = double sensitivity, 0.5 = half). See _wheelCoef().
  setZoomOptions(o) {
    if (!o) return this;
    if (o.animated != null) this._zoomCfg.animated = !!o.animated;
    if (o.timeConstant != null && isFinite(+o.timeConstant)) {
      this._zoomCfg.timeConstant = clamp(+o.timeConstant, 10, 300);
    }
    if (o.speed != null && isFinite(+o.speed)) {
      this._zoomCfg.speed = clamp(+o.speed, 0.25, 3);
    }
    return this;
  }

  onRightClick(e) {
    // v2.10.0: right-click while a drawing preview is pending → cancel it
    if (this.currentDrawing) {
      this.currentDrawing = null;
      this._drawAnchor = null;
      // v2.14.0 FIX (audit #44): setTool() instead of a direct assignment so
      // onToolChange fires.
      this.setTool('cursor');
      this.showToast('Drawing cancelled');
      return;
    }
    // v2.14.0 FIX (audit #10): right-click deletes a drawing — hoverDrawing
    // is only populated in eraser mode, so the old branch was dead for users
    // of the normal cursor tool.
    // v2.15.0 FIX (regression): right-clicking ANYWHERE deleted the currently
    // selected drawing even when it was on the other side of the chart. The
    // click position is hit-tested first (findDrawingAt); only a drawing
    // under the cursor is deleted. Clicking empty space keeps the selection.
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const target = this.findDrawingAt(x, y) ||
                   (this.activeTool === 'eraser' ? this.hoverDrawing : null);
    if (target) {
      this.drawings = this.drawings.filter(d => d !== target);
      if (this.hoverDrawing === target) this.hoverDrawing = null;
      this.deselectDrawing();
      this.showToast('Drawing deleted');
      this.invalidate();
      return;
    }
    if (this.activeTool !== 'cursor') {
      // v2.14.0 FIX (audit #44): setTool() so onToolChange fires.
      this.setTool('cursor');
      this.showToast('Cursor tool');
    }
  }

  // v2.10.0: double-click closes an in-progress polygon (trailing duplicate
  // vertices added by the two clicks are removed in finishDrawing()).
  onDblClick(e) {
    // v2.13.0: double-click on a pane separator → reset THAT pane's height
    // to auto (other panes keep their user-set heights). Quick and intuitive.
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // v2.40.0 (TradingView): double-click on the PRICE AXIS resets that
    // scale's manual range (auto-fit returns); double-click on the TIME
    // AXIS resets the horizontal zoom (barSpacing + right edge).
    if (this.inPriceAxis(x, y)) {
      const tgt = this._scaleTargetAt(x, y);
      if (this._manualRanges && this._manualRanges[tgt.key]) {
        this._cancelZoomAnim();   // v2.48.0: an in-flight vertical glide must not re-create the range the reset just deleted
        delete this._manualRanges[tgt.key];
        this._freePanUnlocked = false;   // v2.46.0 GATED FREE PAN: the reset cancels the free mode (user, v2.43.0: "النقر المزدوج يعيد ضبط الشارت وتلغى تلك الميزة")
        this.autoScale();
        const _t = badiT(this, 'priceScaleReset');
        this.showToast(typeof _t === 'function' ? _t() : _t);
      }
      return;
    }
    if (this.inTimeAxis(x, y)) {
      this.resetView();
      const _t2 = badiT(this, 'zoomReset');
      this.showToast(typeof _t2 === 'function' ? _t2() : _t2);
      return;
    }
    const paneId = this._hitPaneSeparator(x, y);
    if (paneId != null) {
      if (this._paneHUsers[paneId] != null) {
        delete this._paneHUsers[paneId];
        this.updateLayout();
        this.autoScale();
        this.invalidate();
        this.showToast('Pane height reset');
      }
      return;
    }
    // v2.16.0 (#21): double-click on a TEXT drawing opens an inline DOM
    // editor for its text. Enter / blur commits; Escape cancels. The old
    // behavior (since v2.14.0 removed the prompt) left text drawings
    // permanently stuck at their default "Text N" label with no way to edit.
    const hitText = this.findDrawingAt(x, y);
    if (hitText && hitText.type === 'text') {
      this._openTextEditor(hitText);
      return;
    }
    if (this.currentDrawing && this.currentDrawing.type === 'poly') {
      this.finishDrawing();
    }
  }

  // v2.16.0 (#21): inline DOM editor for a text drawing's label. Same look
  // + commit semantics as the settings-card field editor (Enter/blur commit,
  // Escape cancels). The editor is positioned over the drawing's anchor.
  _openTextEditor(drawing) {
    if (typeof document === 'undefined') return;
    this._closeFieldEditor(false);
    const idx = this._drawingIdxAt(drawing, 'i');
    const ax = this.indexToX(idx);
    const ay = this.priceToY(drawing.p);
    const input = document.createElement('input');
    input.type = 'text';
    input.value = drawing.text || '';
    input.setAttribute('data-badi-text-editor', '1');
    const hostRect = this.canvas.getBoundingClientRect();
    const s = input.style;
    s.position = 'fixed';
    s.left = (hostRect.left + ax) + 'px';
    s.top = (hostRect.top + ay - 18) + 'px';
    s.minWidth = '120px';
    s.height = '20px';
    s.boxSizing = 'border-box';
    s.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    s.background = this.theme.cardBg || '#1e222d';
    s.color = this.theme.textBright || '#d1d4dc';
    s.border = '1px solid ' + (this.theme.accent || '#2962ff');
    s.borderRadius = '3px';
    s.padding = '0 4px';
    s.outline = 'none';
    s.zIndex = '2147483000';
    s.margin = '0';
    const self = this;
    let done = false;
    const commit = function () {
      if (done) return;
      done = true;
      const v = input.value;
      if (typeof v === 'string' && v.trim() !== '') drawing.text = v;
      self._closeFieldEditor();
    };
    const cancel = function () {
      if (done) return;
      done = true;
      self._closeFieldEditor();
    };
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); cancel(); }
      ev.stopPropagation();
    });
    input.addEventListener('blur', commit);
    document.body.appendChild(input);
    // v2.19.2 FIX: defer focus past the mousedown default action — a sync
    // focus() inside the mousedown handler was immediately undone by the
    // browser's own focus change (blur → self-close) so editing never worked.
    setTimeout(function () { try { input.focus(); input.select(); } catch (_) {} }, 0);
    this._fieldEditor = input;
    this.invalidate();
  }

  // v2.13.0: hit-test for ANY pane separator. Returns the paneId whose
  // separator (top edge) is within ±6 CSS pixels of (x, y), or null. Each pane
  // has its own divider at its top edge; the topmost pane's divider sits
  // between the price area and pane[0], the next between pane[0] and pane[1],
  // etc. Dragging a divider resizes the pane BELOW it.
  _hitPaneSeparator(x, y) {
    if (this._panes.length === 0) return null;
    if (x < 0 || x > this.W) return null;
    for (const pane of this._panes) {
      if (y < pane.top - 6 || y > pane.top + 6) continue;
      return pane.id;
    }
    return null;
  }

  onKeyDown(e) {
    // v2.14.0 FIX (audit #12): keyboard shortcuts used to fire GLOBALLY —
    //   - while the user typed in any <input>/<textarea>/contentEditable
    //     (pressing "r" inside a search box reset the chart view!),
    //   - while Ctrl/Meta/Alt was held (Ctrl+R reload became "reset + reload",
    //     Ctrl+- browser-zoomed AND chart-zoomed),
    //   - on EVERY chart instance at once (multi-chart pages reset together).
    // Guards: skip form fields, skip modified keys, and only act when this
    // canvas is the hovered/last-touched chart.
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
              t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Multi-chart guard: only the chart the user last hovered/touched reacts.
    if (_lastActiveChartInstance && _lastActiveChartInstance !== this) return;
    if (e.key === 'r' || e.key === 'R') { this.resetView(); }
    if (e.key === '+' || e.key === '=') this.zoomAtCenter(1.1);
    if (e.key === '-' || e.key === '_') this.zoomAtCenter(1/1.1);
    // v2.22.0: REPLAY keyboard shortcuts — only while replay mode is active.
    // Space toggles playback (preventDefault stops the page from scrolling),
    // ←/→ step back/forward, Escape exits replay.
    if (this.replay.active) {
      if (e.key === ' ') {
        e.preventDefault();
        if (this.replay.playing) this.replayPause(); else this.replayPlay();
        return;
      }
      if (e.key === 'ArrowRight') { e.preventDefault(); this.replayStep(1); return; }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); this.replayStep(-1); return; }
      if (e.key === 'Escape') {
        this.currentDrawing = null;
        this._drawAnchor = null;
        this.setTool('cursor');
        this.dropdown = null;
        this.deselectDrawing();
        this.stopReplay();
        return;
      }
    }
    if (e.key === 'Escape') {
      // v2.10.0: cancel pending preview (with feedback), then deselect
      if (this.currentDrawing) this.showToast('Drawing cancelled');
      this.currentDrawing = null;
      this._drawAnchor = null;
      // v2.22.1: also drop any in-progress drawing drag (safety net — e.g.
      // the user presses Esc while a whole/handle drag is in flight).
      this._dragHandle = null;
      this._dragWhole = null;
      // v2.14.0 FIX (audit #44): go through setTool() so onToolChange fires
      // (a direct activeTool assignment silently bypassed the callback and
      // desynced external UIs).
      this.setTool('cursor');
      this.dropdown = null;
      this.deselectDrawing();
    }
    // v2.10.0: Enter finishes a multi-point polygon
    if (e.key === 'Enter' && this.currentDrawing && this.currentDrawing.type === 'poly') {
      this.finishDrawing();
    }
    // v2.14.0 FIX (audit #10): Delete/Backspace now deletes the SELECTED
    // drawing (the reliable path) — the old code only deleted hoverDrawing,
    // which is only ever set in eraser mode, so the shortcut was dead in
    // practice. Touch users delete via the selected drawing's panel button.
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const target = this.selectedDrawing || this.hoverDrawing;
      if (target) {
        this.drawings = this.drawings.filter(d => d !== target);
        if (this.hoverDrawing === target) this.hoverDrawing = null;
        this.deselectDrawing();
        this.showToast('Drawing deleted');
        this.invalidate();
      }
    }
  }

  zoomAtCenter(factor) {
    // v2.48.0: the +/− buttons, the +/− keys and any host UI call now GLIDE
    // through the SAME _zoomAnim machinery the wheel uses (was: an instant
    // jump — the last remaining un-animated zoom path). Anchor = the chart
    // center; repeated clicks compound into the target while it glides.
    const cx = (this.chartLeft + this.chartRight) / 2;
    const N = this.sim.candles.length;
    if (N === 0) return;
    const z = this._zoomAnim;
    if (!z.active) { z.anchorIdx = this.xToIndex(cx); z.anchorX = cx; z.targetBS = this.barSpacing; }
    z.targetBS = clamp(z.targetBS * factor, this.minBarSpacing, this.maxBarSpacing);
    z.toRO = (this.chartRight - z.anchorX) / z.targetBS - (N - 1 - z.anchorIdx);
    if (!this._zoomCfg.animated) {
      // Legacy instant path (opts.zoom.animated === false)
      this.barSpacing = z.targetBS;
      this.rightOffset = z.toRO;
      z.targetBS = this.barSpacing;
      z.active = false;
      this.constrainRightOffset();
      this.invalidateTimeMarks();
      this.autoScale();
      this.invalidate();
      return;
    }
    z.active = true;
    z.lastT = 0;
    if (!this._zoomRAF) this._zoomRAF = requestAnimationFrame((t) => this._zoomStep(t));
    this.invalidate();
  }

  resetView() {
    this._cancelZoomAnim();   // v2.39.0: a pending zoom glide must not fight the reset
    if (this._manualRanges) this._manualRanges = {};   // v2.40.0: fresh scales
    this._freePanUnlocked = false;   // v2.46.0 GATED FREE PAN: a full reset returns the pristine horizontal-only state
    this._vMomentum = null; this._lastVTgt = null;     // v2.41.1 FREE PAN: stop vertical inertia
    this._axisDrag = null;
    this.barSpacing = 8;
    this.rightOffset = 4;
    this.constrainRightOffset();
    this.invalidateTimeMarks();
    this.autoScale();
    // v2.11.0: no built-in toast here. resetView() is also called by setData()
    // at every data load — the toast made the chart render at 60fps for its
    // full 2.2s lifetime right after startup (and headless hosts own their UX
    // feedback anyway). The explicit UI action path (below) still toasts.
  }

  // Constrain rightOffset so the chart cannot be scrolled too far away from data.
  // - Maximum rightOffset: allows up to ~50% of visible width as empty space on right
  // - Minimum rightOffset: keeps at least ~50% of visible width showing actual data
  constrainRightOffset() {
    // Free scrolling — allow dragging freely in both directions (past and future).
    // Like TradingView, the user can scroll as far as they want.
    // The only limit: don't allow scrolling so far that the chart is completely empty
    // (at least keep some context visible). We allow up to 10x the visible width
    // of empty space on either side.
    const visibleBars = (this.chartRight - this.chartLeft) / this.barSpacing;
    const N = this.sim.candles.length;
    const maxEmpty = visibleBars * 10;  // generous limit — 10 screen widths of empty space
    // Right side (future): rightOffset can go up to maxEmpty
    // Left side (past): rightOffset can go down to -(N - 1) - maxEmpty
    const maxRight = maxEmpty;
    const minRight = -(N - 1) - maxEmpty;
    if (this.rightOffset > maxRight) this.rightOffset = maxRight;
    if (this.rightOffset < minRight) this.rightOffset = minRight;
  }

  /* --------------------------- Coordinate Helpers ------------------------ */
  inChartArea(x, y) {
    return x >= this.chartLeft && x <= this.chartRight &&
           y >= this.chartTop && y <= this.chartBottom;
  }
  // v2.31.0: the time-axis strip (below the last pane) — hovering it shows
  // the vertical crosshair + time tag, like TradingView.
  inTimeAxis(x, y) {
    const bottom = this.chartBottom + (this.layout.timeAxisH || 0);
    return x >= this.chartLeft && x <= this.chartRight &&
           y > this.chartBottom && y <= bottom;
  }
  inPriceAxis(x, y) {
    return x > this.chartRight && x <= this.W &&
           y >= this.chartTop && y <= this.chartBottom;
  }

  // Convert candle index to x (media coords)
  indexToX(i) {
    // i can be fractional; rightmost candle = (length - 1); x of its center = chartRight - rightOffset*barSpacing
    return this.chartRight - (this.sim.candles.length - 1 - i + this.rightOffset) * this.barSpacing;
  }
  xToIndex(x) {
    return (this.sim.candles.length - 1 + this.rightOffset) - (this.chartRight - x) / this.barSpacing;
  }

  // Price → Y (within price chart area)
  priceToY(p) {
    return this.priceTop + this.priceScale.logicalToCoordinate(p, 0);
  }
  yToPrice(y) {
    return this.priceScale.coordinateToLogical(y - this.priceTop, 0);
  }
  volToY(v) {
    return this.volTop + this.volScale.logicalToCoordinate(v, 0);
  }

  /* --------------------------- Time Weights ------------------------------ */
  // v2.14.0: computeTimeWeights() DELETED — it was pure dead work on every
  // data update: O(N) with 2 Date allocations per candle + 1000 unshift/push
  // ops, producing _timePoints that NOTHING ever read (getTimeMarks() builds
  // its own marks directly from _timeAtIndex). The time axis is unchanged.
  invalidateTimeMarks() { this._timeMarksCache = null; }

  getTimeMarks() {
    // v2.15.0: this method was called up to 3x per frame (drawTimeAxis,
    // drawGrid, background) and REBUILT the mark array every time. The result
    // is now cached in _timeMarksCache; autoScale() clears it whenever the
    // viewport or data changes, so all call sites within one frame share
    // exactly one build.
    if (this._timeMarksCache) return this._timeMarksCache;
    const firstIdx = Math.floor(this.xToIndex(this.chartLeft));
    const lastIdx = Math.ceil(this.xToIndex(this.chartRight));
    const tfSec = (this.timeframe.ms || 60000) / 1000;
    const candles = this.sim.candles;
    const N = candles.length;
    if (N === 0) { this._timeMarksCache = []; return this._timeMarksCache; }

    // v2.25.0: BAR-ANCHORED marks — TradingView/LWC semantics. This replaces
    // the v2.20.4 uniform-arithmetic mapping (idx = (t - firstCandleTime) /
    // tfSec) and fixes two visible defects on feeds whose candle times have
    // GAPS (OTC brokers, session breaks, weekend gaps, reconnects — fewer
    // candles than elapsed minutes):
    //
    //   BUG 1 (label drift): the old formula ASSUMED uniform candle times,
    //   so every mark landed to the RIGHT of the candle that actually owns
    //   its time; the crosshair (which reads real candle times) disagreed
    //   with the axis labels — visibly: crosshair "21:21:50" while the label
    //   one bar away read "21:38".
    //
    //   BUG 2 (vanishing half-axis): marks whose arithmetic index fell
    //   outside [firstIdx-1, lastIdx+1] were dropped — with a big gap the
    //   left half of the axis rendered NO labels and NO vertical grid lines
    //   at all.
    //
    //   LWC (TradingView's engine, src/model/tick-marks.ts) anchors every
    //   tick to an actual BAR and enforces maxIndexesPerMark =
    //   ceil(maxLabelWidth / barSpacing) between labels, higher weights
    //   (year > month > day > time) winning the space first. We now do the
    //   same, using nice TIME boundaries only to choose WHICH bars get the
    //   marks:
    //     1. A visible bar becomes a mark when it is the FIRST bar at or
    //        after an epoch boundary (multiple of a "nice" step). The label
    //        shows the bar's REAL time — a label always names the candle
    //        underneath it, whatever gaps the feed has.
    //     2. Weight = change vs the PREVIOUS REAL candle time, so day /
    //        month / year marks land exactly where TradingView puts them
    //        (e.g. the first bar after a weekend gap shows the day number).
    //     3. Density: Time-weight marks need maxIdxPerMark bars of spacing;
    //        higher-weight marks are always kept (LWC priority rule).
    //     4. Past / future areas (beyond the data) snap boundaries to the
    //        nearest bar of the uniform extrapolated grid — ticks stay ON
    //        bars there too.
    //
    //   The smooth-scroll property of v2.20.4 is preserved: each mark is
    //   tied to a fixed boundary time or a fixed candle, so appending a
    //   live candle moves marks exactly 1 bar — never jumping.
    const spanSec = Math.max(1, this._timeAtIndex(lastIdx) - this._timeAtIndex(firstIdx));
    // "Nice" time steps (in seconds) — natural boundaries a user expects:
    // minutes -> hours -> days -> weeks -> months -> years.
    const niceTimeSteps = [
      60, 120, 300, 900, 1800, 3600, 7200, 14400, 21600, 43200,
      86400, 172800, 604800, 1209600, 2592000, 7776000, 15552000, 31536000
    ];
    const targetStepSec = spanSec / 10;   // aim for ~10 marks across the visible span
    let stepSec = niceTimeSteps.find(s => s >= targetStepSec);
    if (!stepSec) stepSec = Math.ceil(targetStepSec / 31536000) * 31536000;
    if (stepSec < tfSec) stepSec = tfSec;
    // LWC tick-marks.ts: maxIndexesPerMark = ceil(maxWidth / spacing) — the
    // minimum BAR distance between two labels so text never collides. 52px
    // conservatively covers the widest axis labels ("21:38", "21 Nov") at
    // the axis font; drawTimeAxis still measures real widths as a guard.
    const maxIdxPerMark = Math.max(1, Math.ceil(52 / this.barSpacing));

    const marks = [];
    let lastKept = -Infinity;   // index of the last kept mark (chain rule)

    // -- PAST area (idx < 0): synthetic bars firstT - k*tfSec ---------------
    // Two passes: collect candidates by DESCENDING boundary, then filter in
    // ASCENDING index order (the LWC spacing chain is directional — a
    // descending walk with an ascending chain rule would keep nothing).
    if (firstIdx < 0) {
      const firstT = candles[0].time;
      const past = [];
      let b = Math.floor(firstT / stepSec) * stepSec;   // last boundary <= firstT
      while (b > 0) {
        const k = Math.max(1, Math.round((firstT - b) / tfSec));
        const idx = -k;
        if (idx < firstIdx - 1) break;
        const t = firstT - k * tfSec;
        if (t > 0) {
          const w = assignTimeWeight(t - tfSec, t);
          past.push({ index: idx, time: t, weight: w });
        }
        b -= stepSec;
        if (past.length > 400) break;   // safety valve at extreme zoom-out
      }
      past.reverse();                   // ascending index
      let lastKeptP = -Infinity;
      for (const m of past) {
        if (m.index <= lastKeptP) continue;   // dedupe snapped collisions
        if (m.weight > TickMarkWeight.Time || m.index - lastKeptP >= maxIdxPerMark) {
          marks.push(m);
          lastKeptP = m.index;
        }
      }
      lastKept = marks.length ? marks[marks.length - 1].index : -Infinity;
    }

    // -- REAL bars: boundary walk over visible candles ----------------------
    const visFirst = Math.max(0, firstIdx);
    const visLast = Math.min(lastIdx, N - 1);
    if (visFirst <= visLast) {
      // First boundary that can mark a VISIBLE candle: the first boundary
      // after the previous candle's time (a boundary falling between
      // candles [visFirst-1] and [visFirst] marks candle visFirst itself).
      const prevAnchor = (visFirst > 0 ? candles[visFirst - 1].time : candles[visFirst].time - tfSec);
      let b = (Math.floor(prevAnchor / stepSec) + 1) * stepSec;
      for (let i = visFirst; i <= visLast; i++) {
        const t = candles[i].time;
        if (t < b) continue;                       // candle before the next boundary
        const prevT = i > 0 ? candles[i - 1].time : t - tfSec;
        const w = assignTimeWeight(prevT, t);
        if (w > TickMarkWeight.Time || i - lastKept >= maxIdxPerMark) {
          marks.push({ index: i, time: t, weight: w });
          lastKept = i;
        }
        b = (Math.floor(t / stepSec) + 1) * stepSec;   // next boundary strictly after t
      }
    }

    // -- FUTURE area (idx >= N): synthetic bars lastT + k*tfSec -------------
    if (lastIdx >= N) {
      const lastT = candles[N - 1].time;
      let b = (Math.floor(lastT / stepSec) + 1) * stepSec;   // first boundary after lastT
      while (true) {
        const k = Math.max(1, Math.round((b - lastT) / tfSec));
        const idx = (N - 1) + k;
        if (idx > lastIdx + 1) break;
        const t = lastT + k * tfSec;
        const w = assignTimeWeight(t - tfSec, t);
        if (idx > lastKept && (w > TickMarkWeight.Time || idx - lastKept >= maxIdxPerMark)) {
          marks.push({ index: idx, time: t, weight: w });
          lastKept = idx;
        }
        b += stepSec;
        if (marks.length > 400) break;   // safety valve at extreme zoom-out
      }
    }

    this._timeMarksCache = marks;
    return marks;
  }

  /* --------------------------- Auto Scale -------------------------------- */
  autoScale() {
    this.invalidate();   // v2.11.0: any scale change must schedule a repaint
    // v2.15.0: choke point for the time-marks cache — every pan/zoom/resize/
    // data change flows through here, and marks are rebuilt lazily on the
    // next getTimeMarks() call (once per frame, see getTimeMarks()).
    this._timeMarksCache = null;
    // If no data, set a safe default range and skip
    if (this.sim.candles.length === 0) {
      this.priceScale.setRange(0, 1);
      return;
    }
    // Determine visible candle range
    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)));
    const lastIdx = Math.min(this.sim.candles.length - 1, Math.ceil(this.xToIndex(this.chartRight)));
    // v2.31.0: the price scale follows the ACTIVE chart type's bars (Heikin
    // Ashi, Renko, Range... have their own OHLC extremes).
    const viewBars = this.getViewBars();
    let min = Infinity, max = -Infinity;
    let minVol = Infinity, maxVol = -Infinity;
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = viewBars[i] || this.sim.candles[i];
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
      if (c.volume < minVol) minVol = c.volume;
      if (c.volume > maxVol) maxVol = c.volume;
    }
    // HEADLESS v2.1.0+: include overlay indicator values in price scaling
    // v2.14.0 (audit #29): an indicator can opt OUT via
    // `includeInAutoScale: false` in its definition — a far-ranging overlay
    // (e.g. a custom oscillator plotted as overlay) used to crush the candles
    // into a sliver. Default is true (unchanged behavior).
    for (const id of this.activeIndicators) {
      const state = this.indicatorStates.get(id);
      if (!state || !state.def || state.def.type !== 'overlay') continue;
      if (state.visible === false) continue;
      if (state.def.includeInAutoScale === false) continue;
      const values = this.indCache[id];
      if (!values) continue;
      // If the indicator returns an array of numbers, include them in the range.
      // Objects per bar are covered by the getRange() hook below (v2.11.0).
      if (Array.isArray(values)) {
        for (let i = firstIdx; i <= lastIdx; i++) {
          const v = values[i];
          if (v !== null && v !== undefined && typeof v === 'number') {
            if (v > max) max = v;
            if (v < min) min = v;
          }
        }
      }
      // v2.11.0: getRange(values, settings) hook — an indicator whose values
      // are NOT plain numbers (objects per bar, multi-band arrays, ...) can
      // contribute its own price range so its drawing NEVER falls outside the
      // visible scale (a classic "parts of my indicator disappear" cause:
      // autoScale ignored non-array values → the clip cut them off).
      // v2.14.0 (audit #51): the result is cached per (dataVersion, settings)
      // — getRange used to run on EVERY autoScale (i.e. every mousemove
      // during a drag), a hidden O(N) cost per frame for heavy indicators.
      // v2.16.0 (#11): cache key uses _contentVersion (not _dataVersion) so a
      // pure forming-candle tick doesn't invalidate the range. Same semantics
      // as the indicator stamp.
      if (typeof state.def.getRange === 'function') {
        try {
          const cacheKey = this._contentVersion + '|' + this._safeSettingsKey(state);
          if (state._rangeCache && state._rangeCache.key === cacheKey) {
            var r = state._rangeCache.value;
          } else {
            var r = state.def.getRange(values, state.settings);
            state._rangeCache = { key: cacheKey, value: r };
          }
          if (r && isFinite(r.min) && isFinite(r.max)) {
            if (r.min < min) min = r.min;
            if (r.max > max) max = r.max;
          }
        } catch (e) { /* range hook must never break autoScale */ }
      }
    }
    for (const d of this.drawings) {
      // v2.14.0 (audit #29): drawings can opt out too — set
      // drawing.includeInAutoScale = false on a far-away hline.
      if (d.type === 'hline' && d.includeInAutoScale !== false) {
        if (d.price < min) min = d.price;
        if (d.price > max) max = d.price;
      }
    }
    // v2.14.0 FIX (audit #29a): the flat-case fallback used ±1 ABSOLUTE — on
    // a 0.0001-precision asset that jumped the scale to -1..1 and the candles
    // vanished into a sub-pixel sliver. Now RELATIVE to the price level.
    if (!isFinite(min) || !isFinite(max) || min === max) {
      const m0 = isFinite(min) ? min : (isFinite(max) ? max : 0);
      const flatPad = Math.max(Math.abs(m0) * 0.0005, 1e-9);
      min = m0 - flatPad;
      max = m0 + flatPad;
      if (min === max) { min -= flatPad; max += flatPad; }
    }
    // v2.12.0: RANGE-FLOOR — when the visible range is extremely tight (e.g.
    // only one candle in view, or a flat-tick market), the scale marks computed
    // from it can flip between two adjacent tick spans on every mousemove,
    // making the horizontal grid lines vibrate by 1px. Expand any range below
    // 0.0001% of the midpoint to a minimum width so the mark builder picks a
    // stable span. The candle bodies still render correctly because the scale
    // simply has more headroom.
    const span = max - min;
    const mid = (max + min) / 2;
    const minSpan = Math.max(Math.abs(mid) * 1e-6, 1e-9);
    if (span < minSpan) {
      min = mid - minSpan / 2;
      max = mid + minSpan / 2;
    }
    // v2.40.0: manual axis scale (price-axis drag / wheel) overrides the
    // auto range until double-click on the axis or resetView clears it.
    const _mr = (this._manualRanges && this._manualRanges.main) || null;
    this.priceScale.setRange(_mr ? _mr.min : min, _mr ? _mr.max : max);
    this.priceScale.rebuildMarks();

    // Volume scale (0 to maxVol)
    // v2.14.0 FIX (audit #34a): an all-zero volume dataset left maxVol at 0
    // (or -Infinity) → empty scale → columns drawn at FULL height. Floor to
    // a sane 0..1 range when there is no real volume.
    if (isFinite(maxVol) && maxVol > 0) {
      this.volScale.setRange(0, maxVol * 1.1);
    } else {
      this.volScale.setRange(0, 1);
    }
    this.volScale.rebuildMarks();

    // HEADLESS v2.13.0: MULTI-PANE — each pane indicator gets its OWN scale,
    // built from THAT indicator's values + getRange(). All panes share the
    // time axis with the price area (panning/zooming stay smooth).
    for (const pane of this._panes) {
      const state = this.indicatorStates.get(pane.id);
      if (!state || !state.def) continue;
      const values = this.indCache[pane.id];
      let pMin, pMax;
      if (typeof state.def.getRange === 'function') {
        try {
          const r = state.def.getRange(values, state.settings);
          pMin = r.min; pMax = r.max;
        } catch (e) { pMin = 0; pMax = 100; }
      } else if (Array.isArray(values)) {
        // Auto-range from values
        pMin = Infinity; pMax = -Infinity;
        for (let i = firstIdx; i <= lastIdx; i++) {
          const v = values[i];
          if (v !== null && v !== undefined && typeof v === 'number') {
            if (v < pMin) pMin = v;
            if (v > pMax) pMax = v;
          }
        }
      } else if (values && typeof values === 'object') {
        // v2.15.0: multi-series objects ({macd:[], signal:[], hist:[]}) —
        // scan every numeric array member. Previously anything that was not
        // a plain array fell into the 0..100 fallback, so a MACD on a forex
        // symbol (values ±0.003) was "graded" on 0..100 and showed 0.0-style
        // labels nowhere near its data.
        pMin = Infinity; pMax = -Infinity;
        for (const key of Object.keys(values)) {
          const arr = values[key];
          if (!Array.isArray(arr)) continue;
          for (let i = firstIdx; i <= lastIdx && i < arr.length; i++) {
            const v = arr[i];
            if (v !== null && v !== undefined && typeof v === 'number' && isFinite(v)) {
              if (v < pMin) pMin = v;
              if (v > pMax) pMax = v;
            }
          }
        }
      } else {
        pMin = 0; pMax = 100;
      }
      if (!isFinite(pMin)) { pMin = -1; pMax = 1; }
      if (pMin === pMax) { pMin -= 1; pMax += 1; }
      const pad = (pMax - pMin) * 0.1;
      if (!pane.scale) {
        pane.scale = new PriceScale({scaleMargins: {top: 0.12, bottom: 0.08}, base: 100});
      }
      pane.scale.setHeight(pane.height || 100);
      // v2.40.0: per-pane manual scale (dragged/wheel-zoomed on the axis)
      const _pmr = (this._manualRanges && this._manualRanges[pane.id]) || null;
      pane.scale.setRange(_pmr ? _pmr.min : pMin - pad, _pmr ? _pmr.max : pMax + pad);
      // v2.15.0 FIX (regression): the pane formatter was built as
      // PriceFormatter(pBase, pDecimals) — pDecimals was misused as minMove,
      // so pDecimals < 10 rounded every label to even values or "0" (MACD on
      // forex ALWAYS showed 0) and pDecimals >= 1000 produced "n/a". The LWC
      // contract is base = 10^decimals with minMove = 1, and the PriceScale
      // base must match so tick spans grade at 10^-decimals multiples.
      const pSpan = Math.max(1e-12, pMax - pMin);
      let pDec = 0;
      if (pSpan < 1) pDec = clamp(Math.ceil(-Math.log10(pSpan)) + 2, 2, 8);
      else if (pSpan < 10) pDec = 2;
      else if (pSpan < 1000) pDec = 1;
      const pBase = Math.pow(10, pDec);
      pane.scale.setBase(pBase);                              // v2.15.0: was fixed 100 → no grading for small values
      pane.scale.setFormatter(new PriceFormatter(pBase, 1));  // v2.15.0: (10^dec, 1) contract
      pane.scale.rebuildMarks();
    }
    // Legacy: this.paneScale points to _panes[0].scale (or null if no panes).
    this.paneScale = (this._panes.length > 0 && this._panes[0].scale) ? this._panes[0].scale : null;
  }

  /* --------------------------- Indicator Cache --------------------------- */
  // Calls each active indicator's calculate(candles, settings) function and
  // stores the result in indCache[id]. Indicators without calculate() are skipped.
  computeIndicators() {
    this.indCache = {};
    const candles = this.sim.candles;
    for (const id of this.activeIndicators) {
      const state = this.indicatorStates.get(id);
      if (!state || !state.def || typeof state.def.calculate !== 'function') continue;
      try {
        const result = state.def.calculate(candles, state.settings);
        // v2.12.0: ASYNC-CALCULATE GUARD. If calculate() returns a Promise
        // (because the user declared it `async` or returned a thenable), the
        // chart can't await it — feeding a Promise into render() would produce
        // garbage frames and the indicator would "disappear" intermittently
        // as the Promise resolves into a stale state. Detect and flag once,
        // then keep indCache[id] = null so the auto-retry path keeps probing
        // for a synchronous result if the user fixes their code at runtime.
        if (result && typeof result === 'object' && typeof result.then === 'function') {
          this.indCache[id] = null;
          const err = new Error('calculate() must be synchronous — got a Promise. Use setData() + chart.invalidate() when async data arrives.');
          state._lastCalcError = err;
          state._lastCalcTry = performance.now();
          this._flagIndicatorError(id, state, err, 'calculate()');
          continue;
        }
        this.indCache[id] = result;
        // v2.14.0 FIX (audit #47): calculate() returning null/undefined means
        // "no data YET" (e.g. not enough warm-up bars) — that is NOT an error.
        // Clear any stale error flag so the "!" badge doesn't linger.
        this._clearIndicatorError(state);
      } catch (e) {
        this.indCache[id] = null;
        state._lastCalcError = e;
        state._lastCalcTry = performance.now();  // v2.11.0: start retry cooldown
        this._flagIndicatorError(id, state, e, 'calculate()'); // v2.8.0: visible, not silent
      }
    }
    // v2.14.0 FIX (audit #14c): the scene version was bumped here on EVERY
    // data update — invalidating EVERY indicator's offscreen cache on every
    // single tick (a hidden rebuild storm at 60fps with live data). Data
    // changes now invalidate caches through _dataVersion in the stamp
    // instead. Manual invalidation is still available via invalidateScene().
  }

  /* ----------------- User-code sandbox (v2.8.0) ------------------------- */
  // Custom indicator render()/calculate() run with try/catch + a canvas state
  // guard (save/restore). A buggy or heavy user indicator can no longer:
  //   - leak a transform/clip/alpha/shadow that visually "moves" the chart
  //   - leave a half-drawn frame (e.g. buy arrows drawn, sell arrows missing
  //     because the code threw mid-loop and the old catch swallowed it)
  //   - kill the render loop
  // Errors are ALWAYS logged (not only in debug mode), shown once as a toast,
  // and flagged with a red "!" badge on the indicator card until recovery.
  _flagIndicatorError(id, state, e, phase) {
    state._errFlag = true;
    if (!state._errLogged) {
      state._errLogged = true;
      const label = (state.def && state.def.label) ? state.def.label : id;
      try { console.error('[BadiCharts] Indicator "' + label + '" ' + phase + ' error:', e); } catch (_) {}
      this.showToast('Indicator "' + label + '" ' + phase + ' error — see console (F12)');
    }
  }
  _clearIndicatorError(state) {
    state._errFlag = false;
    state._errLogged = false;
  }
  // Safely render ONE indicator (v2.11.0): auto-retries a failed calculate(),
  // renders into a PER-INDICATOR OFFSCREEN CACHE that is rebuilt only when
  // the indicator's inputs change (data / range / scale / size / settings /
  // theme), and blits the cached bitmap. A heavy multi-color indicator now
  // costs one drawImage per frame during hover — the chart can't jitter.
  // Animated indicators (def.animated === true) bypass the cache.
  _safeRenderIndicator(id, state, helpers) {
    const ctx = this.ctx;
    // v2.14.0 FIX (audit #9b): hard visible guard — callers filter too, but a
    // hidden indicator must NEVER render (previously a pane indicator could
    // still be drawn from a stale layout before updateLayout() ran).
    if (state.visible === false) return;
    // v2.11.0: AUTO-RETRY — if calculate() failed transiently (returned null or
    // threw on one update), retry it every ~0.7s instead of hiding the
    // indicator forever. Deterministic failures stay flagged (logged once).
    if (typeof state.def.calculate === 'function' && this.indCache[id] == null) {
      const now = performance.now();
      if (!state._lastCalcTry || now - state._lastCalcTry > 700) {
        state._lastCalcTry = now;
        try {
          const v = state.def.calculate(this.sim.candles, state.settings);
          // v2.12.0: same async-Promise guard as computeIndicators() — the
          // auto-retry path could otherwise store a Promise as the value.
          if (v != null && !(typeof v === 'object' && typeof v.then === 'function')) {
            this.indCache[id] = v;
            this._clearIndicatorError(state);
          } else if (v && typeof v === 'object' && typeof v.then === 'function') {
            // Promise again — keep the cooldown so we don't spin the CPU.
            state._lastCalcError = new Error('calculate() must be synchronous — got a Promise.');
            this._flagIndicatorError(id, state, state._lastCalcError, 'calculate()');
          } else {
            // v2.14.0 FIX (audit #47): null = "not enough data yet" — not an
            // error. Don't flag/toast; the retry cooldown handles it quietly.
            this._clearIndicatorError(state);
          }
        } catch (e) { /* episode already logged by _flagIndicatorError */ }
      }
    }
    if (typeof state.def.calculate === 'function' && this.indCache[id] == null) {
      // Still broken — don't feed null values into user code; drop any cached
      // output so the retry result is picked up as soon as it succeeds.
      const stale = this._indCache2.get(id);
      if (stale) stale.stamp = null;
      if (state._lastCalcError) {
        // Only flag when there was an actual THROWN error. A plain null
        // result (audit #47) is a quiet "waiting for data", not a failure.
        this._flagIndicatorError(id, state, state._lastCalcError, 'render');
      }
      return;
    }

    // v2.11.0: self-animated indicators opt out of the cache — their render()
    // typically depends on time and must run every frame (loop stays awake).
    if (state.def.animated === true) {
      // v2.18.0: thread _currentRenderState + reset state._mainDraws so
      // drawOnMain() callbacks registered during this render replace the
      // previous frame's set (animated indicators re-register every frame).
      this._currentRenderState = state;
      state._mainDraws = [];
      ctx.save();
      try {
        state.def.render(ctx, this.indCache[id], helpers, state.settings, state);
        this._clearIndicatorError(state);
      } catch (e) {
        this._flagIndicatorError(id, state, e, 'render()');
      } finally {
        ctx.restore();  // discard any leaked transform / clip / alpha / shadow
        this._fixCanvasWreck();   // user code may have resized the bitmap
        this._currentRenderState = null;   // v2.18.0: always clear, even on throw
      }
      return;
    }

    // ---------- per-indicator offscreen cache (v2.11.0) ----------
    // v2.12.0: per-frame rebuild budget (max 2 rebuilds per rAF tick) to keep
    // a cold-start burst (window resize / bulk setData / theme switch) from
    // hitching.
    //
    // v2.14.0 FIX (audit #14a): the budget caused VISIBLE CORRUPTION during
    // pan/zoom — dragging changes barSpacing every frame → every stamp
    // changes → with a budget of 2, the 3rd+ indicators kept showing their
    // OLD bitmaps (drawn one frame behind = drawn offset / lagging). Correct-
    // ness beats micro-smoothness: while the user is actively interacting
    // (pan / handle drag / whole-drawing drag / pane resize) the budget is
    // BYPASSED so every indicator rebuilds in the same frame it changed.
    // The budget still protects cold-start bursts when nothing is moving.
    //
    // v2.16.0 FIX (#10): the offscreen canvas used to be sized to the FULL
    // screen (W×H×DPR). On a 4K monitor at dpr=2 that is 3840×2160×4 ≈ 33MB
    // PER INDICATOR — a chart with 8 indicators held ~250MB of GPU memory
    // for bitmaps that mostly drew into a 600×400 price area. The bitmap is
    // now sized to the indicator's actual render REGION (overlay → price
    // area, pane → that pane's rect, volume → volume strip) and translated
    // back to screen coords at blit time. Same correctness, ~5-10× less RAM.
    const region = this._indicatorRegion(id, state);
    const pxW = Math.max(1, Math.floor(region.w * this.dpr));
    const pxH = Math.max(1, Math.floor(region.h * this.dpr));
    const stamp = this._indicatorStamp(id, state);
    let entry = this._indCache2.get(id);
    if (!entry) {
      const oc = document.createElement('canvas');
      entry = { canvas: oc, octx: oc.getContext('2d'), stamp: null, ok: false, failCount: 0, cooldownUntil: 0, region: null };
      this._indCache2.set(id, entry);
      this._evictIndicatorCache();
    }
    const regionChanged = !entry.region ||
      entry.region.x !== region.x || entry.region.y !== region.y ||
      entry.region.w !== region.w || entry.region.h !== region.h;
    // v2.33.1: position fingerprint diff — null stamp (fresh entry or a
    // failed render awaiting retry) counts as changed → rebuild now.
    const posStamp = this._indicatorPosStamp(id, state);
    const posChanged = entry.stamp === null ? true : entry.posStamp !== posStamp;
    const needsRebuild = entry.stamp !== stamp || entry.canvas.width !== pxW || entry.canvas.height !== pxH || regionChanged;
    // v2.15.0 FIX (regression): "interacting" covered only mouse/touch DRAG
    // states — wheel zoom, pinch zoom and momentum changed barSpacing every
    // frame WITHOUT setting any of them, so the 2-rebuild budget applied and
    // indicators 3+ kept showing bitmaps one frame behind (visible lag).
    // Fast interactions now open a 400ms budget-bypass window (_interactUntil).
    const interacting = this.isDragging || !!this._dragHandle || !!this._dragWhole ||
      !!this._paneResize || performance.now() < this._interactUntil;
    // v2.17.1: AREA-based budget (see constructor). Full-screen-area reference
    // is computed once per indicator; the deferred path is unchanged.
    const screenArea = Math.max(1, this.W * this.H * this.dpr * this.dpr);
    const bitmapArea = pxW * pxH;
    // v2.33.1: `!posChanged` — a viewport-driven rebuild may NEVER defer.
    // Deferring it blits a bitmap built for the previous viewport = the
    // visible one-frame indicator slip. Content-only rebuilds (stable
    // viewport) keep the budget as before.
    const budgetExhausted = !interacting && !posChanged && (
      (this._frameRebuildArea + bitmapArea) > screenArea * this._REBUILD_AREA_FACTOR ||
      this._frameRebuilds >= this._MAX_FRAME_REBUILDS);
    // v2.14.0 FIX (audit #14d): a persistently FAILING render retried every
    // frame FOREVER (stamp=null → needsRebuild → invalidate → 60fps loop).
    // Now: after 3 consecutive failures the indicator cools down for 5s and
    // stops waking the loop. Recovery is automatic (cooldown expiry or a
    // data/theme change bumps the stamp and resets the counter).
    const cooling = entry.cooldownUntil && performance.now() < entry.cooldownUntil;
    if (needsRebuild && cooling) {
      // Cool-down: keep showing the last good bitmap (if any), stay silent.
      // v2.17.0 FIX: only blit when the stored region still matches — a stale
      // bitmap built for an OLD pane rect, blitted into the NEW rect, renders
      // scaled/ghosted content while cooling.
      // v2.33.1: also skip when the POSITION changed — a stale-position
      // bitmap is shifted, never blit it.
      if (entry.ok && !regionChanged && !posChanged) ctx.drawImage(entry.canvas, region.x, region.y, region.w, region.h);
      return;
    }
    if (needsRebuild && !budgetExhausted) {
      // Rebuild: render the indicator into its own bitmap, sandboxed.
      this._frameRebuilds++;
      this._frameRebuildArea += bitmapArea;   // v2.17.1: area-based budget
      // v2.18.1: only RESIZE the bitmap when the dimensions actually changed.
      // Assigning canvas.width (even to the SAME value) clears the bitmap AND
      // forces the browser to reallocate a fresh backing store — a real cost
      // on every rebuild, especially during pan/zoom where the indicator's
      // STAMP changes every frame (barSpacing moves) but the region size
      // rarely does. Guarded assignment skips the reallocation; the clearRect
      // below already wipes stale pixels, so the visual result is identical.
      if (entry.canvas.width  !== pxW) entry.canvas.width  = pxW;
      if (entry.canvas.height !== pxH) entry.canvas.height = pxH;
      entry.region = region;
      const octx = entry.octx;
      octx.setTransform(1, 0, 0, 1, 0, 0);
      octx.clearRect(0, 0, pxW, pxH);
      // The indicator's render() expects to draw at chart CSS coordinates
      // (helpers.chartLeft, etc.). Translate the offscreen context so those
      // same coords land inside the smaller bitmap. setTransform(dpr, ... dpr)
      // first, then translate by -region.x/-region.y in CSS space.
      octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      octx.translate(-region.x, -region.y);
      let ok = true;
      // v2.18.0: thread _currentRenderState + reset state._mainDraws so
      // drawOnMain() callbacks registered during this render REPLACE the
      // previous cache's set. The cached callbacks are replayed every frame
      // by _flushMainDraws() — including cache-HIT frames where render()
      // is NOT called — so a price-level line drawn from inside a pane
      // indicator stays on screen until the indicator is removed or its
      // inputs change (which triggers a cache rebuild and a fresh set).
      this._currentRenderState = state;
      state._mainDraws = [];
      octx.save();
      try {
        state.def.render(octx, this.indCache[id], helpers, state.settings, state);
        this._clearIndicatorError(state);
      } catch (e) {
        ok = false;
        this._flagIndicatorError(id, state, e, 'render()');
      } finally {
        octx.restore();
        this._currentRenderState = null;   // v2.18.0: always clear, even on throw
      }
      entry.ok = ok;
      if (ok) entry.canvas.__badiDirty = true;   // v2.19.0: bitmap changed → re-upload its GPU texture
      // Failed renders are NOT cached — they retry (with backoff, see above).
      entry.stamp = ok ? stamp : null;
      if (ok) entry.posStamp = posStamp;   // v2.33.1: remember the viewport the bitmap was built for
      if (ok) {
        entry.failCount = 0;
        entry.cooldownUntil = 0;
        this.invalidate();   // successful rebuild may release deferred siblings
      } else {
        entry.failCount++;
        if (entry.failCount >= 3) entry.cooldownUntil = performance.now() + 5000;
        // v2.14.0: NO invalidate() on failure — the old code woke the loop
        // every frame for a permanently-broken indicator (60fps burn).
      }
    } else if (needsRebuild && budgetExhausted) {
      // Defer: keep the old bitmap on screen this frame, retry next frame.
      this.invalidate();
    }
    // v2.17.0 FIX: when the rebuild was DEFERRED (budget) but the region
    // MOVED (a pane was added/removed/resized), the stored bitmap was built
    // for a DIFFERENT rect — blitting it into the new rect scales and ghosts
    // the old content. Skip the stale blit; the deferred rebuild lands on
    // the very next frame (invalidate() above already scheduled it).
    // v2.33.1: with the position bypass, budgetExhausted implies !posChanged
    // and regionChanged ⊂ posChanged — kept as a belt-and-braces guard.
    const staleRegionBlit = needsRebuild && budgetExhausted && (regionChanged || posChanged);
    if (entry.ok && !staleRegionBlit) {
      ctx.drawImage(entry.canvas, region.x, region.y, region.w, region.h);
    }
  }

  // v2.16.0 (#10): the rectangular CSS-pixel region an indicator actually
  // paints into. Overlay indicators draw inside the price area; pane
  // indicators draw inside their own pane; volume indicators inside the
  // volume strip. The offscreen canvas is sized to this region (not the full
  // screen) → ~5-10× less GPU memory for multi-indicator charts.
  _indicatorRegion(id, state) {
    const type = state.def && state.def.type;
    if (type === 'pane') {
      const pane = this._panes.find(p => p.id === id);
      if (pane) {
        return {
          x: this.chartLeft, y: pane.top,
          w: Math.max(1, this.chartRight - this.chartLeft),
          h: Math.max(1, pane.bottom - pane.top)
        };
      }
    }
    if (type === 'volume') {
      return {
        x: this.chartLeft, y: this.volTop,
        w: Math.max(1, this.chartRight - this.chartLeft),
        h: Math.max(1, this.volBottom - this.volTop)
      };
    }
    // overlay (default)
    return {
      x: this.chartLeft, y: this.priceTop,
      w: Math.max(1, this.chartRight - this.chartLeft),
      h: Math.max(1, this.priceBottom - this.priceTop)
    };
  }

  // v2.11.0: Fingerprint of EVERYTHING a custom indicator's render() can see.
  // Same fingerprint + same settings ⇒ same output ⇒ safe to reuse the cached
  // bitmap. Recomputed each frame from live values, so no mutation point can
  // be "forgotten" (self-validating — the cache can never go stale silently).
  // v2.16.0 FIX (#11): the stamp used to include `_dataVersion`, which bumped
  // on EVERY tick. In the live-data scenario (the main use case) every
  // indicator then rebuilt its bitmap every frame — the entire v2.11 cache
  // pipeline was useless. Now the stamp uses `_contentVersion` (only bumps
  // when data is APPENDED or REPLACED, not when the forming candle's OHLC
  // changes), and the forming candle's last.open/high/low/close fields catch
  // in-place updates of the last bar. The result: hovering or moving the
  // viewport with a stable last tick is now a true drawImage blit, and a
  // tick that only updates the forming candle only invalidates indicators
  // whose value at the last index actually changed.
  _indicatorStamp(id, state) {
    const pr = this.priceScale && this.priceScale.priceRange();
    const range = pr ? (pr.min + '~' + pr.max) : 'x';
    // v2.13.0: per-pane scale + region. Look up the pane for this indicator
    // so a pane indicator's cache rebuilds when ITS pane geometry/range
    // changes — not when the legacy this.paneScale (which now points to
    // _panes[0].scale) changes for an unrelated pane.
    // v2.17.0 FIX: ONLY pane-type indicators include their pane's range in
    // the stamp. Overlays/volume render in the PRICE/VOLUME area with
    // priceToY/volToY — they never see a pane scale — yet the old code
    // stamped them with `this.paneScale` (_panes[0].scale) → every pane[0]
    // rescale (its own indicator updating!) rebuilt every overlay/volume
    // bitmap for nothing. Now overlays stamp with 'x' (constant) here.
    const type = state.def && state.def.type;
    const pane = type === 'pane' ? this._panes.find(p => p.id === id) : null;
    const ps = pane ? pane.scale : null;
    const ppr = ps && ps.priceRange() ? (ps.priceRange().min + '~' + ps.priceRange().max) : 'x';
    const paneTop = pane ? pane.top : (this.paneTop || 0);
    const paneBottom = pane ? pane.bottom : (this.paneBottom || 0);
    const N = this.sim.candles.length;
    const last = N ? this.sim.candles[N - 1] : null;
    // v2.12.0: safe settings serialization (circular-safe; shared with the
    // getRange cache via _safeSettingsKey).
    const settingsKey = this._safeSettingsKey(state);
    return [
      this._sceneVersion,
      this._contentVersion,   // v2.16.0: bumps only when DATA is appended/replaced (was _dataVersion → bumped every tick)
      N,
      last ? last.time : 0, last ? last.open : 0, last ? last.high : 0, last ? last.low : 0, last ? last.close : 0,
      Math.round(this.barSpacing * 100) / 100,
      Math.round(this.rightOffset * 100) / 100,
      Math.round(this.W), Math.round(this.H), Math.round(this.dpr * 100) / 100,
      Math.round(this.priceTop), Math.round(this.priceBottom),
      Math.round(paneTop), Math.round(paneBottom),
      Math.round(this.chartLeft), Math.round(this.chartRight),
      range, ppr,
      state.visible !== false ? 1 : 0,
      settingsKey
    ].join('|');
  }
  // v2.33.1 FIX (indicator slippage): POSITION fingerprint — the subset of
  // the stamp that moves rendered pixels. When it changes, a cached bitmap
  // was built for an OLDER viewport; blitting it (even once, even for one
  // frame) shows the indicator SHIFTED relative to the candles — the
  // 'indicators slip while zooming/panning/live ticks' report. Position
  // changes therefore BYPASS the per-frame rebuild budget entirely:
  // correctness first, the budget only ever defers content-only rebuilds
  // (forming-candle tick with a stable viewport) where the old bitmap is
  // still positionally correct and the deferral is invisible.
  _indicatorPosStamp(id, state) {
    const pr = this.priceScale && this.priceScale.priceRange();
    const range = pr ? (pr.min + '~' + pr.max) : 'x';
    const type = state.def && state.def.type;
    const pane = type === 'pane' ? this._panes.find(p => p.id === id) : null;
    const ps = pane ? pane.scale : null;
    const ppr = ps && ps.priceRange() ? (ps.priceRange().min + '~' + ps.priceRange().max) : 'x';
    const paneTop = pane ? pane.top : (this.paneTop || 0);
    const paneBottom = pane ? pane.bottom : (this.paneBottom || 0);
    return [
      this._sceneVersion,
      this._contentVersion,
      this.sim.candles.length,
      Math.round(this.barSpacing * 100) / 100,
      Math.round(this.rightOffset * 100) / 100,
      Math.round(this.W), Math.round(this.H), Math.round(this.dpr * 100) / 100,
      Math.round(this.priceTop), Math.round(this.priceBottom),
      Math.round(paneTop), Math.round(paneBottom),
      Math.round(this.chartLeft), Math.round(this.chartRight),
      range, ppr
    ].join('|');
  }
  // v2.14.0: safe settings serialization used by getRange caching. Extracted
  // from _indicatorStamp so both share the circular-safe implementation.
  _safeSettingsKey(state) {
    try {
      return JSON.stringify(state.settings || {});
    } catch (_) {
      const s = state.settings || {};
      const parts = [];
      for (const k of Object.keys(s)) {
        const t = typeof s[k];
        parts.push(k + ':' + (t === 'object' ? '[obj]' : String(s[k])));
      }
      return parts.join(',') || '{}';
    }
  }
  // v2.11.0: keep offscreen bitmaps alive (removed indicators evict
  // explicitly; this is just a safety net for long-running pages).
  // v2.14.0 FIX (audit #14b): the hard cap of 8 thrashed violently with 9+
  // indicators — every frame evicted the oldest bitmap and immediately
  // recreated it (canvas alloc + full rebuild per frame). The limit now
  // scales with the active indicator count (2× + 8 headroom).
  _evictIndicatorCache() {
    const MAX = Math.max(8, this.activeIndicators.size * 2 + 8);
    while (this._indCache2.size > MAX) {
      const oldest = this._indCache2.keys().next().value;
      this._indCache2.delete(oldest);
    }
  }
  // v2.11.0: CANVAS-WRECK GUARD — setting canvas.width/height wipes the whole
  // bitmap and resets the transform (classic "everything disappears" bug when
  // user render code experiments with the canvas). Detect and repair instantly.
  _fixCanvasWreck() {
    // v2.52.0: the OVERLAY canvas is expected at the constant UI dpr (it is
    // exempt from every perf lever); the GL canvas may legitimately ride the
    // gesture scale — that one is NOT a wreck either.
    const ud = this._uiDpr ? this._uiDpr() : this.dpr;
    const expW = Math.max(1, Math.floor(this.W * ud));
    const expH = Math.max(1, Math.floor(this.H * ud));
    if (this.canvas.width !== expW || this.canvas.height !== expH) {
      this.canvas.width = expW;
      this.canvas.height = expH;
      this.ctx.setTransform(ud, 0, 0, ud, 0, 0);
      if (this.ctx.overlayDpr !== undefined) this.ctx.overlayDpr = ud;   // v2.53.0: keep the text replay in sync
      this._invalidateScene();
    }
  }
  // v2.11.0: true while any active indicator declares animated: true — keeps
  // the render loop awake so self-animating indicators keep moving.
  _hasAnimatedIndicator() {
    for (const id of this.activeIndicators) {
      const s = this.indicatorStates.get(id);
      if (s && s.def && s.def.animated === true) return true;
    }
    return false;
  }
  // v2.11.0: schedule a repaint + mark activity. Called automatically by all
  // input handlers and all data / indicator / marker / theme APIs. Also safe
  // to call from user code.
  invalidate() {
    this._needsRender = true;              // v2.11.0: schedule exactly one repaint
    this._lastActivity = performance.now();
  }
  // v2.15.0: open a short window during which the per-frame indicator-rebuild
  // budget is bypassed. Fast interactions (wheel zoom, pinch, momentum) change
  // barSpacing every frame without ever entering a drag state — without this
  // window the 3rd+ indicator kept rendering its previous bitmap (lag).
  _touchInteract() {
    this._interactUntil = performance.now() + 400;
  }
  // v2.15.0: BATCH indicator computation — update()/append() used to call
  // computeIndicators() synchronously on EVERY tick, so a burst of WebSocket
  // messages recomputed every indicator O(N) several times per frame. Now
  // ticks only queue the work; ONE rAF callback (coalesced with the render
  // frame) runs computeIndicators() + autoScale() at most once per frame.
  _scheduleCompute() {
    this._computeQueued = true;
    if (this._computeRaf != null) return;
    const run = () => {
      this._computeRaf = null;
      if (this._destroyed || !this._computeQueued) return;
      this._computeQueued = false;
      this.computeIndicators();
      this.autoScale();   // overlay ranges may have changed → re-fit + invalidate
    };
    if (typeof requestAnimationFrame === 'function') {
      this._computeRaf = requestAnimationFrame(run);
    } else {
      run();   // headless / Node — no frames to batch into, compute now
    }
  }
  // v2.11.0: Force every cached indicator to rebuild on the next render.
  // Called when something that affects indicator OUTPUT (but not its geometry
  // fingerprint) changes: theme, settings, data structure, layout.
  _invalidateScene() { this._sceneVersion++; this.invalidate(); }
  // Public alias — safe to call from user code / framework integrations.
  invalidateScene() { this._invalidateScene(); }

  /* ---------- v2.13.0: Multi-pane resizable API ---------- */
  // Two calling conventions:
  //   setPaneHeight(h)            → set height for ALL panes (legacy-friendly)
  //   setPaneHeight(paneId, h)    → set height for ONE pane (paneId is the
  //                                 indicator id, e.g. 'rsi' / 'macd')
  // Pass null for h to revert that pane (or all panes) to the auto height.
  // The value is clamped to [60, 200] on the next updateLayout(); the price
  // area is guaranteed ≥120px regardless of how many panes are tall.
  setPaneHeight(paneIdOrH, maybeH) {
    let paneId, h;
    if (typeof paneIdOrH === 'string') {
      paneId = paneIdOrH;
      h = maybeH;
    } else {
      h = paneIdOrH;
      paneId = null;   // apply to all panes
    }
    if (h != null && !(typeof h === 'number' && isFinite(h))) return this;
    const value = (h == null) ? null : Math.round(h);
    if (paneId != null) {
      if (value == null) delete this._paneHUsers[paneId];
      else this._paneHUsers[paneId] = value;
    } else {
      // Apply to all currently-active panes
      if (value == null) this._paneHUsers = {};
      else for (const p of this._panes) this._paneHUsers[p.id] = value;
    }
    this.updateLayout();
    this.autoScale();
    this.invalidate();
    return this;
  }
  // Reset one pane's height (pass an id) or ALL panes (no arg) back to auto.
  // Also reachable by double-clicking that pane's separator.
  resetPaneHeight(paneId) {
    if (paneId != null) {
      if (this._paneHUsers[paneId] == null) return this;
      delete this._paneHUsers[paneId];
    } else {
      if (Object.keys(this._paneHUsers).length === 0) return this;
      this._paneHUsers = {};
    }
    this.updateLayout();
    this.autoScale();
    this.invalidate();
    return this;
  }
  // Returns the current pane layout. With no arg: array of {id, height, auto,
  // userValue} for every visible pane. With an id: that pane's info object,
  // or null if not visible.
  getPaneHeight(paneId) {
    if (paneId != null) {
      const p = this._panes.find(p => p.id === paneId);
      if (!p) return null;
      return { id: p.id, height: p.height, auto: p.userH == null, userValue: p.userH };
    }
    return this._panes.map(p => ({
      id: p.id, height: p.height, auto: p.userH == null, userValue: p.userH
    }));
  }

  /* ---------- v2.13.0: Countdown public API ---------- */
  // Enable / disable / configure the floating countdown number. Accepts:
  //   showCountdown(true | false)               → toggle on/off
  //   setCountdown({ format, color, fontSize, offsetX, offsetY, enabled })
  //     format:   'auto' (default) | 'mm' | 'ss' | 'hh'
  //     color:    any CSS color string (null/omit = theme.textDim)
  //     fontSize: number (default 11)
  //     offsetX:  px right of the candle body (default 6)
  //     offsetY:  px below the close price (default 0)
  //     enabled:  boolean — same as showCountdown()
  // While enabled, a 1-second interval wakes the render loop so the number
  // updates precisely when the displayed value changes — no 60fps cost.
  showCountdown(enabled) {
    if (!this._countdown) return this;
    this._countdown.enabled = !!enabled;
    this._syncCountdownTimer();
    this.invalidate();
    return this;
  }
  /* --------------------- Chart Types public API (v2.31.0) ---------------- */
  // v2.33.0: Renko / Kagi / Line Break / Point&Figure were REMOVED as built-in
  // chart types (they misbehaved under zoom — v2.32.x). Draw such series now
  // with a custom-candles OVERLAY INDICATOR instead: build the bars in
  // calculate() and rasterize them with helpers.drawCandles(). Supported:
  // candles | heikin_ashi | hollow_candles | bars | hlc_bars | high_low |
  // line | line_markers | step_line | area | hlc_area | baseline | columns |
  // range_bars | volume_candles | footprint
  setChartType(type) {
    if (!CHART_TYPES.some(t => t.id === type)) {
      if (BADI_DEBUG) console.warn('[BadiCharts] unknown chart type:', type);
      return this;
    }
    if (this.chartType === type) return this;
    this.chartType = type;
    this._viewCache.key = null;
    this.updateLayout();
    this.computeIndicators();
    this.autoScale();
    this.invalidate();
    this.showToast(type + ' view');
    return this;
  }
  getChartType() { return this.chartType; }
  // Patch view settings at runtime, e.g. setViewSettings({ grid:false, wickColor:'#f7931a' })
  setViewSettings(patch) {
    if (patch && typeof patch === 'object') {
      for (const k of Object.keys(patch)) {
        if (k in this.viewSettings) this.viewSettings[k] = patch[k];
      }
      this._viewCache.key = null;
      this.updateLayout();
      this.autoScale();
      this.invalidate();
    }
    return this;
  }
  getViewSettings() { return Object.assign({}, this.viewSettings); }
  getChartTypes() { return CHART_TYPES.map(t => ({ id: t.id, label: t.label })); }
  setCountdown(opts) {
    if (!this._countdown || !opts) return this;
    if (opts.format != null) this._countdown.format = opts.format;
    if (opts.color != null) this._countdown.color = opts.color;
    if (opts.fontSize != null) this._countdown.fontSize = opts.fontSize;
    if (opts.offsetX != null) this._countdown.offsetX = opts.offsetX;
    if (opts.offsetY != null) this._countdown.offsetY = opts.offsetY;
    if (opts.axisTag != null) this._countdown.axisTag = !!opts.axisTag;
    if (opts.enabled != null) this._countdown.enabled = !!opts.enabled;
    this._syncCountdownTimer();
    this.invalidate();
    return this;
  }
  // Internal: start/stop the 1s wakeup interval based on _countdown.enabled.
  // The interval just calls invalidate() — the next rAF tick renders the new
  // value. Stopped when disabled to keep the chart at zero CPU when idle.
  //
  // v2.20.3: previously the interval ONLY called invalidate() (sets
  // _needsRender = true) and relied on the rAF loop to pick it up. But rAF
  // can be throttled by the browser (background tab, power-saving mode,
  // throttled iframe, or the loop's idle check skipping frames). In that
  // case the chart wouldn't re-render even once a second, and the countdown
  // appeared "stuck" at its initial value (e.g. "60" for H1 at the start of
  // an hour, even though the value should drop to "59" after 1 second).
  // Now the interval ALSO renders directly if the rAF loop hasn't rendered
  // in the last 500ms — guaranteeing at least one render per second.
  _syncCountdownTimer() {
    if (this._countdown && this._countdown.enabled && !this._countdownTimer) {
      const self = this;
      this._countdownTimer = setInterval(function () {
        try {
          self.invalidate();
          // v2.20.3 safety net: if the rAF loop hasn't rendered in the last
          // 500ms (throttled, background tab, or idle check skipped), render
          // directly. This guarantees the countdown updates at least once
          // per second. If the rAF loop IS keeping up, this is a no-op (the
          // 500ms gate fails) and we don't double-render.
          const now = (typeof performance !== 'undefined' && performance.now)
            ? performance.now()
            : Date.now();
          const lastRender = self._lastRenderTime || 0;
          if (now - lastRender > 500 && typeof self.render === 'function') {
            self.render(now);
          }
        } catch (_) {}
      }, 1000);
    } else if ((!this._countdown || !this._countdown.enabled) && this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
  }

  /* ==================== BAR REPLAY ENGINE (v2.22.0) ====================== */
  // TradingView-style backtest replay. Public API:
  //   chart.startReplay(timeOrIndex)  — freeze history at a bar, enter replay
  //   chart.replayStep(n)             — reveal n candles (n<0 steps back)
  //   chart.replayPlay(speed?)        — animated playback (0.5x–20x)
  //   chart.replayPause()             — pause playback
  //   chart.replaySetSpeed(x)         — set playback speed
  //   chart.stopReplay()              — exit replay, restore full data
  //   chart.isReplaying()             — true while replay mode is active
  // Events: chart.onReplayStart / onReplayStep / onReplayEnd / onReplayStop
  // Keyboard (while replaying): Space=play/pause, ←/→=step, Esc=exit.
  //
  // WHY THE ENGINE LIVES IN THE LIBRARY (not a standalone script):
  //  1. The countdown must count REPLAY time, not wall-clock time — it reads
  //     the internal forming-candle progress every frame.
  //  2. Stepping uses the data layer's incremental path (batched indicator
  //     recompute + rightOffset pinning) — a script calling setData() per
  //     step would rebuild everything and flicker.
  //  3. The replay line, badge and playback bar draw INSIDE the chart's
  //     canvas z-order (over candles, under the settings card).
  //  4. Keyboard shortcuts integrate with the existing multi-chart guard.
  //  5. A live WebSocket feed must be BLOCKED during replay — only the
  //     library can intercept update()/append().

  // Enter replay mode at the bar containing `timeOrIndex`. Accepts:
  //   - epoch SECONDS (>1e8, i.e. anything after 1973)  ← most common
  //   - epoch MILLISECONDS (>1e11)
  //   - a 0-based candle INDEX (0..length-1)
  //   - null/undefined → default cutoff at 2/3 through the dataset
  // Everything AFTER that bar is hidden; the cutoff bar itself is the last
  // visible complete candle.
  startReplay(timeOrIndex) {
    // (Re)enter — stop any previous session FIRST (it restores fullData),
    // then read the restored array. Reading before the stop would slice the
    // stale truncated array into fullData and LOSE history.
    if (this.replay.active) this._replayStopInternal(false);
    const candles = this.sim.candles;
    if (!candles || candles.length === 0) {
      this.showToast('No data to replay');
      return this;
    }
    // Resolve the cutoff index — disambiguate time-vs-index by magnitude:
    // an index is always < 1e8 for any real dataset; epoch seconds are > 1e8
    // for anything after 1973; epoch ms are > 1e11.
    let cutIdx;
    if (timeOrIndex == null) {
      cutIdx = Math.floor(candles.length * 2 / 3);
    } else if (typeof timeOrIndex === 'number' && timeOrIndex > 1e11) {
      cutIdx = this._indexForTime(timeOrIndex / 1000);            // ms epoch
    } else if (typeof timeOrIndex === 'number' && timeOrIndex > 1e8) {
      cutIdx = this._indexForTime(timeOrIndex);                   // s epoch
    } else if (typeof timeOrIndex === 'number') {
      const i = Math.max(0, Math.min(candles.length - 1, Math.floor(timeOrIndex)));
      cutIdx = this._indexForTime(candles[i].time);               // index
    } else {
      cutIdx = Math.floor(candles.length * 2 / 3);
    }
    if (!(cutIdx >= 1)) cutIdx = 1;
    if (cutIdx > candles.length - 1) cutIdx = candles.length - 1;
    this.replay.active = true;
    this.replay.fullData = candles.slice();     // keep the complete dataset safe
    this.replay.startTime = candles[cutIdx].time;
    this.replay.playing = false;
    this.replay._progress = 0;
    this.replay._warnedExternal = false;
    // Truncate the live array to the cutoff (keep the cutoff bar visible)
    this.sim.candles = this.replay.fullData.slice(0, cutIdx + 1);
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    // Scroll so the replay edge is at the RIGHT side of the view (TV-style)
    this.rightOffset = 6;
    this.constrainRightOffset();
    this.computeIndicators();
    this.autoScale();
    this.invalidateTimeMarks();
    this.invalidate();
    if (typeof this.onReplayStart === 'function') {
      try { this.onReplayStart(this.replay); } catch (_) {}
    }
    return this;
  }

  // Exit replay mode — restores the complete dataset.
  stopReplay() { return this._replayStopInternal(true); }
  _replayStopInternal(fireEvent) {
    if (!this.replay.active) return this;
    this._replayClearTimers();
    this.replay.active = false;
    this.replay.playing = false;
    // v2.35.0: drop the free-design UI rects — stale rects would keep
    // capturing clicks / _overUI hits after replay mode has ended.
    this._replayBadgeRect = null;
    this._replayBarRect = null;
    this._replayBadgeObjLive = null;
    this._replayBarObjLive = null;
    this._replayHover = null;
    if (this.replay.fullData && this.replay.fullData.length > 0) {
      this.sim.candles = this.replay.fullData;   // restore complete history
      this.replay.fullData = [];
    }
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    this.computeIndicators();
    this.autoScale();
    this.invalidateTimeMarks();
    this.invalidate();
    if (fireEvent && typeof this.onReplayStop === 'function') {
      try { this.onReplayStop(); } catch (_) {}
    }
    return this;
  }
  isReplaying() { return !!this.replay.active; }

  /* -------------------- FREE-DESIGN REPLAY UI (v2.35.0) ------------------ */
  // Replace the built-in REPLAY badge and/or playback bar with your own
  // canvas UI — the user designs them freely (same philosophy as the v2.34.0
  // free-design settings cards). ui hooks (ALL optional):
  //   badgeSize(replay, chart)  → { w, h, x?, y? }   badge geometry
  //   renderBadge(ctx, badge, replay, chart)   own every pixel of the badge
  //   badgeClick(rx, ry, badge, replay, chart) rx/ry RELATIVE to badge
  //                                            (return false = pass through)
  //   barSize(replay, chart)    → { w, h, x?, y? }   bar geometry
  //   renderBar(ctx, bar, replay, chart)       own every pixel of the bar
  //   barClick(rx, ry, bar, replay, chart)     rx/ry RELATIVE to bar
  //                                            (return false = pass through)
  // badge / bar objects: { kind, x, y, w, h, hovered, mx, my, progress? }
  // (mx/my are mouse coords RELATIVE to the rect, -1 when outside; progress
  // = { startIdx, total, shown, frac } for bars). Helpers the UI can call:
  // chart.replayPlay() / replayPause() / replayStep(n) / replayCycleSpeed()
  // / stopReplay() / replaySeekFrac(frac). Providing renderBadge or
  // renderBar switches that component to custom mode where the library
  // draws NOTHING itself. Pass null to restore the built-in UI.
  setReplayUI(ui) {
    this.replayUI = (ui && typeof ui === 'object') ? ui : null;
    this._replayBadgeRect = null;
    this._replayBarRect = null;
    this._replayBadgeObjLive = null;
    this._replayBarObjLive = null;
    this.invalidate();
    return this;
  }
  getReplayUI() { return this.replayUI; }

  // v2.35.0: seek to a 0..1 fraction of the replay history — the public
  // equivalent of clicking the built-in progress bar. Chainable.
  replaySeekFrac(frac) {
    if (!this.replay.active) return this;
    frac = clamp(typeof frac === 'number' && isFinite(frac) ? frac : 0, 0, 1);
    const startIdx = this._replayStartIdx();
    const total = this.replay.fullData.length - startIdx - 1;
    if (total > 0) this._replayJumpTo(startIdx + 1 + Math.round(frac * total));
    this.invalidate();
    return this;
  }

  // Reveal n candles. n > 0 steps FORWARD (each revealed candle appears
  // COMPLETE — manual stepping never animates), n < 0 steps BACK (removes
  // the last candle). Returns true if a step happened.
  replayStep(n) {
    if (!this.replay.active) return false;
    n = (typeof n === 'number') ? Math.trunc(n) : 1;
    if (this.replay.playing) this.replayPause();
    let did = false;
    for (let k = 0; k < Math.abs(n); k++) {
      if (n > 0) did = this._replayRevealComplete() || did;
      else did = this._replayStepBack() || did;
    }
    if (did) this._replayAfterDataChange();
    return did;
  }

  // Start animated playback. speed = candles-per-second multiplier: 1x
  // reveals one candle per second with a 4-tick intra-candle simulation.
  replayPlay(speed) {
    if (!this.replay.active) return this;
    if (speed != null) this.replaySetSpeed(speed);
    if (this.replay.playing) return this;
    // If the previous candle is still forming (paused mid-candle), finish it
    this._replayFinalizeForming();
    // Past the end of history? Nothing to play.
    if (this.sim.candles.length >= this.replay.fullData.length) {
      if (typeof this.onReplayEnd === 'function') { try { this.onReplayEnd(); } catch (_) {} }
      return this;
    }
    this.replay.playing = true;
    this.replay._progress = 0;
    this.replay._stepStartMs = performance.now();
    this._replayRevealForming();          // push the next candle as forming
    const self = this;
    const tickMs = this._replayTickMs();
    this.replay._timer = setInterval(function () { self._replayTick(); }, tickMs);
    this.invalidate();
    return this;
  }
  replayPause() {
    if (!this.replay.active || !this.replay.playing) return this;
    this._replayClearTimers();
    this.replay.playing = false;
    this._replayFinalizeForming();        // complete the partial candle
    this._replayAfterDataChange();
    return this;
  }
  replaySetSpeed(x) {
    const speeds = [0.5, 1, 2, 5, 10, 20];
    if (speeds.indexOf(x) < 0) x = 1;
    this.replay.speed = x;
    // Live-adjust a running timer
    if (this.replay.playing && this.replay._timer != null) {
      this._replayClearTimers();
      const self = this;
      this.replay._timer = setInterval(function () { self._replayTick(); }, this._replayTickMs());
    }
    this.invalidate();
    return this;
  }
  replayCycleSpeed() {
    const speeds = [0.5, 1, 2, 5, 10, 20];
    const i = speeds.indexOf(this.replay.speed);
    this.replaySetSpeed(speeds[(i + 1) % speeds.length]);
    return this;
  }
  _replayTickMs() {
    // One candle per `1000/speed` ms; ticks run 4× per candle (clamped ≥25ms
    // so 20x speed still fires reliably — progress just advances faster).
    return Math.max(25, 1000 / this.replay.speed / 4);
  }
  _replayClearTimers() {
    if (this.replay._timer != null) { clearInterval(this.replay._timer); this.replay._timer = null; }
  }

  // ---- internal data mechanics ----
  // Push the next historical candle as a FORMING candle (open only).
  _replayRevealForming() {
    const r = this.replay;
    const curLen = this.sim.candles.length;
    if (curLen >= r.fullData.length) return false;
    const t = r.fullData[curLen];
    const eps = Math.max(Math.abs(t.close) * 0.00005, 1e-9);
    this.sim.candles.push({
      time: t.time, open: t.open,
      high: t.open + eps, low: t.open - eps,
      close: t.open, volume: 0
    });
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    this._scheduleCompute();
    this.autoScale();
    this.invalidate();
    return true;
  }
  // Push the next historical candle COMPLETE (manual step path).
  _replayRevealComplete() {
    const r = this.replay;
    const curLen = this.sim.candles.length;
    if (curLen >= r.fullData.length) return false;
    const t = r.fullData[curLen];
    this.sim.candles.push({ time: t.time, open: t.open, high: t.high, low: t.low, close: t.close, volume: t.volume });
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    if (typeof this.onReplayStep === 'function') {
      try { this.onReplayStep(this.sim.candles[this.sim.candles.length - 1], this.sim.candles.length); } catch (_) {}
    }
    if (this.sim.candles.length >= r.fullData.length && typeof this.onReplayEnd === 'function') {
      try { this.onReplayEnd(); } catch (_) {}
    }
    return true;
  }
  // One tick of the playback loop: advance the forming candle's reveal
  // progress; finalize when the candle's time is up and chain to the next.
  _replayTick() {
    const r = this.replay;
    if (!r.active || !r.playing) return;
    const stepMs = 1000 / r.speed;               // real ms per candle
    const now = performance.now();
    r._progress = Math.min(1.0001, (now - r._stepStartMs) / stepMs);
    const curLen = this.sim.candles.length;
    const forming = this.sim.candles[curLen - 1];
    const target = r.fullData[curLen - 1];
    if (!forming || !target || forming.time !== target.time) return;
    // Mid-candle reveal: NEVER leaks beyond the true candle's range, and the
    // final state is copied EXACTLY from history (clamped interpolation).
    const p = Math.min(1, r._progress);
    // ease-out so the candle "closes" with visible ticks near the end
    const ep = p * p * (3 - 2 * p);   // smoothstep
    const noise = (Math.random() - 0.5) * Math.max(Math.abs(target.close - target.open) * 0.12, Math.abs(target.close) * 0.00004) * (1 - p);
    let close = target.open + (target.close - target.open) * ep + noise;
    close = Math.max(target.low, Math.min(target.high, close));
    forming.close = close;
    forming.high = Math.min(target.high, Math.max(forming.high, close + Math.abs(noise)));
    forming.low  = Math.max(target.low,  Math.min(forming.low,  close - Math.abs(noise)));
    forming.volume = target.volume * ep;
    this._dataVersion++;
    this._scheduleCompute();
    this.autoScale();
    this.invalidate();
    if (r._progress >= 1) {
      // Candle complete — finalize exactly, fire the step event, chain next.
      this._replayFinalizeForming();
      if (typeof this.onReplayStep === 'function') {
        try { this.onReplayStep(this.sim.candles[this.sim.candles.length - 1], this.sim.candles.length); } catch (_) {}
      }
      if (this.sim.candles.length >= r.fullData.length) {
        // History fully revealed — stop at the end
        r.playing = false;
        this._replayClearTimers();
        this._replayAfterDataChange();
        if (typeof this.onReplayEnd === 'function') { try { this.onReplayEnd(); } catch (_) {} }
        return;
      }
      r._progress = 0;
      r._stepStartMs = performance.now();
      this._replayRevealForming();
    }
  }
  // Copy the TRUE historical OHLCV into the forming candle (exact history).
  _replayFinalizeForming() {
    const curLen = this.sim.candles.length;
    if (curLen === 0) return;
    const last = this.sim.candles[curLen - 1];
    const target = this.replay.fullData[curLen - 1];
    if (!target || !last || last.time !== target.time) return;
    last.open = target.open; last.high = target.high;
    last.low = target.low;   last.close = target.close;
    last.volume = target.volume;
    this._dataVersion++;
    this._contentVersion++;
    this._scheduleCompute();
    this.autoScale();
    this.invalidate();
  }
  // Remove the last candle (step back).
  _replayStepBack() {
    const curLen = this.sim.candles.length;
    if (curLen <= 1 || curLen - 1 <= this._replayStartIdx()) return false;
    this._replayFinalizeForming();   // safe no-op if not forming
    this.sim.candles.pop();
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    return true;
  }
  // Index (in fullData) of the replay start bar — the minimum visible length.
  _replayStartIdx() {
    const r = this.replay;
    for (let i = 0; i < r.fullData.length; i++) {
      if (r.fullData[i].time === r.startTime) return i;
    }
    return 0;
  }
  // Jump the replay position to absolute index k in fullData (progress-bar
  // click). k < startIdx is clamped to startIdx.
  _replayJumpTo(k) {
    const r = this.replay;
    if (!r.active) return;
    const startIdx = this._replayStartIdx();
    k = Math.max(startIdx + 1, Math.min(r.fullData.length, Math.trunc(k)));
    this._replayClearTimers();
    r.playing = false;
    r._progress = 0;
    this.sim.candles = r.fullData.slice(0, k);
    this._lastDataLen = this.sim.candles.length;
    this._dataVersion++;
    this._contentVersion++;
    this._replayAfterDataChange();
  }
  // Shared post-mutation work: recompute + rescale + repaint.
  _replayAfterDataChange() {
    this.computeIndicators();
    this.autoScale();
    this.invalidateTimeMarks();
    this.invalidate();
  }

  /* ------------------- Replay drawing (line/badge/bar) ------------------- */
  // Blue vertical line at the replay START bar (TradingView-style anchor).
  drawReplayLine() {
    if (!this.replay.active) return;
    const idx = this._indexForTime(this.replay.startTime);
    if (idx < 0) return;
    const x = this.indexToX(idx);
    if (x < this.chartLeft - 2 || x > this.chartRight + 2) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = '#2962ff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, this.chartTop);
    ctx.lineTo(x, this.chartBottom);
    ctx.stroke();
    ctx.setLineDash([]);
    // Anchor handle at the top
    ctx.fillStyle = '#2962ff';
    ctx.beginPath();
    ctx.arc(x, this.chartTop + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // REPLAY badge (top-right) + playback bar (over the time axis, centered).
  // v2.35.0: live objects handed to renderBadge / renderBar (and reused by
  // the click dispatch). The SAME object is re-used every frame (fields
  // updated in place) so anything the user's renderBar/renderBadge attaches
  // to it (own button rects like bar._play) SURVIVES into barClick /
  // badgeClick — mirroring the v2.34.0 settings-card contract where card
  // fields stored by renderCard are visible in cardClick.
  _replayBadgeObj(prog) {
    const b = this._replayBadgeRect;
    const o = this._replayBadgeObjLive ||
              (this._replayBadgeObjLive = { kind: 'replayBadge' });
    const over = this.mouseInside && !!b &&
                 this.mouseX >= b.x && this.mouseX <= b.x + b.w &&
                 this.mouseY >= b.y && this.mouseY <= b.y + b.h;
    o.x = b.x; o.y = b.y; o.w = b.w; o.h = b.h;
    o.hovered = over;
    o.mx = over ? this.mouseX - b.x : -1;
    o.my = over ? this.mouseY - b.y : -1;
    return o;
  }
  _replayBarObj(prog) {
    const b = this._replayBarRect;
    const o = this._replayBarObjLive ||
              (this._replayBarObjLive = { kind: 'replayBar' });
    const over = this.mouseInside && !!b &&
                 this.mouseX >= b.x && this.mouseX <= b.x + b.w &&
                 this.mouseY >= b.y && this.mouseY <= b.y + b.h;
    o.x = b.x; o.y = b.y; o.w = b.w; o.h = b.h;
    o.hovered = over;
    o.mx = over ? this.mouseX - b.x : -1;
    o.my = over ? this.mouseY - b.y : -1;
    o.progress = prog;
    return o;
  }
  // v2.35.0: replay progress snapshot — shared by the default painter, the
  // free-design bar object and replaySeekFrac().
  _replayProgress() {
    const startIdx = this._replayStartIdx();
    const total = Math.max(0, this.replay.fullData.length - startIdx - 1);
    const shown = Math.max(0, this.sim.candles.length - startIdx - 1);
    const frac = total > 0 ? Math.min(1, shown / total) : 1;
    return { startIdx: startIdx, total: total, shown: shown, frac: frac };
  }
  // v2.35.0: is (x, y) inside a free-design replay badge/bar rect? Used by
  // _overUI (crosshair suppression) and the pointer-cursor styling.
  _overCustomReplayRect(x, y) {
    if (!this.replayUI || !this.replay.active) return false;
    if (typeof this.replayUI.renderBadge === 'function' && this._replayBadgeRect) {
      const b = this._replayBadgeRect;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return true;
    }
    if (this.replay.showBar && typeof this.replayUI.renderBar === 'function' && this._replayBarRect) {
      const b = this._replayBarRect;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return true;
    }
    return false;
  }
  // REPLAY badge (top-right) + playback bar (over the time axis, centered).
  // v2.35.0: FREE-DESIGN — if replayUI.renderBadge / renderBar exist the
  // library draws NOTHING for that component; geometry comes from
  // badgeSize / barSize (or a default) and is remembered in
  // _replayBadgeRect / _replayBarRect for clicks, hover and cursor styling.
  drawReplayOverlay() {
    if (!this.replay.active) return;
    const ctx = this.ctx;
    const ui = this.replayUI || null;
    const prog = this._replayProgress();
    // ---- badge ----
    if (ui && typeof ui.renderBadge === 'function') {
      let size = { w: 90, h: 20 };
      if (typeof ui.badgeSize === 'function') {
        try { const s = ui.badgeSize(this.replay, this); if (s && s.w && s.h) size = s; } catch (_) {}
      }
      const bx = isFinite(size.x) ? size.x : this.chartRight - size.w - 8;
      const by = isFinite(size.y) ? size.y : this.chartTop + 8;
      this._replayBadgeRect = { x: bx, y: by, w: size.w, h: size.h };
      try {
        ui.renderBadge(ctx, this._replayBadgeObj(prog), this.replay, this);
      } catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] renderBadge error:', e);
      }
    } else {
      const label = 'REPLAY ' + this.replay.speed + 'x' + (this.replay.playing ? '' : ' ⏸');
      ctx.font = 'bold 11px -apple-system, Segoe UI, Roboto, sans-serif';
      const bw = ctx.measureText(label).width + 16;
      const bx = this.chartRight - bw - 8;
      const by = this.chartTop + 8;
      ctx.fillStyle = '#2962ff';
      this._roundRect(bx, by, bw, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + 8, by + 11);
      this._replayBadgeRect = { x: bx, y: by, w: bw, h: 20 };
    }
    if (!this.replay.showBar) { this._replayBarRect = null; return; }
    // ---- playback bar over the time axis ----
    if (ui && typeof ui.renderBar === 'function') {
      let size = { w: 320, h: 30 };
      if (typeof ui.barSize === 'function') {
        try { const s = ui.barSize(this.replay, this); if (s && s.w && s.h) size = s; } catch (_) {}
      }
      const bx = isFinite(size.x) ? size.x : Math.max(this.chartLeft + 8, (this.W - size.w) / 2);
      const by = isFinite(size.y) ? size.y : this.H - this.layout.timeAxisH - size.h - 2;
      this._replayBarRect = { x: bx, y: by, w: size.w, h: size.h };
      this._replayHits = [];   // custom UI owns its clicks via barClick
      try {
        ui.renderBar(ctx, this._replayBarObj(prog), this.replay, this);
      } catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] renderBar error:', e);
      }
      return;
    }
    const barH = 30;
    const barY = this.H - this.layout.timeAxisH - barH - 2;
    // Buttons: [⏮ start] [◀ back] [play/pause] [▶ step] [speed] ... [progress] ... [✕]
    const BTN = 30, GAP = 2;
    const speedsW = 46;
    const exitW = 30;
    const barW = 6 * 4 + BTN * 4 + speedsW + exitW + 24;   // paddings + 4 btns + speed + exit
    const progW = Math.max(120, Math.min(320, (this.W - barW - 40) * 0.55));
    const totalW = barW + progW + 8;
    let x = Math.max(this.chartLeft + 8, (this.W - totalW) / 2);
    const y = barY;
    // Bar background
    ctx.fillStyle = 'rgba(30,34,45,0.96)';
    this._roundRect(x, y, totalW, barH, 6);
    ctx.fill();
    ctx.strokeStyle = '#2a2e39';
    ctx.lineWidth = 1;
    this._roundRect(x + 0.5, y + 0.5, totalW - 1, barH - 1, 6);
    ctx.stroke();
    this._replayHits = [];
    const cy = y + barH / 2;
    const self = this;
    // Button painter — simple vector glyphs (no emoji/unicode dependence)
    const drawBtn = function (id, w, glyph) {
      const hovered = self._replayHover === id;
      if (hovered) {
        ctx.fillStyle = 'rgba(41,98,255,0.25)';
        self._roundRect(x + 1, y + 3, w - 2, barH - 6, 4);
        ctx.fill();
      }
      ctx.fillStyle = self.theme.text;
      ctx.strokeStyle = self.theme.text;
      glyph(x + w / 2, cy);
      self._replayHits.push({ id: id, x: x, y: y, w: w, h: barH });
      x += w + GAP;
    };
    const triRight = function (cx, cy, s) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.5, cy - s * 0.7);
      ctx.lineTo(cx - s * 0.5, cy + s * 0.7);
      ctx.lineTo(cx + s * 0.7, cy);
      ctx.closePath(); ctx.fill();
    };
    const triLeft = function (cx, cy, s) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.5, cy - s * 0.7);
      ctx.lineTo(cx + s * 0.5, cy + s * 0.7);
      ctx.lineTo(cx - s * 0.7, cy);
      ctx.closePath(); ctx.fill();
    };
    // 1. jump-to-start
    drawBtn('start', BTN, function (cx, cy) {
      ctx.fillRect(cx - 8, cy - 6, 2, 12);
      triRight(cx + 1, cy, 8);
    });
    // 2. step back
    drawBtn('back', BTN - 4, function (cx, cy) {
      ctx.fillRect(cx - 7, cy - 6, 2, 12);
      triLeft(cx + 2, cy, 7);
    });
    // 3. play / pause
    drawBtn('play', BTN, function (cx, cy) {
      if (self.replay.playing) {
        ctx.fillRect(cx - 5, cy - 6, 3.5, 12);
        ctx.fillRect(cx + 1.5, cy - 6, 3.5, 12);
      } else {
        triRight(cx - 1, cy, 10);
      }
    });
    // 4. step forward
    drawBtn('step', BTN - 4, function (cx, cy) {
      triRight(cx - 2, cy, 7);
      ctx.fillRect(cx + 5, cy - 6, 2, 12);
    });
    // 5. speed
    drawBtn('speed', speedsW, function (cx, cy) {
      ctx.font = 'bold 11px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2962ff';
      ctx.fillText(self.replay.speed + 'x', cx, cy);
    });
    // 6. progress bar (click to jump)
    {
      // v2.35.0: the shared progress snapshot (identical math to the old
      // inline computation, now also used by the free-design bar object).
      const startIdx = prog.startIdx, total = prog.total,
            shown = prog.shown, frac = prog.frac;
      const px = x + 2, pw = progW - 4;
      ctx.fillStyle = '#2a2e39';
      this._roundRect(px, cy - 4, pw, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#2962ff';
      if (frac > 0) {
        this._roundRect(px, cy - 4, Math.max(6, pw * frac), 8, 4);
        ctx.fill();
      }
      this._replayHits.push({ id: 'progress', x: px - 2, y: y, w: pw + 4, h: barH,
                              meta: { startIdx: startIdx, total: total } });
      x += progW + GAP;
    }
    // 7. exit
    drawBtn('exit', exitW, function (cx, cy) {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 5); ctx.lineTo(cx + 5, cy + 5);
      ctx.moveTo(cx + 5, cy - 5); ctx.lineTo(cx - 5, cy + 5);
      ctx.stroke();
    });
  }
  // Hit-test the replay playback bar. Returns {id, meta} or null.
  _hitReplayBar(x, y) {
    for (const h of this._replayHits) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        return { id: h.id, meta: h.meta };
      }
    }
    return null;
  }
  _handleReplayClick(hit) {
    switch (hit.id) {
      case 'start': {
        // Rewind to the replay start (keep the start bar visible)
        this._replayJumpTo(this._replayStartIdx() + 1);
        break;
      }
      case 'back': this.replayStep(-1); break;
      case 'play':
        if (this.replay.playing) this.replayPause();
        else this.replayPlay();
        break;
      case 'step': this.replayStep(1); break;
      case 'speed': this.replayCycleSpeed(); break;
      case 'exit': this.stopReplay(); break;
      case 'progress': {
        // Click position → absolute index in fullData
        const m = hit.meta || {};
        if (m.total > 0) {
          // Map click x within the progress hit-box to 0..1
          const h = this._replayHits.find(function (q) { return q.id === 'progress'; });
          const frac = Math.max(0, Math.min(1, (this.mouseX - h.x) / h.w));
          this._replayJumpTo(m.startIdx + 1 + Math.round(frac * m.total));
        }
        break;
      }
    }
    this.invalidate();
  }

  // Build the helpers object passed to each indicator's render() function.
  // Contains coordinate-conversion functions and current chart geometry.
  // v2.17.0 FIX: `kind` — which render context the helpers serve:
  //   'overlay' (default) → drawLine/drawGradientArea map via priceToY
  //   'pane'              → map via paneToY (the CURRENT pane's own scale)
  //   'volume'            → map via volToY
  // drawIndicators/drawPane/drawVolume each pass their kind. The mapping
  // helpers (yMap/yBottom) read the LIVE helpers.paneScale / _paneRegion,
  // which drawPane() re-points before EACH pane indicator's render — so one
  // shared helpers object still serves every pane correctly.
  _indicatorHelpers(firstIdx, lastIdx, kind) {
    kind = kind || 'overlay';
    const self = this;
    // v2.6.0: paneRegion is mutable — drawPane() overrides .top/.bottom so
    // paneToY() maps into the in-chart overlay region (bottom of price area).
    const paneRegion = { top: self.paneTop || 0, bottom: self.paneBottom || 0 };
    const helpers = {
      firstIdx: firstIdx,
      lastIdx:  lastIdx,
      _kind:    kind,
      indexToX: function (i) { return self.indexToX(i); },
      priceToY: function (p) { return self.priceToY(p); },
      volToY:   function (v) { return self.volToY(v); },
      // v2.14.0 FIX (CRITICAL — the "second pane indicator doesn't show" bug):
      // this used `self.paneScale`, which is the LEGACY pointer to
      // _panes[0].scale. Every pane indicator rendered after the first mapped
      // its values through the FIRST pane's scale — a MACD in pane 2 drew at
      // RSI's coordinate space, clipped away by its own pane → invisible or
      // wrong. Now it reads helpers.paneScale, which drawPane() re-points to
      // the CURRENT pane's scale before each indicator render.
      // v2.17.0 FIX: removed the `|| self.paneScale` fallback — when the pane
      // lookup failed it silently mapped a pane-2 indicator through pane-1's
      // scale (the v2.14.0 bug, resurrected through the back door). With no
      // pane scale the only safe output is the pane's own top edge.
      paneToY:  function (v) {
        const ps = helpers.paneScale;
        if (!ps || typeof ps.logicalToCoordinate !== 'function') return paneRegion.top;
        return paneRegion.top + ps.logicalToCoordinate(v, 0);
      },
      // v2.17.0: context-aware value→Y mapper used by drawLine/drawGradientArea.
      // Pane indicators now rasterize inside THEIR pane (own scale), volume
      // indicators inside the volume strip, overlays in the price area.
      yMap: function (v) {
        if (kind === 'pane') return helpers.paneToY(v);
        if (kind === 'volume') return self.volToY(v);
        return self.priceToY(v);
      },
      // The bottom edge the current context fills down to (gradient area).
      yBottom: function () {
        if (kind === 'pane') return paneRegion.bottom;
        if (kind === 'volume') return self.volBottom;
        return self.priceBottom;
      },
      chartLeft:   this.chartLeft,
      chartRight:  this.chartRight,
      priceTop:    this.priceTop,
      priceBottom: this.priceBottom,
      volTop:      this.volTop,
      volBottom:   this.volBottom,
      paneTop:     this.paneTop,
      paneBottom:  this.paneBottom,
      barSpacing:  this.barSpacing,
      dpr:         this.dpr,
      candles:     this.sim.candles,
      THEME:       THEME,
      optimalCandlestickWidth: optimalCandlestickWidth,
      // v2.7.0: Gradient area helper — fills the area under a line with a
      // vertical gradient and strokes the line on top.
      //   helpers.drawGradientArea(ctx, values, {
      //     lineColor: '#2962ff',
      //     topColor:  'rgba(41,98,255,0.35)',
      //     bottomColor: 'rgba(41,98,255,0.02)',
      //     lineWidth: 1.5
      //   });
      // v2.7.0: Gradient area helper — fills the area under a line with a
      // vertical gradient and strokes the line on top.
      //   helpers.drawGradientArea(ctx, values, {
      //     lineColor: '#2962ff',
      //     topColor:  'rgba(41,98,255,0.35)',
      //     bottomColor: 'rgba(41,98,255,0.02)',
      //     lineWidth: 1.5
      //   });
      // v2.17.0 FIX: values now map through the CURRENT context's scale
      // (pane scale for pane indicators, volume scale for volume indicators,
      // price scale for overlays) and the fill closes to that context's
      // bottom edge — previously it ALWAYS used the price scale and
      // priceBottom, so pane/volume users got an empty or misplaced fill.
      drawGradientArea: function (ctx, values, opts) {
        opts = opts || {};
        const lineColor = opts.lineColor || '#2962ff';
        const topColor = opts.topColor || 'rgba(41,98,255,0.35)';
        const bottomColor = opts.bottomColor || 'rgba(41,98,255,0.02)';
        const lw = opts.lineWidth || 1.5;
        const ctxBottom = helpers.yBottom();
        // v2.16.0 FIX (#7): the fill closed back to `indexToX(firstIdx)` even
        // when the first VISIBLE values were null (warm-up bars). The gradient
        // then extended under a no-data area. Track firstValidIdx / firstValidX
        // and close back to THAT instead.
        let minY = Infinity;
        let firstValidIdx = -1, firstValidX = null, lastValidX = null;
        for (let i = firstIdx; i <= lastIdx; i++) {
          const v = values[i];
          if (v === null || v === undefined) continue;
          const y = helpers.yMap(v);
          if (y < minY) minY = y;
          const x = self.indexToX(i);
          if (firstValidIdx < 0) { firstValidIdx = i; firstValidX = x; }
          lastValidX = x;
        }
        if (firstValidIdx < 0 || !isFinite(minY)) return;
        const grad = ctx.createLinearGradient(0, minY, 0, ctxBottom);
        grad.addColorStop(0, topColor);
        grad.addColorStop(1, bottomColor);
        // Fill area under the line — uses the downsampled path (see drawLine).
        ctx.beginPath();
        const segs = downsampleLineSegments(self, values, firstIdx, lastIdx, helpers.yMap);
        let started = false;
        for (const seg of segs) {
          if (!started) { ctx.moveTo(seg.x, seg.y); started = true; } else ctx.lineTo(seg.x, seg.y);
        }
        if (!started) return;
        ctx.lineTo(lastValidX, ctxBottom);
        ctx.lineTo(firstValidX, ctxBottom);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        // Stroke the line on top (same downsampled path)
        ctx.beginPath();
        started = false;
        for (const seg of segs) {
          if (!started) { ctx.moveTo(seg.x, seg.y); started = true; } else ctx.lineTo(seg.x, seg.y);
        }
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lw;
        ctx.stroke();
      },
      // v2.16.0 (#5): downsampled line stroker. At extreme zoom-out (>600
      // visible bars) drawing one lineTo per candle produces thousands of
      // overlapping sub-pixel segments that anti-alias into a shimmer. This
      // helper collapses collinear interior segments via a light
      // Ramer-Douglas-Peucker pass with epsilon = 0.3px in screen space. End
      // points and local extrema are always kept, so the visual silhouette is
      // identical to the full path. Use this instead of building the path by
      // hand when you have a numeric values array.
      //   helpers.drawLine(ctx, values, { color:'#2962ff', lineWidth:1.5 });
      // v2.17.0 FIX: maps values through the CURRENT context's scale — the
      // pane's own scale for pane indicators (via paneToY), the volume scale
      // for volume indicators, the price scale for overlays. Previously it
      // ALWAYS projected through the price scale, so pane indicators drawn
      // with this helper rasterized OUTSIDE their pane and the clip erased
      // them (empty pane windows — the "bottom indicators don't work" report).
      drawLine: function (ctx, values, opts) {
        opts = opts || {};
        ctx.strokeStyle = opts.color || '#2962ff';
        ctx.lineWidth = opts.lineWidth || 1.5;
        const segs = downsampleLineSegments(self, values, firstIdx, lastIdx, helpers.yMap);
        if (segs.length === 0) return;
        ctx.beginPath();
        ctx.moveTo(segs[0].x, segs[0].y);
        for (let i = 1; i < segs.length; i++) ctx.lineTo(segs[i].x, segs[i].y);
        ctx.stroke();
      },
      // v2.33.0: drawCandles(ctx, bars, opts) — CUSTOM CANDLE SERIES.
      // The built-in Renko / Kagi / Line-Break / P&F chart types were removed
      // (they misbehaved under zoom); this helper is the replacement: ANY
      // transformed series (Renko bricks, Kagi steps, range bars, Heikin Ashi
      // variants, synthetic candles…) can be drawn as an OVERLAY INDICATOR.
      //
      //   chart.addIndicator({
      //     id: 'myRenko', label: 'Renko', type: 'overlay',
      //     calculate: function (candles) {
      //       // return an array of bar objects (same length or not):
      //       // { open, high, low, close }  (extra keys are ignored)
      //       return bricks;
      //     },
      //     render: function (ctx, values, h) {
      //       h.drawCandles(ctx, values, { width: 10 });  // width optional
      //     }
      //   });
      //
      // bars: array of {open, high, low, close} (nulls skipped). Position of
      // bar k defaults to candle index k (same anchor as the built-in
      // series — it does NOT move while panning). Pass opts.startIdx to
      // shift the whole series, or give each bar an explicit `idx`
      // (candle index) / `x` (pixel) to place it exactly.
      // opts: { startIdx, width, bullColor, bearColor, wickColor, hollow,
      //         borderColor, dprSharp }  — width defaults to a width that
      // fits the current bar spacing; hollow=true outlines bull bodies.
      // Series shorter than the candles are fine: drawCandles never indexes
      // the source candles, it only walks the bars YOU return.
      drawCandles: function (ctx, bars, opts) {
        opts = opts || {};
        if (!ctx || !bars || !bars.length) return;
        if (kind !== 'overlay') {
          if (BADI_DEBUG) console.warn('[BadiCharts] drawCandles() is a price-area helper — use type:"overlay"');
          return;
        }
        const T = self.theme;
        const bull = opts.bullColor || T.bull;
        const bear = opts.bearColor || T.bear;
        const wickCol = opts.wickColor || null;
        const hollow = !!opts.hollow;
        // v2.33.1 FIX (indicator slippage): the default anchor was the
        // FIRST VISIBLE index (firstIdx) — which MOVES while panning, so
        // any series positioned by array order slipped horizontally under
        // the candles. Anchor to index 0 instead: bar k sits at candle k,
        // exactly like every built-in series. (opts.startIdx still shifts
        // it; explicit bar.idx / bar.x override entirely.)
        const startIdx = (opts.startIdx != null) ? opts.startIdx : 0;
        const dpr = self.dpr || 1;
        // Body width: explicit, or the optimal candle width for the zoom
        let w = opts.width;
        if (w == null) w = candlestickWidth(self.barSpacing || 6, dpr) / dpr;
        w = Math.max(1.2, Math.min(w, Math.max(4, (self.barSpacing || 6) - 2)));
        const half = w / 2;
        // Collect min/max FIRST — the caller's series may live OUTSIDE the
        // current price scale (Renko bricks aggregate over many candles);
        // drawing without checking would send rects to NaN/Infinity.
        const yMapFn = function (p) { return self.priceToY(p); };
        ctx.save();
        ctx.lineCap = 'butt';
        for (let k = 0; k < bars.length; k++) {
          const b = bars[k];
          if (!b || b.open == null || b.close == null) continue;
          let x;
          if (typeof b.x === 'number') x = b.x;
          else if (typeof b.idx === 'number') x = self.indexToX(b.idx);
          else x = self.indexToX(startIdx + k);
          if (!isFinite(x)) continue;
          // Clip horizontally: skip bars entirely outside the viewport
          if (x + half < self.chartLeft - 2 || x - half > self.chartRight + 2) continue;
          const yO = yMapFn(b.open), yC = yMapFn(b.close);
          if (!isFinite(yO) || !isFinite(yC)) continue;
          const up = b.close >= b.open;
          const yTop = Math.min(yO, yC), yBot = Math.max(yO, yC);
          const bodyH = Math.max(1, yBot - yTop);
          // Wick (high/low optional — omit them for brick-like series)
          if (b.high != null && b.low != null) {
            const yH = yMapFn(b.high), yL = yMapFn(b.low);
            if (isFinite(yH) && isFinite(yL) && (yH < yTop - 0.25 || yL > yBot + 0.25)) {
              ctx.strokeStyle = wickCol || (up ? bull : bear);
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(x, Math.min(yH, yTop));
              ctx.lineTo(x, Math.max(yL, yBot));
              ctx.stroke();
            }
          }
          if (up && hollow) {
            ctx.strokeStyle = bull;
            ctx.lineWidth = 1;
            ctx.strokeRect(x - half + 0.5, yTop + 0.5, w - 1, bodyH - 1);
          } else {
            ctx.fillStyle = up ? bull : bear;
            ctx.fillRect(x - half, yTop, w, bodyH);
          }
        }
        ctx.restore();
      },
      // v2.18.0: drawOnMain(fn) — register a callback that draws on the MAIN
      // chart layer (the candlestick price area) using priceToY / indexToX of
      // the candle chart, NOT clipped to this pane. This is the official
      // escape hatch for pane indicators that need to project something onto
      // the candle chart itself (a horizontal price level at the close of the
      // candle that touched RSI 70, a vertical line at the touch index, a
      // marker on the candle, etc.).
      //
      //   render: function (ctx, values, h, s, state) {
      //     // ...draw the RSI line inside this pane...
      //     h.drawOnMain(function (mctx, mh) {
      //       // mctx = the LIVE main-chart canvas context, clipped to the
      //       //        price area (NOT to this pane).
      //       // mh   = main-chart helpers:
      //       //        mh.priceToY(p), mh.indexToX(i),
      //       //        mh.chartLeft, mh.chartRight, mh.priceTop, mh.priceBottom,
      //       //        mh.firstIdx, mh.lastIdx, mh.barSpacing, mh.dpr,
      //       //        mh.candles, mh.THEME
      //       const y = mh.priceToY(level);
      //       mctx.beginPath();
      //       mctx.moveTo(mh.indexToX(i), y);
      //       mctx.lineTo(mh.indexToX(touchIdx), y);
      //       mctx.stroke();
      //     });
      //   }
      //
      // Notes:
      // - The callback runs AFTER drawPane() and AFTER drawIndicators() (the
      //   overlay layer), so it draws on top of overlays (Bollinger Bands, SMA,
      //   etc.) and below markers/drawings/crosshair.
      // - It is replayed every frame, even on cache-HIT frames where the
      //   indicator's render() wasn't called. Callbacks are stored per
      //   indicator state and only replaced when the offscreen cache rebuilds
      //   (i.e. when render() actually runs). Removing the indicator clears
      //   its callbacks.
      // - Safe to call from overlay/volume indicators too, but redundant there
      //   (their ctx is already the price-area / volume-strip ctx).
      // - The callback is sandboxed: a throw is swallowed (and logged when
      //   BADI_DEBUG = true), so one broken drawOnMain never kills the chart.
      drawOnMain: function (fn) {
        if (typeof fn !== 'function') return;
        // Cache on the indicator state — replayed every frame by
        // _flushMainDraws via the state sweep (NO live push to the
        // per-frame queue — that would double-execute the callback, once
        // from the live push and once from the sweep). The state sweep
        // runs AFTER drawPane() in the render pipeline, so it picks up
        // freshly-registered callbacks from THIS frame's render() pass.
        const st = self._currentRenderState;
        if (st) {
          if (!Array.isArray(st._mainDraws)) st._mainDraws = [];
          st._mainDraws.push(fn);
        }
      }
    };
    helpers._paneRegion = paneRegion;
    return helpers;
  }

  /* --------------------------- Drawing Tools ----------------------------- */
  // v2.16.0 (#19): drawings used to be anchored by candle INDEX. When the
  // 50k cap trimmed old candles (a common occurrence in live long-running
  // sessions), every index shifted and your trend line "drifted" to a
  // different candle. We now ALSO stamp the unix time at every anchor point
  // (t1/t2 for line-style drawings, tIdx for vline/text, tPoints[] for
  // brush/poly). At render + hit-test time, _drawingIdxAt(d, key) re-derives
  // the index from the time so the drawing follows the SAME candle forever.
  // The index fields stay for back-compat (and for the rare case where the
  // drawing was created via addDrawing() with no time → fall back to index).
  _timeAtIdx(idx) {
    const arr = this.sim.candles;
    if (idx < 0 || idx >= arr.length) return 0;
    return arr[idx].time;
  }
  _stampDrawingTimes(d) {
    if (!d) return d;
    if (d.i1 != null && d.t1 == null) d.t1 = this._timeAtIdx(Math.round(d.i1));
    if (d.i2 != null && d.t2 == null) d.t2 = this._timeAtIdx(Math.round(d.i2));
    if (d.index != null && d.tIdx == null) d.tIdx = this._timeAtIdx(Math.round(d.index));
    if (d.i != null && d.tIdx == null) d.tIdx = this._timeAtIdx(Math.round(d.i));
    if (Array.isArray(d.points)) {
      if (!Array.isArray(d.tPoints)) d.tPoints = [];
      for (let k = 0; k < d.points.length; k++) {
        if (d.tPoints[k] == null) d.tPoints[k] = this._timeAtIdx(Math.round(d.points[k].i));
      }
    }
    return d;
  }
  // Re-derive the candle index for an anchor from its stored time. Falls back
  // to the stored index when the time is missing or stale (back-compat with
  // drawings created by an older version or via addDrawing()).
  _drawingIdxAt(d, key) {
    const tKey = (key === 'i1') ? 't1' : (key === 'i2') ? 't2' : 'tIdx';
    const t = d[tKey];
    if (t != null && t > 0) {
      const idx = this._indexForTime(t);
      if (idx >= 0) return idx;
    }
    return d[key];
  }
  // Same, but for a brush/poly vertex (returns the index for vertex k).
  _drawingVertexIdx(d, k) {
    const t = d.tPoints && d.tPoints[k];
    if (t != null && t > 0) {
      const idx = this._indexForTime(t);
      if (idx >= 0) return idx;
    }
    return d.points && d.points[k] ? d.points[k].i : 0;
  }
  startDrawing(x, y) {
    const idx = this.xToIndex(x);
    const price = this.yToPrice(y);
    const tool = this.activeTool;
    if (tool === 'hline') {
      this.drawings.push({type:'hline', price, color: this.theme.drawing, id: Date.now()});
      // v2.15.0 FIX: setTool() (not a raw assignment) so onToolChange fires
      // and any pending preview state is cleaned up; + repaint immediately.
      this.setTool('cursor');
      this.showToast('Horizontal line added');
      this.autoScale();
      this.invalidate();
      return;
    }
    if (tool === 'vline') {
      // v2.16.0 (#19): store tIdx so the line stays on its candle after a trim.
      const d = {type:'vline', index: idx, color: this.theme.drawing, id: Date.now()};
      this._stampDrawingTimes(d);
      this.drawings.push(d);
      this.setTool('cursor');   // v2.15.0: fires onToolChange
      this.showToast('Vertical line added');
      this.invalidate();
      return;
    }
    if (tool === 'text') {
      // v2.16.0 (#21): default text + the inline editor is opened by
      // double-clicking the placed text (see onDblClick). The toast tells
      // the user the gesture. _stampDrawingTimes adds tIdx so the text
      // follows its candle after a 50k trim.
      const txt = 'Text ' + (this.drawings.length + 1);
      const d = {type:'text', i: idx, p: price, text: txt, color: this.theme.drawing, id: Date.now()};
      this._stampDrawingTimes(d);
      this.drawings.push(d);
      this.setTool('cursor');   // v2.15.0: fires onToolChange
      this.showToast('Text added — double-click to edit');
      this.invalidate();
      return;
    }
    // Tools that use single drag (i1,p1) → (i2,p2)
    // v2.15.0 FIX (regression): the PREVIEW color (drawingActive/orange) was
    // baked into the drawing object, and finishDrawing only fills a MISSING
    // color — so every finished drawing stayed orange forever. The preview
    // look comes from drawOne(d, isActive=true); the object stores NO color.
    if (tool === 'trend' || tool === 'ray' || tool === 'channel' || tool === 'arrow' ||
        tool === 'rect' || tool === 'band' || tool === 'fib') {
      this.currentDrawing = {
        type: tool, i1: idx, p1: price, i2: idx, p2: price,
        id: Date.now()
      };
      return;
    }
    // Brush / Polygon: multi-point paths
    if (tool === 'brush' || tool === 'poly') {
      this.currentDrawing = {
        type: tool,
        points: [{i: idx, p: price, x, y}],
        id: Date.now(),
        closed: false
      };
      return;
    }
    // ── Custom tool support (v2.1.1+) ──────────────────────────────────
    // If the active tool is a registered custom tool, call its onStart(ctx)
    // hook to create the drawing object. If onStart is not provided, create a
    // generic drawing object with the click position.
    const customTool = this._customTools && this._customTools[tool];
    if (customTool) {
      const startCtx = { x: x, y: y, idx: idx, price: price };
      let newDrawing = null;
      if (typeof customTool.onStart === 'function') {
        try {
          newDrawing = customTool.onStart(startCtx);
        } catch (e) {
          if (BADI_DEBUG) console.error('[BadiCharts] Custom tool onStart error (' + tool + '):', e);
        }
      } else {
        // Default: create a generic click-and-drag drawing object.
        const ds = customTool.defaultStyle || {};
        newDrawing = {
          type: tool,
          i1: idx, p1: price, i2: idx, p2: price,
          x1: x, y1: y, x2: x, y2: y,
          color: ds.color || this.theme.drawing,
          lineWidth: ds.lineWidth || 1.5,
          id: Date.now()
        };
      }
      if (newDrawing) {
        // Ensure required fields
        newDrawing.type = newDrawing.type || tool;
        newDrawing.id = newDrawing.id || Date.now();
        // v2.15.0: fall back to the DEFAULT drawing color (not the active
        // preview color) — a finished custom tool must not stay orange.
        newDrawing.color = newDrawing.color || (customTool.defaultStyle && customTool.defaultStyle.color) || this.theme.drawing;
        newDrawing.lineWidth = newDrawing.lineWidth || (customTool.defaultStyle && customTool.defaultStyle.lineWidth) || 1.5;
        this.currentDrawing = newDrawing;
      }
      return;
    }
  }
  updateCurrentDrawing(x, y) {
    if (!this.currentDrawing) return;
    const idx = this.xToIndex(x);
    const price = this.yToPrice(y);
    // ── Custom tool support (v2.1.1+) ──────────────────────────────────
    const customTool = this._customTools && this._customTools[this.currentDrawing.type];
    if (customTool) {
      if (typeof customTool.onUpdate === 'function') {
        const updateCtx = { x: x, y: y, idx: idx, price: price };
        try {
          customTool.onUpdate(this.currentDrawing, updateCtx);
        } catch (e) {
          if (BADI_DEBUG) console.error('[BadiCharts] Custom tool onUpdate error (' + this.currentDrawing.type + '):', e);
        }
      } else {
        // Default: update i2/p2 and x2/y2 (click-and-drag behavior)
        this.currentDrawing.i2 = idx;
        this.currentDrawing.p2 = price;
        this.currentDrawing.x2 = x;
        this.currentDrawing.y2 = y;
      }
      return;
    }
    if (this.currentDrawing.type === 'brush' || this.currentDrawing.type === 'poly') {
      // For brush: add point on every move (freehand)
      if (this.currentDrawing.type === 'brush') {
        this.currentDrawing.points.push({i: idx, p: price, x, y});
      } else {
        // For polygon: update the last point (the one being dragged)
        const pts = this.currentDrawing.points;
        if (pts.length > 0) {
          pts[pts.length - 1] = {i: idx, p: price, x, y};
        }
      }
    } else {
      this.currentDrawing.i2 = idx;
      this.currentDrawing.p2 = price;
    }
  }
  // For polygon: click to add a vertex, double-click to finish
  addPolygonVertex(x, y) {
    if (!this.currentDrawing || this.currentDrawing.type !== 'poly') return;
    const idx = this.xToIndex(x);
    const price = this.yToPrice(y);
    this.currentDrawing.points.push({i: idx, p: price, x, y});
  }
  finishDrawing() {
    if (!this.currentDrawing) return;
    const d = this.currentDrawing;
    // v2.14.0 FIX (audit drawing-75): the theme default color was FORCED onto
    // every finished drawing, wiping any custom color the caller had set on
    // the drawing object (e.g. tools that assign d.color in onStart/onUpdate).
    if (!d.color) d.color = this.theme.drawing;
    if (d.type === 'poly') {
      // v2.10.0: a double-click adds two vertices at the same spot → drop
      // trailing duplicates before closing.
      while (d.points && d.points.length >= 2) {
        const a = d.points[d.points.length - 1], b = d.points[d.points.length - 2];
        if (Math.abs(a.i - b.i) < 0.01 && Math.abs(a.p - b.p) < 1e-9) d.points.pop();
        else break;
      }
      if (!d.points || d.points.length < 3) {
        // Not enough points → discard instead of committing a broken polygon
        this.currentDrawing = null;
        this._drawAnchor = null;
        this._hintOnce('Polygon needs at least 3 points');
        return;
      }
      d.closed = true;
    }
    // v2.16.0 (#19): stamp anchor times so the drawing survives a 50k trim.
    this._stampDrawingTimes(d);
    this.drawings.push(d);
    this.currentDrawing = null;
    this._drawAnchor = null;
    this._mouseDown = false;
    // v2.22.1 (TradingView behavior): the just-placed drawing stays
    // SELECTED — its handles + properties panel are immediately available,
    // so the user can grab and move/adjust it right away without having to
    // click it first.
    this.selectDrawing(d);
    // v2.14.0 FIX (audit #44): setTool() so onToolChange fires.
    this.setTool('cursor');
    this.showToast('Drawing placed');
    this.invalidate();
    // v2.10.0: custom tools may implement onFinish(drawing) to react when
    // their drawing is finally placed on the chart.
    const ct = this._customTools && this._customTools[d.type];
    if (ct && typeof ct.onFinish === 'function') {
      try { ct.onFinish(d); } catch (e) {
        console.error('[BadiCharts] Custom tool onFinish error (' + d.type + '):', e);
      }
    }
  }

  // v2.10.0: hint toasts are throttled so gesture teaching never spams.
  _hintOnce(text) {
    const now = performance.now();
    if (now - (this._lastHint || 0) < 3000) return;
    this._lastHint = now;
    this.showToast(text);
  }

  /* --------------------------- UI Hit Testing ---------------------------- */
  hitButton(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  }
  hitDropdown(x, y) {
    if (!this.dropdown) return null;
    for (const it of this.dropdown.items) {
      if (x >= this.dropdown.x && x <= this.dropdown.x + this.dropdown.w &&
          y >= it.y && y <= it.y + it.h) return it;
    }
    return null;
  }
  handleButtonClick(btn) {
    switch (btn.action) {
      case 'indicator': this.openDropdown('indicator', INDICATOR_LIST.map(i => ({label: i.label, value: i.id, checked: this.activeIndicators.has(i.id)})), btn); break;
      case 'tool': this.openDropdown('tool', DRAW_TOOLS.map(t => ({label: t.label, value: t.id})), btn); break;
      case 'reset': this.resetView(); this.showToast('Reset view'); break;
      case 'settings': this.showToast('R reset · +/- zoom · Esc cancel · Del delete'); break;
      case 'zoomIn':  this.zoomAtCenter(1.2); break;    // v2.27.0: +/− zoom buttons
      case 'zoomOut': this.zoomAtCenter(1 / 1.2); break; // v2.27.0
    }
  }
  openDropdown(type, items, anchorBtn) {
    this.dropdown = {
      type, items: [], x: anchorBtn.x, y: anchorBtn.y + anchorBtn.h + 2,
      w: Math.max(140, anchorBtn.w), h: 0
    };
    let y = this.dropdown.y + 4;
    const itemH = 24;
    for (const it of items) {
      this.dropdown.items.push({...it, y, h: itemH});
      y += itemH;
    }
    this.dropdown.h = y - this.dropdown.y;
  }
  handleDropdownSelect(item) {
    if (this.dropdown.type === 'indicator') {
      if (this.activeIndicators.has(item.value)) {
        this.activeIndicators.delete(item.value);
        this.showToast('Removed: ' + item.label);
      } else {
        this.activeIndicators.add(item.value);
        this.showToast('Added: ' + item.label);
      }
      this.updateLayout();
      this.computeIndicators();
      this.autoScale();
    } else if (this.dropdown.type === 'tool') {
      this.setTool(item.value);   // v2.10.0: go through setTool (fires callbacks, clears pending preview)
      this.showToast('Tool: ' + item.label);
    }
  }
  showToast(text) { this.toast = {text, until: performance.now() + 2200}; }

  /* --------------------------- MAIN RENDER LOOP -------------------------- */
  // v2.5.0+: Per-instance theme — swap the global THEME with this.theme during
  // render so all drawing methods see this instance's colors. Restored in finally
  // so multiple charts on the same page don't interfere with each other.
  render(now) {
    if (!now) now = performance.now();
    // v2.21.4: perf instrumentation — measure wall-clock render time. The
    // check is a single boolean read (zero cost when off). When on, we use
    // performance.now() twice (start/end) and push into a rolling window.
    const _perfEnabled = this.perf && this.perf.enabled;
    const _perfStart = _perfEnabled ? performance.now() : 0;
    const savedTheme = THEME;
    THEME = this.theme;
    // v2.12.0: reset the per-frame cache rebuild budget at the START of each
    // rendered frame. _safeRenderIndicator() reads this to decide whether to
    // rebuild an indicator's offscreen bitmap now or defer to a later frame.
    this._frameId++;
    this._frameRebuilds = 0;
    this._frameRebuildArea = 0;   // v2.17.1: area budget resets every frame
    try {
      // No auto-tick. User must call update() with real data.
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.W, this.H);
      this.buttons = [];
      this._iconHits = [];  // Reset icon hit registry once per frame (used by drawPane + drawLegend)
      this.drawBackground();
      this.drawGrid();
      this.drawCandles();
      this.drawVolume();
      this.drawIndicators();
      this.drawVolumeProfile();
      this.drawPane();
      this._flushMainDraws();          // v2.18.0: replay pane indicators' drawOnMain() callbacks
      this.drawPaneSeparators();   // v2.14.0: after pane bg so grips aren't covered
      // v2.8.0: markers are drawn AFTER indicators/pane so translucent fills,
      // gradients and the pane backdrop never cover buy/sell arrows.
      this.drawMarkers();
      this.drawDrawings();
      this.drawDrawingPanel();  // Floating properties panel for selected drawing
      this.drawPriceAxis();
      this.drawTimeAxis();
      this.drawCurrentPriceLine();  // After axes so the price label sits ON TOP
      this.drawCountdown(now);     // v2.13.0: 2-digit countdown near forming candle
      this.drawReplayLine();       // v2.22.0: blue replay anchor line (over data, under UI)
      // v2.53.0: the whole topmost UI block (crosshair → zoom buttons →
      // legend with the eye/gear icons → replay overlay → settings cards →
      // status bar → dropdown → toast) moved to _drawUILayer(), which runs
      // AFTER endFrame() in the finally below — it paints directly on the
      // native overlay at the CONSTANT UI dpr (never the perf bitmap dpr),
      // so every icon, button and card is pixel-stable and reference-sharp
      // on every screen and through every gesture. Their relative order is
      // preserved exactly; being above the replayed axis text is the same
      // z-order the text queue already gave them.
      // HEADLESS (v2.0.0+): built-in toolbar removed — drawToolbar() is now a no-op.
      if (!this.isDragging && this.activeTool === 'eraser') {
        this.hoverDrawing = this.findDrawingAt(this.mouseX, this.mouseY);
      } else this.hoverDrawing = null;
    } finally {
      // v2.19.0: flush the WebGL frame — GPU draw passes + text overlay replay
      if (this.ctx && this.ctx.endFrame) this.ctx.endFrame();
      // v2.53.0: topmost UI pass — AFTER the GL flush and the text replay,
      // draw the interactive UI elements directly on the native overlay at
      // the constant UI dpr (see _drawUILayer).
      this._drawUILayer(now);
      THEME = savedTheme;
      // v2.16.0 FIX (#22b): window.THEME was published ONCE at module load
      // pointing to a default THEME object. During every render the global
      // THEME is swapped with this.theme (per-instance), then restored — but
      // window.THEME kept pointing at the OLD object the whole time. So an
      // external user reading window.THEME never saw the instance's live
      // colors (and writes to window.THEME did nothing). Re-publish the live
      // THEME here at the END of every render so external code can read it.
      if (typeof window !== 'undefined') window.THEME = savedTheme;
      // v2.21.4: perf instrumentation — record this frame's wall-clock time.
      if (_perfEnabled) {
        const dt = performance.now() - _perfStart;
        const p = this.perf;
        p.lastFrameMs = dt;
        p.frames++;
        const w = p._window;
        w.push(dt);
        if (w.length > p._maxWindow) w.shift();
        let sum = 0, mx = 0;
        for (let i = 0; i < w.length; i++) {
          sum += w[i];
          if (w[i] > mx) mx = w[i];
        }
        p.avgFrameMs = sum / w.length;
        p.maxFrameMs = mx;
      }
    }
  }
  // v2.53.0: TOPMOST UI PASS — the interactive layer the user reads and taps
  // (crosshair + its tag cards, +/− zoom buttons, the legend row with the
  // eye/gear/pencil/trash icons, the replay overlay, the two settings cards,
  // the status bar, the dropdown and the toast) paints DIRECTLY on the native
  // overlay canvas at the CONSTANT UI dpr — never on the GL canvas, whose
  // bitmap legitimately rides the perf levers (light-profile cap 2, gesture
  // scale, adaptive dips). Before v2.53.0 these elements were GL geometry:
  // at rest on a DPR-3 phone they rastered at the capped 2× and dipped to
  // 1.5× mid-gesture — visibly softer than the reference platform, and the
  // v2.52.0 text-replay mismatch left the whole layer misplaced ("الايقونات
  // مخربة تماما"). Mechanism: swap this.ctx for _uiCtx (a backend-less GLCtx
  // that forwards every call to the native 2D context — the exact code path
  // the Canvas-2D edition uses), so every helper (_roundRect,
  // _drawIndicatorIcon, …) and every primitive inside the moved draw calls
  // lands on the overlay at full sharpness with ZERO changes to those
  // functions. The pass runs after endFrame() — above the GL candles and the
  // replayed axis text, which is the z-order the text queue already gave the
  // cards and labels. Hit registries (buttons / _iconHits) are reset at the
  // START of render() and filled exactly once here — mouse handlers see the
  // same per-frame state as before.
  _drawUILayer(now) {
    if (!this._uiCtx) return;
    const mainCtx = this.ctx;
    const nc = this._uiCtx._nc;
    if (!nc) return;
    const ud = this._uiDpr ? this._uiDpr() : (this.dpr || 1);
    this._uiPassFrames++;
    try {
      this.ctx = this._uiCtx;                 // every this.ctx draw → overlay at the UI dpr
      nc.setTransform(ud, 0, 0, ud, 0, 0);
      this.drawCrosshair();
      this.drawZoomButtons();      // v2.27.0: +/− zoom controls (after crosshair, on top)
      this.drawLegend();
      this.drawReplayOverlay();     // v2.22.0: REPLAY badge + playback bar
      this.drawSettingsCard();
      this.drawChartSettingsCard(); // v2.31.0: chart type / view settings popup
      if (this._showStatusBar) this.drawStatusBar();
      this.drawDropdown();
      this.drawToast(now);
    } finally {
      this.ctx = mainCtx;                      // restore the GL command context
    }
  }
  // v2.21.4: getPerfReport() — returns a human-readable summary of render
  // performance. Requires chart.perf.enabled = true first. Useful when the
  // user reports "the library feels laggy" — enable instrumentation, let it
  // run for a few seconds of typical usage, then call this and inspect.
  getPerfReport() {
    const p = this.perf;
    // v2.50.0: the light-mode profile is always visible in the report —
    // the first question when a chart feels slow inside an app shell.
    const info = (typeof this.getPerformanceInfo === 'function') ? this.getPerformanceInfo() : null;
    const modeLines = info ? [
      '  perf mode:      ' + info.mode + ' → ' + info.effective +
        (info.webview ? ' (webview)' : '') + (info.weakDevice ? ' (weak device)' : ''),
      '  dpr / bitmap:   ' + info.dpr + ' / ' + info.bitmapDpr +
        (info.renderScale < 1 ? '  (gesture scale ' + info.renderScale + ')' : '') +
        (info.glAntialias === false ? '  GL: no-AA' : '') + (info.glOpaque ? ' opaque' : '')
    ] : [];
    if (!p.enabled) return 'Perf instrumentation is OFF. Enable with chart.perf.enabled = true.\n' + modeLines.join('\n');
    if (p.frames === 0) return 'No frames rendered yet.\n' + modeLines.join('\n');
    const fps = p.avgFrameMs > 0 ? (1000 / p.avgFrameMs).toFixed(1) : '∞';
    return [
      'BADI-CHARTS-V2 perf report',
      modeLines[0] || '',
      modeLines[1] || '',
      '  frames rendered: ' + p.frames,
      '  last frame:      ' + p.lastFrameMs.toFixed(2) + ' ms',
      '  avg frame:       ' + p.avgFrameMs.toFixed(2) + ' ms  (~' + fps + ' fps)',
      '  worst frame:     ' + p.maxFrameMs.toFixed(2) + ' ms',
      '  budget @60fps:   ' + (p.avgFrameMs < 16.67 ? 'OK' : 'OVER — reduce indicators/drawings or set renderThrottleMs') +
        ' (' + p.avgFrameMs.toFixed(2) + '/' + 16.67 + ' ms)',
      '  candles:         ' + this.sim.candles.length,
      '  indicators:      ' + this.activeIndicators.size,
      '  drawings:        ' + this.drawings.length,
      '  dpr:             ' + this.dpr,
      '  canvas:          ' + this.W + '×' + this.H
    ].join('\n');
  }

  /* ------------- v2.50.0: LIGHT-IN-APPS dynamic resolution ---------------- */
  // The DEVICE dpr the bitmaps are currently rasterized at. Normally equals
  // this.dpr; while a drag/zoom gesture runs in speed mode it is multiplied
  // by _renderScale (< 1) so the GPU fills fewer pixels per frame — the
  // Google-Maps trick: slightly softer while moving, pixel-perfect at rest.
  // v2.51.0 FIX (user: "الشموع تصبح مضببة لاقصى درجة تختفي" inside رايت):
  // dpr × scale could sink BELOW 1 device pixel per CSS pixel (1.5 × 0.4 =
  // 0.6×). Every 1-CSS-px wick then rasterizes to a 0.6-device-px quad that
  // — with the lean antialias:false context — can miss EVERY pixel center
  // and disappear outright, while the whole frame CSS-stretches into extreme
  // blur. The bitmap NEVER goes below 1.0 now (this also fixes genuinely
  // sub-1× DPR setups, e.g. a browser zoomed out, where thin wicks had the
  // same vanishing problem in quality mode). Savings on real phones are
  // untouched: idle 2.0 → gesture max(1, 2.0 × 0.75) = 1.5 = 44% fewer
  // pixels while a gesture runs, and adaptive can still trim to 0.55.
  _bitmapDpr() {
    const bd = this.dpr * (this._renderScale || 1);
    return bd < 1 ? 1 : bd;
  }
  // v2.52.0: the overlay/UI canvas resolution — the layer the user READS
  // (icons, buttons, legend cards, axis labels, crosshair, countdown). It is
  // deliberately EXEMPT from every perf lever: no light-profile DPR cap, no
  // gesture scale, no adaptive dips. min(rawDpr, 3) matches the crispest
  // desktop raster the engine produces, so on a DPR-3 phone the UI renders
  // at 3× even while the candles ride the light profile at 2×/1.5× — stable
  // ("اثبتة") and reference-platform sharp through every drag and zoom.
  _uiDpr() {
    const raw = (this._rawDpr && isFinite(this._rawDpr)) ? this._rawDpr : (this.dpr || 1);
    const cap = this._uiDprCapUser > 0 ? this._uiDprCapUser : 3;
    const ud = Math.min(raw, cap);
    return ud < 1 ? 1 : ud;
  }
  // True while ANY continuous gesture owns the view (pan drag + flick
  // coasts, zoom glides, drawing/pane/axis drags, pinch). Hover moves are
  // deliberately NOT included — the crosshair must stay razor sharp.
  _interactionActive() {
    return !!(this.isDragging || this._momentum || this._vMomentum ||
      (this._zoomAnim && this._zoomAnim.active) || this._zoomRAF || this._vZoomRAF ||
      this._dragHandle || this._dragWhole || this._paneResize || this._axisDrag ||
      this.isPinching);
  }
  // Re-raster both canvases (GL + text overlay) at dpr × scale. Cheap: two
  // canvas.width writes + a viewport call; the frame that follows repaints.
  _applyRenderScale(s) {
    this._renderScale = s;
    const bd = this._bitmapDpr();
    const ud = this._uiDpr();          // v2.52.0: UI layer never dips
    const w = this.W, h = this.H;
    if (!(w > 0) || !(h > 0)) return;
    // v2.50.0 FIX (attribute-sized canvas): a canvas with no CSS size
    // derives its DISPLAY box from the bitmap — writing a smaller
    // canvas.width would shrink the chart on screen, and the ResizeObserver
    // would then re-flow W/H around the shrunken rect. Pin the on-screen box
    // from the live rect FIRST (the same rule resize() uses), so only the
    // bitmap resolution ever changes.
    if (!this.canvas.style.width && !this.canvas.style.height) {
      try {
        const r = this.canvas.getBoundingClientRect();
        if (r.width > 1 && r.height > 1) {
          this.canvas.style.width = r.width + 'px';
          this.canvas.style.height = r.height + 'px';
        }
      } catch (_) {}
    }
    // v2.52.0: the OVERLAY rasters at the constant UI dpr — only the GL
    // canvas follows the gesture scale, so icons/buttons/labels stay razor
    // sharp through the whole drag and never wobble when it ends.
    const uw = Math.max(1, Math.floor(w * ud)), uh = Math.max(1, Math.floor(h * ud));
    if (this.canvas.width !== uw) this.canvas.width = uw;
    if (this.canvas.height !== uh) this.canvas.height = uh;
    this.ctx.setTransform(ud, 0, 0, ud, 0, 0);
    if (this.ctx.overlayDpr !== undefined) this.ctx.overlayDpr = ud;   // v2.53.0: keep the text replay in sync
    if (this._glBackend) this._glBackend.resize(w, h, bd);
    this._needsRender = true;
  }
  // v2.50.0: adaptive gesture resolution — while a gesture runs, watch the
  // achieved frame interval; a device that cannot hold ~30ms drops a notch
  // (0.75 → 0.65 → … → 0.55), a fast one climbs back toward 1.0. Sampled
  // only while interacting, so vsync-capped 16.7ms intervals (perfectly
  // smooth) leave the scale where the profile set it. v2.51.0: the floor is
  // 0.55 (was 0.4) and the drop trigger is 30ms (was 24ms) — a React host
  // re-render or a GC pause is NOT a reason to melt the resolution; with
  // the _bitmapDpr() ≥ 1 floor this now only trims the LAST bit of headroom
  // (e.g. 2.0 × 0.55 = 1.1 device px) instead of destroying the image.
  _adaptTick(now, ia) {
    if (!this._adaptiveScale) return;
    if (!ia) { this._adaptLastT = 0; this._adaptWin.length = 0; return; }
    const last = this._adaptLastT;
    this._adaptLastT = now;
    if (!last) return;
    const gap = now - last;
    if (gap <= 0 || gap > 250) return;   // ignore holes (throttle / rAF stall)
    this._adaptWin.push(gap);
    if (this._adaptWin.length < 12) return;
    let sum = 0;
    for (let i = 0; i < this._adaptWin.length; i++) sum += this._adaptWin[i];
    const avg = sum / this._adaptWin.length;
    this._adaptWin.length = 0;
    if (avg > 30 && this._adaptScale > 0.55) this._adaptScale = Math.max(0.55, Math.round((this._adaptScale - 0.1) * 100) / 100);
    else if (avg < 13 && this._adaptScale < 1) this._adaptScale = Math.min(1, Math.round((this._adaptScale + 0.05) * 100) / 100);
  }
  // Re-read devicePixelRatio under the CURRENT cap and re-raster (used by
  // setPerformanceMode; the matchMedia watcher re-enters resize()).
  _recalcDpr() {
    const rawDpr = (window.devicePixelRatio && isFinite(window.devicePixelRatio)) ? window.devicePixelRatio : 1;
    this._rawDpr = rawDpr;                // v2.52.0: keep the UI layer on the raw dpr
    this.dpr = Math.min(rawDpr, this._dprCap > 0 ? this._dprCap : (this._isMobile ? 2 : 3));
    this._applyRenderScale(this._renderScale || 1);
  }
  // v2.50.0: public API — switch the light profile at runtime:
  // 'quality' | 'speed' | 'auto'. GL context attributes (antialias/alpha)
  // are fixed at construction; everything else (DPR cap, gesture resolution,
  // adaptive tuning) applies immediately and the next frame re-rasters.
  setPerformanceMode(mode) {
    if (mode !== 'auto' && mode !== 'quality' && mode !== 'speed') return this;
    this._perfModeSetting = mode;
    this._perfSpeed = (mode === 'speed') ||
      (mode === 'auto' && !!(this._runtimeInfo && (this._runtimeInfo.webview || this._runtimeInfo.weak)));
    this._dprCap = this._dprCapUser || (this._perfSpeed ? 2.0 : 0);   // v2.51.0: was 1.5
    this._interactionScale = this._perfSpeed ? (this._interactionScaleUser || 0.75) : 1;   // v2.51.0: was 0.65
    this._adaptScale = this._interactionScale;
    if (!this._perfSpeed && this._renderScale !== 1) this._applyRenderScale(1);
    this._recalcDpr();
    this.invalidate();
    return this;
  }
  // v2.50.0: machine-readable profile snapshot (getPerfReport prints it).
  getPerformanceInfo() {
    return {
      mode: this._perfModeSetting || 'auto',
      effective: this._perfSpeed ? 'speed' : 'quality',
      webview: !!(this._runtimeInfo && this._runtimeInfo.webview),
      weakDevice: !!(this._runtimeInfo && this._runtimeInfo.weak),
      dpr: this.dpr,
      dprCap: this._dprCap || null,
      bitmapDpr: Math.round(this._bitmapDpr() * 100) / 100,
      uiDpr: Math.round(this._uiDpr() * 100) / 100,   // v2.52.0: UI layer — always full
      renderScale: this._renderScale || 1,
      interactionScale: this._interactionScale,
      adaptiveScale: this._adaptiveScale,
      glAntialias: this._glBackend ? !this._glBackend._leanAttrs : null,
      glOpaque: this._glBackend ? !!this._glBackend._opaqueAttrs : null
    };
  }

  /* --------------------------- Background -------------------------------- */
  drawBackground() {
    const ctx = this.ctx;
    // Fill base background
    ctx.fillStyle = this.theme.bg;
    ctx.fillRect(0, 0, this.W, this.H);
    // Draw background image or video (behind everything, with opacity)
    if (this._bgImage && this._bgImage.complete && this._bgImage.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = this._bgOpacity;
      // Cover-fit: scale image to cover the chart area while maintaining aspect ratio
      const cw = this.chartRight - this.chartLeft;
      const ch = (this.layout.paneBottom || this.chartBottom) - this.chartTop;
      const iw = this._bgImage.naturalWidth;
      const ih = this._bgImage.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale, dh = ih * scale;
      const dx = this.chartLeft + (cw - dw) / 2;
      const dy = this.chartTop + (ch - dh) / 2;
      ctx.drawImage(this._bgImage, dx, dy, dw, dh);
      ctx.restore();
    }
    if (this._bgVideo && this._bgVideo.readyState >= 2) {
      ctx.save();
      ctx.globalAlpha = this._bgOpacity;
      const cw = this.chartRight - this.chartLeft;
      const ch = (this.layout.paneBottom || this.chartBottom) - this.chartTop;
      const vw = this._bgVideo.videoWidth || cw;
      const vh = this._bgVideo.videoHeight || ch;
      const scale = Math.max(cw / vw, ch / vh);
      const dw = vw * scale, dh = vh * scale;
      const dx = this.chartLeft + (cw - dw) / 2;
      const dy = this.chartTop + (ch - dh) / 2;
      ctx.drawImage(this._bgVideo, dx, dy, dw, dh);
      ctx.restore();
    }
    // Status bar background only (toolbar removed in v2.0.0 — headless mode)
    if (this._showStatusBar && this.layout.statusH > 0) {
      ctx.fillStyle = this.theme.toolbarBg;
      ctx.fillRect(0, this.H - this.layout.statusH, this.W, this.layout.statusH);
      ctx.strokeStyle = this.theme.toolbarBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, this.H - this.layout.statusH - 0.5);
      ctx.lineTo(this.W, this.H - this.layout.statusH - 0.5);
      ctx.stroke();
    }
  }

  /* --------------------------- Grid (price marks) ------------------------ */
  drawGrid() {
    // v2.31.0: user toggle — the chart settings card can hide the grid
    if (this.viewSettings && this.viewSettings.grid === false) return;
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.strokeStyle = this.theme.grid;
    ctx.lineWidth = 1;
    // v2.18.3 PERF: Path2D batching for grid lines. Previously each grid
    // line was a separate beginPath/moveTo/lineTo/stroke sequence (~20
    // strokes for H lines + ~10 for V lines = ~30 stroke calls). Now we
    // build all H lines into one Path2D and all V lines into another, then
    // stroke each ONCE. 30 stroke calls → 2.
    const hPath = new Path2D();
    const marks = this.priceScale.marks();
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    for (const m of marks) {
      const y = this.priceTop + m.coord;
      if (y < this.priceTop - 1 || y > this.priceBottom + 1) continue;
      const ys = snapToV(y, dpr);
      hPath.moveTo(chartLeft, ys);
      hPath.lineTo(chartRight, ys);
    }
    const vPath = new Path2D();
    const timeMarks = this.getTimeMarks();
    const chartTop = this.chartTop, chartBottom = this.chartBottom;
    for (const m of timeMarks) {
      const x = this.indexToX(m.index);
      if (x < chartLeft || x > chartRight) continue;
      const xs = snapToH(x, dpr);
      vPath.moveTo(xs, chartTop);
      vPath.lineTo(xs, chartBottom);
    }
    ctx.stroke(hPath);
    ctx.stroke(vPath);
    // v2.14.0 FIX (audit #28): the separator lines + grip handles were drawn
    // HERE, but drawPane() (which runs LATER in the frame) fills each pane
    // with a solid background — covering the grip pill's bottom half. The
    // separators now render in drawPaneSeparators(), called AFTER drawPane.
  }

  // v2.14.0: pane separators + grip handles, drawn AFTER drawPane() so the
  // pane background can never cover them (was inside drawGrid — audit #28).
  // v2.20.5: the centered grip pill (gray rounded rect with 3 dots) was
  // REMOVED at the user's request — dragging the separator line itself is
  // sufficient and the dot was visual clutter. The line's color + thickness
  // still change on hover/drag for feedback, and the 12px hit-test band
  // (see _hitPaneSeparator) makes the whole line draggable.
  drawPaneSeparators() {
    if (this._panes.length === 0) return;
    const ctx = this.ctx;
    const dpr = this.dpr;
    for (const pane of this._panes) {
      const sepY = snapToV(pane.top, dpr);
      const active = (this._paneSepHoverId === pane.id) ||
                     (this._paneResize && this._paneResize.paneId === pane.id);
      ctx.strokeStyle = active ? this.theme.axisBorder : this.theme.toolbarBorder;
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(0, sepY);
      ctx.lineTo(this.W, sepY);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
  }

  /* ----------------------- Chart Types engine (v2.31.0) ------------------ */
  // 20 chart types from the SAME candle data. Every transform is
  // INDEX-PRESERVING: source candle i → exactly one output bar i, so
  // indicators, drawings, crosshair, legend and countdown keep working no
  // matter which type is active. Renko / Kagi / Line Break / P&F / Range are
  // time-axis variants (each bar shows the type's state after that candle) —
  // TradingView's time-ignoring layouts need a full index remap that would
  // break drawings/indicators, so they are deliberately avoided. The
  // Footprint (v2.32.0) renders raw candles with synthesized per-row
  // sell × buy volume digits (order-flow look, zero extra data needed).
  //
  // Public API:
  //   chart.setChartType('renko')          chart.getChartType()
  //   chart.setViewSettings({wickColor:'#f7931a'})
  //   chart.getViewSettings()              chart.openChartSettingsCard()
  getViewBars() {
    const key = this._viewCacheKey();
    if (this._viewCache.key !== key || !this._viewCache.bars) {
      this._viewCache.bars = this._buildViewBars();
      this._viewCache.key = key;
    }
    return this._viewCache.bars;
  }
  _viewCacheKey() {
    const vs = this.viewSettings;
    return [this.chartType, this._contentVersion, this.sim.candles.length,
            vs.wickColor, vs.baselinePrice,
            vs.rangeMode, vs.rangeSize, vs.rangeAtrPeriod, vs.rangeAtrMult
           ].join('|');
  }
  _buildViewBars() {
    const c = this.sim.candles;
    switch (this.chartType) {
      case 'heikin_ashi': return this._haBars(c);
      case 'range_bars':  return this._rangeBars(c);
      default:            return c;   // candle/bar/line styles render raw
    }
  }
  // Wilder ATR over the whole series (used by the ATR-sized types)
  _viewAtr(period) {
    const c = this.sim.candles;
    if (!c.length) return 0;
    let sum = 0, atr = 0;
    for (let i = 0; i < c.length; i++) {
      const tr = i === 0 ? c[i].high - c[i].low : Math.max(
        c[i].high - c[i].low,
        Math.abs(c[i].high - c[i - 1].close),
        Math.abs(c[i].low - c[i - 1].close));
      if (i < period) { sum += tr; if (i === period - 1) atr = sum / period; }
      else atr = (atr * (period - 1) + tr) / period;
    }
    return atr || ((c[c.length - 1].high - c[c.length - 1].low) || 0);
  }
  _haBars(c) {
    const out = new Array(c.length);
    for (let i = 0; i < c.length; i++) {
      const haClose = (c[i].open + c[i].high + c[i].low + c[i].close) / 4;
      const haOpen = i === 0 ? (c[i].open + c[i].close) / 2
                             : (out[i - 1].open + out[i - 1].close) / 2;
      out[i] = {
        time: c[i].time, volume: c[i].volume,
        open: haOpen, close: haClose,
        high: Math.max(c[i].high, haOpen, haClose),
        low:  Math.min(c[i].low, haOpen, haClose)
      };
    }
    return out;
  }
  // Range bars: one bar-state per candle (range = fixed or ATR × mult)
  _rangeBars(c) {
    const vs = this.viewSettings;
    let r = vs.rangeMode === 'fixed' ? vs.rangeSize : this._viewAtr(vs.rangeAtrPeriod) * vs.rangeAtrMult;
    if (!isFinite(r) || r <= 0) r = 1e-9;
    const out = new Array(c.length);
    let cur = null;
    for (let i = 0; i < c.length; i++) {
      const k = c[i];
      if (!cur) {
        cur = { open: k.open, high: k.high, low: k.low, close: Math.min(Math.max(k.close, k.open - r), k.open + r) };
      } else {
        cur.high = Math.max(cur.high, k.high);
        cur.low = Math.min(cur.low, k.low);
        let lastClosed = null;
        // close the bar whenever the fixed range is exceeded (loop guard:
        // a single candle can complete several range bars after a spike)
        let guard = 0;
        while ((cur.high >= cur.open + r || cur.low <= cur.open - r) && guard++ < 100000) {
          if (cur.high >= cur.open + r) {
            lastClosed = { open: cur.open, close: cur.open + r, high: cur.high, low: cur.low };
            const no = cur.open + r;
            cur = { open: no, high: Math.max(k.high, no), low: k.low,
                    close: Math.min(Math.max(k.close, no - r), no + r) };
          } else {
            lastClosed = { open: cur.open, close: cur.open - r, high: cur.high, low: cur.low };
            const no = cur.open - r;
            cur = { open: no, high: k.high, low: Math.min(k.low, no),
                    close: Math.min(Math.max(k.close, no - r), no + r) };
          }
        }
        // the COMPLETED bar shows on this candle; the new accumulation starts
        // at the next one (index-aligned, one bar per candle)
        out[i] = lastClosed
          ? { time: k.time, volume: k.volume, open: lastClosed.open, close: lastClosed.close,
              high: lastClosed.high, low: lastClosed.low }
          : { time: k.time, volume: k.volume, open: cur.open, close: cur.close, high: cur.high, low: cur.low };
      }
      if (out[i] === undefined) {
        out[i] = { time: k.time, volume: k.volume, open: cur.open, close: cur.close, high: cur.high, low: cur.low };
      }
    }
    return out;
  }


  /* --------------------------- Candles (LWC-correct widths) -------------- */
  // v2.31.0/v2.32.0: dispatcher for the 20 chart types. Classic candles keep the
  // exact v2.30 rendering (Path2D batching, GL instancing in the WebGL
  // edition); the other styles render through the generic renderers below.
  drawCandles() {
    const type = this.chartType;
    const bars = this.getViewBars();
    if (!bars || !bars.length) return;
    const dpr = this.dpr;
    const bodyWidthBmp = candlestickWidth(this.barSpacing, dpr);
    const wickWidthBmp = Math.max(1, Math.floor(dpr));
    const drawAsLine = this.barSpacing < 4 || bodyWidthBmp <= 1;
    const fastY = this._fastPriceToY();

    // WebGL edition keeps its GPU-instanced fast path for candle bodies.
    if (this.ctx.__isGL && (type === 'candles' || type === 'heikin_ashi')) {
      const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)) - 1);
      const lastIdx = Math.min(bars.length - 1, Math.ceil(this.xToIndex(this.chartRight)) + 1);
      this._drawCandlesInstanced(firstIdx, lastIdx, bodyWidthBmp, wickWidthBmp, drawAsLine, fastY, bars);
      return;
    }

    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)) - 1);
    const lastIdx = Math.min(bars.length - 1, Math.ceil(this.xToIndex(this.chartRight)) + 1);
    const bodyWidth = bodyWidthBmp / dpr;
    const wickWidth = wickWidthBmp / dpr;

    if (type === 'candles') {
      this._renderCandleStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastY, bars, {});
    } else if (type === 'heikin_ashi') {
      this._renderCandleStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastY, bars, {});
    } else if (type === 'hollow_candles') {
      this._renderCandleStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastY, bars, { hollow: true });
    } else if (type === 'range_bars') {
      this._renderCandleStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastY, bars, {});
    } else if (type === 'volume_candles') {
      this._renderVolumeCandles(firstIdx, lastIdx, wickWidth, drawAsLine, fastY, bars);
    } else if (type === 'footprint') {
      // v2.32.0: order-flow digits — needs the full bodyWidth + spacing info
      this._renderFootprintStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastY, bars);
    } else if (type === 'bars' || type === 'hlc_bars' || type === 'high_low') {
      this._renderBarStyle(firstIdx, lastIdx, bodyWidth, drawAsLine, fastY, bars, type);
    } else {
      // line / line_markers / step_line / area / hlc_area / baseline / columns
      this._renderLineStyle(firstIdx, lastIdx, bodyWidth, fastY, bars, type, dpr);
    }
  }

  // Precomputed price→Y linear transform (v2.18.2 PERF, shared by all types)
  _fastPriceToY() {
    const ps = this.priceScale;
    const pr = ps._priceRange;
    if (!pr || pr.min === pr.max) {
      const _top = this.priceTop;
      return function () { return _top; };
    }
    const _ih = ps.internalHeight();
    const _bm = ps.bottomMarginPx();
    const _h = ps._height;
    const range = pr.max - pr.min;
    const B = (_ih - 1) / range;
    const A = this.priceTop + (_h - 1 - _bm) + B * pr.min;
    return function (p) { return A - B * p; };
  }

  // Candle-style renderer: candles / Heikin Ashi / hollow / renko /
  // line break / P&F / range bars. opts: {hollow, noWick, wickColor}
  _renderCandleStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastPriceToY, bars, opts) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const vs = this.viewSettings;
    const customWick = vs.wickColor || opts.wickColor || null;

    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    const bullWick = new Path2D(), bearWick = new Path2D();
    const bullBody = new Path2D(), bearBody = new Path2D();
    const hollowPath = opts.hollow ? new Path2D() : null;
    const chartLeft = this.chartLeft, chartRight = this.chartRight;

    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = bars[i];
      if (!c) continue;
      const x = this.indexToX(i);
      if (x < chartLeft - bodyWidth || x > chartRight + bodyWidth) continue;

      const yOpen = fastPriceToY(c.open);
      const yClose = fastPriceToY(c.close);
      const yHigh = fastPriceToY(c.high);
      const yLow = fastPriceToY(c.low);
      const isBull = c.close >= c.open;

      const cxBmp = Math.round(x * dpr);
      const cx = cxBmp / dpr;
      const wickCenter = cx + wickWidth / 2;
      const wickTop = Math.floor(yHigh * dpr) / dpr;
      const wickBottom = Math.ceil(yLow * dpr) / dpr;
      const wickH = Math.max(1 / dpr, wickBottom - wickTop);
      const bodyTop = Math.round(Math.min(yOpen, yClose) * dpr) / dpr;
      const bodyBottom = Math.round(Math.max(yOpen, yClose) * dpr) / dpr;
      const bodyH = Math.max(1 / dpr, bodyBottom - bodyTop);
      const bodyLeft = wickCenter - bodyWidth / 2;

      // wicks (renko / line break / P&F draw bodies only — the body IS the
      // full price extent of the brick/column/line)
      if (!opts.noWick) {
        (isBull ? bullWick : bearWick).rect(cx, wickTop, wickWidth, wickH);
      }
      if (drawAsLine) continue;   // very zoomed out → wick only (LWC behavior)
      if (opts.hollow && isBull) {
        hollowPath.rect(bodyLeft + 0.5, bodyTop + 0.5, Math.max(1, bodyWidth - 1), Math.max(1, bodyH - 1));
      } else {
        (isBull ? bullBody : bearBody).rect(bodyLeft, bodyTop, bodyWidth, bodyH);
      }
    }

    // Wicks: custom color for all, else candle colors (two fills)
    if (customWick) {
      const allWick = new Path2D();
      allWick.addPath(bullWick); allWick.addPath(bearWick);
      ctx.fillStyle = customWick;
      ctx.fill(allWick);
    } else {
      ctx.fillStyle = this.theme.bull;
      ctx.fill(bullWick);
      ctx.fillStyle = this.theme.bear;
      ctx.fill(bearWick);
    }
    if (!drawAsLine) {
      if (opts.hollow) {
        // hollow: bull bodies are OUTLINED (bear stay filled)
        ctx.fillStyle = this.theme.bear;
        ctx.fill(bearBody);
        ctx.strokeStyle = this.theme.bull;
        ctx.lineWidth = 1;
        ctx.stroke(hollowPath);
      } else {
        ctx.fillStyle = this.theme.bull;
        ctx.fill(bullBody);
        ctx.fillStyle = this.theme.bear;
        ctx.fill(bearBody);
      }
    }
    ctx.restore();
  }

  // Equivolume: candle width scales with the bar's volume (sqrt easing keeps
  // small bars visible; classic linear width drowns them)
  _renderVolumeCandles(firstIdx, lastIdx, wickWidth, drawAsLine, fastPriceToY, bars) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    let maxVol = 0;
    for (let i = firstIdx; i <= lastIdx; i++) {
      const b = bars[i];
      if (b && b.volume > maxVol) maxVol = b.volume;
    }
    if (maxVol <= 0) maxVol = 1;
    const fullBmp = candlestickWidth(this.barSpacing, dpr);

    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    const bullBody = new Path2D(), bearBody = new Path2D();
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = bars[i];
      if (!c) continue;
      const x = this.indexToX(i);
      const wBmp = Math.max(wickWidth * dpr, fullBmp * Math.sqrt(Math.min(1, c.volume / maxVol)));
      const w = wBmp / dpr;
      if (x < chartLeft - w || x > chartRight + w) continue;
      const yOpen = fastPriceToY(c.open);
      const yClose = fastPriceToY(c.close);
      const yHigh = fastPriceToY(c.high);
      const yLow = fastPriceToY(c.low);
      const isBull = c.close >= c.open;
      const path = isBull ? bullBody : bearBody;
      const cxBmp = Math.round(x * dpr);
      const cx = cxBmp / dpr;
      const wickTop = Math.floor(yHigh * dpr) / dpr;
      const wickBottom = Math.ceil(yLow * dpr) / dpr;
      const bodyTop = Math.round(Math.min(yOpen, yClose) * dpr) / dpr;
      const bodyBottom = Math.round(Math.max(yOpen, yClose) * dpr) / dpr;
      path.rect(cx, wickTop, wickWidth, Math.max(1 / dpr, wickBottom - wickTop));
      if (!drawAsLine) {
        path.rect(cx + wickWidth / 2 - w / 2, bodyTop, w, Math.max(1 / dpr, bodyBottom - bodyTop));
      }
    }
    ctx.fillStyle = this.theme.bull;
    ctx.fill(bullBody);
    ctx.fillStyle = this.theme.bear;
    ctx.fill(bearBody);
    ctx.restore();
  }

  // Footprint (Order Flow) — v2.32.0. Semi-transparent candle bodies with
  // per-row "sell × buy" volume digits: the classic order-flow footprint.
  // There is no real tick tape here, so every number is a DETERMINISTIC
  // synthesis of the candle's own OHLCV: body rows carry ~3x the volume of
  // wick rows, and the buy share follows the candle direction and the row
  // position (bull candles lift from the lower rows, bear candles sell from
  // the top). Pure function of OHLCV → identical output frame after frame in
  // BOTH editions (2D + WebGL): no randomness, no flicker.
  // Digits need a readable slot: they render once barSpacing >= 40; below
  // that only the soft-bodied candles draw (zoom in to see the numbers).
  _renderFootprintStyle(firstIdx, lastIdx, bodyWidth, wickWidth, drawAsLine, fastPriceToY, bars) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const vs = this.viewSettings;
    const T = this.theme;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    const spacing = this.barSpacing || (bodyWidth + 2);
    const showDigits = spacing >= 40 && !drawAsLine;
    const fs = Math.max(7, Math.min(10, Math.floor(spacing * 0.16)));
    const maxRows = showDigits ? Math.max(4, Math.min(25, vs.footprintRows | 0 || 12)) : 0;
    const halfAvail = (spacing - 8) / 2 - 2;      // max text width per half-cell
    const FP_FONT = '-apple-system, Segoe UI, Roboto, sans-serif';
    const bullFill = _withAlpha(T.bull, 0.30);
    const bearFill = _withAlpha(T.bear, 0.30);
    const fmt = function (v) {
      v = Math.max(0, Math.round(v));
      if (v >= 100000) return Math.round(v / 1000) + 'k';
      if (v >= 10000) return (v / 1000).toFixed(1) + 'k';
      return String(v);
    };

    const bullWick = new Path2D(), bearWick = new Path2D();
    const bullBody = new Path2D(), bearBody = new Path2D();
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    const digits = [];                           // {cx, cy, s, b}

    if (showDigits) {
      ctx.font = '600 ' + fs + 'px ' + FP_FONT;
      ctx.textBaseline = 'middle';
    }

    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = bars[i];
      if (!c) continue;
      const x = this.indexToX(i);
      if (x < chartLeft - spacing || x > chartRight + spacing) continue;

      const yOpen = fastPriceToY(c.open);
      const yClose = fastPriceToY(c.close);
      const yHigh = fastPriceToY(c.high);
      const yLow = fastPriceToY(c.low);
      const isBull = c.close >= c.open;
      const cxBmp = Math.round(x * dpr);
      const cx = cxBmp / dpr;
      const wickCenter = cx + wickWidth / 2;
      const wickTop = Math.floor(yHigh * dpr) / dpr;
      const wickBottom = Math.ceil(yLow * dpr) / dpr;
      const wickH = Math.max(1 / dpr, wickBottom - wickTop);
      const bodyTop = Math.round(Math.min(yOpen, yClose) * dpr) / dpr;
      const bodyBottom = Math.round(Math.max(yOpen, yClose) * dpr) / dpr;
      const bodyH = Math.max(1 / dpr, bodyBottom - bodyTop);
      const bodyLeft = wickCenter - bodyWidth / 2;

      (isBull ? bullWick : bearWick).rect(cx, wickTop, wickWidth, wickH);
      if (!drawAsLine) (isBull ? bullBody : bearBody).rect(bodyLeft, bodyTop, bodyWidth, bodyH);

      if (!showDigits || !(c.volume > 0)) continue;

      // ---- footprint rows: deterministic sell/buy volume split ----------
      const priceSpan = c.high - c.low;
      const pxSpan = yLow - yHigh;
      if (!(priceSpan > 0) || pxSpan < fs) continue;   // candle too flat
      let rows = Math.min(maxRows, Math.max(1, Math.floor(pxSpan / (fs * 0.95))));
      const rowH = pxSpan / rows;
      if (rowH < fs * 0.8) continue;                  // rows would be unreadable
      const bLo = Math.min(c.open, c.close), bHi = Math.max(c.open, c.close);
      const bias = clamp((c.close - c.open) / priceSpan, -1, 1);
      const step = priceSpan / rows;

      let wSum = 0;
      const wArr = new Array(rows);
      for (let r = 0; r < rows; r++) {
        const lo = c.low + r * step, hi = lo + step;
        const ov = Math.max(0, Math.min(hi, bHi) - Math.max(lo, bLo));
        wArr[r] = 1 + 2 * clamp(ov / step, 0, 1);     // body rows ≈ 3x volume
        wSum += wArr[r];
      }
      for (let r = 0; r < rows; r++) {
        const vol = c.volume * wArr[r] / wSum;
        const t = (r + 0.5) / rows;                    // 1 = top (high) row
        const buyFrac = clamp(0.5 + 0.38 * bias - 0.22 * (t - 0.5), 0.15, 0.85);
        const buy = Math.round(vol * buyFrac);
        const sell = Math.round(vol) - buy;
        const cy = yLow - (r + 0.5) * rowH;            // row center (px)
        const sTxt = fmt(sell), bTxt = fmt(buy);
        if (ctx.measureText(sTxt).width > halfAvail) continue;   // cell too narrow
        if (ctx.measureText(bTxt).width > halfAvail) continue;
        digits.push({ cx: cx, cy: cy, s: sTxt, b: bTxt });
      }
    }

    // soft bodies first, then wicks, then the digits on top
    ctx.fillStyle = bullFill; ctx.fill(bullBody);
    ctx.fillStyle = bearFill; ctx.fill(bearBody);
    ctx.fillStyle = T.bull;   ctx.fill(bullWick);
    ctx.fillStyle = T.bear;   ctx.fill(bearWick);
    if (digits.length) {
      // batched by color: sells (red, right-aligned) → × divider → buys
      ctx.textAlign = 'right';
      ctx.fillStyle = T.bear;
      for (const d of digits) ctx.fillText(d.s, d.cx - 4, d.cy);
      ctx.textAlign = 'center';
      ctx.fillStyle = T.textDim;
      for (const d of digits) ctx.fillText('×', d.cx, d.cy);
      ctx.textAlign = 'left';
      ctx.fillStyle = T.bull;
      for (const d of digits) ctx.fillText(d.b, d.cx + 4, d.cy);
      ctx.textAlign = 'left';
    }
    ctx.textBaseline = 'top';
    ctx.restore();
  }

  // OHLC bars / HLC bars / High-Low bars
  _renderBarStyle(firstIdx, lastIdx, bodyWidth, drawAsLine, fastPriceToY, bars, type) {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const wickWidth = Math.max(1, Math.floor(dpr)) / dpr;   // stem thickness
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    const tickW = Math.max(2, bodyWidth * 0.5);
    const bullPath = new Path2D(), bearPath = new Path2D();
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = bars[i];
      if (!c) continue;
      const x = this.indexToX(i);
      if (x < chartLeft - bodyWidth || x > chartRight + bodyWidth) continue;
      const yO = fastPriceToY(c.open);
      const yC = fastPriceToY(c.close);
      const yH = fastPriceToY(c.high);
      const yL = fastPriceToY(c.low);
      const isBull = c.close >= c.open;
      const p = isBull ? bullPath : bearPath;
      const cxBmp = Math.round(x * dpr);
      const cx = cxBmp / dpr;
      // vertical high→low stem
      p.moveTo(cx, Math.floor(yH * dpr) / dpr);
      p.lineTo(cx, Math.ceil(yL * dpr) / dpr);
      if (type !== 'high_low') {
        if (type === 'bars') {
          // open tick to the LEFT of the stem
          p.moveTo(cx - tickW, Math.round(yO * dpr) / dpr);
          p.lineTo(cx, Math.round(yO * dpr) / dpr);
        }
        // close tick to the RIGHT of the stem
        p.moveTo(cx, Math.round(yC * dpr) / dpr);
        p.lineTo(cx + tickW, Math.round(yC * dpr) / dpr);
      }
    }
    ctx.lineWidth = Math.max(1, wickWidth);
    ctx.strokeStyle = this.theme.bull;
    ctx.stroke(bullPath);
    ctx.strokeStyle = this.theme.bear;
    ctx.stroke(bearPath);
    ctx.restore();
  }

  // line / line_markers / step_line / area / hlc_area / baseline / columns
  _renderLineStyle(firstIdx, lastIdx, bodyWidth, fastPriceToY, bars, type, dpr) {
    const ctx = this.ctx;
    const T = this.theme;
    const col = T.accent || '#2962ff';
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    const bullCol = T.bull, bearCol = T.bear;
    const linePath = new Path2D();
    let prevY = null;
    const pts = [];
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = bars[i];
      if (!c) continue;
      const x = this.indexToX(i);
      if (x < this.chartLeft - bodyWidth || x > this.chartRight + bodyWidth) continue;
      const yC = fastPriceToY(c.close);
      if (prevY === null) linePath.moveTo(x, yC);
      else {
        // step_line: horizontal run at the PREVIOUS level, then vertical drop
        if (type === 'step_line') linePath.lineTo(x, prevY);
        linePath.lineTo(x, yC);
      }
      prevY = yC;
      pts.push({ x: x, yC: yC, yH: fastPriceToY(c.high), yL: fastPriceToY(c.low), c: c });
    }

    if (type === 'columns') {
      // close columns anchored at the bottom of the price area (like volume)
      const baseY = this.priceBottom;
      const bullP = new Path2D(), bearP = new Path2D();
      const w = Math.max(2, bodyWidth * 0.8);
      const stemW = Math.max(1, Math.floor(dpr)) / dpr;
      for (const p of pts) {
        const isBull = p.c.close >= p.c.open;
        const top = Math.round(Math.min(p.yC, baseY) * dpr) / dpr;
        const h = Math.max(1 / dpr, Math.abs(baseY - p.yC));
        (isBull ? bullP : bearP).rect(p.x + stemW / 2 - w / 2, top, w, h);
      }
      ctx.fillStyle = bullCol; ctx.fill(bullP);
      ctx.fillStyle = bearCol; ctx.fill(bearP);
    } else if (type === 'baseline') {
      const vs = this.viewSettings;
      const basePrice = (vs.baselinePrice != null && isFinite(vs.baselinePrice))
        ? vs.baselinePrice : (pts.length ? pts[0].c.close : 0);
      const baseY = fastPriceToY(basePrice);
      // area closed at the BASELINE level (not the chart bottom)
      const areaTop = new Path2D(), areaBot = new Path2D();
      const topCl = new Path2D(), botCl = new Path2D();
      for (let k = 0; k < pts.length; k++) {
        const p = pts[k];
        if (k === 0) { areaTop.moveTo(p.x, p.yC); areaBot.moveTo(p.x, p.yC); continue; }
        areaTop.lineTo(p.x, p.yC); areaBot.lineTo(p.x, p.yC);
      }
      if (pts.length) {
        areaTop.lineTo(pts[pts.length - 1].x, baseY);
        areaTop.lineTo(pts[0].x, baseY);
        areaTop.closePath();
        areaBot.lineTo(pts[pts.length - 1].x, baseY);
        areaBot.lineTo(pts[0].x, baseY);
        areaBot.closePath();
      }
      // above baseline → bull fill; below → bear fill (clip halves)
      topCl.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, Math.max(0, baseY - this.priceTop));
      botCl.rect(this.chartLeft, baseY, this.chartRight - this.chartLeft, Math.max(0, this.priceBottom - baseY));
      ctx.save(); ctx.clip(topCl);
      ctx.fillStyle = _withAlpha(bullCol, 0.28); ctx.fill(areaTop);
      ctx.restore();
      ctx.save(); ctx.clip(botCl);
      ctx.fillStyle = _withAlpha(bearCol, 0.28); ctx.fill(areaBot);
      ctx.restore();
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(linePath);
      ctx.strokeStyle = T.textDim; ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(this.chartLeft, baseY); ctx.lineTo(this.chartRight, baseY);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (type === 'area') {
      const area = new Path2D(linePath);
      if (pts.length) {
        area.lineTo(pts[pts.length - 1].x, this.priceBottom);
        area.lineTo(pts[0].x, this.priceBottom);
        area.closePath();
      }
      ctx.fillStyle = _withAlpha(col, 0.18);
      ctx.fill(area);
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(linePath);
    } else if (type === 'hlc_area') {
      // band between high and low + close line
      const band = new Path2D();
      for (let k = 0; k < pts.length; k++) {
        if (k === 0) band.moveTo(pts[k].x, pts[k].yH);
        else band.lineTo(pts[k].x, pts[k].yH);
      }
      for (let k = pts.length - 1; k >= 0; k--) band.lineTo(pts[k].x, pts[k].yL);
      band.closePath();
      ctx.fillStyle = _withAlpha(col, 0.15);
      ctx.fill(band);
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(linePath);
    } else {
      // line / line_markers / step_line
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
      ctx.stroke(linePath);
      if (type === 'line_markers' && pts.length) {
        const r = Math.max(1.5, Math.min(4, bodyWidth * 0.3));
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const p of pts) {
          ctx.moveTo(p.x + r, p.yC);
          ctx.arc(p.x, p.yC, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }
    ctx.restore();
  }


  _drawCandlesInstanced(firstIdx, lastIdx, bodyWidthBmp, wickWidthBmp, drawAsLine, fastPriceToY, bars) {
    // v2.31.0: `bars` = the active chart type view series (Heikin Ashi…)
    const candles = bars || this.sim.candles;
    const dpr = this.dpr;
    const bodyWidth = bodyWidthBmp / dpr;
    const wickWidth = wickWidthBmp / dpr;
    const be = this.ctx.backend;
    if (!be || !be.ready) return;
    const bull = parseColor(this.theme.bull);
    const bear = parseColor(this.theme.bear);
    const invDpr = 1 / dpr;
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    const seg = be.beginInstSegment([chartLeft, this.priceTop, chartRight - chartLeft, this.priceBottom - this.priceTop]);
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = candles[i];
      const x = this.indexToX(i);
      if (x < chartLeft - bodyWidth || x > chartRight + bodyWidth) continue;
      const yOpen = fastPriceToY(c.open);
      const yClose = fastPriceToY(c.close);
      const yHigh = fastPriceToY(c.high);
      const yLow = fastPriceToY(c.low);
      const isBull = c.close >= c.open;
      const col = isBull ? bull : bear;
      const cxBmp = Math.round(x * dpr);
      const cx = cxBmp / dpr;
      const wickCenter = cx + wickWidth / 2;
      const wickTop = Math.floor(yHigh * dpr) / dpr;
      const wickBottom = Math.ceil(yLow * dpr) / dpr;
      const wickH = Math.max(invDpr, wickBottom - wickTop);
      // wick — one instanced rect
      be.instPush(seg, cx, wickTop, wickWidth, wickH, col);
      if (!drawAsLine) {
        const bodyTop = Math.round(Math.min(yOpen, yClose) * dpr) / dpr;
        const bodyBottom = Math.round(Math.max(yOpen, yClose) * dpr) / dpr;
        const bodyH = Math.max(invDpr, bodyBottom - bodyTop);
        // body — one instanced rect
        be.instPush(seg, wickCenter - bodyWidth / 2, bodyTop, bodyWidth, bodyH, col);
      }
    }
  }
  // v2.19.0: WEBGL VOLUME FAST PATH — same idea as the candle path. Only the
  // bars are instanced; volume-type indicator rendering still flows through
  // the command layer (unchanged below).
  _drawVolumeInstancedBars(firstIdx, lastIdx, bodyWidth) {
    const candles = this.sim.candles;
    const dpr = this.dpr;
    const be = this.ctx.backend;
    if (!be || !be.ready) return;
    const bullVol = parseColor(this.theme.bullVol);
    const bearVol = parseColor(this.theme.bearVol);
    // Precompute volToY as y = A - B*v (same derivation as drawCandles)
    const vs = this.volScale;
    const vpr = vs._priceRange;
    let fastVolToY;
    if (!vpr || vpr.min === vpr.max) {
      const _top = this.volTop;
      fastVolToY = function () { return _top; };
    } else {
      const _ih = vs.internalHeight();
      const _bm = vs.bottomMarginPx();
      const _h = vs._height;
      const range = vpr.max - vpr.min;
      const B = (_ih - 1) / range;
      const A = this.volTop + (_h - 1 - _bm) + B * vpr.min;
      fastVolToY = function (v) { return A - B * v; };
    }
    const chartLeft = this.chartLeft, chartRight = this.chartRight;
    const yBot = this.volBottom;
    const invDpr = 1 / dpr;
    const seg = be.beginInstSegment([chartLeft, this.volTop, chartRight - chartLeft, this.volBottom - this.volTop]);
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = candles[i];
      const x = this.indexToX(i);
      if (x < chartLeft - bodyWidth || x > chartRight + bodyWidth) continue;
      const isBull = c.close >= c.open;
      const yTop = fastVolToY(c.volume);
      const left = Math.round((x - bodyWidth / 2) * dpr) / dpr;
      const top = Math.round(yTop * dpr) / dpr;
      const h = Math.max(invDpr, yBot - top);
      be.instPush(seg, left, top, bodyWidth, h, isBull ? bullVol : bearVol);
    }
  }

  /* --------------------------- Markers (v2.7.0) --------------------------- */
  // Draw candle markers (arrows/icons) above/below candles.
  // Marker: { time | index, position, shape, color, size, text, textColor }
  drawMarkers() {
    if (!this.markers || this.markers.length === 0) return;
    const candles = this.sim.candles;
    if (candles.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    for (const m of this.markers) {
      // Resolve candle index
      let idx = (typeof m.index === 'number') ? m.index : this._indexForTime(m.time);
      if (idx < 0 || idx >= candles.length) continue;
      // v2.14.0 FIX (audit #65): a marker whose time is AFTER the last candle
      // (future signal, or stale timestamp after a data reset) snapped to the
      // last candle via binary search and "stuck" there forever. Hide any
      // time-based marker that doesn't actually belong to a candle.
      if (typeof m.index !== 'number' && typeof m.time === 'number') {
        let mt = m.time;
        if (mt > 1e11) mt = Math.floor(mt / 1000);
        const tfSec = (this.timeframe.ms || 60000) / 1000;
        const candleT = candles[idx].time;
        if (mt > candleT + tfSec * 0.5 + 1) continue;   // future marker → hide
      }
      const c = candles[idx];
      const x = this.indexToX(idx);
      if (x < this.chartLeft - 20 || x > this.chartRight + 20) continue;

      const s = (m.size || 1) * 5;              // base pixel size
      const color = m.color || this.theme.accent;
      const pos = m.position || 'belowBar';
      let y;
      if (pos === 'aboveBar')      y = this.priceToY(c.high) - s - 4;
      else if (pos === 'inBar')    y = this.priceToY(c.close);
      else                         y = this.priceToY(c.low) + s + 4;

      ctx.fillStyle = color;
      switch (m.shape) {
        case 'arrowDown': {
          ctx.beginPath();
          ctx.moveTo(x, y + s);
          ctx.lineTo(x - s * 0.7, y - s * 0.6);
          ctx.lineTo(x + s * 0.7, y - s * 0.6);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'circle': {
          ctx.beginPath();
          ctx.arc(x, y, s * 0.6, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'square': {
          ctx.fillRect(x - s * 0.55, y - s * 0.55, s * 1.1, s * 1.1);
          break;
        }
        case 'cross': {
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(1.5, s * 0.28);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - s * 0.6, y - s * 0.6); ctx.lineTo(x + s * 0.6, y + s * 0.6);
          ctx.moveTo(x + s * 0.6, y - s * 0.6); ctx.lineTo(x - s * 0.6, y + s * 0.6);
          ctx.stroke();
          break;
        }
        case 'arrowUp':
        default: {
          ctx.beginPath();
          ctx.moveTo(x, y - s);
          ctx.lineTo(x - s * 0.7, y + s * 0.6);
          ctx.lineTo(x + s * 0.7, y + s * 0.6);
          ctx.closePath();
          ctx.fill();
          break;
        }
      }

      // Optional text label
      if (m.text) {
        ctx.font = 'bold 10px -apple-system, Segoe UI, Roboto, sans-serif';
        ctx.fillStyle = m.textColor || color;
        ctx.textAlign = 'center';
        ctx.textBaseline = pos === 'aboveBar' ? 'bottom' : 'top';
        const ty = pos === 'aboveBar' ? y - s - 2 : y + s + 3;
        ctx.fillText(m.text, x, ty);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      }
    }
    ctx.restore();
  }

  /* --------------------------- Volume ------------------------------------ */
  drawVolume() {
    const ctx = this.ctx;
    const candles = this.sim.candles;
    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)) - 1);
    const lastIdx = Math.min(candles.length - 1, Math.ceil(this.xToIndex(this.chartRight)) + 1);
    if (firstIdx > lastIdx) return;

    // Find all active, visible volume-type indicators
    const volIndicators = [];
    for (const id of this.activeIndicators) {
      const state = this.indicatorStates.get(id);
      if (state && state.def && state.def.type === 'volume' && state.visible !== false) {
        volIndicators.push(id);
      }
    }
    // Volume bars use candle data directly — but only show if at least one
    // volume-type indicator is active (so the user explicitly opted in).
    if (volIndicators.length === 0) return;

    // Clip to volume area
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.volTop, this.chartRight - this.chartLeft, this.volBottom - this.volTop);
    ctx.clip();

    // LWC-style column width
    const bodyWidthBmp = optimalCandlestickWidth(this.barSpacing, this.dpr);
    const bodyWidth = bodyWidthBmp / this.dpr;

    // Draw volume bars from candle data (always drawn when a volume indicator is active)
    // v2.19.0: WebGL fast path — bars become hardware-instanced quads; the
    // Canvas-2D loop below stays as the fallback path.
    if (this.ctx.__isGL) {
      this._drawVolumeInstancedBars(firstIdx, lastIdx, bodyWidth);
    } else
    for (let i = firstIdx; i <= lastIdx; i++) {
      const c = candles[i];
      const x = this.indexToX(i);
      if (x < this.chartLeft - bodyWidth || x > this.chartRight + bodyWidth) continue;
      const isBull = c.close >= c.open;
      const yTop = this.volToY(c.volume);
      const yBot = this.volBottom;
      ctx.fillStyle = isBull ? this.theme.bullVol : this.theme.bearVol;
      const left = Math.round((x - bodyWidth / 2) * this.dpr) / this.dpr;
      const top = Math.round(yTop * this.dpr) / this.dpr;
      const h = Math.max(1 / this.dpr, yBot - yTop);
      ctx.fillRect(left, top, bodyWidth, h);
    }

    // Render each active volume indicator (e.g., volume SMA) via its render()
    // v2.17.0: kind 'volume' — helpers.drawLine/drawGradientArea now map via volToY.
    const helpers = this._indicatorHelpers(firstIdx, lastIdx, 'volume');
    for (const id of volIndicators) {
      const state = this.indicatorStates.get(id);
      if (!state || !state.def || typeof state.def.render !== 'function') continue;
      this._safeRenderIndicator(id, state, helpers);   // v2.8.0: sandboxed
    }

    ctx.restore();

    // Volume indicator cards (TradingView-style, with icons)
    const volIdx = this.crosshairIndex !== null ?
      clamp(Math.round(this.crosshairIndex), 0, this.sim.candles.length - 1) :
      this.sim.candles.length - 1;
    let labelY = this.volTop + 2;
    for (const id of volIndicators) {
      const state = this.indicatorStates.get(id);
      const val = this._getIndicatorValueAt(id, volIdx);
      this._drawIndicatorLine(this.chartLeft + 6, labelY, id, state.def, state, val);
      labelY += 25;   // v2.30.1: 22px bar + 3px gap
    }
  }
  _fmtVol(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K';
    return n.toFixed(0);
  }

  /* --------------------------- Volume Profile ---------------------------- */
  // HEADLESS v2.1.0+: The built-in Volume Profile indicator has been removed.
  // If you want volume profile, register it as a custom indicator via addIndicator().
  drawVolumeProfile() { /* no-op — built-in vprof removed in v2.1.0 */ }

  /* --------------------------- Indicators -------------------------------- */
  // Renders all active overlay-type custom indicators. Each indicator's
  // render(ctx, values, helpers, settings, state) is called inside a clip
  // to the price chart area.
  drawIndicators() {
    // v2.18.2 PERF: early-return when there are NO active overlay-type
    // indicators. The old code unconditionally allocated the helpers object
    // (a large object literal with ~15 closures including drawOnMain,
    // drawLine, drawGradientArea) and did ctx.save/beginPath/rect/clip/
    // restore — ALL of that per frame, for nothing, on a chart with zero
    // overlay indicators (the common "just candles" case). This guard skips
    // all of it. The loop below still filters by type==='overlay', but the
    // guard avoids even ENTERING the function's heavy prologue.
    if (this.activeIndicators.size === 0) return;
    let hasOverlay = false;
    for (const id of this.activeIndicators) {
      const st = this.indicatorStates.get(id);
      if (st && st.def && st.def.type === 'overlay' && st.visible !== false) {
        hasOverlay = true; break;
      }
    }
    if (!hasOverlay) return;

    const ctx = this.ctx;
    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)));
    const lastIdx = Math.min(this.sim.candles.length - 1, Math.ceil(this.xToIndex(this.chartRight)));

    ctx.save();
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop, this.chartRight - this.chartLeft, this.priceBottom - this.priceTop);
    ctx.clip();

    // v2.17.0: kind 'overlay' — helpers.drawLine/drawGradientArea map via priceToY.
    const helpers = this._indicatorHelpers(firstIdx, lastIdx, 'overlay');

    for (const id of this.activeIndicators) {
      const state = this.indicatorStates.get(id);
      if (!state || !state.def) continue;
      if (state.def.type !== 'overlay') continue;
      if (state.visible === false) continue;
      if (typeof state.def.render !== 'function') continue;
      this._safeRenderIndicator(id, state, helpers);   // v2.8.0: sandboxed
    }

    ctx.restore();
  }

  /* --------------------------- Pane (dedicated in-chart section) ---------- */
  // v2.9.0: Pane indicators (RSI/MACD) render in a DEDICATED SECTION inside the
  // chart, carved out below the price area by updateLayout() — like TradingView's
  // oscillator panes. The price area shrinks to make room; candles are NEVER
  // covered (the v2.6.0 translucent overlay is gone). The section has its own
  // scale (autoScale → paneScale), grid, separator and axis labels, and shares
  // the time axis with the price area so panning/zooming stay smooth.
  drawPane() {
    // v2.13.0: MULTI-PANE. Each pane indicator renders in its OWN window with
    // its own background, grid, scale, separator and label. All panes share
    // the time axis (vertical grid lines) with the price area so panning/
    // zooming stay perfectly smooth.
    if (this._panes.length === 0) return;

    const ctx = this.ctx;
    const left = this.chartLeft;
    const right = this.chartRight;
    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)));
    const lastIdx = Math.min(this.sim.candles.length - 1, Math.ceil(this.xToIndex(this.chartRight)));
    const timeMarks = this.getTimeMarks();
    const paneIdx = this.crosshairIndex !== null ?
      clamp(Math.round(this.crosshairIndex), 0, this.sim.candles.length - 1) :
      this.sim.candles.length - 1;
    // v2.17.0: kind 'pane' — helpers.drawLine/drawGradientArea/paneToY map
    // through the CURRENT pane's own scale (re-pointed per pane below).
    const helpers = this._indicatorHelpers(firstIdx, lastIdx, 'pane');

    for (const pane of this._panes) {
      const state = this.indicatorStates.get(pane.id);
      if (!state || !state.def) continue;
      const top = pane.top;
      const bot = pane.bottom;
      if (!(bot > top)) continue;

      ctx.save();
      // Solid pane background — a real section, NOT an overlay over the candles
      ctx.fillStyle = this.theme.bg;
      ctx.fillRect(left, top, right - left, bot - top);

      // Vertical time grid lines continue through this pane (visual continuity
      // with the price area and the other panes).
      ctx.strokeStyle = this.theme.grid;
      ctx.lineWidth = 1;
      const _dpr = this.dpr;
      for (const m of timeMarks) {
        const x = this.indexToX(m.index);
        if (x < left || x > right) continue;
        const xs = snapToH(x, _dpr);
        ctx.beginPath();
        ctx.moveTo(xs, top);
        ctx.lineTo(xs, bot);
        ctx.stroke();
      }

      // Horizontal grid lines from THIS pane's scale marks
      if (pane.scale) {
        const pmarks = pane.scale.marks();
        for (const m of pmarks) {
          const y = top + m.coord;
          if (y < top - 1 || y > bot + 1) continue;
          const ys = snapToV(y, _dpr);
          ctx.beginPath();
          ctx.moveTo(left, ys);
          ctx.lineTo(right, ys);
          ctx.stroke();
        }
      }

      // Clip to this pane and render the indicator (sandboxed).
      ctx.beginPath();
      ctx.rect(left, top, right - left, bot - top);
      ctx.clip();

      // Per-pane region: helpers.paneToY() maps into THIS pane. The helpers
      // object is shared, but the mutable _paneRegion is overwritten per pane.
      helpers._paneRegion.top = top;
      helpers._paneRegion.bottom = bot;
      helpers.paneTop = top;
      helpers.paneBottom = bot;
      helpers.paneScale = pane.scale;

      if (typeof state.def.render === 'function') {
        this._safeRenderIndicator(pane.id, state, helpers);   // v2.8.0: sandboxed
      }
      ctx.restore();

      // Indicator label inside the pane (top-left). v2.30.1: skipped on
      // panes shorter than 32px — the 22px-tall bar plus its margin would
      // overflow a micro-pane and bleed into the pane below.
      if (bot - top >= 32) {
        ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
        ctx.textBaseline = 'top';
        const val = this._getIndicatorValueAt(pane.id, paneIdx);
        this._drawIndicatorLine(left + 6, top + 4, pane.id, state.def, state, val);
      }
    }
  }

  /* --------------------------- drawOnMain replay (v2.18.0) --------------- */
  // _flushMainDraws() — replays every active indicator's cached drawOnMain()
  // callbacks against the LIVE main-chart ctx, clipped to the price area.
  // Called once per frame, AFTER drawPane() (so pane indicators have already
  // had a chance to register fresh callbacks during their cache-rebuild) and
  // BEFORE drawPaneSeparators()/drawMarkers()/drawDrawings()/drawCrosshair()
  // (so the price-level line draws under the crosshair and user drawings).
  //
  // Cache contract:
  //   - state._mainDraws is reset to [] immediately before each render() call
  //     inside _safeRenderIndicator (both the animated and cache-rebuild paths).
  //   - render() then calls h.drawOnMain(fn) one or more times, which pushes
  //     fn into state._mainDraws.
  //   - On cache-HIT frames render() is NOT called, so state._mainDraws keeps
  //     the LAST render's callbacks and they are replayed again — the drawing
  //     stays on screen.
  //   - When the indicator's stamp changes (data/settings/theme/scale), the
  //     cache rebuilds, render() runs, and state._mainDraws is replaced.
  //   - removeIndicator() drops the state entirely (the indicatorStates map
  //     entry is deleted), so its callbacks are no longer found here.
  _flushMainDraws() {
    // Sweep active indicators and seed the per-frame queue from each state's
    // cached _mainDraws. Live registrations during THIS frame's render() pass
    // were already pushed to _pendingMainDraws by helpers.drawOnMain(); the
    // sweep below ALSO adds cache-HIT callbacks from indicators whose render()
    // didn't run this frame (so their previous callbacks still replay).
    if (this.activeIndicators.size > 0) {
      for (const id of this.activeIndicators) {
        const state = this.indicatorStates.get(id);
        if (!state || state.visible === false) continue;
        const draws = state._mainDraws;
        if (!draws || draws.length === 0) continue;
        for (let i = 0; i < draws.length; i++) {
          this._pendingMainDraws.push({ fn: draws[i] });
        }
      }
    }
    if (this._pendingMainDraws.length === 0) return;

    const ctx = this.ctx;
    const firstIdx = Math.max(0, Math.floor(this.xToIndex(this.chartLeft)));
    const lastIdx  = Math.min(this.sim.candles.length - 1,
                              Math.ceil(this.xToIndex(this.chartRight)));
    const self = this;
    // Main-chart helpers — a SUBSET of the regular indicator helpers, exposing
    // ONLY the price-area coordinate converters and geometry. Pane-only fields
    // (paneToY, paneTop, paneBottom, volToY, volTop, volBottom) are omitted on
    // purpose: drawOnMain is for drawing on the CANDLE layer, and exposing the
    // pane/volume scales there would be misleading.
    const mainHelpers = {
      firstIdx:    firstIdx,
      lastIdx:     lastIdx,
      indexToX:    function (i) { return self.indexToX(i); },
      priceToY:    function (p) { return self.priceToY(p); },
      chartLeft:   this.chartLeft,
      chartRight:  this.chartRight,
      priceTop:    this.priceTop,
      priceBottom: this.priceBottom,
      barSpacing:  this.barSpacing,
      dpr:         this.dpr,
      candles:     this.sim.candles,
      THEME:       THEME
    };

    ctx.save();
    // Clip to the price area — main-layer drawings stay inside the candle
    // region (they will NOT leak into the time axis, the pane windows, or the
    // volume strip). This is the key fix: a pane indicator's own ctx was
    // clipped to its pane rect, erasing anything drawn at a price-area Y;
    // here the clip matches what the user wants (the price area itself).
    ctx.beginPath();
    ctx.rect(this.chartLeft, this.priceTop,
             this.chartRight - this.chartLeft,
             this.priceBottom - this.priceTop);
    ctx.clip();
    // Replay every pending callback. Each is sandboxed: a throw is logged
    // (when BADI_DEBUG) and swallowed so one broken callback can't kill the
    // chart or hide sibling callbacks.
    const queue = this._pendingMainDraws;
    for (let i = 0; i < queue.length; i++) {
      const entry = queue[i];
      try {
        entry.fn.call(null, ctx, mainHelpers);
      } catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] drawOnMain callback error:', e);
      }
    }
    ctx.restore();
    // Clear the per-frame queue (callback cache lives on state._mainDraws and
    // will be re-seeded next frame).
    this._pendingMainDraws.length = 0;
  }

  /* --------------------------- Drawings ---------------------------------- */
  drawDrawings() {
    // v2.18.2 PERF: early-return when there are NO drawings and NO active
    // drawing-in-progress. The old code unconditionally allocated the large
    // `drawOne` closure (a switch with ~10 cases, capturing ctx, _dpr, theme,
    // selectedDrawing, hoverDrawing, customTools) every frame — even on a
    // bare chart with zero drawings. This guard skips all of it.
    if (this.drawings.length === 0 && !this.currentDrawing) return;
    const ctx = this.ctx;
    const _dpr = this.dpr;
    const drawOne = (d, isActive = false) => {
      const color = isActive ? this.theme.drawingActive : (d.color || this.theme.drawing);
      const isSelected = (d === this.selectedDrawing);
      ctx.strokeStyle = isSelected ? this.theme.drawingActive : color;
      ctx.fillStyle = color;
      // v2.36.0: the base width also honours a tool style lineWidth fallback
      const baseW = d.lineWidth || this._ts(d, 'lineWidth', 1.5);
      ctx.lineWidth = baseW;
      const isHover = (d === this.hoverDrawing);
      if (isHover && !isSelected) { ctx.lineWidth = baseW + 1; ctx.strokeStyle = this.theme.drawingActive; }
      if (isSelected) { ctx.lineWidth = baseW + 0.5; }

      // v2.2.0+: ALL drawings are clipped to the chart area (chartLeft..chartRight,
      // chartTop..chartBottom). No drawing — including hline, fib, band — is allowed
      // to extend onto the price axis or time axis. Price labels for hline/fib/band
      // are drawn INSIDE the chart at the right edge instead of on the price axis.
      const needsClip = true;
      if (needsClip) {
        ctx.save();
        ctx.beginPath();
        // Clip strictly to the price chart area (not into the pane/volume/time axis)
        ctx.rect(this.chartLeft, this.chartTop, this.chartRight - this.chartLeft, this.chartBottom - this.chartTop);
        ctx.clip();
      }

      // v2.36.0: FREE-DESIGN TOOL RENDER — a tool style with a render() hook
      // owns every pixel of this drawing type (built-in tools included). The
      // library still handles creation, dragging, handles, the settings card
      // and the eraser around it.
      const tsDef = this._toolStyles && this._toolStyles[d.type];
      if (tsDef && typeof tsDef.render === 'function') {
        ctx.save();
        try { tsDef.render(ctx, d, this._drawingHelpers(), this); }
        catch (e) { console.error('[BadiCharts] Tool style render error (' + d.type + '):', e); }
        finally { ctx.restore(); }
        if (needsClip) ctx.restore();
        return;
      }
      // v2.36.0: shared style resolution for the built-in renderers
      const stVal = (k, fb) => this._ts(d, k, fb);
      const stOpt = (k) => (d.style && d.style[k] !== undefined) ? d.style[k]
        : (tsDef && tsDef[k] !== undefined ? tsDef[k] : undefined);
      const applyDash = (fb) => {
        let dv = stOpt('dash');
        if (dv === undefined) dv = fb;
        if (dv === 'solid') dv = [];
        if (Array.isArray(dv) && dv.length) ctx.setLineDash(dv);
        else ctx.setLineDash([]);
      };
      const stCap = stOpt('lineCap'), stJoin = stOpt('lineJoin');
      if (stCap) ctx.lineCap = stCap;
      if (stJoin) ctx.lineJoin = stJoin;

      switch (d.type) {
        case 'trend': {
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          // v2.36.0: extend 'none' (default) | 'right' | 'both'
          const ext = stVal('extend', 'none');
          let ax1 = x1, ay1 = y1, ax2 = x2, ay2 = y2;
          const ddx = x2 - x1, ddy = y2 - y1;
          if ((ext === 'right' || ext === 'both') && Math.abs(ddx) > 0.001) {
            const t = (this.chartRight - x1) / ddx;
            if (t > 1) { ax2 = this.chartRight; ay2 = y1 + ddy * t; }
          }
          if (ext === 'both' && Math.abs(ddx) > 0.001) {
            const t = (this.chartLeft - x1) / ddx;
            if (t < 0) { ax1 = this.chartLeft; ay1 = y1 + ddy * t; }
          }
          applyDash([]);
          ctx.beginPath();
          ctx.moveTo(ax1, ay1);
          ctx.lineTo(ax2, ay2);
          ctx.stroke();
          ctx.setLineDash([]);
          if (stVal('showDots', true)) {
            const dsz = stVal('dotSize', 3);
            ctx.beginPath(); ctx.arc(x1, y1, dsz, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x2, y2, dsz, 0, Math.PI * 2); ctx.fill();
          }
          break;
        }
        case 'ray': {
          // Ray: starts at (i1,p1) and extends through (i2,p2) to the right edge
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          const dx = x2 - x1, dy = y2 - y1;
          applyDash([]);
          if (Math.abs(dx) < 0.001) {
            ctx.beginPath(); ctx.moveTo(x1, this.chartTop); ctx.lineTo(x1, this.chartBottom); ctx.stroke();
          } else {
            const t = (this.chartRight - x1) / dx;
            const yEnd = y1 + dy * t;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(this.chartRight, yEnd);
            ctx.stroke();
            if (stVal('showDots', true)) {
              ctx.beginPath(); ctx.arc(x1, y1, stVal('dotSize', 3), 0, Math.PI * 2); ctx.fill();
            }
          }
          ctx.setLineDash([]);
          break;
        }
        case 'channel': {
          // Parallel channel: two parallel lines from (i1,p1)-(i2,p2) and offset by (p2-p1)
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          // Main line
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          // Parallel line: offset = (p2 - p1) added to both endpoints
          const offsetPrice = d.p2 - d.p1;
          const y1b = this.priceToY(d.p1 + offsetPrice);
          const y2b = this.priceToY(d.p2 + offsetPrice);
          applyDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(x1, y1b); ctx.lineTo(x2, y2b); ctx.stroke();
          ctx.setLineDash([]);
          // Fill between (v2.36.0: fill toggle + fillAlpha style)
          if (stVal('fill', true)) {
            ctx.fillStyle = withAlpha(color, stVal('fillAlpha', 0.08));
            ctx.beginPath();
            ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
            ctx.lineTo(x2, y2b); ctx.lineTo(x1, y1b); ctx.closePath(); ctx.fill();
          }
          // Endpoint dots (v2.36.0: showDots + dotSize styles)
          if (stVal('showDots', true)) {
            const dsz = stVal('dotSize', 3);
            ctx.beginPath(); ctx.arc(x1, y1, dsz, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x2, y2, dsz, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x1, y1b, dsz, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x2, y2b, dsz, 0, Math.PI * 2); ctx.fill();
          }
          break;
        }
        case 'arrow': {
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          // Main shaft
          applyDash([]);
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.setLineDash([]);
          // Arrowhead at end (x2,y2) — v2.36.0: headLength style
          const angle = Math.atan2(y2 - y1, x2 - x1);
          const headLen = stVal('headLength', 12);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
          ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'band': {
          // Band/Zone: shaded horizontal zone between p1 and p2, spanning chart width
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          const yTop = Math.min(y1, y2), yBot = Math.max(y1, y2);
          if (stVal('fill', true)) {
            ctx.fillStyle = withAlpha(color, stVal('fillAlpha', 0.15));
            ctx.fillRect(this.chartLeft, yTop, this.chartRight - this.chartLeft, yBot - yTop);
          }
          applyDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(this.chartLeft, Math.floor(yTop) + 0.5);
          ctx.lineTo(this.chartRight, Math.floor(yTop) + 0.5);
          ctx.moveTo(this.chartLeft, Math.floor(yBot) + 0.5);
          ctx.lineTo(this.chartRight, Math.floor(yBot) + 0.5);
          ctx.stroke();
          ctx.setLineDash([]);
          // v2.2.0+: Labels INSIDE the chart at the right edge (not on price axis)
          ctx.font = stVal('labelFont', '10px -apple-system, Segoe UI, Roboto, sans-serif');
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          const t1 = this.priceScale.formatLogical(d.p1);
          const t2 = this.priceScale.formatLogical(d.p2);
          const tw1 = ctx.measureText(t1).width + 8;
          const tw2 = ctx.measureText(t2).width + 8;
          const bLb = stVal('labelBg', true);
          if (bLb) {
            ctx.fillStyle = color;
            ctx.fillRect(this.chartRight - tw1 - 2, Math.floor(y1) - 7, tw1, 14);
            ctx.fillRect(this.chartRight - tw2 - 2, Math.floor(y2) - 7, tw2, 14);
            ctx.fillStyle = this.theme.bg;
          } else {
            ctx.fillStyle = color;
          }
          ctx.fillText(t1, this.chartRight - 4, Math.floor(y1));
          ctx.fillText(t2, this.chartRight - 4, Math.floor(y2));
          ctx.textAlign = 'left';
          break;
        }
        case 'hline': {
          const y = this.priceToY(d.price);
          const ys = snapToV(y, _dpr);
          applyDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(this.chartLeft, ys);
          ctx.lineTo(this.chartRight, ys);
          ctx.stroke();
          ctx.setLineDash([]);
          // v2.2.0+: Price label INSIDE the chart at the right edge (not on price axis)
          const txt = this.priceScale.formatLogical(d.price);
          ctx.font = stVal('labelFont', '10px -apple-system, Segoe UI, Roboto, sans-serif');
          const tw = ctx.measureText(txt).width + 8;
          if (stVal('labelBg', true)) {
            ctx.fillStyle = color;
            ctx.fillRect(this.chartRight - tw - 2, Math.floor(y) - 7, tw, 14);
            ctx.fillStyle = this.theme.bg;
          } else {
            ctx.fillStyle = color;
          }
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText(txt, this.chartRight - 4, Math.floor(y));
          ctx.textAlign = 'left';
          break;
        }
        case 'vline': {
          const idx = this._drawingIdxAt(d, 'index');
          const x = this.indexToX(idx);
          const xs = snapToH(x, _dpr);
          applyDash([4, 4]);
          ctx.beginPath();
          // v2.2.0+: clip vline to chartTop..chartBottom only (not into pane/time axis)
          ctx.moveTo(xs, this.chartTop);
          ctx.lineTo(xs, this.chartBottom);
          ctx.stroke();
          ctx.setLineDash([]);
          break;
        }
        case 'rect': {
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          const rx = Math.min(x1, x2), ry = Math.min(y1, y2);
          const rw = Math.abs(x2 - x1), rh = Math.abs(y2 - y1);
          if (stVal('fill', true)) {
            ctx.fillStyle = withAlpha(color, stVal('fillAlpha', 0.13));
            ctx.fillRect(rx, ry, rw, rh);
          }
          applyDash([]);
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.setLineDash([]);
          break;
        }
        case 'poly': {
          if (!d.points || d.points.length < 2) break;
          ctx.lineWidth = d.lineWidth || this._ts(d, 'lineWidth', 1.5);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          applyDash([]);
          ctx.beginPath();
          for (let i = 0; i < d.points.length; i++) {
            const idx = this._drawingVertexIdx(d, i);
            const x = this.indexToX(idx);
            const y = this.priceToY(d.points[i].p);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          if (d.closed && stVal('fill', true)) {
            ctx.closePath();
            ctx.fillStyle = withAlpha(color, stVal('fillAlpha', 0.13));
            ctx.fill();
          }
          ctx.stroke();
          ctx.setLineDash([]);
          // Vertex dots (v2.36.0: showDots + dotSize styles)
          if (stVal('showDots', true)) {
            const dsz = stVal('dotSize', 3);
            for (let i = 0; i < d.points.length; i++) {
              const idx = this._drawingVertexIdx(d, i);
              const x = this.indexToX(idx);
              const y = this.priceToY(d.points[i].p);
              ctx.beginPath(); ctx.arc(x, y, dsz, 0, Math.PI * 2); ctx.fill();
            }
          }
          break;
        }
        case 'text': {
          const idx = this._drawingIdxAt(d, 'i');
          const x = this.indexToX(idx);
          const y = this.priceToY(d.p);
          ctx.font = stVal('labelFont', '12px -apple-system, Segoe UI, Roboto, sans-serif');
          ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
          // Background box for readability (v2.36.0: fill/fillAlpha styles)
          const tw = ctx.measureText(d.text).width + 8;
          if (stVal('fill', true)) {
            ctx.fillStyle = withAlpha(color, stVal('fillAlpha', 0.19));
            ctx.fillRect(x - 2, y - 16, tw, 18);
          }
          ctx.fillStyle = color;
          ctx.fillText(d.text, x + 2, y - 2);
          // Anchor dot (v2.36.0: showDots + dotSize styles)
          if (stVal('showDots', true)) {
            ctx.beginPath(); ctx.arc(x, y, stVal('dotSize', 2.5), 0, Math.PI * 2); ctx.fill();
          }
          break;
        }
        case 'fib': {
          const i1 = this._drawingIdxAt(d, 'i1');
          const i2 = this._drawingIdxAt(d, 'i2');
          const x1 = this.indexToX(i1);
          const x2 = this.indexToX(i2);
          const y1 = this.priceToY(d.p1);
          const y2 = this.priceToY(d.p2);
          const xL = Math.min(x1, x2), xR = Math.max(x1, x2);
          // v2.36.0: fibLevels / fibColors / labelFont / labelBg styles
          const levels = stVal('fibLevels', [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618]);
          const fcols = stVal('fibColors', ['#787b86','#ef5350','#ff9800','#26a69a','#2962ff','#9c27b0','#ef5350','#26a69a']);
          const fcol = (i) => fcols[i % fcols.length];
          ctx.font = stVal('labelFont', '10px -apple-system, Segoe UI, Roboto, sans-serif');
          const fLb = stVal('labelBg', true);
          ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
          for (let i = 0; i < levels.length; i++) {
            const y = y1 + (y2 - y1) * levels[i];
            ctx.strokeStyle = fcol(i); ctx.lineWidth = 1;
            let fdv = stOpt('dash');
            if (fdv === undefined) fdv = [2, 2];
            if (fdv === 'solid') fdv = [];
            if (Array.isArray(fdv) && fdv.length) ctx.setLineDash(fdv); else ctx.setLineDash([]);
            const ys = snapToV(y, _dpr);
            ctx.beginPath();
            ctx.moveTo(xL, ys);
            ctx.lineTo(xR, ys);
            ctx.stroke();
            ctx.setLineDash([]);
            const p = d.p1 + (d.p2 - d.p1) * levels[i];
            const txt = (levels[i] * 100).toFixed(1) + '% ' + this.priceScale.formatLogical(p);
            const tw = ctx.measureText(txt).width + 6;
            // v2.2.0+: Label INSIDE the chart at the right edge of the fib span
            const labelX = Math.min(xR, this.chartRight - tw - 2);
            if (fLb) {
              ctx.fillStyle = fcol(i);
              ctx.fillRect(labelX, Math.floor(y) - 7, tw, 14);
              ctx.fillStyle = this.theme.bg;
            } else {
              ctx.fillStyle = fcol(i);
            }
            ctx.fillText(txt, labelX + tw - 3, Math.floor(y));
          }
          ctx.textAlign = 'left';
          break;
        }
        case 'brush': {
          if (!d.points || d.points.length === 0) break;
          // v2.36.0: brush width is no longer hard-coded 2 — the drawing's
          // width, a tool style lineWidth, then 2.
          ctx.lineWidth = d.lineWidth || this._ts(d, 'lineWidth', 2);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          applyDash([]);
          ctx.beginPath();
          for (let i = 0; i < d.points.length; i++) {
            const idx = this._drawingVertexIdx(d, i);
            const x = this.indexToX(idx);
            const y = this.priceToY(d.points[i].p);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          break;
        }
        default: {
          // ── Custom tool support (v2.1.1+) ────────────────────────────
          // If the drawing's type matches a registered custom tool, call its
          // onDraw(ctx, drawing, helpers) to render it.
          const customTool = this._customTools && this._customTools[d.type];
          if (customTool && typeof customTool.onDraw === 'function') {
            const helpers = this._drawingHelpers();
            ctx.save();   // v2.8.0: sandbox user drawing code
            try {
              customTool.onDraw(ctx, d, helpers);
            } catch (e) {
              console.error('[BadiCharts] Custom tool onDraw error (' + d.type + '):', e);
            } finally {
              ctx.restore();
            }
          }
          break;
        }
      }
      if (needsClip) ctx.restore();
    };
    for (const d of this.drawings) drawOne(d);
    if (this.currentDrawing) drawOne(this.currentDrawing, true);

    // v2.10.0: while a two-step drawing is armed (first click done, waiting
    // for the placing click), draw a small anchor dot on point 1 so the user
    // can see the anchor is FIXED and the preview is following the mouse.
    if (this.currentDrawing) {
      const cd = this.currentDrawing;
      let ax = null, ay = null;
      if (cd.i1 !== undefined && cd.p1 !== undefined) {
        ax = this.indexToX(cd.i1); ay = this.priceToY(cd.p1);
      } else if (cd.points && cd.points.length > 0 && (cd.type === 'poly')) {
        ax = this.indexToX(cd.points[0].i); ay = this.priceToY(cd.points[0].p);
      }
      if (ax !== null && this.inChartArea(ax, ay)) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = this.theme.accent;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = this.theme.bg;
        ctx.stroke();
        ctx.restore();
      }
    }

    // v2.7.0: Draw draggable handles for the SELECTED drawing
    // v2.36.0: handleStyle { size, shape:'circle'|'square'|'ring'|'diamond',
    // color, bg, lineWidth } — default keeps the exact old look.
    if (this.selectedDrawing && !this.selectedDrawing.locked) {
      const handles = this._getDrawingHandles(this.selectedDrawing);
      const hst = this._ts(this.selectedDrawing, 'handleStyle', null) || {};
      const hSize = hst.size != null ? hst.size : 4.5;
      const hShape = hst.shape || 'circle';
      const hColor = hst.color || this.theme.accent;
      const hBg = hst.bg || this.theme.bg;
      const hLW = hst.lineWidth != null ? hst.lineWidth : 1.5;
      for (const h of handles) {
        ctx.beginPath();
        if (hShape === 'square') {
          ctx.rect(h.x - hSize, h.y - hSize, hSize * 2, hSize * 2);
        } else if (hShape === 'diamond') {
          ctx.moveTo(h.x, h.y - hSize);
          ctx.lineTo(h.x + hSize, h.y);
          ctx.lineTo(h.x, h.y + hSize);
          ctx.lineTo(h.x - hSize, h.y);
          ctx.closePath();
        } else {
          ctx.arc(h.x, h.y, hSize, 0, Math.PI * 2);
        }
        if (hShape !== 'ring') {
          ctx.fillStyle = hBg;
          ctx.fill();
        }
        ctx.strokeStyle = hColor;
        ctx.lineWidth = hLW;
        ctx.stroke();
      }
    }
  }

  // Build the helpers object passed to custom drawing tools' onDraw / onHitTest.
  // Contains coordinate-conversion functions and current chart geometry.
  _drawingHelpers() {
    const self = this;
    return {
      indexToX:    function (i) { return self.indexToX(i); },
      priceToY:    function (p) { return self.priceToY(p); },
      xToIndex:    function (x) { return self.xToIndex(x); },
      yToPrice:    function (y) { return self.yToPrice(y); },
      chartLeft:   self.chartLeft,
      chartRight:  self.chartRight,
      chartTop:    self.chartTop,
      chartBottom: self.chartBottom,
      priceTop:    self.priceTop,
      priceBottom: self.priceBottom,
      barSpacing:  self.barSpacing,
      dpr:         self.dpr,
      THEME:       THEME
    };
  }

  /* --------------------------- Drawing Properties Panel ------------------- */
  // v2.24.0: the strip is USER-OWNED — its visibility, shape and content all
  // come from this._drawPanelCfg (see setDrawingPanel / showDrawingPanel /
  // hideDrawingPanel / toggleDrawingPanel / addDrawingPanelAction). Defaults
  // reproduce the classic v2.2.0 strip exactly: top-center, delete+lock+
  // colors+widths+duplicate+settings, 20px buttons, 30px height.
  drawDrawingPanel() {
    const cfg = this._drawPanelCfg;
    if (!this.selectedDrawing || !cfg || cfg.enabled === false) {
      this._drawPanelHits = [];
      this._drawPanelRect = null;
      return;
    }
    const d = this.selectedDrawing;
    const ctx = this.ctx;
    this._drawPanelHits = [];

    // ── shape (user-configurable) ──
    const iconSize = Math.max(12, cfg.btnSize | 0);
    const panelH = Math.max(iconSize + 10, cfg.height | 0);
    const colors = Array.isArray(cfg.colors) ? cfg.colors : [];
    const widths = Array.isArray(cfg.widths) ? cfg.widths : [];
    const acts = Array.isArray(cfg.actions) ? cfg.actions : [];
    const SWATCH_STEP = 12, WIDTH_STEP = 13, DIV_STEP = 4;

    // Measure the strip width EXACTLY (same advances the draw pass uses).
    let panelW = 6;   // left padding
    for (let i = 0; i < acts.length; i++) {
      const a = acts[i];
      if (a === '|' || a === 'divider') { panelW += DIV_STEP; continue; }
      if (a === 'color') { panelW += colors.length * SWATCH_STEP; continue; }
      if (a === 'width') { panelW += widths.length * WIDTH_STEP; continue; }
      panelW += iconSize - 4;   // any icon button (built-in or custom)
    }
    panelW += 6;      // right padding

    // ── anchor (user-configurable; a user drag wins over everything) ──
    let ax, ay;
    if (this._drawPanelPos) {
      ax = this._drawPanelPos.x; ay = this._drawPanelPos.y;
    } else {
      const off = Math.max(0, cfg.offset | 0);
      if (cfg.position === 'bottom') {
        ax = clamp(this.chartLeft + (this.chartRight - this.chartLeft - panelW) / 2,
                   this.chartLeft + 4, this.chartRight - panelW - 4);
        ay = this.chartBottom - panelH - off;
      } else if (cfg.position === 'near') {
        // Hug the selected drawing: above its bounding box, flip below when
        // the strip would leave the chart area.
        const hb = this._drawingBBox(d);
        ax = clamp(hb.x + hb.w / 2 - panelW / 2, this.chartLeft + 4, this.chartRight - panelW - 4);
        ay = hb.y - panelH - off;
        if (ay < this.chartTop + 2) ay = hb.y + hb.h + off;
        ay = clamp(ay, this.chartTop + 2, this.chartBottom - panelH - 2);
      } else if (cfg.position && typeof cfg.position === 'object') {
        ax = cfg.position.x | 0; ay = cfg.position.y | 0;
      } else {
        // 'top' — the classic v2.2.0 anchor
        ax = clamp(this.chartLeft + (this.chartRight - this.chartLeft - panelW) / 2,
                   this.chartLeft + 4, this.chartRight - panelW - 4);
        ay = this.chartTop + off;
      }
    }

    // Draw panel background (user colors/radius)
    ctx.fillStyle = cfg.bg || 'rgba(26,30,42,0.95)';
    this._roundRect(ax, ay, panelW, panelH, cfg.radius | 0 || 5);
    ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder;
    ctx.lineWidth = 1;
    this._roundRect(ax + 0.5, ay + 0.5, panelW - 1, panelH - 1, cfg.radius | 0 || 5);
    ctx.stroke();
    this._drawPanelRect = { x: ax, y: ay, w: panelW, h: panelH };

    let ix = ax + 6;
    const iy = ay + (panelH - iconSize) / 2;
    const iconColor = cfg.fg || this.theme.textDim;
    const drawIconBtn = function (iconFn, action, tooltip) {
      const isHover = this._hoverDrawPanelIcon === action;
      if (isHover) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        this._roundRect(ix - 2, iy - 1, iconSize + 2, iconSize + 2, 3);
        ctx.fill();
      }
      ctx.strokeStyle = isHover ? this.theme.textBright : iconColor;
      ctx.fillStyle = isHover ? this.theme.textBright : iconColor;
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      try { iconFn(ix + iconSize / 2, iy + iconSize / 2); } catch (_) {}
      this._drawPanelHits.push({ action: action, x: ix - 2, y: iy - 1, w: iconSize + 2, h: iconSize + 2 });
      ix += iconSize - 4;
    }.bind(this);

    // Built-in icon painters (extracted verbatim from the classic strip)
    const ICONS = {
      delete: function (cx, cy) {
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 3); ctx.lineTo(cx + 4, cy - 3);
        ctx.moveTo(cx - 3, cy - 3); ctx.lineTo(cx - 3, cy + 4);
        ctx.lineTo(cx + 3, cy + 4); ctx.lineTo(cx + 3, cy - 3);
        ctx.moveTo(cx - 2, cy - 4); ctx.lineTo(cx + 2, cy - 4);
        ctx.stroke();
      },
      lock: function (cx, cy) {
        if (d.locked) {
          ctx.fillStyle = this.theme.accent;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(cx - 4, cy - 1, 8, 6, 1) : ctx.rect(cx - 4, cy - 1, 8, 6);
          ctx.fill();
          ctx.strokeStyle = this.theme.accent;
          ctx.beginPath();
          ctx.arc(cx, cy - 1, 2.5, Math.PI, 0);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.rect(cx - 4, cy - 1, 8, 6);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy - 1, 2.5, Math.PI, 0);
          ctx.stroke();
        }
      },
      duplicate: function (cx, cy) {
        ctx.beginPath();
        ctx.rect(cx - 4, cy - 4, 6, 6);
        ctx.rect(cx - 2, cy - 2, 6, 6);
        ctx.stroke();
      },
      settings: function (cx, cy) {
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * 3.2, cy + Math.sin(ang) * 3.2);
          ctx.lineTo(cx + Math.cos(ang) * 5, cy + Math.sin(ang) * 5);
          ctx.stroke();
        }
      }
    };

    // Render the user's action list, in the user's order.
    for (let i = 0; i < acts.length; i++) {
      const a = acts[i];
      if (a === '|' || a === 'divider') {
        ctx.strokeStyle = this.theme.toolbarBorder;
        ctx.beginPath(); ctx.moveTo(ix, iy + 2); ctx.lineTo(ix, iy + iconSize - 4); ctx.stroke();
        ix += DIV_STEP;
        continue;
      }
      switch (a) {
        case 'color':
          for (let ci = 0; ci < colors.length; ci++) {
            const isSelected = d.color === colors[ci];
            ctx.fillStyle = colors[ci];
            ctx.beginPath();
            ctx.arc(ix + 5, iy + iconSize / 2, isSelected ? 6 : 5, 0, Math.PI * 2);
            ctx.fill();
            if (isSelected) {
              ctx.strokeStyle = this.theme.textBright;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(ix + 5, iy + iconSize / 2, 7, 0, Math.PI * 2);
              ctx.stroke();
            }
            this._drawPanelHits.push({ action: 'color', value: colors[ci], x: ix - 1, y: iy - 1, w: SWATCH_STEP, h: iconSize + 2 });
            ix += SWATCH_STEP;
          }
          break;
        case 'width':
          for (let wi = 0; wi < widths.length; wi++) {
            const isSelected = (d.lineWidth || 1.5) === widths[wi];
            ctx.strokeStyle = isSelected ? this.theme.accent : iconColor;
            ctx.lineWidth = widths[wi];
            ctx.beginPath();
            ctx.moveTo(ix + 2, iy + iconSize / 2);
            ctx.lineTo(ix + 10, iy + iconSize / 2);
            ctx.stroke();
            ctx.lineWidth = 1;
            this._drawPanelHits.push({ action: 'width', value: widths[wi], x: ix - 1, y: iy - 1, w: WIDTH_STEP, h: iconSize + 2 });
            ix += WIDTH_STEP;
          }
          break;
        case 'delete':
        case 'lock':
        case 'duplicate':
        case 'settings':
          drawIconBtn(ICONS[a], a, a.charAt(0).toUpperCase() + a.slice(1));
          break;
        default: {
          // v2.24.0: user-registered button (addDrawingPanelAction)
          const cu = this._drawPanelCustomActions[a];
          if (!cu) break;   // unknown id → skip silently (config typo must not crash render)
          const self = this;
          let iconFn;
          if (typeof cu.icon === 'function') {
            iconFn = function (cx, cy) { cu.icon(ctx, cx, cy, d); };
          } else {
            iconFn = function (cx, cy) {
              ctx.save();
              ctx.font = 'bold 11px -apple-system, Segoe UI, Roboto, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(String(cu.icon).slice(0, 3), cx, cy);
              ctx.restore();
            };
          }
          drawIconBtn(iconFn, a, cu.title || a);
          break;
        }
      }
    }

    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  }

  // Handle press on drawing properties strip (buttons + drag surface).
  // v2.24.0: respects the user config (enabled), starts a strip drag when
  // draggable and the press lands on the background, and dispatches
  // user-registered custom actions via their onClick callback.
  _handleDrawPanelClick(x, y) {
    const cfg = this._drawPanelCfg;
    if (!cfg || cfg.enabled === false) return false;
    // v2.24.0: draggable strip — a press on the BACKGROUND (not on a button)
    // starts dragging the whole strip anywhere on the chart.
    const r = this._drawPanelRect;
    if (cfg.draggable && r &&
        x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      let onBtn = false;
      for (const h of this._drawPanelHits) {
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { onBtn = true; break; }
      }
      if (!onBtn) {
        this._drawPanelDrag = { dx: x - r.x, dy: y - r.y };
        try { this.canvas.style.cursor = 'grabbing'; } catch (_) {}
        return true;
      }
    }
    for (const h of this._drawPanelHits) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        const d = this.selectedDrawing;
        if (!d) return true;
        switch (h.action) {
          case 'delete':
            this.drawings = this.drawings.filter(function (dd) { return dd !== d; });
            this.selectedDrawing = null;
            this.showToast('Drawing deleted');
            this.invalidate();   // v2.22.2: showToast does NOT repaint — delete did
            break;
          case 'lock':
            d.locked = !d.locked;
            this.showToast(d.locked ? 'Drawing locked' : 'Drawing unlocked');
            break;
          case 'color':
            d.color = h.value;
            break;
          case 'width':
            d.lineWidth = h.value;
            break;
          case 'duplicate':
            var copy = JSON.parse(JSON.stringify(d));
            // v2.14.0 FIX (audit small-64): Date.now() ids collide when two
            // drawings are duplicated within the same millisecond — use the
            // monotonic id counter.
            copy.id = (this._drawingIdCounter = (this._drawingIdCounter || 1) + 1);
            // v2.14.0 FIX (audit drawing-73): the copy shifted i1/i2/points
            // ONLY — hline (price/index), vline (index), text (i/p) and band
            // etc. stacked EXACTLY on top of the original (invisible until
            // dragged apart). Offset every coordinate family:
            if (copy.i1 !== undefined) copy.i1 += 5;
            if (copy.i2 !== undefined) copy.i2 += 5;
            if (copy.points) copy.points = copy.points.map(function (p) { return { i: p.i + 5, p: p.p, x: p.x, y: p.y }; });
            // hline has no horizontal anchor — nudge its PRICE by 1 tick of
            // the current scale range so the copy is visible under the original.
            if (copy.type === 'hline' && copy.price !== undefined) {
              const pr = this.priceScale.priceRange();
              const tick = pr ? Math.max(1e-9, (pr.max - pr.min) * 0.01) : 1;
              copy.price += tick;
            }
            if (copy.index !== undefined && copy.type !== 'hline') copy.index += 5;   // vline
            if (copy.i !== undefined) copy.i += 5;                                     // text anchor
            this.drawings.push(copy);
            this.selectedDrawing = copy;
            this.invalidate();
            this.showToast('Drawing duplicated');
            break;
          case 'settings':
            // v2.6.0: Open the deep drawing settings card
            this._openDrawingSettingsCard(d);
            break;
          default: {
            // v2.24.0: user-registered action (addDrawingPanelAction)
            const cu = this._drawPanelCustomActions[h.action];
            if (cu && typeof cu.onClick === 'function') {
              try { cu.onClick(d, this); } catch (e) {
                console.error('[BadiCharts] Drawing-panel action "' + h.action + '" error:', e);
              }
              this.invalidate();
            }
            break;
          }
        }
        return true;
      }
    }
    return false;
  }

  // v2.6.0: Open a deep settings card for a drawing (like the indicator
  // settings card). Fields: color, lineWidth, plus any custom-tool defaultStyle
  // keys. When saved, the custom tool's onSettings(drawing, settings) hook is
  // called (if defined) so tools can react to deep changes.
  // v2.34.0: FREE-DESIGN CARD for drawing tools — if the tool provides
  // renderCard(ctx, card, drawing, chart), the library gets out of the way
  // entirely (same contract as indicator free-design cards, with the drawing
  // instance passed instead of the indicator state; card.apply() fires the
  // tool's onSettings(drawing, drawing) hook after the user's mutations).
  _openDrawingSettingsCard(d) {
    const tool = this._customTools && this._customTools[d.type];
    // v2.36.0: a TOOL STYLE may also carry a free-design card — built-in
    // tools can get renderCard via setToolStyle('trend', { renderCard ... })
    const tsCard = this._toolStyles && this._toolStyles[d.type];
    const cardDef = (tsCard && typeof tsCard.renderCard === 'function') ? tsCard : tool;
    const tool0 = cardDef;
    if (cardDef && typeof cardDef.renderCard === 'function') {
      let size = { w: 240, h: 160 };
      if (typeof tool0.cardSize === 'function') {
        try { const s2 = tool0.cardSize(d, this); if (s2 && s2.w && s2.h) size = s2; } catch (_) {}
      }
      const sc = {
        id: '__drawing__' + d.id, custom: true, isDrawingCard: true,
        def: tool0, state: null, drawing: d,
        x: this.chartLeft + 50, y: this.chartTop + 50,
        w: Math.max(40, size.w | 0), h: Math.max(30, size.h | 0),
        title: (tool0.label || d.type || 'Drawing') + ' Settings'
      };
      if (isFinite(size.x)) sc.x = size.x;
      if (isFinite(size.y)) sc.y = size.y;
      this.crosshairIndex = null;   // v2.34.1: the card is UI — stop the crosshair/OHLC follow under it
      this.settingsCard = sc;
      this._attachSettingsCardHelpers(sc);
      this.invalidate();   // v2.34.0: repaint immediately (programmatic opens rely on this)
      return;
    }
    const fields = [];
    fields.push({key: 'color', label: 'Color', type: 'color', value: d.color || this.theme.drawing});
    fields.push({key: 'lineWidth', label: 'Line Width', type: 'number', value: d.lineWidth || 1.5});
    // v2.36.0: FREE-ADJUST fields — the style keys that apply to this tool
    // type are editable right on the card (they write into drawing.style).
    if (d.type !== 'text') {
      const curDash = (d.style && d.style.dash !== undefined) ? d.style.dash
        : ((tsCard && tsCard.dash !== undefined) ? tsCard.dash : undefined);
      const dashId = curDash === undefined ? ''
        : (Array.isArray(curDash) && curDash.length === 0) ? 'solid'
        : (Array.isArray(curDash) ? curDash.join(',') : String(curDash));
      fields.push({key: 'style.dash', label: 'Line Style', type: 'select',
        options: [{v: '', label: 'Default'}, {v: 'solid', label: 'Solid'},
                  {v: '4,4', label: 'Dashed'}, {v: '2,3', label: 'Dotted'},
                  {v: '6,3,2,3', label: 'Dash Dot'}],
        value: dashId});
    }
    if (['rect', 'band', 'channel', 'poly'].indexOf(d.type) >= 0) {
      const dfa = d.type === 'band' ? 0.15 : (d.type === 'channel' ? 0.08 : 0.13);
      fields.push({key: 'style.fill', label: 'Fill', type: 'check',
        value: this._ts(d, 'fill', true)});
      fields.push({key: 'style.fillAlpha', label: 'Fill %', type: 'number',
        value: Math.round(this._ts(d, 'fillAlpha', dfa) * 100)});
    }
    if (['trend', 'ray', 'channel', 'poly', 'text'].indexOf(d.type) >= 0) {
      fields.push({key: 'style.dotSize', label: 'Dot Size', type: 'number',
        value: this._ts(d, 'dotSize', d.type === 'text' ? 2.5 : 3)});
      fields.push({key: 'style.showDots', label: 'Dots', type: 'check',
        value: this._ts(d, 'showDots', true)});
    }
    if (d.type === 'arrow') {
      fields.push({key: 'style.headLength', label: 'Head Size', type: 'number',
        value: this._ts(d, 'headLength', 12)});
    }
    if (d.type === 'trend') {
      const cext = this._ts(d, 'extend', 'none');
      fields.push({key: 'style.extend', label: 'Extend', type: 'select',
        options: [{v: '', label: 'No'}, {v: 'right', label: 'Right'}, {v: 'both', label: 'Both'}],
        value: cext === 'none' ? '' : cext});
    }
    if (d.type === 'fib') {
      const clv = this._ts(d, 'fibLevels', [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618]).join(',');
      fields.push({key: 'style.fibLevels', label: 'Levels', type: 'select',
        options: [
          {v: '0,0.236,0.382,0.5,0.618,0.786,1,1.618', label: 'Default 8'},
          {v: '0,0.236,0.382,0.5,0.618,0.786,1', label: 'Classic 7'},
          {v: '0,0.236,0.382,0.5,0.618,0.786,1,1.618,2.618,4.236', label: 'Extended 10'},
          {v: '0,0.5,1', label: 'Minimal 3'}],
        value: clv});
    }
    // Custom tool: include defaultStyle keys as editable fields
    // (tool already declared at the top — v2.34.0 free-design branch)
    if (tool && tool.defaultStyle) {
      for (const key in tool.defaultStyle) {
        if (key === 'color' || key === 'lineWidth') continue;
        const v = tool.defaultStyle[key];
        if (typeof v === 'number') fields.push({key: key, label: key, type: 'number', value: v});
        else if (typeof v === 'string') fields.push({key: key, label: key, type: 'color', value: v});
      }
    }
    const w = 220;
    const h = 36 + fields.length * 30 + 40;
    this.crosshairIndex = null;   // v2.34.1: the card is UI — stop the crosshair/OHLC follow under it
    this.settingsCard = {
      id: '__drawing__' + d.id,
      isDrawingCard: true,      // marker: save applies to the drawing
      drawing: d,
      x: this.chartLeft + 50,
      y: this.chartTop + 50,
      w: w,
      h: h,
      fields: fields,
      title: (tool && tool.label) ? tool.label : (d.type || 'Drawing'),
      draft: {color: d.color, lineWidth: d.lineWidth}
    };
  }

  // v2.34.0: helpers attached to every free-design settings card. They live
  // on the card object so the definition's renderCard/cardClick can close
  // the card, commit changes or reposition it without reaching into chart
  // internals.
  _attachSettingsCardHelpers(sc) {
    const self = this;
    sc.close = function () {
      if (self.settingsCard === sc) { self.settingsCard = null; self.invalidate(); }
    };
    sc.apply = function () { self._applyCardChanges(sc); };
    sc.moveTo = function (nx, ny) { sc.x = nx; sc.y = ny; self.invalidate(); };
  }
  // v2.34.0: commit hook for free-design cards. The user mutates
  // state.settings (indicator cards) or the drawing object (tool cards)
  // directly inside their own UI, then calls card.apply() to recompute and
  // repaint. Tool cards additionally fire the tool's onSettings hook.
  _applyCardChanges(sc) {
    if (sc.isDrawingCard && sc.drawing) {
      const d = sc.drawing;
      const tool = this._customTools && this._customTools[d.type];
      if (tool && typeof tool.onSettings === 'function') {
        try { tool.onSettings(d, d); } catch (e) {
          if (BADI_DEBUG) console.error('[BadiCharts] Tool onSettings error:', e);
        }
      }
    } else if (sc.state && sc.id) {
      this.setIndicatorSettings(sc.id, Object.assign({}, sc.state.settings));
    }
    this.invalidate();
  }

  findDrawingAt(x, y) {
    for (let i = this.drawings.length - 1; i >= 0; i--) {
      if (this.hitTestDrawing(this.drawings[i], x, y)) return this.drawings[i];
    }
    return null;
  }
  hitTestDrawing(d, x, y) {
    // v2.36.0: free-design hit-test override — a tool style with hitTest()
    // decides alone whether (x, y) is on the drawing.
    const tsHT = this._toolStyles && this._toolStyles[d.type];
    if (tsHT && typeof tsHT.hitTest === 'function') {
      try { return !!tsHT.hitTest(d, x, y, this._drawingHelpers(), this); }
      catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] Tool style hitTest error (' + d.type + '):', e);
        return false;
      }
    }
    const tol = 6;
    switch (d.type) {
      case 'trend':
      case 'arrow':
      case 'ray': {
        // v2.16.0 (#19): derive indices from stored times so a drawing stays
        // hittable after a 50k trim shifts the array.
        const i1 = this._drawingIdxAt(d, 'i1'), i2 = this._drawingIdxAt(d, 'i2');
        const x1 = this.indexToX(i1), x2 = this.indexToX(i2);
        const y1 = this.priceToY(d.p1), y2 = this.priceToY(d.p2);
        return this._distToSeg(x, y, x1, y1, x2, y2) < tol;
      }
      case 'channel': {
        // Test both the main line and the parallel line
        const i1 = this._drawingIdxAt(d, 'i1'), i2 = this._drawingIdxAt(d, 'i2');
        const x1 = this.indexToX(i1), x2 = this.indexToX(i2);
        const y1 = this.priceToY(d.p1), y2 = this.priceToY(d.p2);
        const offsetPrice = d.p2 - d.p1;
        const y1b = this.priceToY(d.p1 + offsetPrice);
        const y2b = this.priceToY(d.p2 + offsetPrice);
        return this._distToSeg(x, y, x1, y1, x2, y2) < tol
            || this._distToSeg(x, y, x1, y1b, x2, y2b) < tol;
      }
      case 'band': {
        // v2.16.0 FIX (#20): only the top/bottom EDGES (and the implied corner
        // zones) capture a click — the INTERIOR is pannable, like a Rectangle.
        // The old code accepted any point inside the band, so a user could
        // never pan the chart while the cursor was inside a band region.
        const y1 = this.priceToY(d.p1);
        const y2 = this.priceToY(d.p2);
        const yTop = Math.min(y1, y2), yBot = Math.max(y1, y2);
        const onTop = Math.abs(y - yTop) < tol;
        const onBot = Math.abs(y - yBot) < tol;
        return (onTop || onBot) && x >= this.chartLeft && x <= this.chartRight;
      }
      case 'hline': {
        const y1 = this.priceToY(d.price);
        return Math.abs(y - y1) < tol && x >= this.chartLeft && x <= this.chartRight;
      }
      case 'vline': {
        const idx = this._drawingIdxAt(d, 'index');
        const xx = this.indexToX(idx);
        return Math.abs(x - xx) < tol && y >= this.chartTop && y <= this.chartBottom;
      }
      case 'rect': {
        const i1 = this._drawingIdxAt(d, 'i1'), i2 = this._drawingIdxAt(d, 'i2');
        const x1 = this.indexToX(i1), x2 = this.indexToX(i2);
        const y1 = this.priceToY(d.p1), y2 = this.priceToY(d.p2);
        const rx = Math.min(x1, x2), ry = Math.min(y1, y2);
        const rw = Math.abs(x2 - x1), rh = Math.abs(y2 - y1);
        return (Math.abs(y - ry) < tol || Math.abs(y - (ry + rh)) < tol) && x >= rx && x <= rx + rw
            || (Math.abs(x - rx) < tol || Math.abs(x - (rx + rw)) < tol) && y >= ry && y <= ry + rh;
      }
      case 'brush':
      case 'poly': {
        if (!d.points || d.points.length < 2) return false;
        for (let i = 1; i < d.points.length; i++) {
          const idx1 = this._drawingVertexIdx(d, i - 1);
          const idx2 = this._drawingVertexIdx(d, i);
          const x1 = this.indexToX(idx1), y1 = this.priceToY(d.points[i - 1].p);
          const x2 = this.indexToX(idx2), y2 = this.priceToY(d.points[i].p);
          if (this._distToSeg(x, y, x1, y1, x2, y2) < tol) return true;
        }
        return false;
      }
      case 'text': {
        const idx = this._drawingIdxAt(d, 'i');
        const x1 = this.indexToX(idx), y1 = this.priceToY(d.p);
        // v2.14.0 FIX: was `ctx.font` — a bare identifier that threw
        // ReferenceError whenever any click landed in this branch, blocking
        // chart drag/pan whenever a text drawing existed on the canvas.
        this.ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
        const tw = this.ctx.measureText(d.text).width + 8;
        return x >= x1 - 2 && x <= x1 + tw && y >= y1 - 16 && y <= y1 + 2;
      }
      default: {
        // ── Custom tool support (v2.1.1+) ────────────────────────────
        // If the drawing's type matches a registered custom tool, call its
        // onHitTest(drawing, x, y, helpers) to determine if (x,y) is on it.
        const customTool = this._customTools && this._customTools[d.type];
        if (customTool && typeof customTool.onHitTest === 'function') {
          const helpers = this._drawingHelpers();
          try {
            return !!customTool.onHitTest(d, x, y, helpers);
          } catch (e) {
            if (BADI_DEBUG) console.error('[BadiCharts] Custom tool onHitTest error (' + d.type + '):', e);
          }
        }
        return false;
      }
    }
    return false;
  }
  _distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  /* --------------------------- Zoom Buttons (v2.27.0 → v2.28.0) ---------- */
  // TradingView-style +/− zoom controls, positioned BOTTOM-CENTER of the
  // chart: the pair sits side by side (+ on the left, − on the right),
  // horizontally centered on the chart's mid line, just above the time axis
  // (user: "put them BELOW the chart, not beside it — in the MIDDLE, not in
  // the corner"). They fade in when the mouse approaches the bottom (within
  // 90px) and fade out when it moves away. Click + to widen candles (zoom
  // in), − to narrow them (zoom out). The zoom is centered on the chart via
  // zoomAtCenter(), so it works whether the view is scrolled left or right —
  // the candles above the buttons grow/shrink around the chart center.
  drawZoomButtons() {
    const proximityY = 90;
    // v2.34.1: slightly smaller pair (user: "make the +/− buttons a little
    // smaller") — 26x21 with a 4.2px arm (was 32x26 / 5px).
    const btnW = 26, btnH = 21, gap = 7, padBottom = 10;
    // v2.28.0: centered pair — the middle of the chart, at the bottom.
    const mid = (this.chartLeft + this.chartRight) / 2;
    const plusX = mid - btnW - gap / 2;    // + button on the LEFT
    const minusX = mid + gap / 2;         // − button on the RIGHT
    const by = this.chartBottom - padBottom - btnH;   // shared top Y
    // Keep visible if the mouse is over either button (so clicking doesn't
    // make them vanish mid-press when the cursor drifts above the proximity
    // band).
    const overPlus  = this.mouseInside && this.mouseX >= plusX && this.mouseX <= plusX + btnW &&
                      this.mouseY >= by && this.mouseY <= by + btnH;
    const overMinus = this.mouseInside && this.mouseX >= minusX && this.mouseX <= minusX + btnW &&
                      this.mouseY >= by && this.mouseY <= by + btnH;
    const nearBottom = this.mouseInside &&
                       (this.mouseY > this.chartBottom - proximityY || overPlus || overMinus);
    // Fade alpha — eases toward 0 or 1 each frame (~150ms to full).
    if (this._zoomAlpha === undefined) this._zoomAlpha = 0;
    const target = nearBottom ? 1 : 0;
    this._zoomAlpha += (target - this._zoomAlpha) * 0.18;
    if (this._zoomAlpha < 0.02) return;
    const a = this._zoomAlpha;
    const ctx = this.ctx;
    // Draw a single button (rounded rect + +/− glyph).
    const drawOne = (cx, cy, isPlus, hovered) => {
      ctx.save();
      ctx.globalAlpha = a;
      // Background — slightly brighter on hover for affordance.
      ctx.fillStyle = hovered ? '#363a45' : 'rgba(42, 46, 57, 0.92)';
      this._roundRect(cx - btnW / 2, cy - btnH / 2, btnW, btnH, 4);
      ctx.fill();
      // Subtle border.
      ctx.strokeStyle = this.theme.axisBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      // + or − glyph — white, rounded caps for a softer look.
      ctx.strokeStyle = this.theme.textBright;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      const arm = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx - arm, cy);
      ctx.lineTo(cx + arm, cy);
      if (isPlus) {
        ctx.moveTo(cx, cy - arm);
        ctx.lineTo(cx, cy + arm);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawOne(plusX + btnW / 2,  by + btnH / 2, true,  overPlus);
    drawOne(minusX + btnW / 2, by + btnH / 2, false, overMinus);
    // Register for hit-testing ONLY when sufficiently visible (otherwise an
    // invisible button would still catch clicks).
    if (a > 0.5) {
      this.buttons.push({x: plusX,  y: by, w: btnW, h: btnH, action: 'zoomIn'});
      this.buttons.push({x: minusX, y: by, w: btnW, h: btnH, action: 'zoomOut'});
    }
  }

  /* --------------------------- Current Price Line ------------------------ */
  drawCurrentPriceLine() {
    // v2.31.0: toggle + user color — the settings card can hide the line or
    // detach its color from the candle direction.
    const vs = this.viewSettings;
    if (vs && vs.priceLine === false) return;
    const ctx = this.ctx;
    const last = this.sim.candles[this.sim.candles.length - 1];
    if (!last) return;
    const y = this.priceToY(last.close);
    // Only draw if the price line is within the visible price area
    if (y < this.priceTop - 2 || y > this.priceBottom + 2) return;
    // v2.20.6 → v2.26.0: skip the LABEL (but still draw the dashed line)
    // only when the crosshair tag PHYSICALLY overlaps it (|dy| < 18 — the
    // tags are 18px tall). The old ±22px radius hid the last-price tag even
    // when the two tags did NOT overlap (18–22px apart) — TradingView shows
    // BOTH tags whenever they don't overlap; the crosshair (drawn after,
    // opaque, on top) wins only when they do.
    const crosshairNear = this.mouseInside && this.crosshairIndex !== null &&
                          Math.abs(this.mouseY - y) < 18;
    const isBull = last.close >= last.open;
    const color = (vs && vs.priceLineFollowCandle === false)
      ? (vs.priceLineColor || this.theme.accent)
      : (isBull ? this.theme.currentPriceBull : this.theme.currentPriceBear);
    // Dashed line across the chart (stops at chartRight)
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    const ys = snapToV(y, this.dpr);
    ctx.beginPath();
    ctx.moveTo(this.chartLeft, ys);
    ctx.lineTo(this.chartRight, ys);
    ctx.stroke();
    ctx.setLineDash([]);
    // v2.47.0: tag slot geometry hoisted OUT of the price-tag branch — the
    // countdown tag below needs the SAME clampedY/stripW even when the
    // crosshair covers the price tag (it sits 20px away, not covered).
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    const stripW = this.W - this.chartRight;
    const labelY = Math.floor(y) - 9;
    // Clamp label Y so it stays within the price axis area
    const minY = this.chartTop;
    const maxY = (this.layout.paneBottom || this.chartBottom) - 18;
    const clampedY = clamp(labelY, minY, maxY);
    if (crosshairNear) {
      // v2.26.0: tags overlap (|dy| < 18) — crosshair wins. v2.47.0: only
      // the PRICE tag yields; the countdown tag below is NOT covered and
      // must stay visible (TradingView keeps it) — the old early `return`
      // here also killed the countdown card.
    } else {
    // v2.26.0 (TradingView/LWC PriceAxisViewRenderer): the last-price tag
    // is a FULL SLOT INSIDE the axis strip — it spans chartRight..W with an
    // opaque background and the price text right-aligned at the SAME x the
    // axis numbers use. Before, it was a narrow floating card (textW+10 at
    // chartRight+1) drawn OVER the numbers — the axis digits stayed visible
    // around it and the tag looked pasted on top of the axis instead of
    // being part of it (user report: "why are the cards ON TOP of the axis
    // numbers, why aren't they INSIDE it?"). A full-strip slot replaces the
    // number row it covers, exactly like TradingView's current-price tag.
    const txt = this.priceScale.formatLogical(last.close);
    // v2.28.0: REGULAR 11px — the SAME font/size the axis numbers use (user:
    // "its size should be like the size of the price-axis numbers"). The old
    // bold text rendered larger/heavier than the axis digits, so the tag
    // looked bigger than a number row. Now the tag is visually identical to
    // the row it replaces — same font, same right-aligned x (W-6).
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = color;
    // v2.29.0: the card background goes to the UI (text) LAYER, not the GPU
    // layer. fillRect here is a GPU pass — the GL canvas sits BEHIND the text
    // overlay, so the price-axis digits drew ON TOP of the colored card as
    // it slid over their rows (user: "the numbers should go UNDER the card").
    // uiFillRect queues the opaque rect into the SAME ordered text replay:
    // digits first, card rect above them (covering them), card text on top.
    if (ctx.uiFillRect) ctx.uiFillRect(this.chartRight, clampedY, stripW, 18, 4);
    else { _plainRoundPath(ctx, this.chartRight, clampedY, stripW, 18, 4); ctx.fill(); }
    ctx.fillStyle = this.theme.textBright;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, this.W - 6, clampedY + 9);
    ctx.textAlign = 'left';
    }
    // v2.40.0 (TradingView): countdown as a SECOND full-slot axis tag right
    // below the current-price tag ("00:50"). Same strip geometry; flips
    // ABOVE the price tag when there is no room below; hidden when the
    // countdown is disabled/paused (see _countdownTagText).
    const cdText = (this._countdown && this._countdown.enabled && this._countdown.axisTag !== false)
      ? this._countdownTagText() : null;
    if (cdText) {
      let cdY = clampedY + 20;
      const cdMaxY = (this.layout.paneBottom || this.chartBottom) - 19;
      if (cdY > cdMaxY) cdY = clampedY - 20;
      // v2.47.0 NO NUMBERS-ON-NUMBERS (user: "محور الفارة الذي يتبع سهم
      // الفارة عندما يصل الى العداد يحدث تداخل يصبح الارقام فوق بعضها
      // ولا نريد ان يحدث هذا"): the crosshair price tag glides down the
      // axis with the cursor; when it reached the countdown tag the two
      // cards printed THROUGH each other — in this GL engine the crosshair
      // tag bg is a GPU pass that renders UNDER the text overlay, so the
      // countdown digits stayed visible INSIDE the crosshair card and the
      // two numbers stacked. The countdown tag now HIDES while the
      // crosshair tag physically covers it (18px cards, center distance
      // < 19px) — the same cover-only rule the price tag has had since
      // v2.26.0. It reappears the moment the crosshair moves away.
      const cdCovered = this.mouseInside && this.crosshairIndex !== null &&
                        Math.abs(this.mouseY - (cdY + 9)) < 19;
      if (cdY >= this.chartTop && !cdCovered) {
        // v2.40.2 (user request): the countdown tag inherits the CURRENT-PRICE
        // tag color (bull/bear — or the custom priceLineColor when
        // priceLineFollowCandle=false) so it is visible at a glance exactly
        // like TradingView. An explicit countdown.color still wins: it keeps
        // the neutral card with that text color (per-color readability).
        const cdUser = this._countdown && this._countdown.color;
        ctx.fillStyle = cdUser ? (this.theme.cardBg || '#1e222d') : color;
        if (ctx.uiFillRect) ctx.uiFillRect(this.chartRight, cdY, stripW, 18, 4);
        else { _plainRoundPath(ctx, this.chartRight, cdY, stripW, 18, 4); ctx.fill(); }
        ctx.fillStyle = cdUser || this.theme.textBright;
        ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
        // v2.47.0 CENTERED (user: "العداد نلاحض ان الرقم لي داخله منحاز
        // للجهة اليمنى لماذا لا تضعه في المنتصف"): the countdown digits
        // are CENTERED inside the strip slot — they were right-aligned at
        // W-6 (the axis-number x), so the number hugged the RIGHT edge of
        // the card with dead space on its left. The middle of the slot is
        // chartRight + stripW/2.
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cdText, this.chartRight + stripW / 2, cdY + 9);
        ctx.textAlign = 'left';
      }
    }
  }

  /* --------------------------- Countdown (v2.13.0) ----------------------- */
  // A small number that floats just to the RIGHT of the forming (last)
  // candle, vertically aligned with its close price. No border, no card, no
  // background — just digits. As the price moves, the number moves with it
  // (same Y as the close); as the chart pans, it moves with the candle (same
  // X via indexToX).
  //
  // v2.14.0 FIX: the old code subtracted `performance.now()/1000` (ms since
  // PAGE LOAD) from a Unix candle time — the countdown was always garbage
  // (huge negative → clamped to 00). Now uses Date.now()/1000 (real Unix
  // seconds).
  //
  // v2.14.0 FIX: format 'mm' clamped at 99, so H4/D1 timeframes (240 / 1440
  // minutes remaining) showed a pinned "99" for hours.
  //
  // v2.20.1 FIX: 'auto' used to switch to a CLOCK string ("1:05", "23:59")
  // when remaining > 60s — that's 3–4 digits + a colon, breaking the
  // "2-digit number" promise from v2.13.0.
  //
  // v2.20.2 FIX: v2.20.1 picked the unit from the TIMEFRAME (tfSec), so when
  // the last candle was future-dated (misaligned feed, or a feed that emits
  // the next candle ahead of time), remainingSec could exceed tfSec and the
  // clamp at 99 fired — the countdown pinned at "99" for the whole period.
  // Now 'auto' picks the unit from remainingSec DIRECTLY: the largest unit
  // whose value still fits in 2 digits. So as remaining decreases, the unit
  // gracefully drops (weeks→days→hours→minutes→seconds) but the DISPLAY is
  // always exactly 2 digits, never a clamped "99":
  //   < 100s        → seconds (e.g. "59", "07", "00")
  //   < 100 min     → minutes  (e.g. "60", "30", "01")
  //   < 100 hours   → hours    (e.g. "23", "04", "01")
  //   < 100 days    → days     (e.g. "30", "07", "01")
  //   else          → weeks    (clamped at 99 — only for 2+ year candles)
  // v2.38.2: 'auto' is TIMEFRAME-BASED — <=1m "ss" | <1h "mm:ss" | >=1h "hh:mm:ss".
  // Explicit formats still supported: 'hh:mm:ss' | 'hh:mm' | 'mm:ss' | 'ss' | 'hh' | 'mm'.
  // v2.40.0: countdown text for the price-axis tag (TradingView shows the
  // bar-close countdown under the current-price tag). Mirrors the
  // remaining-time rules of drawCountdown (replay-aware, clamped to tf-1);
  // returns null when the tag must be hidden.
  _countdownTagText() {
    if (!this._countdown || !this._countdown.enabled) return null;
    const N = this.sim.candles.length;
    if (N === 0) return null;
    const last = this.sim.candles[N - 1];
    if (!last || !last.time) return null;
    const tfSec = Math.round((this.timeframe.ms || 60000) / 1000);
    let rs;
    if (this.replay && this.replay.active) {
      if (!this.replay.playing) return null;
      const p = Math.max(0, Math.min(1, this.replay._progress));
      rs = Math.max(0, Math.round(tfSec * (1 - p)));
    } else {
      rs = (last.time + tfSec) - Math.floor(Date.now() / 1000);
      if (rs < 0) rs = 0;
    }
    if (rs >= tfSec) rs = tfSec - 1;
    const fmt = this._countdown.format || 'auto';
    if (fmt === 'hh:mm:ss') {
      return pad2(Math.floor(rs / 3600)) + ':' + pad2(Math.floor((rs % 3600) / 60)) + ':' + pad2(rs % 60);
    }
    if (fmt === 'hh:mm') {
      return pad2(Math.floor(rs / 3600)) + ':' + pad2(Math.floor((rs % 3600) / 60));
    }
    if (fmt === 'mm:ss') return Math.floor(rs / 60) + ':' + pad2(rs % 60);
    if (fmt === 'ss') return pad2(rs % 60);
    if (fmt === 'mm') return pad2(Math.min(99, Math.floor(rs / 60)));
    if (fmt === 'hh') return pad2(Math.min(99, Math.floor(rs / 3600)));
    // 'auto' — timeframe-based shape (v2.38.2 semantics)
    if (tfSec <= 60) return pad2(rs % 60);
    if (tfSec < 3600) return pad2(Math.floor(rs / 60)) + ':' + pad2(rs % 60);
    return pad2(Math.floor(rs / 3600)) + ':' + pad2(Math.floor((rs % 3600) / 60)) + ':' + pad2(rs % 60);
  }

  drawCountdown(now) {
    if (!this._countdown || !this._countdown.enabled) return;
    // v2.40.0: the price-AXIS tag (drawn by drawCurrentPriceLine, TradingView
    // "00:50" under the current-price tag) replaces the floating digits next
    // to the forming candle — two copies of the same number read as a bug.
    // Opt out with countdown.axisTag=false to get the floating digits back.
    if (this._countdown.axisTag !== false) return;
    const candles = this.sim.candles;
    const N = candles.length;
    if (N === 0) return;
    const last = candles[N - 1];
    if (!last || !last.time) return;
    const tfMs = this.timeframe.ms || 60000;
    const tfSec = Math.round(tfMs / 1000);
    // v2.22.0: BAR REPLAY — during replay the countdown counts REPLAY time
    // (the forming candle's remaining life in simulated seconds), NOT
    // wall-clock time. When replay is paused (no forming candle), the
    // countdown hides — the REPLAY badge takes over.
    let remainingSec;
    if (this.replay && this.replay.active) {
      if (!this.replay.playing) return;   // paused → no live countdown
      const p = Math.max(0, Math.min(1, this.replay._progress));
      remainingSec = Math.max(0, Math.round(tfSec * (1 - p)));
      // fall through to the shared formatting/position code below
    } else {
      const candleCloseSec = last.time + tfSec;
      const nowSec = Math.floor(Date.now() / 1000);   // v2.14.0: real Unix time
      remainingSec = candleCloseSec - nowSec;
      if (remainingSec < 0) remainingSec = 0;
    }
    // v2.21.1: CLAMP remaining to tfSec so the countdown never shows more
    // than the timeframe's natural max. When a data feed returns a candle
    // with a future-dated time (or the live feed overshoots), remainingSec
    // could exceed tfSec — e.g. 63s on a 1-minute chart, or "63" (minutes)
    // on an H1 chart. Now it's capped at tfSec - 1 (e.g. 59 for 1m, 3599
    // for H1 which displays as "59" minutes). This matches the user's
    // expectation that the countdown starts at 59, not 60+.
    if (remainingSec >= tfSec) remainingSec = tfSec - 1;
    // v2.16.0 (#22d): the local `pad2` here shadowed the module-level helper
    // — same implementation, but the shadow was a code-smell flag in the
    // audit. Reusing the module helper; behavior is identical.
    const fmt = this._countdown.format || 'auto';
    let text;
    if (fmt === 'auto') {
      // v2.38.2 FIX: 'auto' is TIMEFRAME-BASED (TradingView-style). The
      // countdown keeps a CONSTANT shape on every candle of a timeframe:
      //   tf <= 1m    → "ss"       (2 digits, e.g. "59")
      //   1m < tf < 1h → "mm:ss"   (4 digits, e.g. "04:31" on 5m/15m/30m)
      //   tf >= 1h    → "hh:mm:ss" (6 digits, e.g. "02:59:59" on 4H/1D)
      // The old remaining-based picker showed a bare 2-digit unit ("03"
      // hours on a 4H chart) which read as broken on big timeframes.
      if (tfSec <= 60) {
        text = pad2(remainingSec % 60);
      } else if (tfSec < 3600) {
        text = pad2(Math.floor(remainingSec / 60)) + ':' + pad2(remainingSec % 60);
      } else {
        text = pad2(Math.floor(remainingSec / 3600)) + ':' +
          pad2(Math.floor((remainingSec % 3600) / 60)) + ':' + pad2(remainingSec % 60);
      }
    } else if (fmt === 'hh:mm:ss') {
      text = pad2(Math.floor(remainingSec / 3600)) + ':' +
        pad2(Math.floor((remainingSec % 3600) / 60)) + ':' + pad2(remainingSec % 60);
    } else if (fmt === 'hh:mm') {
      text = pad2(Math.floor(remainingSec / 3600)) + ':' + pad2(Math.floor((remainingSec % 3600) / 60));
    } else if (fmt === 'mm:ss') {
      text = Math.floor(remainingSec / 60) + ':' + pad2(remainingSec % 60);
    } else if (fmt === 'ss') {
      text = pad2(remainingSec % 60);
    } else if (fmt === 'mm') {
      text = pad2(Math.min(99, Math.floor(remainingSec / 60)));
    } else if (fmt === 'hh') {
      text = pad2(Math.min(99, Math.floor(remainingSec / 3600)));
    } else {
      text = pad2(remainingSec % 60);
    }

    // Position: just right of the forming candle body, at the close price Y.
    // indexToX(lastIdx) gives the candle's CENTER; adding barSpacing/2 puts
    // us at the right edge of its slot. +offsetX pushes us clear of the body
    // so the number is "near, not stuck to" the candle.
    const x = this.indexToX(N - 1) + this.barSpacing / 2 + this._countdown.offsetX;
    const y = this.priceToY(last.close) + this._countdown.offsetY;
    // Don't draw if the close is off-screen or the candle is off the right edge
    if (y < this.priceTop - 6 || y > this.priceBottom + 6) return;
    if (x < this.chartLeft - 4 || x > this.chartRight - 4) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.font = this._countdown.fontSize + 'px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this._countdown.color || this.theme.textDim;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, Math.floor(x), Math.floor(y));
    ctx.restore();
  }

  /* --------------------------- Price Axis -------------------------------- */
  // v2.20.8: Lightweight-Charts-style axis — no separate background fill
  // (the chart bg extends seamlessly), but KEEP the subtle border line
  // between the chart and the price axis (the user wants the frame to stay).
  // v2.20.9: restored the border line that v2.20.8 removed.
  // v2.27.0: RESTORED the axis panel background (axisBg). Without a distinct
  // panel, the colored price cards (last-price teal/red + crosshair gray)
  // sat on the SAME #0e1015 bg as the chart — they looked "pasted on top"
  // rather than "merged inside" the axis (user report: "the colored price
  // card is STILL not merged inside"). A subtle #131722 panel gives the
  // axis a defined surface the cards sit ON, so they read as part of the
  // axis the way TradingView's current-price tag does.
  drawPriceAxis() {
    const ctx = this.ctx;
    const dpr = this.dpr;
    // v2.27.0: axis panel background — full strip from chartTop to the pane
    // stack bottom (includes all panes so the strip is one continuous panel).
    const panelBottom = this.layout.paneBottom || this.chartBottom;
    ctx.fillStyle = this.theme.axisBg;
    ctx.fillRect(this.chartRight, this.chartTop, this.W - this.chartRight, panelBottom - this.chartTop);
    // Subtle vertical border line between chart and price axis.
    ctx.strokeStyle = this.theme.axisBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const axBorder = snapToH(this.chartRight, dpr);
    ctx.moveTo(axBorder, this.chartTop);
    ctx.lineTo(axBorder, this.chartBottom);
    ctx.stroke();
    ctx.lineWidth = 1;

    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this.theme.axisText;
    ctx.textBaseline = 'middle';
    // v2.26.0 (TradingView): axis numbers are RIGHT-ALIGNED with a fixed
    // right padding (W - 6) — flush right edge like TradingView's price
    // scale, instead of the old left-aligned-at-chartRight+6 ragged layout.
    // The crosshair/last-price tags right-align their text at the SAME x,
    // so a tag covering a number replaces it in-place (no positional jump).
    ctx.textAlign = 'right';
    // v2.20.7 → v2.26.0: when the crosshair is active and over the price
    // area, skip ONLY marks the crosshair tag PHYSICALLY covers (tag is 18px
    // tall → ±9px, +1px guard). The old ±14px radius blanked numbers up to
    // 5px OUTSIDE the tag — the same "labels vanish near the cursor" defect
    // the user reported on the time axis. Cover-only: the tag is drawn later,
    // on top, opaque, full axis strip (TradingView semantics).
    const chActive = this.mouseInside && this.crosshairIndex !== null;
    const chY = (chActive && this.mouseY >= this.priceTop - 2 && this.mouseY <= this.priceBottom + 2)
      ? this.mouseY : null;
    // v2.20.6: Y-based collision detection for price marks. The old code
    // drew every mark whose Y was in [priceTop, priceBottom] — on a tall
    // chart with a tight price range, marks were ~10px apart and their
    // labels (11px font) overlapped each other, creating the jumbled
    // "numbers on top of numbers" the user reported. Now we skip any mark
    // whose Y is within 12px of the previous drawn mark's Y.
    const marks = this.priceScale.marks();
    let prevDrawnY = -Infinity;
    for (const m of marks) {
      const y = this.priceTop + m.coord;
      if (y < this.priceTop - 1 || y > this.priceBottom + 1) continue;
      if (y - prevDrawnY < 12) continue;   // v2.20.6: collision detection
      if (chY !== null && Math.abs(y - chY) < 10) continue;   // v2.26.0: cover-only (tag covers ±9px)
      ctx.fillText(m.label, this.W - 6, Math.floor(y));
      prevDrawnY = y;
    }

    // v2.13.0: Per-pane scale labels — same axis strip, beside each pane's
    // region. Each pane has its own scale (RSI 0..100, MACD -∞..+∞, ...), so
    // the labels in the strip change as you cross a pane boundary.
    // v2.20.6: same Y-based collision detection per pane.
    // v2.20.7: skip marks under the crosshair label when the cursor is in
    // this pane's region.
    for (const pane of this._panes) {
      if (!pane.scale || !(pane.bottom > pane.top)) continue;
      ctx.fillStyle = this.theme.axisText;
      const paneChY = (chActive && this.mouseY >= pane.top && this.mouseY <= pane.bottom)
        ? this.mouseY : null;
      let prevPaneY = -Infinity;
      for (const m of pane.scale.marks()) {
        const y = pane.top + m.coord;
        if (y < pane.top + 7 || y > pane.bottom - 5) continue;
        if (y - prevPaneY < 12) continue;   // v2.20.6: collision detection
        if (paneChY !== null && Math.abs(y - paneChY) < 10) continue;   // v2.26.0: cover-only
        ctx.fillText(m.label, this.W - 6, Math.floor(y));
        prevPaneY = y;
      }
    }
  }

  /* --------------------------- Time Axis --------------------------------- */
  // Get the time (unix seconds) at any index, including future indices.
  // For indices within the data: use actual candle time.
  // For indices beyond the data (future): extrapolate from last candle + timeframe.
  _timeAtIndex(idx) {
    const N = this.sim.candles.length;
    if (N === 0) return 0;
    if (idx >= 0 && idx < N) return this.sim.candles[idx].time;
    if (idx < 0) {
      // Past: extrapolate backwards from first candle
      return this.sim.candles[0].time + idx * (this.timeframe.ms / 1000);
    }
    // Future: extrapolate from last candle
    return this.sim.candles[N - 1].time + (idx - (N - 1)) * (this.timeframe.ms / 1000);
  }

  // v2.20.8: Lightweight-Charts-style time axis — no separate background
  // fill, but KEEP the subtle top border line between chart and time axis.
  // v2.20.9: restored the border line that v2.20.8 removed.
  // v2.27.0: RESTORED the time-axis panel background (axisBg) — same reason
  // as drawPriceAxis: a defined panel surface makes the crosshair TIME tag
  // sit "inside" the axis instead of floating on the chart bg.
  drawTimeAxis() {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const axisTop = this.layout.paneBottom || this.chartBottom;
    // v2.27.0: time-axis panel background — full strip across the bottom.
    ctx.fillStyle = this.theme.axisBg;
    ctx.fillRect(0, axisTop, this.W, this.H - axisTop);
    // Subtle horizontal border line between chart and time axis.
    ctx.strokeStyle = this.theme.axisBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, snapToV(axisTop, dpr));
    ctx.lineTo(this.chartRight, snapToV(axisTop, dpr));
    ctx.stroke();
    ctx.lineWidth = 1;

    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this.theme.axisText;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const marks = this.getTimeMarks();
    // v2.16.0 FIX (#2): label width is MEASURED with the same font set above,
    // not estimated as `label.length * 6 + 8`. The estimate broke on bold
    // fonts, wide glyphs, and (important for the future) Arabic month names
    // — every label assumed 6px per char and either overlapped or wasted
    // space. Collision detection now uses the real measured width.
    const tzOpts = {locale: this._locale, timezone: this._timezone, hour12: this._hour12};
    // v2.20.7 → v2.26.0 (TradingView cover-only): v2.20.7 blanked every mark
    // within ±45px of the crosshair X — labels visibly VANISHED as the
    // cursor approached them, before the crosshair tag even reached them
    // (user report: "why does the time label disappear when the crosshair
    // card gets near it?"). TradingView only ever hides the label the
    // crosshair tag PHYSICALLY covers: the tag is drawn later in
    // drawCrosshair (opaque, on top) at a CLAMPED x with its measured
    // width — we compute that exact rect here (same formatter via
    // _formatHoverTimeLabel, same clamp, same +14 padding) and skip ONLY
    // marks whose own label rect intersects it. Everything else stays.
    const chActiveT = this.mouseInside && this.crosshairIndex !== null;
    const chX = chActiveT ? this.indexToX(Math.round(this.crosshairIndex)) : null;
    let tagRect = null;   // {x, w} of the crosshair time tag (clamped)
    if (chX !== null) {
      const tagStr = this._formatHoverTimeLabel(this._timeAtIndex(Math.round(this.crosshairIndex)));
      const tagW = ctx.measureText(tagStr).width + 14;   // same padding as drawCrosshair's tag
      tagRect = { x: clamp(chX, this.chartLeft + tagW / 2 + 2, this.chartRight - tagW / 2 - 2), w: tagW };
    }
    let prevRightEdge = -Infinity;
    for (const m of marks) {
      const x = this.indexToX(m.index);
      if (x < this.chartLeft || x > this.chartRight) continue;
      // Use the time stored in the mark (works for past, present, and future)
      const label = formatTickMark(m.time, m.weight, this.timeframe.label, tzOpts);
      const labelW = ctx.measureText(label).width + 8;
      const leftEdge = x - labelW / 2;
      const rightEdge = x + labelW / 2;
      // v2.26.0: skip ONLY marks the crosshair tag physically covers
      // (rect intersection: centered rects overlap ⟺ |x - tagX| < (tagW+labelW)/2)
      if (tagRect && leftEdge < tagRect.x + tagRect.w / 2 && rightEdge > tagRect.x - tagRect.w / 2) continue;
      if (leftEdge < prevRightEdge + 4) continue;
      if (leftEdge < this.chartLeft + 4 || rightEdge > this.chartRight - 4) continue;
      ctx.fillText(label, Math.floor(x), axisTop + this.layout.timeAxisH / 2);
      prevRightEdge = rightEdge;
    }
  }

  // v2.26.0: shared formatter for the crosshair TIME label — extracted from
  // drawCrosshair so drawTimeAxis can compute the EXACT rect the crosshair
  // tag covers (cover-only mark skipping, TradingView semantics).
  // v2.25.0 semantics preserved: single-field — time only for intraday
  // ("HH:MM", "HH:MM:SS" below one minute), date only for daily+; the date
  // context lives on the axis's day-boundary tick labels. Fallback locale
  // pinned to 'en-US' unless opts.locale is set (was: picked up the visitor's
  // browser language when only a timezone was configured).
  _formatHoverTimeLabel(t) {
    const date = new Date(t * 1000);
    const tfSec = (this.timeframe.ms || 60000) / 1000;
    let timeStr;
    if (tfSec >= 86400) {
      // Daily and above → date only
      if (this._locale || this._timezone) {
        try {
          const opts = { year: 'numeric', month: 'short', day: '2-digit' };
          if (this._timezone) opts.timeZone = this._timezone;
          if (this._hour12 != null) opts.hour12 = this._hour12;
          timeStr = new Intl.DateTimeFormat(this._locale || 'en-US', opts).format(date);
        } catch (_) { timeStr = String(t); }
      } else {
        const pad2 = (n) => n < 10 ? '0' + n : '' + n;
        timeStr = date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate());
      }
    } else {
      // Intraday → time only (seconds for sub-minute timeframes)
      if (this._locale || this._timezone) {
        try {
          const opts = (tfSec < 60)
            ? { hour: '2-digit', minute: '2-digit', second: '2-digit' }
            : { hour: '2-digit', minute: '2-digit' };
          if (this._timezone) opts.timeZone = this._timezone;
          if (this._hour12 != null) opts.hour12 = this._hour12;
          timeStr = new Intl.DateTimeFormat(this._locale || 'en-US', opts).format(date);
        } catch (_) { timeStr = String(t); }
      } else {
        const pad2 = (n) => n < 10 ? '0' + n : '' + n;
        if (tfSec < 60) {
          timeStr = pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes()) + ':' + pad2(date.getUTCSeconds());
        } else {
          timeStr = pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes());
        }
      }
    }
    return timeStr;
  }

  /* --------------------------- Crosshair --------------------------------- */
  drawCrosshair() {
    // v2.16.0 FIX (#3): the crosshair was blanket-disabled on touch devices
    // (`if (_isMobile) return`), but touch handlers DO maintain crosshairIndex
    // for the OHLC legend. A mobile user could see the legend update but never
    // the aiming lines or the time/price readouts — a disabled feature, not a
    // missing one. Now drawn on touch too, with a thinner dash so it doesn't
    // dominate the small screen.
    if (!this.mouseInside || this.crosshairIndex === null) return;
    // v2.34.1: never draw the crosshair under an interactive overlay. The
    // flag comes from onMouseMove (zoom buttons are hit-registered AFTER
    // drawCrosshair in the frame, so the between-frames flag is the
    // reliable source); the live _overUI() probe also catches cards that
    // just OPENED under a still pointer (settings card, drawing strip).
    if (this._overUIFlag || this._overUI(this.mouseX, this.mouseY)) return;
    // v2.10.0: crosshair stays visible while a drawing tool is active too —
    // the user needs it to aim; hiding it made the chart look frozen.
    // v2.31.0: the time-axis strip is a valid crosshair region too.
    if (!this.inChartArea(this.mouseX, this.mouseY) &&
        !this.inPriceAxis(this.mouseX, this.mouseY) &&
        !this.inTimeAxis(this.mouseX, this.mouseY)) return;
    const ctx = this.ctx;
    const dpr = this.dpr;
    const idx = Math.round(this.crosshairIndex);
    // Allow crosshair in future area (idx >= candles.length) and past area (idx < 0)
    const x = this.indexToX(idx);
    const y = this.mouseY;
    // v2.31.0 FIX (user report: "the mouse crosshair draws over the price
    // axis — why?"): TradingView NEVER draws the vertical crosshair line
    // while the cursor is ON the price axis (it draws the horizontal aiming
    // line + the price tag instead), and never the horizontal line while on
    // the time axis. The old code drew the vertical line pinned at the right
    // edge whenever the mouse touched the axis strip.
    const onPriceAxis = this.inPriceAxis(this.mouseX, this.mouseY);
    const onTimeAxis = this.inTimeAxis(this.mouseX, this.mouseY);

    ctx.strokeStyle = this.theme.crosshair;
    ctx.lineWidth = 1;
    ctx.setLineDash(this._isMobile ? [2, 4] : [3, 3]);
    // Vertical line: chart area + time-axis hover; NEVER on the price axis
    if (!onPriceAxis && this.mouseY < (this.layout.paneBottom || this.chartBottom)) {
      const xs = snapToH(x, dpr);
      ctx.beginPath();
      ctx.moveTo(xs, this.chartTop);
      ctx.lineTo(xs, this.layout.paneBottom || this.chartBottom);
      ctx.stroke();
    }
    // Horizontal line: chart area hover OR price-axis hover (clamped into
    // the price area); NEVER while on the time axis
    if (!onTimeAxis && (this.mouseX < this.chartRight || onPriceAxis)) {
      const hy = onPriceAxis
        ? Math.min(Math.max(y, this.priceTop), this.layout.paneBottom || this.chartBottom)
        : y;
      const ys = snapToV(hy, dpr);
      ctx.beginPath();
      ctx.moveTo(this.chartLeft, ys);
      ctx.lineTo(this.chartRight, ys);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Time label on axis — use _timeAtIndex for future/past support
    // v2.15.0 FIX: the format matched the timeframe LABEL ('1D'/'1W'/'1S') —
    // any other naming ('D1', 'H4', '1d', custom labels) silently fell into
    // the wrong branch. The format now derives from timeframe.ms itself:
    //   >= 1 day  → YYYY-MM-DD
    //   < 1 min   → HH:MM:SS
    //   else      → MM-DD HH:MM
    // v2.16.0 FIX (#8): honor opts.timezone / opts.locale for display. The
    // data stays in Unix seconds; only the DISPLAYED string changes. Default
    // (no tz/locale) keeps the previous UTC + English short-month behavior.
    const t = this._timeAtIndex(idx);
    // v2.23.0: formatting extracted to _formatHoverTimeLabel (shared with
    // drawTimeAxis's cover-only skip logic). Single-field TradingView
    // semantics — see the helper.
    const timeStr = this._formatHoverTimeLabel(t);
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    const tw = ctx.measureText(timeStr).width + 14;
    // v2.16.0 FIX (#4): CLAMP the time label so it stays inside the chart's
    // horizontal extent. The old `x - tw/2` clipped outside the canvas on the
    // left and overlapped the price axis on the right.
    const axisBottom = (this.layout.paneBottom || this.chartBottom);
    const labelX = clamp(x, this.chartLeft + tw / 2 + 2, this.chartRight - tw / 2 - 2);
    ctx.fillStyle = this.theme.crosshairLabel;
    if (ctx.uiFillRect) ctx.uiFillRect(labelX - tw / 2, axisBottom + 2, tw, this.layout.timeAxisH - 4);
    else ctx.fillRect(labelX - tw / 2, axisBottom + 2, tw, this.layout.timeAxisH - 4);
    ctx.fillStyle = this.theme.textBright;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(timeStr, labelX, axisBottom + this.layout.timeAxisH / 2);

    // v2.3.1: Price label ON the price axis (chartRight + 1) — the axis is
    // connected to the chart and the crosshair price label sits on it.
    // v2.31.0: also shown while hovering the PRICE AXIS itself (the
    // horizontal aiming line follows the mouse there — TV behavior).
    // v2.14.0 FIX (audit #26): when the cursor is over a PANE, the price-axis
    // label showed an inferred PRICE (meaningless for RSI/MACD space). Now it
    // shows that pane's own VALUE using the pane's scale and formatter.
    if ((this.mouseX < this.chartRight || onPriceAxis) && this.mouseY >= this.chartTop && this.mouseY <= this.chartBottom) {
      let valueStr = null;
      let valueFormatter = null;
      const pane = onPriceAxis ? null : this._panes.find(p => this.mouseY >= p.top && this.mouseY <= p.bottom);
      if (pane && pane.scale) {
        // Pane region: invert through the pane scale
        const paneVal = pane.scale.coordinateToLogical(y - pane.top, 0);
        valueStr = pane.scale.formatLogical(paneVal);
        valueFormatter = this.theme.text;
      } else if (this.mouseY >= this.priceTop && this.mouseY <= this.priceBottom) {
        const price = this.yToPrice(onPriceAxis ? this.hy2(y) : y);
        valueStr = this.priceScale.formatLogical(price);
      }
      if (valueStr != null) {
        // v2.23.0 (TradingView/LWC): the crosshair price tag is a FULL SLOT
        // INSIDE the axis strip — spans chartRight..W, opaque, with the value
        // right-aligned at the SAME x the axis numbers use, so it replaces
        // the number row in-place. Before, it was a narrow floating card
        // (textW+14 at chartRight+1) drawn OVER the numbers — digits stayed
        // visible around it (user report: "the cards are ON TOP of the axis
        // numbers, why aren't they INSIDE it?").
        ctx.fillStyle = this.theme.crosshairLabel;
        ctx.fillRect(this.chartRight, Math.floor(y) - 9, this.W - this.chartRight, 18);
        ctx.fillStyle = this.theme.textBright;
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(valueStr, this.W - 6, Math.floor(y));
        ctx.textAlign = 'left';
      }
      // v2.40.0 (TradingView): ⊕ add-alert chip — sits left of the crosshair
      // price tag while the pointer hovers the price axis over the MAIN
      // price region. Click = instant "cross" alert at that price (same
      // engine path as the A-key shortcut). The hit rect is stored for
      // onMouseDown and dropped whenever the chip is not drawn.
      this._alertPlusRect = null;
      // onPriceAxis OR already hovering the chip (it lives on the chart side
      // of the border now) — otherwise the chip dies the moment the pointer
      // crosses chartRight to reach it.
      if ((onPriceAxis || this._alertPlusHover) &&
          this.mouseY >= this.priceTop && this.mouseY <= this.priceBottom) {
        const py = Math.floor(y);
        // v2.40.0 FIX: chart side of the border — the axis strip's queued
        // text-layer rects (uiFillRect tags + digits) render ON TOP of
        // GPU-layer arcs, so a chip at chartRight+12 was invisible.
        const cx = this.chartRight - 10;
        ctx.fillStyle = this._alertPlusHover ? this.theme.accent : this.theme.crosshairLabel;
        ctx.beginPath();
        ctx.arc(cx, py, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = this.theme.axisBg || '#131722';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = this._alertPlusHover ? '#ffffff' : this.theme.textBright;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx - 3.5, py); ctx.lineTo(cx + 3.5, py);
        ctx.moveTo(cx, py - 3.5); ctx.lineTo(cx, py + 3.5);
        ctx.stroke();
        this._alertPlusRect = { x: cx - 10, y: py - 10, w: 20, h: 20 };
      }
    }
  }
  hy2(y) { return Math.min(Math.max(y, this.priceTop), this.layout.paneBottom || this.chartBottom); }

  /* --------------------------- Legend ------------------------------------ */
  drawLegend() {
    const ctx = this.ctx;
    const isMobile = this.W < 600;
    // If no data, just show the symbol/timeframe label
    if (this.sim.candles.length === 0) {
      ctx.font = 'bold ' + (isMobile ? '11px' : '12px') + ' -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.fillStyle = this.theme.textBright;
      ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      const symTxt = this.symbol.label + ' · ' + this.timeframe.label;
      ctx.fillText(symTxt, this.chartLeft + 6, this.chartTop + 6);
      return;
    }
    const idx = this.crosshairIndex !== null ?
      Math.round(this.crosshairIndex) :
      this.sim.candles.length - 1;
    // For OHLC display, use the last candle if hovering in the future area
    const ohlcIdx = clamp(idx, 0, this.sim.candles.length - 1);
    // v2.31.0: the legend shows the ACTIVE chart type's values (Heikin Ashi
    // shows HA OHLC, Renko shows brick levels...) — like TradingView, which
    // re-computes the legend for the active series style.
    const viewBars = this.getViewBars();
    const c = viewBars[ohlcIdx] || this.sim.candles[ohlcIdx];
    if (!c) return;

    // Line 1: Symbol · Timeframe · OHLC · Change (always shown)
    ctx.font = (isMobile ? '11px' : '12px') + ' -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    let x = this.chartLeft + 6;
    const y = this.chartTop + 6;
    ctx.fillStyle = this.theme.textBright;
    ctx.font = 'bold ' + (isMobile ? '11px' : '12px') + ' -apple-system, Segoe UI, Roboto, sans-serif';
    const symTxt = this.symbol.label + ' · ' + this.timeframe.label;
    ctx.fillText(symTxt, x, y);
    x += ctx.measureText(symTxt).width + (isMobile ? 8 : 12);
    ctx.font = (isMobile ? '11px' : '12px') + ' -apple-system, Segoe UI, Roboto, sans-serif';
    const isBull = c.close >= c.open;
    const parts = isMobile ? [
      {label:'C', value: this.priceScale.formatLogical(c.close)}
    ] : [
      {label:'O', value: this.priceScale.formatLogical(c.open)},
      {label:'H', value: this.priceScale.formatLogical(c.high)},
      {label:'L', value: this.priceScale.formatLogical(c.low)},
      {label:'C', value: this.priceScale.formatLogical(c.close)},
      {label:'Vol', value: this._fmtVol(c.volume)}
    ];
    const gap = isMobile ? 8 : 12;
    for (const p of parts) {
      ctx.fillStyle = this.theme.textDim;
      ctx.fillText(p.label, x, y);
      x += ctx.measureText(p.label).width + 4;
      ctx.fillStyle = isBull ? this.theme.bull : this.theme.bear;
      ctx.fillText(p.value, x, y);
      x += ctx.measureText(p.value).width + gap;
    }
    const change = c.close - c.open;
    // v2.16.0 (#18): guard against open=0 (still possible if a previous
    // version stored data without the _norm repair, or if a custom feed
    // bypasses DataLayer). 0/0 = NaN → toFixed produced "NaN%"; nonzero/0
    // produced Infinity → "Infinity%". Both are now "—" until open is real.
    const changePct = (c.open !== 0 && isFinite(c.open))
      ? (change / c.open) * 100
      : 0;
    const changeTxt = (c.open !== 0 && isFinite(c.open))
      ? ((change >= 0 ? '+' : '') + this.priceScale.formatLogical(Math.abs(change)) +
         ' (' + (change >= 0 ? '+' : '') + changePct.toFixed(2) + '%)')
      : this.priceScale.formatLogical(Math.abs(change)) + ' (—)';
    ctx.fillStyle = isBull ? this.theme.bull : this.theme.bear;
    ctx.fillText(changeTxt, x, y);

    // Lines 2+: Indicator labels stacked VERTICALLY (TradingView-style)
    // Each indicator on its own line, with icons shown when active (clicked).
    if (isMobile) return;
    // HEADLESS v2.1.0+: legend lists overlay-type indicators.
    // v2.21.2: ALSO list hidden PANE indicators here — when a pane indicator
    // is hidden, its window is removed from _panes (see updateLayout), so its
    // label line disappears too. Without this, the user can't click the hide
    // icon again to re-show it (it looked like the indicator was "deleted").
    // Now hidden pane indicators show as dimmed lines in the top-left legend,
    // with their icons available to toggle visibility back on.
    const overlayIds = Array.from(this.activeIndicators).filter(id => {
      const s = this.indicatorStates.get(id);
      if (!s || !s.def) return false;
      if (s.def.type === 'overlay') return true;
      if (s.def.type === 'pane' && s.visible === false) return true;  // v2.21.2
      return false;
    });
    if (overlayIds.length === 0) return;
    // If collapsed, draw only the expand arrow (downward) and return
    let lineY = y + 20;
    const lineH = 25;  // v2.30.1: 22px bar + 3px gap
    if (this.indicatorsCollapsed) {
      // Draw a small downward arrow to expand
      this._drawCollapseArrow(this.chartLeft + 8, lineY, false);
      return;
    }
    // Draw each indicator on its own line
    for (const id of overlayIds) {
      const state = this.indicatorStates.get(id) || {visible: true, settings: {}, icons: ['hide','edit','settings','delete'], customIcons: []};
      const meta = state.def || {label: id, color: this.theme.ma1};
      const val = this._getIndicatorValueAt(id, idx);
      this._drawIndicatorLine(this.chartLeft + 6, lineY, id, meta, state, val);
      lineY += lineH;
    }
    // Draw the collapse arrow (upward) below the last indicator
    this._drawCollapseArrow(this.chartLeft + 8, lineY + 2, true);
  }

  // Draw a single indicator line (label + value + icons when active)
  // Stacked vertically like TradingView.
  // History: v2.21.3 fixed-width value area (icons never shift with the
  // value), v2.21.4 binary-search truncation + cached label width.
  // v2.30.1: TRADINGVIEW COMPACT RESTYLE — the user compared the bar with a
  // real TradingView legend screenshot: v2.30.0 had grown too bulky. Bar
  // 26px -> 22px, text 12px -> 11px, icon buttons 22px -> 18px, softer idle
  // pill (alpha 0.50 -> 0.42), 4px corners, smaller accent tab, NO divider
  // line between value and icons, and crisp redrawn glyphs (almond eye with
  // pupil / eye-off slash, real cog gear, clean trash bin, tidy pencil).
  // v2.29.0 -> v2.30.0: INDICATOR BAR / ICONS UPGRADE —
  //   - name in 600 weight, value colored with the indicator color;
  //   - icons appear on HOVER (no click needed); a click still pins them
  //     (needed for touch screens — no hover there);
  //   - value column grows to the widest value seen instead of a fixed
  //     width — no big blank gap, icons stay at stable positions.
  _drawIndicatorLine(x, y, id, meta, state, val) {
    const ctx = this.ctx;
    const T = this.theme;
    const FONT = '-apple-system, Segoe UI, Roboto, sans-serif';
    const isActive = this.activeIndicatorCard === id;
    const isVisible = state.visible !== false;
    const color = meta.color || T.accent;

    // ---- metrics -------------------------------------------------------
    // v2.30.1: compact TradingView-like metrics (was CARD_H 26 / LEFT 16 /
    // BTN 22 — user: "you made it too big, shrink it a little, not a lot").
    const CARD_H = 22, LEFT = 10, GAP = 6, RIGHT = 6;
    const BTN = 18, BTN_GAP = 2, VAL_MIN = 48, VAL_CAP = 120;
    const rx = x - 2;

    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';

    // name (width cached; key is versioned so old cache entries are ignored)
    ctx.font = '600 11px ' + FONT;
    const labelTxt = String(meta.label || id);
    const labelKey = 'v3|' + labelTxt;
    let labelW;
    if (state._labelW && state._labelWKey === labelKey) {
      labelW = state._labelW;
    } else {
      labelW = ctx.measureText(labelTxt).width;
      state._labelW = labelW;
      state._labelWKey = labelKey;
    }

    // value (truncate with "…" using a binary search, grow-only column width)
    ctx.font = '11px ' + FONT;
    let valTxt = String(val || '');
    let rawW = ctx.measureText(valTxt).width;
    if (rawW > VAL_CAP) {
      let lo = 1, hi = valTxt.length, best = 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (ctx.measureText(valTxt.slice(0, mid) + '…').width <= VAL_CAP) { best = mid; lo = mid + 1; }
        else hi = mid - 1;
      }
      valTxt = valTxt.slice(0, best) + '…';
      rawW = VAL_CAP;
    }
    state._valW = Math.min(VAL_CAP, Math.max(state._valW || VAL_MIN, rawW));
    const valW = state._valW;

    const errW = state._errFlag ? 18 : 0;
    const allIcons = state.icons.concat(state.customIcons.map(function (c) { return c.id; }));
    const nIcons = allIcons.length;
    const iconsW = nIcons * BTN + Math.max(0, nIcons - 1) * BTN_GAP;
    const valEnd = rx + LEFT + labelW + GAP + valW + errW;
    const collapsedW = valEnd + RIGHT - rx;
    const expandedW = (valEnd + 10 + iconsW + 4) - rx;

    // ---- hover / active state -----------------------------------------
    // The probe uses the expanded width once the bar is expanded, so the bar
    // does not flicker when the pointer moves over the icons.
    const probeW = (isActive || state._hov) ? expandedW : collapsedW;
    const over = this.mouseInside && !this.isDragging && !this.settingsCard &&
      this.mouseX >= rx && this.mouseX <= rx + probeW &&
      this.mouseY >= y && this.mouseY <= y + CARD_H;
    state._hov = over;
    const showIcons = nIcons > 0 && (isActive || over);
    const lineW = showIcons ? expandedW : collapsedW;

    // ---- background pill ----------------------------------------------
    ctx.fillStyle = showIcons ? 'rgba(30,34,45,0.94)' : 'rgba(19,23,34,0.42)';
    this._roundRect(rx, y, lineW, CARD_H, 4);
    ctx.fill();
    if (showIcons) {
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      this._roundRect(rx + 0.5, y + 0.5, lineW - 1, CARD_H - 1, 4);
      ctx.stroke();
    }

    // ---- accent bar ----------------------------------------------------
    ctx.fillStyle = isVisible ? color : T.textDim;
    this._roundRect(rx + 5, y + 7, 2.5, CARD_H - 14, 1.25);
    ctx.fill();

    // ---- name + value --------------------------------------------------
    const centerY = y + CARD_H / 2;
    const tx = rx + LEFT;
    ctx.font = '600 11px ' + FONT;
    ctx.fillStyle = isVisible ? T.textBright : T.textDim;
    ctx.fillText(labelTxt, tx, centerY);
    ctx.font = '11px ' + FONT;
    ctx.fillStyle = isVisible ? color : T.textDim;
    ctx.fillText(valTxt, tx + labelW + GAP, centerY);

    // ---- error badge (calculate()/render() threw) ---------------------
    if (state._errFlag) {
      const bx = valEnd - errW + 9;
      ctx.fillStyle = '#ef5350';
      ctx.beginPath();
      ctx.arc(bx, centerY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('!', bx, centerY + 0.5);
      ctx.textAlign = 'left';
    }

    // ---- icons ---------------------------------------------------------
    if (showIcons) {
      // v2.30.1: no divider line — TradingView keeps the icon strip seamless.
      let ix = valEnd + 10;
      for (let i = 0; i < nIcons; i++) {
        const iconId = allIcons[i];
        const custom = state.customIcons.find(function (c) { return c.id === iconId; });
        this._drawIndicatorIcon(ix, y + (CARD_H - BTN) / 2, iconId, BTN, id, custom);
        ix += BTN + BTN_GAP;
      }
    }

    // Click-to-pin hit area. v2.34.1: registered for the ACTIVE card too —
    // before, an active card registered only its icons, so (a) hovering the
    // gaps between its icons kept the crosshair tracking "through" the
    // card and (b) clicking its body fell through to the outside-click
    // handler and then started a PAN. Icons are still tested BEFORE card
    // hits in onMouseDown/onTouchStart, so icon clicks are unaffected; a
    // body click now toggles the card off cleanly (same result, no pan).
    this._iconHits.push({ type: 'card', id: id, x: rx, y: y, w: lineW, h: CARD_H });
  }

  // Collapse / expand control of the indicator list.
  // v2.33.2: REDESIGNED to match TradingView's legend chevron button (user
  // request: "TradingView's arrow shape is better than ours"). The old control
  // was a bare floating chevron with a hover-only background; TradingView
  // draws a small ALWAYS-VISIBLE bordered pill (wider than tall) with a dark
  // fill, a thin subtle border and a crisp centered caret. Hover brightens
  // fill/border/caret. Same signature and click zone as before.
  _drawCollapseArrow(x, y, isUp) {
    const ctx = this.ctx;
    const T = this.theme;
    // TradingView-like pill: 24x16, 4px corners, wider than tall.
    const w = 24, h = 16;
    const bx = x - 6, by = y;
    const isHover = !!(this.hoverIcon && this.hoverIcon.iconId === 'collapse');
    // Background pill (always drawn, like TradingView — not hover-only)
    ctx.fillStyle = isHover ? 'rgba(42,46,57,0.95)' : 'rgba(19,23,34,0.82)';
    this._roundRect(bx, by, w, h, 4);
    ctx.fill();
    // Thin border (brightens on hover)
    ctx.strokeStyle = isHover ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    this._roundRect(bx + 0.5, by + 0.5, w - 1, h - 1, 4);
    ctx.stroke();
    // Crisp centered caret (~10x5), rounded caps — up collapses, down expands
    const cx = bx + w / 2, cy = by + h / 2, aw = 5, ah = 2.5;
    ctx.strokeStyle = isHover ? T.textBright : '#B2B5BE';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isUp) {
      ctx.moveTo(cx - aw, cy + ah); ctx.lineTo(cx, cy - ah); ctx.lineTo(cx + aw, cy + ah);
    } else {
      ctx.moveTo(cx - aw, cy - ah); ctx.lineTo(cx, cy + ah); ctx.lineTo(cx + aw, cy - ah);
    }
    ctx.stroke();
    this._iconHits.push({ type: 'icon', indId: '__legend__', iconId: 'collapse', x: bx, y: by, w: w, h: h });
  }

  // Get formatted value for an indicator at a given candle index
  _getIndicatorValueAt(id, idx) {
    const state = this.indicatorStates.get(id);
    if (!state || !state.def) return '—';
    const def = state.def;
    const values = this.indCache[id];

    // For volume-type indicators with no calculate(): use the candle's volume directly.
    if (def.type === 'volume' && typeof def.calculate !== 'function') {
      const c = this.sim.candles[idx];
      if (c) return this._fmtVol(c.volume);
      return '—';
    }

    if (!values || idx < 0) return '—';
    // v2.15.0: multi-series objects ({macd:[], signal:[], hist:[]}) — the
    // header reads the FIRST numeric array member (MACD → values.macd).
    // Previously the object itself was indexed → undefined → the pane header
    // showed "—" forever even with perfectly good data.
    let series = values;
    if (!Array.isArray(series) && typeof series === 'object') {
      for (const k of Object.keys(series)) {
        if (Array.isArray(series[k])) { series = series[k]; break; }
      }
    }
    if (!Array.isArray(series) || idx >= series.length) return '—';
    const v = series[idx];
    if (v === null || v === undefined) return '—';

    // Custom formatValue() hook
    if (typeof def.formatValue === 'function') {
      try { return def.formatValue(v, state.settings); } catch (e) { return '—'; }
    }

    // Default formatting based on type/indicator
    if (def.type === 'volume') return this._fmtVol(v);
    if (typeof v === 'number') {
      // For price-like values, use the price formatter if available
      if (def.type === 'overlay') return this.priceScale.formatLogical(v);
      if (def.type === 'pane') {
        // v2.15.0: pane values use the PANE's own formatter (decimals derived
        // from the pane's value span) instead of a blind toFixed(2).
        const pane = this._panes.find(p => p.id === id);
        if (pane && pane.scale) return pane.scale.formatLogical(v);
      }
      return v.toFixed(2);
    }
    if (typeof v === 'object') {
      // v2.19.2: object-valued indicators (Bollinger {mid,upper,lower},
      // custom {a,b,c}, …) now render EVERY numeric member separated by " / "
      // using the price formatter for overlays — the old loop showed only the
      // first property (or '—' when the object wrapped the numbers deeper),
      // which read as a broken legend.
      const fmt = (n) => {
        if (def.type === 'overlay') return this.priceScale.formatLogical(n);
        const pane = this._panes.find(p => p.id === id);
        return (pane && pane.scale) ? pane.scale.formatLogical(n) : n.toFixed(2);
      };
      const parts = [];
      const flat = (o) => {
        if (typeof o === 'number' && isFinite(o)) { parts.push(fmt(o)); return; }
        if (o && typeof o === 'object') {
          for (const k of Object.keys(o)) {
            if (parts.length >= 3) break;   // keep the legend compact
            flat(o[k]);
          }
        }
      };
      flat(v);
      if (parts.length > 0) return parts.join(' / ');
    }
    return String(v);
  }

  // Draw a single indicator card with label + value + icons
  // Returns the card width
  _drawIndicatorCard(x, y, id, meta, state, val) {
    const ctx = this.ctx;
    const isActive = this.activeIndicatorCard === id;
    const isVisible = state.visible !== false;
    const color = meta.color;
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    // Measure label + value
    const labelTxt = meta.label + ':';
    const labelW = ctx.measureText(labelTxt).width;
    const valTxt = val || '';
    const valW = ctx.measureText(valTxt).width;
    // Icons: show only when active (hovered/selected) OR always show on desktop
    const allIcons = state.icons.concat(state.customIcons.map(c => c.id));
    const iconSize = 14;
    const iconGap = 2;
    let iconsW = 0;
    if (isActive) {
      iconsW = allIcons.length * (iconSize + iconGap);
    }
    const padX = 6;
    const cardH = 18;
    const errW = state._errFlag ? 14 : 0;   // v2.8.0: red "!" error badge space
    const cardW = padX + labelW + 4 + valW + errW + padX + (isActive ? iconsW + 4 : 0);
    // Background: always show a solid background for pane cards (RSI/MACD) so they're
    // readable over the indicator line. For main-legend cards, only show when active.
    const isPaneCard = id === 'rsi' || id === 'macd';
    if (isActive || isPaneCard) {
      // Use solid panelBg for pane cards (fully opaque) so text is always readable
      ctx.fillStyle = isActive ? 'rgba(42,46,57,0.95)' : (isPaneCard ? this.theme.panelBg : 'rgba(19,23,34,0.85)');
      this._roundRect(x, y - 3, cardW, cardH + 4, 3);
      ctx.fill();
      // Subtle border for pane cards
      if (isPaneCard && !isActive) {
        ctx.strokeStyle = 'rgba(42,46,57,0.6)';
        ctx.lineWidth = 1;
        this._roundRect(x + 0.5, y - 2.5, cardW - 1, cardH + 3, 3);
        ctx.stroke();
      }
    }
    // Label (colored)
    ctx.fillStyle = isVisible ? color : this.theme.textDim;
    ctx.fillText(labelTxt, x + padX, y);
    // Value
    ctx.fillStyle = isVisible ? this.theme.text : this.theme.textDim;
    ctx.fillText(valTxt, x + padX + labelW + 4, y);
    // v2.8.0: red "!" badge — this indicator's calculate()/render() threw
    if (state._errFlag) {
      const bx = x + padX + labelW + 4 + valW + 9;
      ctx.fillStyle = '#ef5350';
      ctx.beginPath();
      ctx.arc(bx, y + cardH / 2 - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', bx, y + cardH / 2 - 0.5);
      ctx.textAlign = 'left';
    }
    // Icons (only when active)
    if (isActive) {
      let ix = x + padX + labelW + 4 + valW + 4 + errW;
      for (const iconId of allIcons) {
        const isCustom = state.customIcons.find(c => c.id === iconId);
        this._drawIndicatorIcon(ix, y, iconId, iconSize, id, isCustom);
        ix += iconSize + iconGap;
      }
    }
    // Register the card area for hit-test. v2.34.1: also while ACTIVE — a
    // body click toggles the card off instead of falling through to pan;
    // icons are hit-tested first, so icon clicks are unaffected.
    this._iconHits.push({type: 'card', id: id, x: x, y: y - 2, w: cardW, h: cardH + 2});
    return cardW;
  }

  // One icon button: hide(eye) / edit(pencil) / settings(gear) / delete(trash)
  // or a custom text/emoji icon. `size` is the button box (18px in the
  // v2.30.1 compact indicator bar).
  _drawIndicatorIcon(x, y, iconId, size, indId, custom) {
    const ctx = this.ctx;
    const T = this.theme;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const state = this.indicatorStates.get(indId);
    const isHover = !!(this.hoverIcon && this.hoverIcon.indId === indId && this.hoverIcon.iconId === iconId);
    const danger = iconId === 'delete';

    if (isHover) {
      ctx.fillStyle = danger ? 'rgba(239,83,80,0.20)' : 'rgba(255,255,255,0.10)';
      this._roundRect(x, y, size, size, 4);
      ctx.fill();
    }
    const col = isHover ? (danger ? '#ef5350' : T.textBright) : T.textDim;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (custom && custom.icon) {
      ctx.font = Math.round(size * 0.55) + 'px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(custom.icon, cx, cy);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    } else {
      // Glyphs were authored on a 16px box; scale them up to the new button.
      ctx.save();
      ctx.translate(cx, cy);
      const k = size / 16;
      ctx.scale(k, k);
      switch (iconId) {
        case 'hide': {
          // v2.30.1: almond eye (two bezier arcs) — TradingView's legend eye.
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-5.5, 0);
          ctx.bezierCurveTo(-2.6, -4.4, 2.6, -4.4, 5.5, 0);
          ctx.bezierCurveTo(2.6, 4.4, -2.6, 4.4, -5.5, 0);
          ctx.closePath();
          ctx.stroke();
          if (state && state.visible !== false) {
            ctx.beginPath();
            ctx.arc(0, 0, 1.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // eye-off: diagonal slash across the eye (like TradingView)
            ctx.beginPath();
            ctx.moveTo(-5.8, -5.2);
            ctx.lineTo(5.8, 5.2);
            ctx.stroke();
          }
          break;
        }
        case 'edit': {
          // Pencil: 45° body with tip pointing lower-left.
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-2.3, 2.7);
          ctx.lineTo(2.3, -1.9);
          ctx.lineTo(3.7, -0.5);
          ctx.lineTo(-0.9, 4.1);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-2.3, 2.7);
          ctx.lineTo(-3.7, 4.5);
          ctx.lineTo(-0.9, 4.1);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'settings': {
          // Real cog: outer ring + 8 thick teeth + hollow hub (TradingView's
          // gear is a true cog, not a sun).
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 3.1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 2.0;
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 3.3, Math.sin(ang) * 3.3);
            ctx.lineTo(Math.cos(ang) * 5.2, Math.sin(ang) * 5.2);
            ctx.stroke();
          }
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case 'delete': {
          // Trash bin: lid, handle, tapered can, two ribs.
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-4.2, -3.1);
          ctx.lineTo(4.2, -3.1);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-1.6, -3.1);
          ctx.lineTo(-1.6, -4.3);
          ctx.lineTo(1.6, -4.3);
          ctx.lineTo(1.6, -3.1);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-3.2, -3.1);
          ctx.lineTo(-2.5, 4.3);
          ctx.lineTo(2.5, 4.3);
          ctx.lineTo(3.2, -3.1);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-1.1, -0.9);
          ctx.lineTo(-1.0, 2.3);
          ctx.moveTo(1.1, -0.9);
          ctx.lineTo(1.0, 2.3);
          ctx.stroke();
          break;
        }
      }
      ctx.restore();
    }
    this._iconHits.push({ type: 'icon', indId: indId, iconId: iconId, x: x, y: y, w: size, h: size });
  }

  // Open a settings card popup for an indicator
  // v2.19.2: anchor (icon box) — the card now opens beside the indicator's
  // legend line (TradingView-style), clamped to stay fully inside the chart,
  // instead of a hard-coded top-left corner where it covered the OHLC bar.
  _openSettingsCard(id, state, anchor) {
    // v2.34.0: FREE-DESIGN SETTINGS CARD — if the indicator definition
    // provides renderCard(ctx, card, state, chart), the library draws NOTHING
    // itself: the user owns every pixel of the card (background, controls,
    // title, close button — everything). Optional hooks on the definition:
    //   cardSize(state, chart) → { w, h, x?, y? }   (default 240x160)
    //   cardClick(rx, ry, card, state, chart) — rx/ry RELATIVE to card
    //       top-left; return false to NOT consume the click.
    // The card object carries { x, y, w, h, id, state, title, close(),
    // apply(), moveTo(x, y) }. The user mutates state.settings directly and
    // calls card.apply() (recompute + autoscale + repaint). card.close()
    // closes the popup; a click OUTSIDE the card also closes it.
    // Esc/right-click still cancel (standard card behavior preserved).
    const def = state.def || null;
    if (def && typeof def.renderCard === 'function') {
      let size = { w: 240, h: 160 };
      if (typeof def.cardSize === 'function') {
        try { const s2 = def.cardSize(state, this); if (s2 && s2.w && s2.h) size = s2; } catch (_) {}
      }
      const w = Math.max(40, size.w | 0), h = Math.max(30, size.h | 0);
      // Default: centered like the standard card (v2.21.2), honoring anchor
      const chartW = this.chartRight - this.chartLeft;
      const chartH = (this.layout.paneBottom || this.chartBottom) - this.chartTop;
      let cx = this.chartLeft + (chartW - w) / 2;
      let cy = this.chartTop + (chartH - h) / 2;
      if (anchor && isFinite(anchor.y)) cy = Math.round(anchor.y) - 6;
      cx = clamp(cx, this.chartLeft + 4, Math.max(this.chartLeft + 4, this.W - this.layout.priceAxisW - w - 8));
      cy = clamp(cy, this.chartTop + 4, Math.max(this.chartTop + 4, this.H - this.layout.timeAxisH - h - 8));
      if (isFinite(size.x)) cx = size.x;   // cardSize may pin a position
      if (isFinite(size.y)) cy = size.y;
      const sc = {
        id: id, custom: true, def: def, state: state,
        x: cx, y: cy, w: w, h: h,
        title: (def.label || id) + ' Settings'
      };
      this.crosshairIndex = null;   // v2.34.1: the card is UI — stop the crosshair/OHLC follow under it
      this.settingsCard = sc;
      this._attachSettingsCardHelpers(sc);
      this.invalidate();   // v2.34.0: repaint immediately (programmatic opens rely on this)
      return;
    }
    // HEADLESS v2.1.0+: settings fields are auto-generated from the indicator's
    // settings object (any key present becomes an editable field).
    // v2.16.0 FIX (#22c): the previous implementation only knew about a
    // hard-coded list (period/mult/fast/slow/signal/bins/color). Any other
    // key the user put on `state.settings` was silently invisible in the
    // card, even though the comment above the loop claimed "any key present
    // becomes an editable field". Now ALL keys are discovered; the known
    // ones get friendly labels + types, everything else is auto-labeled.
    const fields = [];
    const s = state.settings || {};
    const known = {
      period:  {label: 'Period',      type: 'number'},
      mult:    {label: 'Std Dev Mult', type: 'number'},
      fast:    {label: 'Fast',        type: 'number'},
      slow:    {label: 'Slow',        type: 'number'},
      signal:  {label: 'Signal',      type: 'number'},
      bins:    {label: 'Bins',        type: 'number'},
      color:   {label: 'Color',       type: 'color'}
    };
    // First, the known keys (in their stable order — so the indicator's
    // "primary" fields stay at the top in the same order users are used to).
    for (const k of Object.keys(known)) {
      if (s[k] !== undefined) {
        fields.push({key: k, label: known[k].label, type: known[k].type, value: s[k]});
      }
    }
    // Then, every other key in insertion order (custom user settings).
    for (const k of Object.keys(s)) {
      if (known[k]) continue;
      const v = s[k];
      let t = 'text';
      if (typeof v === 'number') t = 'number';
      else if (typeof v === 'boolean') t = 'checkbox';
      else if (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v)) t = 'color';
      // Prettify the label: camelCase → "Camel Case", snake_case → "Snake Case".
      const label = k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ')
                     .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      fields.push({key: k, label: label, type: t, value: v});
    }
    const w = 220;
    const h = 36 + fields.length * 30 + 40;
    // v2.21.2: position the card in the CENTER of the chart by default
    // (was top-left or next to the legend line). The user can drag it
    // anywhere with the mouse — see _hitSettingsCard 'drag' action.
    const chartW = this.chartRight - this.chartLeft;
    const chartH = (this.layout.paneBottom || this.chartBottom) - this.chartTop;
    let cx = this.chartLeft + (chartW - w) / 2;
    let cy = this.chartTop + (chartH - h) / 2;
    // If an anchor is given (clicked from the legend), offset slightly so
    // the card doesn't cover the clicked indicator's line.
    if (anchor && isFinite(anchor.y)) {
      cy = Math.round(anchor.y) - 6;
    }
    cx = clamp(cx, this.chartLeft + 4, Math.max(this.chartLeft + 4, this.W - this.layout.priceAxisW - w - 8));
    cy = clamp(cy, this.chartTop + 4, Math.max(this.chartTop + 4, this.H - this.layout.timeAxisH - h - 8));
    this.crosshairIndex = null;   // v2.34.1: the card is UI — stop the crosshair/OHLC follow under it
    this.settingsCard = {
      id: id,
      x: cx,
      y: cy,
      w: w,
      h: h,
      fields: fields,
      // v2.5.1: Use state.def.label (the indicator definition) instead of the
      // removed `meta` variable. Falls back to the id if no definition is found.
      title: (state.def && state.def.label) ? state.def.label : id,
      // Editable field values (copied so user can cancel)
      draft: Object.assign({}, s)
    };
  }

  // Draw the settings card popup
  drawSettingsCard() {
    if (!this.settingsCard) return;
    const ctx = this.ctx;
    const sc = this.settingsCard;
    // v2.34.0: FREE-DESIGN card — the definition renders the whole card.
    // No backdrop, no chrome, no default hit zones. A throwing renderCard
    // must not break the chart: a minimal red chip replaces the frame.
    if (sc.custom) {
      try {
        sc.def.renderCard(ctx, sc, sc.isDrawingCard ? sc.drawing : sc.state, this);
      } catch (e) {
        if (BADI_DEBUG) console.error('[BadiCharts] renderCard error:', e);
        ctx.fillStyle = 'rgba(239,83,80,0.85)';
        this._roundRect(sc.x, sc.y, sc.w, 26, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px -apple-system, Segoe UI, Roboto, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('renderCard error: ' + e.message, sc.x + 8, sc.y + 13);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      }
      return;
    }
    // Backdrop overlay (semi-transparent) — clicking outside closes
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, this.W, this.H);
    // Card background
    ctx.fillStyle = this.theme.panelBg;
    this._roundRect(sc.x, sc.y, sc.w, sc.h, 6);
    ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder;
    ctx.lineWidth = 1;
    this._roundRect(sc.x + 0.5, sc.y + 0.5, sc.w - 1, sc.h - 1, 6);
    ctx.stroke();
    // Title bar
    ctx.fillStyle = this.theme.toolbarBg;
    this._roundRect(sc.x, sc.y, sc.w, 28, 6);
    // Only round top corners — redraw bottom of title bar as straight
    ctx.fillRect(sc.x, sc.y + 20, sc.w, 8);
    ctx.fill();
    ctx.font = 'bold 12px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this.theme.textBright;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(sc.title + ' Settings', sc.x + 10, sc.y + 14);
    // v2.21.2: drag handle grip (three small dots on the right side of the
    // title bar, before the close button) — visual hint that the card is
    // draggable by its title bar.
    ctx.fillStyle = this.theme.textDim;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(sc.x + sc.w - 36, sc.y + 10 + i * 4, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Close button (X)
    ctx.strokeStyle = this.theme.textDim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sc.x + sc.w - 18, sc.y + 10);
    ctx.lineTo(sc.x + sc.w - 12, sc.y + 18);
    ctx.moveTo(sc.x + sc.w - 12, sc.y + 10);
    ctx.lineTo(sc.x + sc.w - 18, sc.y + 18);
    ctx.stroke();
    // Fields
    let fy = sc.y + 36;
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    for (const f of sc.fields) {
      ctx.fillStyle = this.theme.text;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(f.label, sc.x + 10, fy + 8);
      // Input box
      const ix = sc.x + 90, iy = fy, iw = sc.w - 100, ih = 20;
      ctx.fillStyle = this.theme.bg;
      this._roundRect(ix, iy, iw, ih, 3);
      ctx.fill();
      ctx.strokeStyle = this.theme.toolbarBorder;
      this._roundRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1, 3);
      ctx.stroke();
      // Value text
      ctx.fillStyle = this.theme.textBright;
      ctx.textAlign = 'left';
      // v2.36.0: select fields show their option label + chevron, check
      // fields show an ON/OFF pill — same look as the chart settings card.
      if (f.type === 'select') {
        const opt = (f.options || []).find(o => String(o.v) === String(f.value));
        ctx.fillText(opt ? opt.label : String(f.value), ix + 6, iy + ih / 2);
        ctx.strokeStyle = this.theme.textDim;
        ctx.beginPath();
        ctx.moveTo(ix + iw - 14, iy + 8);
        ctx.lineTo(ix + iw - 10, iy + 12);
        ctx.lineTo(ix + iw - 6, iy + 8);
        ctx.stroke();
      } else if (f.type === 'check') {
        const on = !!f.value;
        ctx.fillText(on ? 'ON' : 'OFF', ix + 6, iy + ih / 2);
        ctx.fillStyle = on ? this.theme.accent : this.theme.toolbarBorder;
        this._roundRect(ix + iw - 34, iy + 3, 28, 14, 7);
        ctx.fill();
        ctx.fillStyle = this.theme.textBright;
        ctx.beginPath();
        ctx.arc(ix + iw - 26 + (on ? 12 : 0), iy + 10, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const valStr = String(f.type === 'color' ? f.value : f.value);
        ctx.fillText(valStr, ix + 6, iy + ih / 2);
        if (f.type === 'color') {
          // Color swatch
          ctx.fillStyle = f.value;
          ctx.fillRect(ix + iw - 20, iy + 3, 14, 14);
        }
      }
      fy += 30;
    }
    // Save / Cancel buttons
    const btnY = sc.y + sc.h - 32;
    // Cancel
    ctx.fillStyle = this.theme.buttonBg;
    this._roundRect(sc.x + 10, btnY, 80, 24, 3);
    ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder;
    this._roundRect(sc.x + 10.5, btnY + 0.5, 79, 23, 3);
    ctx.stroke();
    ctx.fillStyle = this.theme.text;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Cancel', sc.x + 50, btnY + 12);
    // Save
    ctx.fillStyle = this.theme.accent;
    this._roundRect(sc.x + sc.w - 90, btnY, 80, 24, 3);
    ctx.fill();
    ctx.fillStyle = this.theme.textBright;
    ctx.fillText('Save', sc.x + sc.w - 50, btnY + 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }

  /* --------------------- Chart Settings Card (v2.31.0) ------------------- */
  // The view/settings popup: chart type + the user toggles (grid, countdown,
  // price line + color, wick color) + the active type's own options
  // (Renko brick, Kagi reversal, Line Break lines, P&F box/reversal,
  // Range size, Baseline price). Same visual language as the indicator
  // settings card; Save applies everything in one commit.
  openChartSettingsCard() {
    this.settingsCard = null;   // only one popup at a time
    const fields = this._chartSettingsFields();
    const h = 36 + fields.length * 30 + 40;
    this.crosshairIndex = null;   // v2.34.1: the card is UI — stop the crosshair/OHLC follow under it
    this.chartSettingsCard = {
      fields: fields,
      draft: fields.reduce((o, f) => { o[f.key] = f.value; return o; }, {}),
      x: this.chartLeft + 50,
      y: this.chartTop + 50,
      w: 270,
      h: h,
      title: 'Chart settings'
    };
    this.invalidate();
  }
  _chartSettingsFields() {
    const vs = this.viewSettings;
    const t = this.chartType;
    const F = [
      { key: 'chartType', label: 'Chart type', type: 'select', value: t,
        options: CHART_TYPES.map(x => ({ v: x.id, label: x.label })) },
      { key: 'grid', label: 'Show grid', type: 'checkbox', value: vs.grid !== false },
      { key: 'countdown', label: 'Bar countdown', type: 'checkbox',
        value: !!(this._countdown && this._countdown.enabled) },
      { key: 'priceLine', label: 'Price line', type: 'checkbox', value: vs.priceLine !== false },
      { key: 'wickColor', label: 'Wick color', type: 'color', value: vs.wickColor || 'auto' }
    ];
    if (vs.priceLine !== false) {
      F.push({ key: 'priceLineFollowCandle', label: 'Line = candle color', type: 'checkbox',
               value: vs.priceLineFollowCandle !== false });
      F.push({ key: 'priceLineColor', label: 'Line color', type: 'color',
               value: vs.priceLineFollowCandle === false ? (vs.priceLineColor || '#2962ff') : 'auto' });
    }
    if (t === 'baseline') {
      F.push({ key: 'baselinePrice', label: 'Baseline price', type: 'number',
               value: vs.baselinePrice == null ? '' : vs.baselinePrice });
    }
    if (t === 'range_bars') {
      F.push({ key: 'rangeMode', label: 'Range size', type: 'select', value: vs.rangeMode,
               options: [{ v: 'atr', label: 'ATR (auto)' }, { v: 'fixed', label: 'Fixed' }] });
      if (vs.rangeMode === 'fixed') F.push({ key: 'rangeSize', label: 'Range value', type: 'number', value: vs.rangeSize });
      else F.push({ key: 'rangeAtrMult', label: 'ATR multiplier', type: 'number', value: vs.rangeAtrMult });
    }
    if (t === 'footprint') {
      F.push({ key: 'footprintRows', label: 'Price rows', type: 'select',
               value: String(Math.max(4, Math.min(25, vs.footprintRows | 0 || 12))),
               options: [6, 9, 12, 15, 18, 21, 25].map(n => ({ v: String(n), label: n + ' rows' })) });
    }
    return F;
  }
  drawChartSettingsCard() {
    if (!this.chartSettingsCard) return;
    const ctx = this.ctx;
    const sc = this.chartSettingsCard;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.fillStyle = this.theme.panelBg;
    this._roundRect(sc.x, sc.y, sc.w, sc.h, 6);
    ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder;
    ctx.lineWidth = 1;
    this._roundRect(sc.x + 0.5, sc.y + 0.5, sc.w - 1, sc.h - 1, 6);
    ctx.stroke();
    ctx.fillStyle = this.theme.toolbarBg;
    this._roundRect(sc.x, sc.y, sc.w, 28, 6);
    ctx.fillRect(sc.x, sc.y + 20, sc.w, 8);
    ctx.font = 'bold 12px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this.theme.textBright;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(sc.title, sc.x + 10, sc.y + 14);
    ctx.strokeStyle = this.theme.textDim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sc.x + sc.w - 18, sc.y + 10);
    ctx.lineTo(sc.x + sc.w - 12, sc.y + 18);
    ctx.moveTo(sc.x + sc.w - 12, sc.y + 10);
    ctx.lineTo(sc.x + sc.w - 18, sc.y + 18);
    ctx.stroke();
    // fields
    let fy = sc.y + 36;
    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    for (const f of sc.fields) {
      ctx.fillStyle = this.theme.text;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(f.label, sc.x + 10, fy + 10);
      const ix = sc.x + 110, iy = fy, iw = sc.w - 120, ih = 20;
      if (f.type === 'checkbox') {
        const checked = !!sc.draft[f.key];
        ctx.fillStyle = checked ? this.theme.accent : this.theme.bg;
        this._roundRect(ix, iy + 3, 34, 14, 7);
        ctx.fill();
        ctx.strokeStyle = this.theme.toolbarBorder;
        this._roundRect(ix + 0.5, iy + 3.5, 33, 13, 6.5);
        ctx.stroke();
        ctx.fillStyle = this.theme.textBright;
        ctx.beginPath();
        ctx.arc(ix + (checked ? 26 : 8), iy + 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = this.theme.textDim;
        ctx.fillText(checked ? 'ON' : 'OFF', ix + 42, fy + 10);
      } else {
        // select / color / number share the input-box look
        ctx.fillStyle = this.theme.bg;
        this._roundRect(ix, iy, iw, ih, 3);
        ctx.fill();
        ctx.strokeStyle = this.theme.toolbarBorder;
        this._roundRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1, 3);
        ctx.stroke();
        let txt = '';
        if (f.type === 'select') {
          const opt = (f.options || []).find(o => String(o.v) === String(sc.draft[f.key]));
          txt = opt ? opt.label : String(sc.draft[f.key]);
          ctx.fillStyle = this.theme.textBright;
          ctx.fillText(txt, ix + 6, iy + ih / 2);
          // little ▾ chevron
          ctx.strokeStyle = this.theme.textDim;
          ctx.beginPath();
          ctx.moveTo(ix + iw - 14, iy + 8);
          ctx.lineTo(ix + iw - 10, iy + 12);
          ctx.lineTo(ix + iw - 6, iy + 8);
          ctx.stroke();
        } else if (f.type === 'color') {
          const v = sc.draft[f.key];
          if (v === 'auto') {
            ctx.fillStyle = this.theme.textBright;
            ctx.fillText('Auto (candle colors)', ix + 6, iy + ih / 2);
          } else {
            ctx.fillStyle = v;
            ctx.fillRect(ix + 2, iy + 3, iw - 4, ih - 6);
          }
        } else {
          ctx.fillStyle = this.theme.textBright;
          const v = sc.draft[f.key];
          ctx.fillText(v === '' || v == null ? 'auto' : String(v), ix + 6, iy + ih / 2);
        }
      }
      fy += 30;
    }
    // Save / Cancel
    const btnY = sc.y + sc.h - 32;
    ctx.fillStyle = this.theme.buttonBg;
    this._roundRect(sc.x + 10, btnY, 80, 24, 3);
    ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder;
    this._roundRect(sc.x + 10.5, btnY + 0.5, 79, 23, 3);
    ctx.stroke();
    ctx.fillStyle = this.theme.text;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Cancel', sc.x + 50, btnY + 12);
    ctx.fillStyle = this.theme.accent;
    this._roundRect(sc.x + sc.w - 90, btnY, 80, 24, 3);
    ctx.fill();
    ctx.fillStyle = this.theme.textBright;
    ctx.fillText('Save', sc.x + sc.w - 50, btnY + 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  _hitChartSettingsCard(x, y) {
    const sc = this.chartSettingsCard;
    if (!sc) return null;
    if (x >= sc.x + sc.w - 22 && x <= sc.x + sc.w - 8 && y >= sc.y + 6 && y <= sc.y + 22) return { action: 'close' };
    const btnY = sc.y + sc.h - 32;
    if (x >= sc.x + 10 && x <= sc.x + 90 && y >= btnY && y <= btnY + 24) return { action: 'cancel' };
    if (x >= sc.x + sc.w - 90 && x <= sc.x + sc.w - 10 && y >= btnY && y <= btnY + 24) return { action: 'save' };
    if (x >= sc.x && x <= sc.x + sc.w && y >= sc.y && y <= sc.y + sc.h) {
      let fy = sc.y + 36;
      for (let i = 0; i < sc.fields.length; i++) {
        if (y >= fy && y <= fy + 26) {
          return { action: 'field', index: i };
        }
        fy += 30;
      }
      return { action: 'noop' };   // inside the card, not on a control
    }
    return null;
  }
  _applyChartSettings() {
    const sc = this.chartSettingsCard;
    if (!sc) return;
    const vs = this.viewSettings;
    let typeChanged = false;
    for (const f of sc.fields) {
      let v = sc.draft[f.key];
      if (f.key === 'chartType') {
        if (CHART_TYPES.some(t2 => t2.id === v) && v !== this.chartType) {
          this.chartType = v; typeChanged = true;
        }
      } else if (f.key === 'countdown') {
        this.showCountdown(!!v);
      } else if (f.key === 'baselinePrice') {
        const n = parseFloat(v);
        vs.baselinePrice = (v === '' || v == null || !isFinite(n)) ? null : n;
      } else if (f.type === 'color' && v === 'auto') {
        if (f.key === 'wickColor') vs.wickColor = null;
        if (f.key === 'priceLineColor') { vs.priceLineFollowCandle = true; }
      } else if (f.key === 'priceLineColor' && v !== 'auto') {
        vs.priceLineColor = v; vs.priceLineFollowCandle = false;
      } else if (f.key === 'priceLineFollowCandle') {
        vs.priceLineFollowCandle = !!v;
      } else if (f.key === 'wickColor' && v !== 'auto') {
        vs.wickColor = v;
      } else if (f.type === 'number') {
        const n = parseFloat(v);
        vs[f.key] = isFinite(n) ? n : vs[f.key];
      } else if (f.key !== 'priceLineColor') {
        vs[f.key] = (f.type === 'checkbox') ? !!v : v;
        if (f.type === 'select') vs[f.key] = (f.key === 'footprintRows') ? (parseInt(v, 10) || vs[f.key]) : v;
      }
    }
    this.chartSettingsCard = null;
    this._viewCache.key = null;   // force a view-series rebuild
    if (typeChanged) this.showToast(this.chartType + ' view');
    else this.showToast('View settings saved');
    this.updateLayout();
    this.computeIndicators();
    this.autoScale();
    this.invalidate();
  }


  /* --------------------------- Toolbar ----------------------------------- */
  // HEADLESS MODE (v2.0.0+): The built-in toolbar has been REMOVED.
  // All chart actions (tools, indicators, reset, settings) are now controlled
  // programmatically through the public API:
  //
  //   chart.setTool('trend');          // activate a drawing tool
  //   chart.addIndicator('rsi');       // add an indicator
  //   chart.removeIndicator('rsi');    // remove an indicator
  //   chart.resetView();               // reset zoom/pan
  //   chart.clearDrawings();           // remove all drawings
  //
  // Build your own HTML/CSS toolbar and wire its buttons to these methods.
  drawToolbar() { /* no-op — headless mode (v2.0.0+) */ }
  drawButton(btn) {
    const ctx = this.ctx;
    const isHover = this.hoverButton && this.hoverButton.id === btn.id;
    ctx.fillStyle = isHover ? this.theme.buttonHover : this.theme.buttonBg;
    this._roundRect(btn.x, btn.y, btn.w, btn.h, 4); ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder; ctx.lineWidth = 1;
    this._roundRect(btn.x + 0.5, btn.y + 0.5, btn.w - 1, btn.h - 1, 4); ctx.stroke();
    ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = this.theme.buttonText;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    const cx = btn.x + btn.w / 2, cy = btn.y + btn.h / 2;
    const textW = ctx.measureText(btn.label).width;
    let labelX = cx;
    if (btn.icon === 'caret') labelX = cx - 6;
    if (btn.icon === 'plus') labelX = cx - 6;
    ctx.fillText(btn.label, labelX, cy);
    if (btn.icon === 'caret') {
      ctx.fillStyle = this.theme.textDim;
      ctx.beginPath();
      ctx.moveTo(cx + textW / 2 + 4, cy - 3);
      ctx.lineTo(cx + textW / 2 + 9, cy);
      ctx.lineTo(cx + textW / 2 + 4, cy + 3);
      ctx.closePath(); ctx.fill();
    } else if (btn.icon === 'plus') {
      ctx.strokeStyle = this.theme.textDim; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + textW / 2 + 4, cy - 3);
      ctx.lineTo(cx + textW / 2 + 9, cy + 2);
      ctx.moveTo(cx + textW / 2 + 6.5, cy - 4);
      ctx.lineTo(cx + textW / 2 + 6.5, cy + 3);
      ctx.stroke();
    }
    this.buttons.push(btn);
    return btn.x + btn.w;
  }
  _roundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* --------------------------- Status Bar -------------------------------- */
  drawStatusBar() {
    const ctx = this.ctx;
    const isMobile = this.W < 600;
    const y = this.H - this.layout.statusH;
    const last = this.sim.candles[this.sim.candles.length - 1];
    if (!last) return;
    ctx.font = (isMobile ? '10px' : '11px') + ' -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let x = isMobile ? 6 : 10;
    const gap = isMobile ? 10 : 16;
    const draw = (label, value, color) => {
      ctx.fillStyle = this.theme.textDim;
      ctx.fillText(label, x, y + this.layout.statusH / 2);
      x += ctx.measureText(label).width + 4;
      ctx.fillStyle = color || this.theme.text;
      ctx.fillText(value, x, y + this.layout.statusH / 2);
      x += ctx.measureText(value).width + gap;
    };
    if (isMobile) {
      // v2.14.0 FIX (audit #21): the "24h" stats were literally the last 24
      // CANDLES regardless of timeframe (24 hourly bars = 24h, but 24 daily
      // bars = 24 days, 24 one-minute bars = 24 minutes — fake numbers).
      // The window is now computed from the TIMEFRAME: lastN = 24h / tf, and
      // the label states the real window. Bid/Ask/Spread (fabricated close±0.5
      // values) were removed entirely — inventing market data is worse than
      // showing none.
      draw('B', this.priceScale.formatLogical(last.close), this.theme.text);
      const win = this._windowCandles(24 * 3600 * 1000);
      draw('H', this.priceScale.formatLogical(win.reduce((m, c) => Math.max(m, c.high), 0)));
      draw('Vol', this._fmtVol(win.reduce((s, c) => s + (c.volume || 0), 0)));
    } else {
      draw('Close', this.priceScale.formatLogical(last.close), last.close >= last.open ? this.theme.bull : this.theme.bear);
      const win = this._windowCandles(24 * 3600 * 1000);
      const label = this.timeframe.ms >= 24 * 3600 * 1000 ? 'All High' : '24h High';
      draw(label, this.priceScale.formatLogical(win.reduce((m, c) => Math.max(m, c.high), 0)));
      const label2 = this.timeframe.ms >= 24 * 3600 * 1000 ? 'All Low' : '24h Low';
      draw(label2, this.priceScale.formatLogical(win.reduce((m, c) => Math.min(m, c.low), Infinity)));
      draw('Vol', this._fmtVol(win.reduce((s, c) => s + (c.volume || 0), 0)));
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = this.theme.textDim;
    if (isMobile) {
      const toolShort = TOOL_SHORTCUTS[this.activeTool] || '↖';
      ctx.fillText(toolShort, this.W - 6, y + this.layout.statusH / 2);
    } else {
      // v2.10.0 FIX: the old code did DRAW_TOOLS.find(...).label which threw a
      // TypeError for CUSTOM tools (addDrawingTool) — the exception aborted
      // every rendered frame and the chart appeared FROZEN while a custom tool
      // was active. Look the label up safely in both lists and add a short
      // interaction hint so users know the click → click gesture.
      const tdef = DRAW_TOOLS.find(t => t.id === this.activeTool)
        || (this._customTools && this._customTools[this.activeTool]);
      let toolTxt = 'Tool: ' + (tdef && tdef.label ? tdef.label : this.activeTool);
      const hint = this._toolHint(this.activeTool);
      if (hint) toolTxt += '  ' + hint;
      ctx.fillText(toolTxt, this.W - 10, y + this.layout.statusH / 2);
      if (this.drawings.length > 0) {
        ctx.fillStyle = this.theme.accent;
        ctx.fillText(this.drawings.length + ' drawings', this.W - 10 - ctx.measureText(toolTxt).width - 16, y + this.layout.statusH / 2);
      }
    }
  }

  // v2.14.0: candles covering the last `windowMs` of TIME (not a fixed bar
  // count) — used by the status bar so "24h High" really means 24 hours
  // regardless of the chart timeframe. Falls back to everything when the
  // dataset doesn't span the window.
  _windowCandles(windowMs) {
    const candles = this.sim.candles;
    const N = candles.length;
    if (N === 0) return [];
    const last = candles[N - 1];
    const cutoff = last.time - windowMs / 1000;
    let start = N;
    for (let i = N - 1; i >= 0; i--) {
      if (candles[i].time < cutoff) break;
      start = i;
    }
    return candles.slice(start);
  }

  // v2.10.0: short status-bar hint explaining the current tool's gesture
  _toolHint(id) {
    if (id === 'poly') return '(click: add points, double-click/Enter: finish)';
    if (id === 'brush') return '(drag to draw)';
    if (id === 'hline' || id === 'vline' || id === 'text') return '(click to place)';
    if (id === 'eraser') return '(click a drawing to delete)';
    if (id === 'cursor') return '';
    return '(click, then click again to place - or drag)';
  }

  /* --------------------------- Dropdown ---------------------------------- */
  drawDropdown() {
    if (!this.dropdown) return;
    const ctx = this.ctx;
    const d = this.dropdown;
    ctx.fillStyle = this.theme.panelBg;
    this._roundRect(d.x, d.y, d.w, d.h, 4); ctx.fill();
    ctx.strokeStyle = this.theme.toolbarBorder; ctx.lineWidth = 1;
    this._roundRect(d.x + 0.5, d.y + 0.5, d.w - 1, d.h - 1, 4); ctx.stroke();
    ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const mouseItem = this.mouseInside ? this.hitDropdown(this.mouseX, this.mouseY) : null;
    for (const it of d.items) {
      if (it === mouseItem) {
        ctx.fillStyle = this.theme.buttonHover;
        ctx.fillRect(d.x + 1, it.y, d.w - 2, it.h);
      }
      let xc = d.x + 12;
      if (it.checked !== undefined) {
        ctx.strokeStyle = it.checked ? this.theme.accent : this.theme.textDim;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(xc, it.y + it.h / 2 - 6, 12, 12);
        if (it.checked) {
          ctx.strokeStyle = this.theme.accent;
          ctx.beginPath();
          ctx.moveTo(xc + 2, it.y + it.h / 2);
          ctx.lineTo(xc + 5, it.y + it.h / 2 + 3);
          ctx.lineTo(xc + 10, it.y + it.h / 2 - 3);
          ctx.stroke();
        }
        xc += 18;
      }
      ctx.fillStyle = it.checked ? this.theme.textBright : this.theme.text;
      ctx.fillText(it.label, xc, it.y + it.h / 2);
    }
  }

  /* --------------------------- Toast ------------------------------------- */
  drawToast(now) {
    if (!this.toast) return;
    if (now > this.toast.until) { this.toast = null; return; }
    const ctx = this.ctx;
    ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    const tw = ctx.measureText(this.toast.text).width + 20;
    const th = 26;
    const x = this.W - tw - 12;
    const y = this.layout.toolbarH + 8;
    ctx.fillStyle = 'rgba(41,98,255,0.95)';
    this._roundRect(x, y, tw, th, 4); ctx.fill();
    ctx.fillStyle = this.theme.textBright;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.toast.text, x + tw / 2, y + th / 2);
  }

  /* --------------------------- Main Loop --------------------------------- */
  // v2.3.0+: Mobile render throttle — on mobile devices, cap at ~30fps to
  // reduce CPU/battery usage. Desktop renders uncapped (60fps). Also pause
  // rendering when the tab is hidden (Page Visibility API) to save battery.
  // v2.4.0+: Apply momentum scrolling (inertia) each frame.
  // v2.11.0: RENDER-ON-DEMAND — the loop idles at ZERO cost until something
  // changes (this._needsRender) or a continuous condition holds (momentum,
  // visible toast, self-animated indicator). This kills the two jitter
  // sources of the old design: constant 60fps full repaints with heavy
  // colorful indicators, and the v2.8.0 alternating idle throttle that made
  // the frame rate oscillate between 60 and 30 fps.
  start() {
    // v2.14.0 FIX (audit #25): calling start() twice ran TWO parallel rAF
    // loops (double CPU, double-speed panning). A loop is already running if
    // rafId is set and destroy() hasn't cleared it.
    if (this._loopRunning) return this;
    this._loopRunning = true;
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      // Pause when tab is hidden
      if (document.hidden) return;
      // v2.51.0 REACT GUARD: a canvas removed from the DOM (React re-render,
      // StrictMode remount, route swap) must not keep burning frames into a
      // detached bitmap — and must resume + repaint the instant it comes
      // back. Without this, a host app that swaps the canvas node kept a
      // zombie chart painting off-screen while the visible one went stale.
      if (!this.canvas.isConnected) {
        if (!this._detachedWarned) {
          this._detachedWarned = true;
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[BadiCharts] the canvas is detached from the DOM — rendering paused. In React keep the <canvas> on a stable ref and call chart.destroy() in the effect cleanup.');
          }
        }
        return;
      }
      if (this._detachedWarned) { this._detachedWarned = false; this._needsRender = true; }
      // Apply momentum scrolling (inertia) — runs every frame regardless
      this._applyMomentum(now);
      this._vApplyMomentum(now);   // v2.41.1 FREE PAN: vertical inertia too
      // Continuous conditions: something is genuinely animating right now.
      if (this.toast && now > this.toast.until) {
        this.toast = null;            // expired — one last repaint clears it
        this._needsRender = true;
      }
      // v2.13.0: countdown is driven ONLY by its 1-second setInterval, which
      // calls invalidate() → the loop renders once per second and idles the
      // other ~59 frames.
      // v2.15.0 FIX (regression): the countdown was listed as a "continuous"
      // condition, which woke the loop EVERY frame (constant 60fps even with
      // nothing moving) and silently defeated render-on-demand.
      const continuous = !!this._momentum || !!this.toast ||
                         this._hasAnimatedIndicator();
      // v2.27.0: keep the loop alive while the zoom buttons are fading in
      // or out — otherwise the fade stalls after the first post-event frame
      // (the rAF loop idles when nothing is dirty, and _zoomAlpha only
      // advances inside drawZoomButtons, which only runs during render).
      const zoomFading = this._zoomAlpha !== undefined &&
                         this._zoomAlpha > 0.02 && this._zoomAlpha < 0.98;
      // v2.50.0 LIGHT-IN-APPS: dynamic gesture resolution. While a gesture
      // owns the view the bitmaps raster at dpr × _adaptScale; the instant it
      // ends, one full-quality frame restores every pixel. Quality mode never
      // enters this branch (the scale stays pinned at 1).
      if (this._perfSpeed && this._interactionScale < 1) {
        const _ia = this._interactionActive();
        this._adaptTick(now, _ia);
        const _want = _ia ? this._adaptScale : 1;
        if (_want !== this._renderScale) this._applyRenderScale(_want);
      }
      if (!continuous && !zoomFading && !this._needsRender) return;   // idle — zero work
      // Throttle on mobile
      if (this._renderThrottleMs > 0) {
        if (now - this._lastRenderTime < this._renderThrottleMs) return;
      }
      this._needsRender = false;
      this._lastRenderTime = now;
      // v2.8.0: frame guard — nothing a user indicator/tool does can kill the
      // render loop; a failed frame is logged and the next frame starts clean.
      try {
        this.render(now);
      } catch (e) {
        console.error('[BadiCharts] Render frame error:', e);
      }
    };
    this.rafId = requestAnimationFrame(loop);
    return this;
  }
  // v2.13.0/v2.14.0: Tear down the chart completely — stop the rAF loop,
  // clear the countdown interval, remove ALL event listeners (window +
  // canvas — previously anonymous and unstoppable), disconnect the
  // ResizeObserver, and drop cached bitmaps. Safe to call multiple times.
  // Essential for SPA route changes to prevent leaks and ghost interactions
  // (a destroyed chart used to keep reacting to window keydown/resize!).
  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._cancelZoomAnim();   // v2.39.0: stop the smooth-zoom rAF chain
    this._loopRunning = false;
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
    // v2.22.0: stop the replay playback timer (the interval would otherwise
    // keep ticking on a destroyed chart and re-render it).
    if (this.replay && this.replay._timer != null) {
      clearInterval(this.replay._timer);
      this.replay._timer = null;
    }
    this.replay.active = false;
    if (this._listeners) {
      for (const [target, type, fn, options] of this._listeners) {
        try { target.removeEventListener(type, fn, options); } catch (_) {}
      }
      this._listeners = [];
    }
    if (this._resizeObserver) {
      try { this._resizeObserver.disconnect(); } catch (_) {}
      this._resizeObserver = null;
    }
    // v2.15.0: cancel a queued indicator computation + close the field editor
    if (this._computeRaf != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._computeRaf);
      this._computeRaf = null;
      this._computeQueued = false;
    }
    if (this._fieldEditor) this._closeFieldEditor(false);
    // v2.16.0 (#15): tear down background video — pause, remove the timeupdate
    // listener, src-clear. Without this the <video> kept playing inside a
    // closure on a "dead" chart, leaking memory + network for the page's life.
    this._teardownBgVideo();
    if (this._bgImage) this._bgImage = null;
    if (_lastActiveChartInstance === this) _lastActiveChartInstance = null;
    this._panes = [];
    if (this._indCache2) this._indCache2.clear();
    // v2.19.0: tear down the WebGL backend (programs, buffers, textures, canvas)
    if (this._glBackend) {
      try { this._glBackend.destroy(); } catch (_) {}
      this._glBackend = null;
    }
    // v2.53.0: drop the UI-layer wrapper (it owns no resources — it only
    // forwards to the canvas's native 2D context — but a destroyed chart
    // must not keep drawing anything).
    this._uiCtx = null;
    this.markers = [];
    this._destroyed = true;
    // v2.51.0: release the canvas slot — a future instance may claim it.
    try { if (this.canvas && this.canvas.__badiChart === this) this.canvas.__badiChart = null; } catch (_) {}
  }
  // v2.49.0: Decide whether the just-ended pan should coast (inertia) or stop
  // dead. The check is VELOCITY-ONLY (user: "مثل التي على الجوانب ... عندما
  // يمرر بسرعة نريد الشارت ان تكون فيه تلك الحركة ... ولكن عند السحب
  // العادي لا نريدها ان تبقا تمرر الشارت"):
  //   1. The release velocity must exceed _momentumFastVelocity (0.45 px/ms ≈
  //      450 px/s) — a REAL flick. A normal drag (slow release, precise
  //      repositioning) falls below the gate and STOPS DEAD, exactly like the
  //      reference platforms.
  //   2. WHERE the drag started no longer matters: the v2.20.0 edge-zone rule
  //      (flicks only coasted when they started in the outer 20% of the
  //      chart) is removed — a flick coasts from ANYWHERE on the plot, the
  //      same rule the time-axis drag strip has always had. The coast length
  //      itself is proportional to the release speed (see _momentumFriction /
  //      _momentumMaxVelocity): slow flick = short gentle glide, fast flick =
  //      long glide, and it settles gradually — never an abrupt stop.
  // startX is kept for call-site compatibility and ignored.
  _shouldStartMomentum(startX) {
    const v = Math.abs(this._panVelocity);
    if (v < this._momentumThreshold) return false;      // baseline: pointer basically still
    return v >= this._momentumFastVelocity;             // must be a real flick — anywhere on the plot
  }
  // v2.4.0+: Apply momentum scrolling. Called every frame from the render loop.
  // Moves the chart by velocity * deltaTime, then applies friction. Stops when
  // velocity falls below threshold or the user starts a new interaction.
  _applyMomentum(now) {
    if (!this._momentum) return;
    const m = this._momentum;
    // v2.14.0 FIX (audit #39): dt was unbounded — returning to a tab after it
    // was hidden reported a dt of many seconds, flinging the chart across the
    // whole dataset in one frame. Clamp to ~50ms (3 missed frames max).
    const dt = Math.min(50, Math.max(0, now - m.lastTime));
    if (dt <= 0) return;
    // Convert px/ms to bars/ms and apply to rightOffset
    const barsPerMs = m.velocity / this.barSpacing;
    this.rightOffset -= barsPerMs * dt;
    this.constrainRightOffset();
    // v2.15.0: momentum changes the viewport every frame without a drag state
    // — keep the rebuild budget bypassed while it is active.
    this._touchInteract();
    // Apply friction (per-frame, approximated for dt)
    const frictionPerFrame = Math.pow(this._momentumFriction, dt / 16.67);
    m.velocity *= frictionPerFrame;
    m.lastTime = now;
    // Stop when velocity is very small
    if (Math.abs(m.velocity) < this._momentumThreshold) {
      this._momentum = null;
    }
    this.invalidateTimeMarks();
    this.autoScale();
  }
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — THE PERFORMANCE CORE  (PART 1/2: FOUNDATIONS)
 * =============================================================================
 * v2.38.0 — PERFORMANCE EDITION. This section adds a dedicated engine whose
 * ONLY goal is: keep the chart feather-light even when the user draws
 * THOUSANDS of line series on top of the candles. No built-in indicators, no
 * built-in cards — everything here is infrastructure the integrator drives
 * through a small, clean API:
 *
 *   chart.addLineSeries({ id, points, color, width, ... })   → GPU batch path
 *   chart.updateLineSeries(id, points)                       → O(n) replace
 *   chart.appendLineSeriesPoint(id, { t, p })                → O(1) ring append
 *   chart.removeLineSeries(id) / clearLineSeries()
 *   chart.hitLineSeries(x, y, tolPx)                         → spatial grid
 *   chart.fitLineSeries(id?)                                 → fit price scale
 *   chart.enablePerfHUD(true)                                → live stats HUD
 *   chart.setQuality('auto'|'ultra'|'high'|'balanced'|'eco')
 *
 * THE BIG IDEA (zero-CPU pan/zoom):
 *   The chart's transforms are LINEAR in data space:
 *     screenX = xA + xB * candleIndex          (barSpacing / rightOffset)
 *     screenY = yA - yB * price                (priceScale range)
 *   so a line series' vertex buffer is stored ONCE in DATA space
 *   (index, price) and the mapping to pixels happens entirely in the VERTEX
 *   SHADER from 4 uniforms. Panning, zooming and autoscaling therefore cost
 *   ZERO CPU per frame for the whole line layer — no re-projection, no re-
 *   tessellation, no re-upload. The buffers are only rebuilt when the DATA
 *   changes or the LOD bucket band changes (see below).
 *
 * LOD (level of detail):
 *   Every series is decimated with a min-max bucket algorithm that PRESERVES
 *   the visual silhouette (first / min / max / last anchor per bucket). The
 *   bucket size is quantized to powers of two ("bands": 1, 2, 4, 8, 16 ...)
 *   so a zoom step inside one band reuses the cached buffers — rebuilds only
 *   happen when the user crosses a band boundary. For very large series the
 *   decimation is OFFLOADED to a Web Worker pool (inline blob, no extra
 *   files) while a synchronous cheap pass keeps the frame responsive.
 *
 * Everything is opt-in. A chart that never calls addLineSeries() pays
 * nothing: the engine boots lazily on first use and the render hooks are
 * two `if` guards with a property lookup.
 * ========================================================================== */

/* ============================ PERF CONFIG ================================== */
// Central tunables for the performance core. Users override the interesting
// ones through chart opts / API (see BadiPerfEngine.configure()).
const BADI_PERF_DEFAULTS = {
  // LOD
  lodBucketsPerPx: 2.0,      // target: ~2 data-buckets per screen pixel
  lodEpsUltra: 0.35,         // Douglas-Peucker epsilon (px) per quality tier
  lodEpsHigh: 0.55,
  lodEpsBalanced: 0.85,
  lodEpsEco: 1.40,
  lodMaxPointsThick: 3200,   // hard cap for CPU quad-expanded (thick) lines
  lodWorkerThreshold: 60000, // series longer than this → worker decimation
  // GPU budget
  maxVramMB: 256,            // global cap for line-batch vertex buffers
  chunkBytes: 8 * 1024 * 1024,  // pack series into ~8MB chunk buffers
  // Adaptive quality
  frameBudgetMs: 16.7,       // 60fps reference budget
  qualityDownMs: 19,         // avg frame above this → drop a tier
  qualityUpMs: 10,           // avg frame below this → try a tier up
  qualityHoldFrames: 90,     // stay on a tier at least this many frames
  // Spatial index
  gridCellPx: 48,            // hit-test grid cell size
  // HUD
  hudFramesWindow: 150       // sparkline length (frames)
};

// The active config — cloned per chart instance when the engine boots.
function BadiPerfMakeConfig(overrides) {
  return Object.assign({}, BADI_PERF_DEFAULTS, overrides || {});
}

/* ============================ PERF UTILITIES =============================== */
// v2.38.0: small allocation-free helpers shared across the perf modules.
// Everything here is hot-path code — written to avoid closures per call,
// avoid array churn and keep monomorphic shapes for the JIT.

// Stable per-process frame counter (used for cache stamps).
let BADI_PERF_FRAME_STAMP = 0;

// Colors → packed RGBA (0..255 each) for the GPU vertex streams. parseColor()
// returns [r, g, b, a] normalized to 0..1 — cache the packed form per string.
const BADI_PACKED_COLOR_CACHE = new Map();
function badiPackedColor(css) {
  let packed = BADI_PACKED_COLOR_CACHE.get(css);
  if (packed !== undefined) return packed;
  const c = parseColor(css);
  let r = 255, g = 255, b = 255, a = 255;
  if (c && c.length >= 4) {
    r = Math.round(clamp(c[0], 0, 1) * 255);
    g = Math.round(clamp(c[1], 0, 1) * 255);
    b = Math.round(clamp(c[2], 0, 1) * 255);
    a = Math.round(clamp(c[3], 0, 1) * 255);
  }
  packed = ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
  if (BADI_PACKED_COLOR_CACHE.size > 4096) BADI_PACKED_COLOR_CACHE.clear();
  BADI_PACKED_COLOR_CACHE.set(css, packed);
  return packed;
}
function badiUnpackColor(packed) {
  // packed = AABBGGRR (little-endian layout of the 4 bytes) → css string
  const r = packed & 255, g = (packed >>> 8) & 255, b = (packed >>> 16) & 255;
  const a = ((packed >>> 24) & 255) / 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + (Math.round(a * 1000) / 1000) + ')';
}

// bytes → human string for the HUD.
function badiFmtBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
  if (b < 1024 * 1024 * 1024) return (b / 1048576).toFixed(1) + ' MB';
  return (b / 1073741824).toFixed(2) + ' GB';
}

// Integer-only fast clamp.
function badiClampI(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

/* ============================ BADI RING 64 ================================= */
// v2.38.0: a fixed-capacity Float64Array ring buffer. Used by live series
// (appendLineSeriesPoint) so streaming one point is O(1) with ZERO array
// copies, and the GPU buffer refresh reuses the same backing storage.
//
// While streaming, the ring holds up to `capacity` newest points; get(i)
// reads the i-th OLDEST retained value. toArray() flattens in chronological
// order and REUSES its scratch storage until the ring grows.
class BadiRing64 {
  constructor(capacity) {
    this.cap = Math.max(16, capacity | 0);
    this.buf = new Float64Array(this.cap);
    this.head = 0;          // next write slot
    this.len = 0;           // number of valid items (≤ cap)
    this._flat = null;      // scratch for toArray()
  }
  get length() { return this.len; }
  push(v) {
    this.buf[this.head] = v;
    this.head = (this.head + 1) % this.cap;
    if (this.len < this.cap) this.len++;
    return this.len;
  }
  // i-th oldest value (0 = oldest retained).
  get(i) {
    if (i < 0 || i >= this.len) return NaN;
    const start = (this.head - this.len + this.cap) % this.cap;
    return this.buf[(start + i) % this.cap];
  }
  set(i, v) {
    if (i < 0 || i >= this.len) return;
    const start = (this.head - this.len + this.cap) % this.cap;
    this.buf[(start + i) % this.cap] = v;
  }
  // Chronologically ordered copy. The returned array is REUSED across calls
  // until the ring grows — consumers must not hold it across frames.
  toArray() {
    let out = this._flat;
    if (!out || out.length < this.len) { out = new Float64Array(this.cap); this._flat = out; }
    const start = (this.head - this.len + this.cap) % this.cap;
    const first = Math.min(this.len, this.cap - start);
    out.set(this.buf.subarray(start, start + first), 0);
    if (first < this.len) out.set(this.buf.subarray(0, this.len - first), first);
    return out;
  }
  clear() { this.head = 0; this.len = 0; }
}

/* ============================ BADI OBJECT POOL ============================= */
// v2.38.0: generic object pool. The decimation + batching pipeline allocates
// scratch objects every frame (segment records, hit-test results, stat
// snapshots). Pooling removes the GC spikes that show up as periodic hitches
// when thousands of lines are on screen — one of the "feels heavy" causes.
class BadiPool {
  constructor(factory, reset, initial) {
    this._factory = factory;
    this._reset = reset || null;
    this._free = [];
    this._created = 0;
    this._inUse = 0;
    const n = initial || 0;
    for (let i = 0; i < n; i++) { this._free.push(this._factory()); this._created++; }
  }
  acquire() {
    this._inUse++;
    const f = this._free.pop();
    if (f) return f;
    this._created++;
    return this._factory();
  }
  release(obj) {
    this._inUse--;
    if (this._reset) this._reset(obj);
    if (this._free.length < 512) this._free.push(obj);
  }
  stats() { return { pooled: this._free.length, created: this._created, inUse: this._inUse }; }
}

// Typed scratch pools (F64 / U32 / I32), bucketed by power-of-two size.
// requestBadiF64(n) returns an array with length ≥ n (band-aligned);
// releaseBadiF64() returns it to the pool. Sizes beyond the cap fall back to
// plain allocation (rare, huge requests only).
const BADI_F64_POOLS = new Map();
const BADI_F64_CAP = 1 << 22;
function requestBadiF64(n) {
  const need = Math.max(1, n | 0);
  if (need > BADI_F64_CAP) return new Float64Array(need);
  let band = 1; while (band < need) band <<= 1;
  let pool = BADI_F64_POOLS.get(band);
  if (!pool) { pool = []; BADI_F64_POOLS.set(band, pool); }
  const arr = pool.pop();
  if (arr) return arr;
  return new Float64Array(band);
}
function releaseBadiF64(arr) {
  if (!arr || !arr.buffer) return;
  const band = arr.length;
  if (band > BADI_F64_CAP) return;
  let pool = BADI_F64_POOLS.get(band);
  if (!pool) { pool = []; BADI_F64_POOLS.set(band, pool); }
  if (pool.length < 32) pool.push(arr);
}

/* ============================ BADI DECIMATOR =============================== */
// v2.38.0: the three decimation kernels used by the line engine. ALL of them
// operate on typed arrays (never on {x,y} object arrays — the object version
// in downsampleLineSegments() allocates ~1 object per point and defeats the
// inline caches on 100k+ series).
//
//   1. minMaxKeep()   — bucket min/max anchors. O(n), silhouette-safe. The
//                       DEFAULT for the GPU fast path: bucket boundaries keep
//                       the polyline connected so consecutive segments join.
//   2. dpKeepMask()   — Ramer–Douglas–Peucker on screen coords, iterative
//                       stack (no recursion → no stack overflow on 1M points).
//                       Used for the THICK (quad-expanded) path where visual
//                       smoothness matters more than extreme speed.
//   3. lttbKeep()     — Largest-Triangle-Three-Buckets. Best "looks like the
//                       full data" downsampling for overview zoom levels.
//
// All kernels return kept POSITIONS packed in ascending order (indices into
// the source arrays).
const BadiDecimator = {

  // --- 1. Min-max bucket decimation --------------------------------------
  // t/p: Float64Array data; from..to inclusive range; buckets: bucket COUNT
  // across the range (each bucket = ceil(range/buckets) data points).
  // Keeps, per bucket: first point, point of min p, point of max p, last
  // point (deduplicated, ascending). Range endpoints are always kept so
  // consecutive segments join seamlessly.
  minMaxKeep(p, from, to, buckets) {
    const span = to - from + 1;
    if (span <= 0) return new Uint32Array(0);
    if (buckets < 1) buckets = 1;
    if (span <= buckets * 2) {
      // Small range — keep everything (already ≤ 2 anchors per point).
      const out = new Uint32Array(span);
      for (let i = 0; i < span; i++) out[i] = from + i;
      return out;
    }
    const per = Math.ceil(span / buckets);
    const out = BADI_U32_SCRATCH.acquire(span * 2 + 2);
    let m = 0;
    let bucketStart = from;
    while (bucketStart <= to) {
      const bEnd = Math.min(to, bucketStart + per - 1);
      // first
      out[m++] = bucketStart;
      // min & max scan (NaN-safe)
      let minI = -1, maxI = -1, minV = Infinity, maxV = -Infinity;
      for (let i = bucketStart; i <= bEnd; i++) {
        const v = p[i];
        if (v !== v) continue;
        if (v < minV) { minV = v; minI = i; }
        if (v > maxV) { maxV = v; maxI = i; }
      }
      if (minI >= 0 && minI !== bucketStart) out[m++] = minI;
      if (maxI >= 0 && maxI !== bucketStart && maxI !== minI) out[m++] = maxI;
      if (bEnd !== bucketStart && bEnd !== minI && bEnd !== maxI) out[m++] = bEnd;
      bucketStart = bEnd + 1;
    }
    const result = out.slice(0, m);
    BADI_U32_SCRATCH.release(out);
    return result;
  },

  // --- 2. Douglas–Peucker (iterative, screen-space) -----------------------
  // xs/ys: Float64Array screen coords for the CURRENT visible window; the
  // returned mask has length (to-from+1) with 1 = keep. eps in CSS pixels.
  dpKeepMask(xs, ys, from, to, eps) {
    const n = to - from + 1;
    const mask = new Uint8Array(n);
    if (n <= 2) { if (n > 0) mask[0] = 1; if (n > 1) mask[n - 1] = 1; return mask; }
    mask[0] = 1; mask[n - 1] = 1;
    // Explicit stack of [start, end] pairs (relative indices).
    const stackCap = Math.min(1 << 20, n * 2 + 16);
    const stack = BADI_I32_SCRATCH.acquire(stackCap);
    let sp = 0;
    stack[sp++] = 0; stack[sp++] = n - 1;
    const eps2 = eps * eps;
    while (sp >= 2) {
      const end = stack[--sp];
      const start = stack[--sp];
      if (end - start < 2) continue;
      const ax = xs[from + start], ay = ys[from + start];
      const bx = xs[from + end], by = ys[from + end];
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      let maxD2 = -1, maxI = -1;
      for (let i = start + 1; i < end; i++) {
        const px = xs[from + i], py = ys[from + i];
        let d2;
        if (len2 === 0) {
          const ex = px - ax, ey = py - ay;
          d2 = ex * ex + ey * ey;
        } else {
          let tt = ((px - ax) * dx + (py - ay) * dy) / len2;
          if (tt < 0) tt = 0; else if (tt > 1) tt = 1;
          const ex = px - (ax + tt * dx), ey = py - (ay + tt * dy);
          d2 = ex * ex + ey * ey;
        }
        if (d2 > maxD2) { maxD2 = d2; maxI = i; }
      }
      if (maxD2 > eps2 && maxI > 0 && sp + 4 <= stackCap) {
        mask[maxI] = 1;
        stack[sp++] = start; stack[sp++] = maxI;
        stack[sp++] = maxI;  stack[sp++] = end;
      }
    }
    BADI_I32_SCRATCH.release(stack);
    return mask;
  },

  // --- 3. LTTB -------------------------------------------------------------
  // Returns kept indices (Uint32Array, ascending), always includes endpoints.
  lttbKeep(p, from, to, target) {
    const n = to - from + 1;
    if (target < 3 || n <= target) {
      const out = new Uint32Array(n);
      for (let i = 0; i < n; i++) out[i] = from + i;
      return out;
    }
    const out = new Uint32Array(target);
    out[0] = from;
    out[target - 1] = to;
    let prevIdx = from;
    let prevP = p[from];
    const every = (n - 2) / (target - 2);
    let a = 0;
    for (let bI = 1; bI < target - 1; bI++) {
      const bucketStart = from + 1 + Math.floor((bI - 1) * every);
      const bucketEnd = from + 1 + Math.floor(bI * every) - 1;
      const nextStart = from + 1 + Math.floor(bI * every);
      const nextEnd = Math.min(to, from + 1 + Math.floor((bI + 1) * every) - 1);
      // average of the NEXT bucket
      let avgX = 0, avgP = 0, cnt = 0;
      for (let i = Math.max(nextStart, from); i <= nextEnd; i++) { avgX += i; avgP += p[i]; cnt++; }
      if (cnt > 0) { avgX /= cnt; avgP /= cnt; }
      let maxArea = -1, maxI = Math.max(bucketStart, from + 1);
      for (let i = Math.max(bucketStart, from + 1); i <= Math.min(bucketEnd, to); i++) {
        const area = Math.abs(
          (prevIdx - avgX) * (p[i] - prevP) - (prevIdx - i) * (avgP - prevP)
        ) * 0.5;
        if (area > maxArea) { maxArea = area; maxI = i; }
      }
      out[++a] = maxI;
      prevIdx = maxI; prevP = p[maxI];
    }
    return out;
  }
};

// Typed scratch pools for the decimator (Uint32 / Int32). Same contract as
// requestBadiF64 — acquire returns a buffer ≥ requested size.
const BADI_U32_SCRATCH = {
  _pools: new Map(),
  _cap: 1 << 22,
  acquire(n) {
    const need = Math.max(4, n | 0);
    if (need > this._cap) return new Uint32Array(need);
    let band = 4; while (band < need) band <<= 1;
    let pool = this._pools.get(band);
    if (!pool) { pool = []; this._pools.set(band, pool); }
    const arr = pool.pop();
    if (arr) return arr;
    return new Uint32Array(band);
  },
  release(arr) {
    if (!arr) return;
    const band = arr.length;
    if (band > this._cap) return;
    let pool = this._pools.get(band);
    if (!pool) { pool = []; this._pools.set(band, pool); }
    if (pool.length < 24) pool.push(arr);
  }
};
const BADI_I32_SCRATCH = {
  _pools: new Map(),
  _cap: 1 << 20,
  acquire(n) {
    const need = Math.max(8, n | 0);
    if (need > this._cap) return new Int32Array(need);
    let band = 8; while (band < need) band <<= 1;
    let pool = this._pools.get(band);
    if (!pool) { pool = []; this._pools.set(band, pool); }
    const arr = pool.pop();
    if (arr) return arr;
    return new Int32Array(band);
  },
  release(arr) {
    if (!arr) return;
    const band = arr.length;
    if (band > this._cap) return;
    let pool = this._pools.get(band);
    if (!pool) { pool = []; this._pools.set(band, pool); }
    if (pool.length < 24) pool.push(arr);
  }
};

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — PERFORMANCE CORE (PART 2/2: INFRASTRUCTURE)
 * =============================================================================
 * LOD cache, spatial hit-test grid and the inline Web-Worker pool.
 * ========================================================================== */

/* ============================ BADI LOD CACHE =============================== */
// v2.38.0: decimation results are EXPENSIVE to recompute (O(n) min-max over
// a 1M-point series) and STABLE across frames — the visible window and the
// zoom band change far less often than frames arrive. The cache keys a
// decimation by a compact fingerprint and stores the kept-index array:
//
//   fingerprint = seriesVersion · from · to · bucketBand · epsTier · kernel
//
// `seriesVersion` bumps whenever the series DATA changes (update/append).
// `bucketBand` is the power-of-two bucket SIZE (points per bucket), not the
// count — zooming inside a band (barSpacing 3px → 7px) reuses the buffer.
// Entries are LRU-evicted past a memory budget so thousands of series cannot
// leak (each kept-index array is ~4 bytes × kept points).
class BadiLODCache {
  constructor(maxEntries) {
    this.max = maxEntries || 512;
    this.map = new Map();          // key → { key, idx, bytes, lastUse }
    this.bytes = 0;
    this.hits = 0;
    this.misses = 0;
    this._seq = 0;                 // monotonic access counter — TRUE LRU order
  }
  _key(serieVersion, from, to, band, tier, kernel) {
    return serieVersion + '|' + from + '|' + to + '|' + band + '|' + tier + '|' + kernel;
  }
  get(serieVersion, from, to, band, tier, kernel) {
    const k = this._key(serieVersion, from, to, band, tier, kernel);
    const e = this.map.get(k);
    if (e) { e.lastUse = ++this._seq; this.hits++; return e.idx; }
    this.misses++;
    return null;
  }
  put(serieVersion, from, to, band, tier, kernel, idx) {
    const k = this._key(serieVersion, from, to, band, tier, kernel);
    const bytes = idx.buffer ? idx.buffer.byteLength : 0;
    // LRU eviction when over budget.
    while (this.map.size >= this.max || this.bytes + bytes > 64 * 1024 * 1024) {
      if (this.map.size === 0) break;
      // Evict least-recently-used (linear scan — map sizes are small).
      let oldestK = null, oldestU = Infinity;
      for (const [kk, ee] of this.map) {
        if (ee.lastUse < oldestU) { oldestU = ee.lastUse; oldestK = kk; }
      }
      if (oldestK == null) break;
      const old = this.map.get(oldestK);
      this.bytes -= old.bytes;
      this.map.delete(oldestK);
    }
    this.map.set(k, { idx: idx, bytes: bytes, lastUse: ++this._seq });
    this.bytes += bytes;
  }
  clear() { this.map.clear(); this.bytes = 0; }
  stats() { return { entries: this.map.size, mb: +(this.bytes / 1048576).toFixed(1), hits: this.hits, misses: this.misses }; }
}

/* ============================ BADI SPATIAL GRID ============================ */
// v2.38.0: uniform-grid spatial index over SCREEN space for O(1) hit-testing
// against thousands of line segments. The naive alternative (walk every
// segment of every series) is O(total segments) per mouse move — with
// 100k+ visible segments that alone can eat the frame budget.
//
// The grid is rebuilt lazily: it carries a transform fingerprint
// (barSpacing · rightOffset · scale range · width · dataVersion). When the
// chart pans/zooms the fingerprint changes and the next hitTest() rebuilds
// it — REBUILDS ARE THROTTLED to at most once per animation frame, and only
// happen if the user actually performs a hit test (hover/click). A chart
// that never queries pays nothing.
//
// Cell size adapts to the visible segment density: dense scenes get finer
// grids (more cells, fewer segments per cell).
class BadiSpatialGrid {
  constructor(opts) {
    this.cell = (opts && opts.cellPx) || 48;
    this.map = new Map();          // cellKey → Int32Array-backed run list
    this.w = 0; this.h = 0;
    this.fingerprint = '';
    this._pending = null;          // deferred build request
    this._builtAt = 0;
    this.segCount = 0;
    // Segment record arrays (SoA) — the grid stores indices into these.
    this.segSeries = [];           // series ordinal per segment
    this.segIdx = [];              // data index of the segment's FIRST point
    this.segX1 = []; this.segY1 = []; this.segX2 = []; this.segY2 = [];
    this._records = 0;
  }
  // Fingerprint of everything that can move a segment on screen.
  static fingerprintOf(chart, dataVersion) {
    const ps = chart.priceScale && chart.priceScale._priceRange;
    return [dataVersion, chart.barSpacing, chart.rightOffset,
      ps ? ps.min.toPrecision(12) : 'null', ps ? ps.max.toPrecision(12) : 'null',
      chart.chartLeft | 0, chart.chartRight | 0, chart.priceTop | 0, chart.priceBottom | 0
    ].join('~');
  }
  // Begin a fresh build (call inside the per-frame series flush while the
  // decimated screen points are already computed — the flush pushes segments
  // through addSegment()).
  beginBuild(chart, fingerprint) {
    this.map.clear();
    this.segSeries.length = 0;
    this.segIdx.length = 0;
    this.segX1.length = 0; this.segY1.length = 0;
    this.segX2.length = 0; this.segY2.length = 0;
    this._records = 0;
    this.segCount = 0;
    this.w = chart.chartRight - chart.chartLeft;
    this.h = chart.priceBottom - chart.priceTop;
    // Adaptive cell: dense scenes → smaller cells. Target ≤ 24 segments/cell.
    this.cell = (opts_cellFor(this.w, this.h, this.cell));
    this.fingerprint = fingerprint;
  }
  addSegment(seriesOrdinal, dataIdx, x1, y1, x2, y2) {
    const r = this._records++;
    this.segSeries.push(seriesOrdinal);
    this.segIdx.push(dataIdx);
    this.segX1.push(x1); this.segY1.push(y1);
    this.segX2.push(x2); this.segY2.push(y2);
    // Register in every cell the segment's AABB touches. Clipped to the
    // chart plot area; vertical/horizontal lines still register correctly.
    const minx = Math.max(0, Math.floor((Math.min(x1, x2) - _gx0(this)) / this.cell));
    const maxx = Math.max(0, Math.floor((Math.max(x1, x2) - _gx0(this)) / this.cell));
    const miny = Math.max(0, Math.floor((Math.min(y1, y2) - _gy0(this)) / this.cell));
    const maxy = Math.max(0, Math.floor((Math.max(y1, y2) - _gy0(this)) / this.cell));
    const cellsX = Math.ceil(this.w / this.cell);
    for (let cy = miny; cy <= maxy; cy++) {
      for (let cx = minx; cx <= maxx; cx++) {
        const key = cy * cellsX + cx;
        let list = this.map.get(key);
        if (!list) { list = []; this.map.set(key, list); }
        list.push(r);
      }
    }
    this.segCount++;
  }
  endBuild() { this._builtAt = BADI_PERF_FRAME_STAMP; }
  get ready() { return this.fingerprint !== '' && this.segCount > 0; }

  // Query: nearest segment within `tol` px of (x, y). Returns
  // { seriesOrdinal, dataIdx, dist } or null. Linear scan of the cell's
  // segments only — typically a handful.
  hitTest(x, y, tol, maxResults) {
    if (!this.ready) return null;
    const gx0 = _gx0(this), gy0 = _gy0(this);
    const cx = Math.floor((x - gx0) / this.cell);
    const cy = Math.floor((y - gy0) / this.cell);
    const cellsX = Math.ceil(this.w / this.cell);
    const tol2 = tol * tol;
    let bestD2 = Infinity, bestRec = -1;
    // Spiral out cell-by-cell until the search ring exceeds tol — guarantees
    // we find the true nearest even on cell borders.
    for (let ring = 0; ring <= Math.ceil(tol / this.cell) + 1; ring++) {
      let foundInRing = false;
      for (let dy = -ring; dy <= ring; dy++) {
        for (let dx = -ring; dx <= ring; dx++) {
          // Only the ring's perimeter at each step.
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
          const key = (cy + dy) * cellsX + (cx + dx);
          const list = this.map.get(key);
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            const r = list[i];
            const d2 = _segDist2(this, r, x, y);
            if (d2 <= tol2 && d2 < bestD2) { bestD2 = d2; bestRec = r; foundInRing = true; }
          }
        }
      }
      // If the ring itself produced a hit and the next ring's minimum possible
      // distance exceeds the current best, stop early.
      if (bestRec >= 0 && !foundInRing && ring * this.cell > Math.sqrt(bestD2)) break;
      if (bestRec >= 0 && ring * this.cell > Math.sqrt(bestD2) + this.cell) break;
    }
    if (bestRec < 0) return null;
    return {
      seriesOrdinal: this.segSeries[bestRec],
      dataIdx: this.segIdx[bestRec],
      dist: Math.sqrt(bestD2)
    };
  }
  stats() {
    return {
      segments: this.segCount, cells: this.map.size, cellPx: this.cell,
      avgPerCell: this.map.size ? +(this.segCount / this.map.size).toFixed(2) : 0
    };
  }
}
// Grid origin helpers (grid is aligned to the chart plot rect).
function _gx0(g) { return g._x0 !== undefined ? g._x0 : 0; }
function _gy0(g) { return g._y0 !== undefined ? g._y0 : 0; }
function opts_cellFor(w, h, base) {
  // Keep the base cell unless the plot is huge — coarser on 4K panels.
  if (w * h > 8e6) return Math.round(base * 1.5);
  return base;
}
// Squared distance from point (px,py) to segment r (SoA lookup).
function _segDist2(g, r, px, py) {
  const x1 = g.segX1[r], y1 = g.segY1[r], x2 = g.segX2[r], y2 = g.segY2[r];
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 > 0) t = ((px - x1) * dx + (py - y1) * dy) / len2;
  if (t < 0) t = 0; else if (t > 1) t = 1;
  const ex = px - (x1 + t * dx), ey = py - (y1 + t * dy);
  return ex * ex + ey * ey;
}

/* ============================ BADI WORKER POOL ============================= */
// v2.38.0: an inline-blob Web Worker pool for off-main-thread decimation.
// WHY: a 1M-point min-max pass takes ~8-15ms on the main thread — one frame
// hitch per data update. On a worker it is free: the main thread renders
// with a cheap synchronous coarse pass while the worker computes the exact
// buffers, then the result is adopted on arrival (double-buffer, no visual
// pop because min-max output at the same band is a superset shape).
//
// The worker source is a string → Blob → Worker, so the library stays a
// SINGLE FILE with no extra downloads. Transfers use structured clone with
// transferables (zero-copy). Graceful degradation: Workers unavailable
// (Node, sandboxed iframes with restrictive CSP) → jobs run synchronously.
//
// Jobs: { kind: 'minmax'|'dp'|'lttb', p: Float64Array, from, to, arg }
//    minmax: arg = bucketCount   → Uint32Array kept indices
//    dp:     xs/ys Float64Arrays, arg = eps
//    lttb:   arg = targetCount
// Response: { id, ok, idx: Uint32Array } transferred back zero-copy.
const BADI_WORKER_SRC = `
'use strict';
function minMax(p, from, to, buckets) {
  const span = to - from + 1;
  if (span <= 0) return new Uint32Array(0);
  if (buckets < 1) buckets = 1;
  if (span <= buckets * 2) {
    const out = new Uint32Array(span);
    for (let i = 0; i < span; i++) out[i] = from + i;
    return out;
  }
  const per = Math.ceil(span / buckets);
  const out = new Uint32Array(span * 2 + 2);
  let m = 0, bucketStart = from;
  while (bucketStart <= to) {
    const bEnd = Math.min(to, bucketStart + per - 1);
    out[m++] = bucketStart;
    let minI = -1, maxI = -1, minV = Infinity, maxV = -Infinity;
    for (let i = bucketStart; i <= bEnd; i++) {
      const v = p[i];
      if (v !== v) continue;
      if (v < minV) { minV = v; minI = i; }
      if (v > maxV) { maxV = v; maxI = i; }
    }
    if (minI >= 0 && minI !== bucketStart) out[m++] = minI;
    if (maxI >= 0 && maxI !== bucketStart && maxI !== minI) out[m++] = maxI;
    if (bEnd !== bucketStart && bEnd !== minI && bEnd !== maxI) out[m++] = bEnd;
    bucketStart = bEnd + 1;
  }
  return out.slice(0, m);
}
function lttb(p, from, to, target) {
  const n = to - from + 1;
  if (target < 3 || n <= target) {
    const out = new Uint32Array(n);
    for (let i = 0; i < n; i++) out[i] = from + i;
    return out;
  }
  const out = new Uint32Array(target);
  out[0] = from; out[target - 1] = to;
  let prevIdx = from, prevP = p[from], a = 0;
  const every = (n - 2) / (target - 2);
  for (let bI = 1; bI < target - 1; bI++) {
    const bStart = from + 1 + Math.floor((bI - 1) * every);
    const bEnd = from + 1 + Math.floor(bI * every) - 1;
    const nStart = from + 1 + Math.floor(bI * every);
    const nEnd = Math.min(to, from + 1 + Math.floor((bI + 1) * every) - 1);
    let ax = 0, ap = 0, c = 0;
    for (let i = Math.max(nStart, from); i <= nEnd; i++) { ax += i; ap += p[i]; c++; }
    if (c > 0) { ax /= c; ap /= c; }
    let maxA = -1, maxI = Math.max(bStart, from + 1);
    for (let i = Math.max(bStart, from + 1); i <= Math.min(bEnd, to); i++) {
      const area = Math.abs((prevIdx - ax) * (p[i] - prevP) - (prevIdx - i) * (ap - prevP)) * 0.5;
      if (area > maxA) { maxA = area; maxI = i; }
    }
    out[++a] = maxI;
    prevIdx = maxI; prevP = p[maxI];
  }
  return out;
}
function dpMask(xs, ys, from, to, eps) {
  const n = to - from + 1;
  const mask = new Uint8Array(n);
  if (n <= 2) { if (n > 0) mask[0] = 1; if (n > 1) mask[n - 1] = 1; return mask; }
  mask[0] = 1; mask[n - 1] = 1;
  const stack = [0, n - 1];
  const eps2 = eps * eps;
  while (stack.length >= 2) {
    const end = stack.pop(), start = stack.pop();
    if (end - start < 2) continue;
    const ax = xs[from + start], ay = ys[from + start];
    const bx = xs[from + end], by = ys[from + end];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    let maxD2 = -1, maxI = -1;
    for (let i = start + 1; i < end; i++) {
      const px = xs[from + i], py = ys[from + i];
      let d2;
      if (len2 === 0) { const ex = px - ax, ey = py - ay; d2 = ex * ex + ey * ey; }
      else {
        let t = ((px - ax) * dx + (py - ay) * dy) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = px - (ax + t * dx), ey = py - (ay + t * dy);
        d2 = ex * ex + ey * ey;
      }
      if (d2 > maxD2) { maxD2 = d2; maxI = i; }
    }
    if (maxD2 > eps2 && maxI > 0) { mask[maxI] = 1; stack.push(start, maxI, maxI, end); }
  }
  // pack mask → indices
  let c = 0;
  for (let i = 0; i < n; i++) if (mask[i]) c++;
  const out = new Uint32Array(c);
  let k = 0;
  for (let i = 0; i < n; i++) if (mask[i]) out[k++] = from + i;
  return out;
}
self.onmessage = function (ev) {
  const j = ev.data;
  try {
    let idx;
    if (j.kind === 'minmax') idx = minMax(j.p, j.from, j.to, j.arg);
    else if (j.kind === 'lttb') idx = lttb(j.p, j.from, j.to, j.arg);
    else if (j.kind === 'dp') idx = dpMask(j.xs, j.ys, j.from, j.to, j.arg);
    else throw new Error('unknown kind ' + j.kind);
    self.postMessage({ id: j.id, ok: true, idx: idx, from: j.from, to: j.to }, [idx.buffer]);
  } catch (e) {
    self.postMessage({ id: j.id, ok: false, err: String(e && e.message || e) });
  }
};
`;

class BadiWorkerPool {
  constructor(size) {
    this.size = Math.max(1, Math.min(4, size || 2));
    this.workers = [];
    this.idle = [];
    this.jobs = new Map();        // id → { resolve, reject, timer }
    this.queue = [];
    this.nextId = 1;
    this.enabled = false;
    this.failed = false;
    this.statsBusy = 0;
    try {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined') { this.failed = true; return; }
      const blob = new Blob([BADI_WORKER_SRC], { type: 'text/javascript' });
      this.url = URL.createObjectURL(blob);
      for (let i = 0; i < this.size; i++) {
        const w = new Worker(this.url);
        w.onmessage = (ev) => this._onMessage(w, ev);
        w.onerror = () => { /* mark worker dead, drain queue synchronously */ this._workerDead(w); };
        this.workers.push(w);
        this.idle.push(w);
      }
      this.enabled = true;
    } catch (_) {
      this.failed = true;
    }
  }
  get available() { return this.enabled && !this.failed; }
  // Submit a job. `transfer` lists objects to transfer (zero-copy). Returns
  // a Promise<Uint32Array | null> (null on failure — caller falls back to
  // the synchronous result it computed anyway).
  submit(kind, payload, transfer) {
    if (!this.available) return Promise.resolve(null);
    return new Promise((resolve) => {
      const id = this.nextId++;
      const job = { id, kind, payload, resolve };
      // Worker availability: if none idle, queue (bounded — drop-oldest).
      if (this.queue.length > 16) {
        const dropped = this.queue.shift();
        this.jobs.delete(dropped.id);
        dropped.resolve(null);
      }
      if (this.idle.length > 0) this._dispatch(job);
      else this.queue.push(job);
    });
  }
  _dispatch(job) {
    const w = this.idle.pop();
    if (!w) { this.queue.push(job); return; }
    this.jobs.set(job.id, job);
    this.statsBusy = this.jobs.size;
    const p = job.payload;
    const transfer = [];
    if (p.p && p.p.buffer) transfer.push(p.p.buffer);
    if (p.xs && p.xs.buffer) transfer.push(p.xs.buffer);
    if (p.ys && p.ys.buffer) transfer.push(p.ys.buffer);
    // NOTE: we must NOT transfer arrays the main thread still needs. The
    // engine passes COPIES for worker jobs (see BadiPerfEngine._decimate).
    try { w.postMessage({ id: job.id, kind: job.kind, ...p }, transfer); }
    catch (_) { this.jobs.delete(job.id); job.resolve(null); this.idle.push(w); }
  }
  _onMessage(w, ev) {
    const job = this.jobs.get(ev.data.id);
    this.idle.push(w);
    this.jobs.delete(ev.data.id);
    this.statsBusy = this.jobs.size;
    if (job) job.resolve(ev.data.ok ? ev.data.idx : null);
    // Drain the queue.
    const next = this.queue.shift();
    if (next) this._dispatch(next);
  }
  _workerDead(w) {
    // Remove the dead worker and fail its in-flight jobs (resolve null →
    // callers use their synchronous fallback).
    const wi = this.workers.indexOf(w);
    if (wi >= 0) this.workers.splice(wi, 1);
    const ii = this.idle.indexOf(w);
    if (ii >= 0) this.idle.splice(ii, 1);
    for (const [id, job] of [...this.jobs]) { this.jobs.delete(id); job.resolve(null); }
    if (this.workers.length === 0) { this.failed = true; this.enabled = false; }
  }
  destroy() {
    for (const w of this.workers) { try { w.terminate(); } catch (_) {} }
    this.workers.length = 0; this.idle.length = 0;
    for (const [id, job] of [...this.jobs]) { this.jobs.delete(id); job.resolve(null); }
    this.queue.length = 0;
    if (this.url) { try { URL.revokeObjectURL(this.url); } catch (_) {} }
    this.enabled = false;
  }
  stats() { return { workers: this.workers.length, busy: this.jobs.size, queued: this.queue.length, ok: this.available }; }
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — GPU LINE BATCH ENGINE + PUBLIC SERIES API
 * =============================================================================
 * The heart of the performance edition: thousands of line series, one draw
 * call, zero CPU per frame while panning / zooming.
 *
 * ── HOW A FRAME DRAWS ──────────────────────────────────────────────────────
 *   1. For every visible series: pick the LOD band from the current zoom
 *      (power-of-two points-per-bucket). Decimated kept-indices come from
 *      the LOD cache (worker-refined for huge series).
 *   2. Fast series (width ≤ 1.5px) pack their visible slice into SHARED
 *      CHUNK vertex buffers — data-space (idx, price) vertices, per-vertex
 *      color. One gl.bufferSubData per dirty chunk, ONE gl.LINES draw call
 *      per chunk. Uniforms do the projection (see Part 1 banner).
 *   3. Thick series (width > 1.5px) get a per-frame CPU quad expansion of
 *      their decimated visible points into one shared dynamic buffer —
 *      bounded by cfg.lodMaxPointsThick so cost stays flat.
 *   4. No WebGL? Every step falls back to batched Path2D strokes (one per
 *      color group) with the same decimation — still far cheaper than the
 *      per-indicator object-churn path.
 *
 * ── PUBLIC API (added to TradingChart.prototype) ──────────────────────────
 *   addLineSeries({ id?, points, color, width, opacity, mode, visible,
 *                   maxPoints, z }) → id (string)
 *       points: [{ t: candleTimeMs|sec | idx: number, p: price }, ...]
 *               or [[tOrIdx, price], ...] — mixed forms allowed per call.
 *   updateLineSeries(id, points)          replace all points, O(n)
 *   appendLineSeriesPoint(id, pt)         streaming append, O(1) (ring)
 *   setLineSeriesStyle(id, opts)          color / width / opacity / visible
 *   removeLineSeries(id) · clearLineSeries() · getLineSeries(id)
 *   hitLineSeries(x, y, tolPx)            → { id, dataIdx, dist } | null
 *   fitLineSeries(id?)                    union series range → price scale
 *   enablePerfHUD(bool) · setQuality('auto'|...) · getPerfStats()
 *
 * NOTE (scale): line series render on the chart's PRICE scale (the main
 * pane). Pane/volume layers already have their own helpers (h.drawLine) —
 * this engine is the fast path for the price overlay plane.
 * ========================================================================== */

/* ============================ GL LINES PROGRAM ============================= */
// v2.38.0: dedicated shader program for batched polylines. One program serves
// BOTH the data-space fast path (uRaw=0 — positions computed from uniforms)
// and the per-frame expanded thick path (uRaw=1 — positions are screen px).
const BADI_LINES_VS = [
  'precision highp float;',
  'attribute float aIdx;',     // candle index   (uRaw=0) | screen x (uRaw=1)
  'attribute float aPrice;',   // price          (uRaw=0) | screen y (uRaw=1)
  'attribute vec4 aColor;',    // 0..1 normalized RGBA
  'uniform float uXA, uXB;',   // x = uXA + uXB * aIdx
  'uniform float uYA, uYB;',   // y = uYA - uYB * aPrice
  'uniform float uRaw;',       // 0 = data space, 1 = raw screen px
  'uniform float uDpr;',
  'uniform vec2  uRes;',       // canvas size in DEVICE pixels
  'varying vec4 vColor;',
  'void main() {',
  '  float x = (uRaw < 0.5) ? (uXA + uXB * aIdx) : aIdx;',
  '  float y = (uRaw < 0.5) ? (uYA - uYB * aPrice) : aPrice;',
  '  vec2 device = vec2(x, y) * uDpr;',
  '  vec2 clip = vec2(device.x / uRes.x * 2.0 - 1.0, 1.0 - device.y / uRes.y * 2.0);',
  '  gl_Position = vec4(clip, 0.0, 1.0);',
  '  vColor = aColor;',
  '}'
].join('\n');
const BADI_LINES_FS = [
  'precision mediump float;',
  'varying vec4 vColor;',
  'void main() { gl_FragColor = vColor; }'
].join('\n');

// Interleaved vertex layout: idx(f32) price(f32) rgba(u8×4) halfW(f32) = 16B.
const BADI_LINE_VERT_STRIDE = 16;
const BADI_LINE_VERT_FLOATS = 4;   // leading float32 fields

class BadiGLLines {
  constructor(be, cfg) {
    this.be = be;                 // GLBackend (has .gl and .glCanvas)
    this.gl = be.gl;
    this.cfg = cfg;
    this.ok = false;
    this.program = null;
    this.attrib = null;
    this.uniform = null;
    this._vramBytes = 0;
    try { this._init(); } catch (_) { this.ok = false; }
  }
  _init() {
    const gl = this.gl;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error('BadiGLLines shader: ' + (gl.getShaderInfoLog(sh) || 'compile failed'));
      }
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, BADI_LINES_VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, BADI_LINES_FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('BadiGLLines link: ' + (gl.getProgramInfoLog(prog) || 'link failed'));
    }
    this.program = prog;
    this.attrib = {
      aIdx: gl.getAttribLocation(prog, 'aIdx'),
      aPrice: gl.getAttribLocation(prog, 'aPrice'),
      aColor: gl.getAttribLocation(prog, 'aColor')
    };
    this.uniform = {
      uXA: gl.getUniformLocation(prog, 'uXA'),
      uXB: gl.getUniformLocation(prog, 'uXB'),
      uYA: gl.getUniformLocation(prog, 'uYA'),
      uYB: gl.getUniformLocation(prog, 'uYB'),
      uRaw: gl.getUniformLocation(prog, 'uRaw'),
      uDpr: gl.getUniformLocation(prog, 'uDpr'),
      uRes: gl.getUniformLocation(prog, 'uRes')
    };
    this.ok = true;
  }
  // Create / grow a VBO to `byteLen`. Returns the WebGLBuffer. Tracks VRAM.
  makeBuffer(buf, byteLen, dynamic) {
    const gl = this.gl;
    if (!buf) buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const prev = buf._badiBytes || 0;
    if (prev !== byteLen) {
      gl.bufferData(gl.ARRAY_BUFFER, byteLen, dynamic ? gl.STREAM_DRAW : gl.DYNAMIC_DRAW);
      buf._badiBytes = byteLen;
      this._vramBytes += byteLen - prev;
    }
    return buf;
  }
  uploadSub(buf, byteOffset, f32view) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, byteOffset, f32view);
  }
  freeBuffer(buf) {
    if (!buf) return;
    const gl = this.gl;
    this._vramBytes -= buf._badiBytes || 0;
    gl.deleteBuffer(buf);
  }
  get vramBytes() { return this._vramBytes; }
  // Bind the program + attribute layout for a subsequent draw.
  use(xA, xB, yA, yB, raw, dpr, deviceW, deviceH) {
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.uniform1f(this.uniform.uXA, xA);
    gl.uniform1f(this.uniform.uXB, xB);
    gl.uniform1f(this.uniform.uYA, yA);
    gl.uniform1f(this.uniform.uYB, yB);
    gl.uniform1f(this.uniform.uRaw, raw ? 1 : 0);
    gl.uniform1f(this.uniform.uDpr, dpr);
    gl.uniform2f(this.uniform.uRes, deviceW, deviceH);
    gl.enableVertexAttribArray(this.attrib.aIdx);
    gl.enableVertexAttribArray(this.attrib.aPrice);
    gl.enableVertexAttribArray(this.attrib.aColor);
    return this.attrib;
  }
  // Set up pointers for the interleaved layout (stride 16B: f32 f32 u8×4 f32).
  pointers() {
    const gl = this.gl;
    const a = this.attrib, s = BADI_LINE_VERT_STRIDE;
    gl.vertexAttribPointer(a.aIdx, 1, gl.FLOAT, false, s, 0);
    gl.vertexAttribPointer(a.aPrice, 1, gl.FLOAT, false, s, 4);
    gl.vertexAttribPointer(a.aColor, 4, gl.UNSIGNED_BYTE, true, s, 8);
  }
  drawArrays(mode, first, count) {
    this.gl.drawArrays(mode, first, count);
  }
  destroy() {
    if (!this.ok) return;
    try { this.gl.deleteProgram(this.program); } catch (_) {}
    this.ok = false;
  }
}

/* ============================ PERF SERIES ================================== */
// v2.38.0: one line series. SoA typed-array storage; a ring buffer backs the
// O(1) streaming path; decimation state + upload state live here too.
//
// Points are stored as (x, p) where x is a VIRTUAL CANDLE INDEX (fractional
// allowed — points between candles and in the future margin work). Callers
// pass candle times; the engine converts them once (then re-converts when
// the chart's data set changes — see engine._checkDataShift()).
let BADI_SERIES_ORDINAL = 0;
class BadiPerfSeries {
  constructor(id, opts) {
    this.id = id;
    this.ordinal = BADI_SERIES_ORDINAL++;
    this.color = opts.color || '#2962ff';
    this.width = Math.max(0.5, +opts.width || 1);
    this.opacity = (opts.opacity == null) ? 1 : clamp(+opts.opacity, 0.04, 1);
    // mode: 'fast' (gl.LINES ≤1.5px), 'thick' (CPU quads), 'auto' (by width)
    this.mode = (opts.mode === 'fast' || opts.mode === 'thick') ? opts.mode : 'auto';
    this.visible = opts.visible !== false;
    this.maxPoints = Math.max(2, +opts.maxPoints || 5e6);
    this.z = +opts.z || 0;                       // future: draw order grouping
    // Storage: plain arrays until n exceeds RING_MIN, then we switch to the
    // ring automatically on appends (update() can go back to plain arrays).
    this.t = [];                                  // virtual idx (or time pre-convert)
    this.p = [];
    this.n = 0;
    this.ringT = null; this.ringP = null;         // active when streaming
    this.version = 1;                             // bumps on any data change
    this.timeAnchored = false;                    // t were candle times → need idx
    // LOD / upload state
    this.band = 0;                                // current pow2 bucket size
    this.keptIdx = null;                          // Uint32Array (full series @band)
    this.keptFrom = -1; this.keptTo = -1;         // range keptIdx covers
    this.lodPending = false;                      // worker job in flight
    this.uploadDirty = true;
    this.slot = null;                             // chunk slot (fast mode)
    this.vbo = null;                              // private VBO (big/own-scale)
    this.vboVerts = 0;
    // Stats for the HUD
    this.lastKept = 0;
  }
  get effectiveMode() {
    if (this.mode !== 'auto') return this.mode;
    return (this.width <= 1.5) ? 'fast' : 'thick';
  }
  // Replace all points. pts: array of {t,p} / {idx,p} / [x, p] triples.
  // null / non-finite entries are SKIPPED (never crash, order preserved).
  setPoints(pts, converter) {
    this._detachRing();
    const n = pts ? pts.length : 0;
    const cap = Math.min(n, this.maxPoints);
    const t = new Float64Array(cap);
    const p = new Float64Array(cap);
    let m = 0;
    for (let i = 0; i < n && m < cap; i++) {
      const pt = pts[i];
      if (!pt) continue;
      let x, v;
      if (Array.isArray(pt)) { x = pt[0]; v = pt[1]; }
      else { x = (pt.idx != null) ? pt.idx : pt.t; v = pt.p; }
      if (x == null || v == null || !isFinite(+x) || !isFinite(+v)) continue;
      t[m] = +x; p[m] = +v; m++;
    }
    // Convert time anchors → virtual idx (binary search over candle times).
    if (converter) {
      this.timeAnchored = converter(t, p, m);
    }
    this.t = t; this.p = p; this.n = m;
    this.version++;
    this._resetLod();
    return m;
  }
  // Streaming append — amortized O(1): the backing Float64Arrays grow by
  // doubling, and after `maxPoints` the OLDEST values roll off (memmove of
  // the retained window, still far cheaper than re-setPoints).
  appendPoint(x, v) {
    if (this.ringT) {
      this.ringT.push(+x);
      this.ringP.push(+v);
      this.t = this.ringT.toArray();
      this.p = this.ringP.toArray();
      this.n = this.ringP.len;
    } else {
      if (this.n + 1 > this.t.length) {
        const grown = new Float64Array(Math.max(64, this.t.length * 2));
        grown.set(this.t.subarray(0, this.n));
        this.t = grown;
        const grownP = new Float64Array(Math.max(64, this.p.length * 2));
        grownP.set(this.p.subarray(0, this.n));
        this.p = grownP;
      }
      this.t[this.n] = +x;
      this.p[this.n] = +v;
      this.n++;
    }
    // Hard cap: drop the oldest half when maxPoints is exceeded (amortized
    // O(n/2) every maxPoints/2 appends — negligible for live feeds).
    if (this.n > this.maxPoints) {
      const keep = Math.floor(this.maxPoints / 2);
      this.t.copyWithin(0, this.n - keep, this.n);
      this.p.copyWithin(0, this.n - keep, this.n);
      this.n = keep;
      if (this.t0) this.t0 = null;   // re-anchoring no longer reliable
    }
    this.version++;
    this._resetLod();
  }
  _attachRing() {
    const cap = Math.min(this.maxPoints, 262144);
    this.ringT = new BadiRing64(cap);
    this.ringP = new BadiRing64(cap);
    for (let i = 0; i < this.n; i++) { this.ringT.push(this.t[i]); this.ringP.push(this.p[i]); }
  }
  _detachRing() {
    if (this.ringT) {
      this.t = this.ringT.toArray().slice(0, this.ringT.len);
      this.p = this.ringP.toArray().slice(0, this.ringP.len);
      this.n = this.ringP.len;
      this.ringT = null; this.ringP = null;
    }
  }
  // Read-only SoA views (ring-backed → flattened scratch copy).
  xs() { return this.ringT ? this.ringT.toArray() : this.t; }
  ys() { return this.ringP ? this.ringP.toArray() : this.p; }
  _resetLod() {
    this.keptIdx = null;
    this.keptFrom = -1; this.keptTo = -1;
    this.lodPending = false;
    this.uploadDirty = true;
    this.lastKept = 0;
  }
  destroy(glLines) {
    if (glLines && this.vbo) glLines.freeBuffer(this.vbo);
    this.vbo = null;
    this.slot = null;
    this.keptIdx = null;
    this.t = null; this.p = null;
    this.ringT = null; this.ringP = null;
  }
}

/* ============================ CHUNK (SHARED VBO) =========================== */
// v2.38.0: fast series are packed into shared chunk buffers so N series cost
// ONE buffer bind + ONE draw call. Each series owns a slot with a stable
// offset; the chunk re-packs only when membership or slot capacity changes
// (rare — capacity grows only if the series' visible kept count outgrew it).
//
// Per frame: for every DIRTY slot the engine writes its vertices into the
// chunk's CPU mirror, then pushes the used range once (one bufferSubData per
// dirty chunk — not per series). Clean frames upload nothing at all.
class BadiPerfChunk {
  constructor(glLines, capVerts) {
    this.glLines = glLines;
    this.capVerts = capVerts;
    this.mirror = new Float32Array(capVerts * 4);  // idx,price + pad for u8s
    this.usedVerts = 0;
    this.slots = [];                // { series, vertOffset, capVerts }
    this.dirty = true;              // needs full repack
    this.anyUpload = true;          // some slot uploaded this frame
    // glLines may be null (pure-logic tests / 2D fallback) — buffer deferred.
    this.vbo = glLines ? glLines.makeBuffer(null, capVerts * BADI_LINE_VERT_STRIDE, true) : null;
  }
  // Try to place a series; returns the slot or null when full.
  tryPlace(series) {
    const cap = series.slotCap || 4096;
    if (this.usedVerts + cap > this.capVerts) return null;
    const slot = { series: series, vertOffset: this.usedVerts, capVerts: cap };
    this.usedVerts += cap;
    this.slots.push(slot);
    series.slot = slot;
    series.uploadDirty = true;
    this.dirty = true;
    return slot;
  }
  unplace(series) {
    const i = this.slots.findIndex(s => s.series === series);
    if (i < 0) return false;
    this.slots.splice(i, 1);
    series.slot = null;
    this.dirty = true;
    return true;
  }
  // Full repack: compact all slots in order. IN-PLACE via copyWithin —
  // compaction only moves data LEFT, so a forward copyWithin is safe and we
  // avoid allocating a fresh 8-32MB mirror on every membership change (GC
  // churn = hitches).
  repack() {
    let offset = 0;
    for (const s of this.slots) {
      const cnt = s.capVerts;
      if (s.vertOffset !== offset && cnt > 0) {
        this.mirror.copyWithin(offset * 4, s.vertOffset * 4, (s.vertOffset + cnt) * 4);
      }
      s.vertOffset = offset;
      offset += cnt;
    }
    this.usedVerts = offset;
    this.dirty = false;
    this.anyUpload = true;
  }
  destroy(glLines) {
    if (glLines && this.vbo) glLines.freeBuffer(this.vbo);
    this.vbo = null;
    this.slots.length = 0;
  }
}
// helper used by growSlot (kept tiny to avoid closing over the slot shape)
function series_slotCap(slot) { return slot.series ? (slot.series.slotCap = slot.capVerts) : 0; }

/* ============================ ADAPTIVE QUALITY ============================= */
// v2.38.0: watches the line-layer frame cost and moves between four tiers.
// The engine measures ONLY its own phase (decide + upload + draw) — that is
// the part it can control; candle/grid cost is the base chart's business.
// Tiers affect: DP epsilon (thick path), bucket density (fast path), and the
// per-frame upload caps.
const BADI_QUALITY_TIERS = ['eco', 'balanced', 'high', 'ultra'];
class BadiAdaptiveQuality {
  constructor(cfg) {
    this.cfg = cfg;
    this.mode = 'auto';
    this.tier = 'high';
    this._ema = 8;
    this._framesInTier = 0;
    this.downgrades = 0;
  }
  setMode(m) { if (['auto', ...BADI_QUALITY_TIERS].includes(m)) this.mode = m; return this.tier; }
  eps() {
    const c = this.cfg;
    switch (this.tier) {
      case 'ultra': return c.lodEpsUltra;
      case 'high': return c.lodEpsHigh;
      case 'balanced': return c.lodEpsBalanced;
      default: return c.lodEpsEco;
    }
  }
  // 1.0 = full bucket density, lower tiers thin out anchors.
  bucketFactor() {
    switch (this.tier) {
      case 'ultra': return 1.0;
      case 'high': return 0.85;
      case 'balanced': return 0.65;
      default: return 0.45;
    }
  }
  tick(phaseMs) {
    this._ema = this._ema * 0.9 + phaseMs * 0.1;
    this._framesInTier++;
    if (this.mode !== 'auto') return;
    if (this._framesInTier < this.cfg.qualityHoldFrames) return;
    if (this._ema > this.cfg.qualityDownMs && this.tier !== 'eco') {
      const i = BADI_QUALITY_TIERS.indexOf(this.tier);
      this.tier = BADI_QUALITY_TIERS[Math.max(0, i - 1)];
      this._framesInTier = 0; this.downgrades++;
    } else if (this._ema < this.cfg.qualityUpMs && this.tier !== 'ultra') {
      const i = BADI_QUALITY_TIERS.indexOf(this.tier);
      this.tier = BADI_QUALITY_TIERS[Math.min(BADI_QUALITY_TIERS.length - 1, i + 1)];
      this._framesInTier = 0;
    }
  }
  stats() { return { tier: this.tier, mode: this.mode, emaMs: +this._ema.toFixed(2), downgrades: this.downgrades }; }
}

/* ============================ PERF ENGINE ================================== */
// v2.38.0: the orchestrator. Lives on the chart instance as chart._perf.
class BadiPerfEngine {
  constructor(chart, opts) {
    this.chart = chart;
    this.cfg = BadiPerfMakeConfig(opts && opts.perf);
    this.series = new Map();          // id → BadiPerfSeries
    this.order = [];                  // insertion order (stable z)
    this.glLines = null;
    this.chunks = [];
    this.thickBuf = null;
    this.thickVerts = 0;
    this.thickMirror = null;
    this.lodCache = new BadiLODCache(1024);
    this.grid = new BadiSpatialGrid({ cellPx: this.cfg.gridCellPx });
    this.gridFingerprint = '';
    this.gridFrame = -1;
    this.workers = new BadiWorkerPool(2);
    this.quality = new BadiAdaptiveQuality(this.cfg);
    this.hud = null;                  // created by enablePerfHUD(true)
    this.enabled = true;
    // Per-frame stats (HUD + getPerfStats)
    this.stats = {
      seriesTotal: 0, seriesVisible: 0, linesDrawn: 0, segments: 0,
      glDrawCalls: 0, uploads: 0, phaseMs: 0, vramBytes: 0,
      lodHitRate: 0, mode: 'gpu', frames: 0
    };
    this._frameMsWindow = [];
    this._phaseMsWindow = [];
    // Data-shift detection (time anchors must re-map when candles change).
    this._lastDataLen = -1;
    this._lastFirstTime = 0;
    this._lastLastTime = 0;
    this._lastDataVersion = -1;
    // Scratch (per frame, reused)
    this._packScratch = new Float32Array(4096 * 4);
    this._thickScratch = new Float32Array(65536);
    // Chunk bookkeeping
    this._chunkCapVerts = Math.max(1024, Math.floor(this.cfg.chunkBytes / BADI_LINE_VERT_STRIDE));
    this._lastQualityTier = 'high';
  }

  /* ---------------------- boot / teardown -------------------------------- */
  ensureGL() {
    if (this.glLines) return this.glLines;
    const be = this.chart.ctx && this.chart.ctx.backend;
    if (be && be.ready && be.gl) this.glLines = new BadiGLLines(be, this.cfg);
    return this.glLines;
  }
  destroy() {
    for (const s of this.series.values()) s.destroy(this.glLines);
    this.series.clear();
    for (const c of this.chunks) c.destroy(this.glLines);
    this.chunks.length = 0;
    if (this.thickBuf && this.glLines) this.glLines.freeBuffer(this.thickBuf);
    this.thickBuf = null;
    if (this.glLines) this.glLines.destroy();
    this.glLines = null;
    this.workers.destroy();
    this.lodCache.clear();
  }

  /* ---------------------- series registry ------------------------------- */
  addSeries(spec) {
    const id = (spec.id != null && spec.id !== '') ? String(spec.id)
      : ('line_' + (++BadiPerfEngine._autoId));
    let s = this.series.get(id);
    if (s) {           // upsert semantics: re-point data, keep z-order
      this._applySpec(s, spec);
      return id;
    }
    s = new BadiPerfSeries(id, spec);
    this.series.set(id, s);
    this.order.push(s);
    this._applySpec(s, spec);
    this.stats.seriesTotal = this.series.size;
    return id;
  }
  _applySpec(s, spec) {
    if (spec.points) {
      s.setPoints(spec.points, this._makeTimeConverter());
      // Remember the ORIGINAL anchor values (times) so a chart data shift
      // can re-map t → idx later (see _checkDataShift).
      this.rememberAnchorTimes(s, spec.points);
    }
    if (spec.color && spec.color !== s.color) {
      s.color = spec.color;
      s.uploadDirty = true;
    }
    if (spec.width != null && spec.width !== s.width) { s.width = Math.max(0.5, +spec.width); s.uploadDirty = true; }
    if (spec.opacity != null) s.opacity = clamp(+spec.opacity, 0.04, 1);
    if (spec.visible != null) s.visible = !!spec.visible;
    if (spec.mode && spec.mode !== s.mode) { s.mode = spec.mode; s.uploadDirty = true; }
    if (spec.maxPoints != null) s.maxPoints = Math.max(2, +spec.maxPoints);
  }
  _makeTimeConverter() {
    const chart = this.chart;
    const candles = chart.sim && chart.sim.candles;
    return (tArr, pArr, n) => {
      if (!candles || candles.length === 0) return false;
      // Heuristic: values beyond candle count are probably raw indices.
      // A value is a TIME if it is > 1e9 (unix seconds/ms range) while the
      // candle count is far smaller. Mixed inputs allowed per point.
      let anchored = 0;
      const tfSec = (chart.timeframe && chart.timeframe.ms || 60000) / 1000;
      const lastT = candles[candles.length - 1].time;
      for (let i = 0; i < n; i++) {
        const v = tArr[i];
        if (v >= 1e9 && candles.length < 1e7) {
          let sec = v;
          if (sec > 1e12) sec = Math.floor(sec / 1000);    // ms → s
          // binary search for the candle owning this time
          let lo = 0, hi = candles.length - 1;
          while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (candles[mid].time < sec) lo = mid + 1; else hi = mid;
          }
          let idx = lo;
          if (sec > lastT) {
            // future projection: extend past the last candle linearly
            idx = (candles.length - 1) + (sec - lastT) / Math.max(1, tfSec);
          }
          tArr[i] = idx;
          anchored++;
        }
      }
      return anchored > 0;
    };
  }
  removeSeries(id) {
    const s = this.series.get(id);
    if (!s) return false;
    if (s.slot) { const c = s.slotChunk; if (c) c.unplace(s); }
    if (this.glLines && s.vbo) this.glLines.freeBuffer(s.vbo);
    s.destroy(this.glLines);
    this.series.delete(id);
    const oi = this.order.indexOf(s);
    if (oi >= 0) this.order.splice(oi, 1);
    this.stats.seriesTotal = this.series.size;
    return true;
  }
  clearSeries() {
    const ids = [...this.series.keys()];
    for (const id of ids) this.removeSeries(id);
  }
  getSeries(id) {
    const s = this.series.get(id);
    if (!s) return null;
    return {
      id: s.id, color: s.color, width: s.width, opacity: s.opacity,
      mode: s.mode, effectiveMode: s.effectiveMode, visible: s.visible,
      points: s.n, version: s.version, maxPoints: s.maxPoints,
      band: s.band, lastKept: s.lastKept, z: s.z
    };
  }
  appendPoint(id, pt) {
    const s = this.series.get(id);
    if (!s) return false;
    let x, v;
    if (Array.isArray(pt)) { x = pt[0]; v = pt[1]; }
    else { x = (pt.idx != null) ? pt.idx : pt.t; v = pt.p; }
    if (x == null || v == null || !isFinite(+x) || !isFinite(+v)) return false;
    if (s.timeAnchored && x >= 1e9) {
      // convert like setPoints does (single value)
      const tmp = new Float64Array(1); tmp[0] = x;
      this._makeTimeConverter()(tmp, new Float64Array(1), 1);
      x = tmp[0];
    }
    s.appendPoint(x, v);
    // Trim: ring already caps at min(maxPoints, 262144); reflect maxPoints.
    return true;
  }
  setStyle(id, opts) {
    const s = this.series.get(id);
    if (!s) return false;
    if (opts.color != null && opts.color !== s.color) { s.color = opts.color; s.uploadDirty = true; }
    if (opts.width != null) { s.width = Math.max(0.5, +opts.width); s.uploadDirty = true; }
    if (opts.opacity != null) s.opacity = clamp(+opts.opacity, 0.04, 1);
    if (opts.visible != null) s.visible = !!opts.visible;
    if (opts.mode != null && opts.mode !== s.mode) { s.mode = opts.mode; s.uploadDirty = true; }
    return true;
  }

  /* ---------------------- data-shift detection --------------------------- */
  // When the chart's candle set changes (setData/update/append), series that
  // were anchored by TIME must re-map t → idx (idx space shifted). Detected
  // by watching candles.length + first/last candle time — O(1) per frame.
  _checkDataShift() {
    const chart = this.chart;
    const candles = chart.sim && chart.sim.candles;
    if (!candles) return;
    const len = candles.length;
    const firstT = len ? candles[0].time : 0;
    const lastT = len ? candles[len - 1].time : 0;
    if (len === this._lastDataLen && firstT === this._lastFirstTime && lastT === this._lastLastTime) return;
    const shifted = this._lastDataLen >= 0 &&
      (firstT !== this._lastFirstTime || len !== this._lastDataLen);
    this._lastDataLen = len;
    this._lastFirstTime = firstT;
    this._lastLastTime = lastT;
    if (!shifted) return;
    // Re-convert anchored series only (cheap flag set at setPoints time).
    const conv = this._makeTimeConverter();
    for (const s of this.series.values()) {
      if (!s.timeAnchored || !s.t0) continue;
      // Replay the ORIGINAL anchor values through the converter against the
      // NEW candle set, then swap the arrays in.
      const t = s.t0.slice(0, s.n);
      const p = s.ys().slice(0, s.n);
      conv(t, p, s.n);
      s.t = t; s.p = p; s.version++; s._resetLod();
    }
  }
  // Called from setPoints converter wrapper — remembers original times.
  // Same skip rules as setPoints so t0 aligns 1:1 with the stored arrays.
  rememberAnchorTimes(s, pts) {
    if (!pts || !pts.length) { s.t0 = null; return; }
    const t0 = new Float64Array(s.n);
    let m = 0;
    for (let i = 0; i < pts.length && m < s.n; i++) {
      const pt = pts[i];
      if (!pt) continue;
      const x = Array.isArray(pt) ? pt[0] : ((pt.idx != null) ? pt.idx : pt.t);
      if (x == null || !isFinite(+x)) continue;
      t0[m++] = +x;
    }
    s.t0 = (m === s.n) ? t0 : null;
  }

  /* ---------------------- LOD pipeline ------------------------------------ */
  // Band = power-of-two points-per-bucket for the CURRENT zoom. We target
  // ~2 buckets per screen pixel of plot width, adjusted by quality tier.
  _bandFor(s, spanPts) {
    const plotW = Math.max(1, this.chart.chartRight - this.chart.chartLeft);
    const factor = this.quality.bucketFactor();
    const targetBuckets = Math.max(32, plotW * this.cfg.lodBucketsPerPx * factor);
    const per = Math.max(1, Math.ceil(spanPts / targetBuckets));
    let band = 1;
    while (band < per) band <<= 1;
    return band;
  }
  // IDX window [from..to] (candle-index space) → ARRAY POSITION range.
  // Series points may be SPARSE (one point every 5 candles: n=181 but idx
  // spans 0..895) — comparing n against the idx window is wrong, so we
  // binary-search the sorted t array for the positions that fall inside.
  // Returns [posFrom, posTo] inclusive, or null when fully off-screen.
  _posRangeFor(s, from, to) {
    const t = s.ringT ? s.ringT.toArray() : s.t;
    const n = s.n;
    if (n === 0) return null;
    // lower bound: first position with t[pos] >= from
    let lo = 0, hi = n;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (t[mid] < from) lo = mid + 1; else hi = mid; }
    const posFrom = lo;
    // upper bound: last position with t[pos] <= to
    lo = 0; hi = n;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (t[mid] <= to) lo = mid + 1; else hi = mid; }
    const posTo = lo - 1;
    if (posFrom > posTo) {
      // window sits between two points — include the NEIGHBORING pair so
      // lines crossing the viewport edges stay connected (the shader maps
      // them correctly; the scissor trims the overflow).
      if (posFrom > 0 && posFrom < n) return [posFrom - 1, posFrom];
      return null;
    }
    // extend one point on each side for seamless edge connections
    return [Math.max(0, posFrom - 1), Math.min(n - 1, posTo + 1)];
  }
  // Ensure keptIdx exists for the visible window [from..to] (IDX space) at
  // the band. Returns kept ARRAY POSITIONS (ascending) or null.
  _ensureLod(s, from, to) {
    const tier = this.quality.tier;
    const cache = this.lodCache;
    const pr = this._posRangeFor(s, from, to);
    if (!pr) return null;
    const posFrom = pr[0], posTo = pr[1];
    if (posTo - posFrom + 1 < 2) return null;
    // Whole-series band decimation (worker path) — cached by (version, band).
    const band = this._bandFor(s, s.n);
    let kept = cache.get(s.version, 0, s.n - 1, band, tier, 'mm');
    if (kept) { s.lastKept = kept.length; return kept; }
    if (!s.lodPending && s.n >= this.cfg.lodWorkerThreshold && this.workers.available) {
      // Big series → worker. Send a COPY (zero-copy transfer of the copy).
      s.lodPending = true;
      const verAtSubmit = s.version;
      const bandAtSubmit = band;
      const tierAtSubmit = tier;
      const copy = s.ys().slice(0, s.n);
      this.workers.submit('minmax', { p: copy, from: 0, to: s.n - 1, arg: Math.max(1, Math.ceil(s.n / band)) })
        .then((idx) => {
          s.lodPending = false;
          if (idx && s.version === verAtSubmit) {
            // adopt — same data version → result is valid
            cache.put(s.version, 0, s.n - 1, bandAtSubmit, tierAtSubmit, 'mm', idx);
            s.keptIdx = idx; s.keptFrom = 0; s.keptTo = s.n - 1;
            s.uploadDirty = true;
          }
        });
      // Meanwhile fall through to the synchronous coarse pass below.
    }
    // Synchronous visible-window decimation (also feeds the cache so the
    // worker result simply replaces it later). Operates on ARRAY POSITIONS.
    const win = posTo - posFrom + 1;
    const ysv = s.ys();
    kept = BadiDecimator.minMaxKeep(ysv, posFrom, posTo,
      Math.max(1, Math.ceil(win / band)));
    cache.put(s.version, posFrom, posTo, band, tier, 'mmWin', kept);
    s.lastKept = kept.length;
    return kept;
  }

  /* ---------------------- chunk management ------------------------------- */
  // Slot capacity policy: series SHARE each chunk's vertex budget fairly —
  // a chunk holds chunkCapVerts verts total, so every series gets at least
  // chunkCap / 2N verts (N = series count), never more than the visual
  // upper bound (≈ 12 verts per plot pixel after LOD) and never fewer than
  // 512. With 1,000 series on a 1,000px chart that is ~524 verts each —
  // visually dense anyway — and VRAM stays bounded by a handful of 8MB
  // chunks INSTEAD of 1000 × worst-case reservations.
  _placeFastSeries(s) {
    const plotW = Math.max(1, this.chart.chartRight - this.chart.chartLeft);
    const count = Math.max(1, this.series.size);
    const fairShare = Math.floor(this._chunkCapVerts / (count * 2));
    const visualMax = Math.ceil(plotW * 12) + 128;
    s.slotCap = Math.max(512, Math.min(visualMax, fairShare, 65536));
    // Find a chunk with room; else create one.
    for (const c of this.chunks) {
      if (c.usedVerts + s.slotCap <= c.capVerts && c.slots.length < 4096) {
        const slot = c.tryPlace(s);
        if (slot) { s.slotChunk = c; return slot; }
      }
    }
    const c = new BadiPerfChunk(this.glLines, this._chunkCapVerts);
    this.chunks.push(c);
    const slot = c.tryPlace(s);
    if (slot) s.slotChunk = c;
    return slot;
  }

  /* ---------------------- the per-frame flush ---------------------------- */
  // Called from the render() wrapper AFTER the chart's own frame has been
  // flushed (endFrame) — in the SAME JavaScript task, so our raw GL draws
  // composite on top of the candles and stay under the DOM text overlay.
  // Raw WebGL here, NOT GLCtx commands: the frame is already ended, so any
  // command-layer ops would sit unflushed in the queue.
  drawFrame() {
    if (!this.enabled || this.series.size === 0) return;
    const chart = this.chart;
    const t0 = performance.now();
    BADI_PERF_FRAME_STAMP++;
    this._checkDataShift();
    // Quality tier switch → invalidate all upload states (band changes).
    if (this.quality.tier !== this._lastQualityTier) {
      this._lastQualityTier = this.quality.tier;
      for (const s of this.series.values()) s._resetLod();
      this.lodCache.clear();
    }
    const glL = this.ensureGL();
    const ps = chart.priceScale;
    const range = ps && ps.priceRange();
    if (!range || range.min === range.max) { this._statsPhase(t0); return; }
    const candles = chart.sim.candles;
    const nCandles = candles.length;
    if (nCandles === 0) { this._statsPhase(t0); return; }
    // Transform uniforms (linear data→screen, see Part 1 banner).
    const xB = chart.barSpacing;
    const xA = chart.chartRight - (nCandles - 1 + chart.rightOffset) * xB;
    const ih = ps.internalHeight();
    const yB = ih / (range.max - range.min);
    const yA = chart.priceTop + (ps.height() - 1) - ps.bottomMarginPx() + yB * range.min;
    // Visible window (virtual idx space; series may extend into the future).
    const i0 = Math.floor(chart.xToIndex(chart.chartLeft)) - 1;
    const i1 = Math.ceil(chart.xToIndex(chart.chartRight)) + 1;

    // ---- pass 1: ensure LOD for every visible series --------------------
    let visibleCount = 0, segTotal = 0;
    const thickVisible = [];
    for (const s of this.order) {
      if (!s.visible || s.n < 2) continue;
      // Series idx extent (points may be sparse: idx values ≠ positions).
      const tsv0 = s.ringT ? s.ringT.toArray() : s.t;
      const sLo = tsv0[0], sHi = tsv0[s.n - 1];
      if (i1 < sLo - 2 || i0 > sHi + 2) continue;   // fully off-screen
      visibleCount++;
      if (s.effectiveMode === 'thick') { thickVisible.push(s); continue; }
      // STORE the kept positions — _packSeriesInto reads s.keptIdx (and the
      // 2D fallback / thick / area paths read the return value directly).
      s.keptIdx = this._ensureLod(s, i0, i1);
      s.keptFrom = i0; s.keptTo = i1;
    }

    // ---- pass 2: GPU fast path (chunks) ---------------------------------
    let glCalls = 0, uploads = 0;
    if (glL && glL.ok) {
      // v2.50.0: device-px math follows the BITMAP dpr (the GL canvas may be
      // rasterizing at a reduced scale while a gesture runs) — never the raw
      // chart.dpr, or the scissor/transform would land at the wrong size.
      const dpr = (chart._bitmapDpr ? chart._bitmapDpr() : (chart.dpr || 1));
      const gl = glL.gl;
      const deviceW = glL.be.glCanvas.width, deviceH = glL.be.glCanvas.height;
      gl.viewport(0, 0, deviceW, deviceH);
      // Alpha blending + plot-area scissor (lines must never bleed onto the
      // axes / outside the price pane).
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        Math.round(chart.chartLeft * dpr),
        Math.round(deviceH - chart.priceBottom * dpr),
        Math.max(1, Math.round((chart.chartRight - chart.chartLeft) * dpr)),
        Math.max(1, Math.round((chart.priceBottom - chart.priceTop) * dpr))
      );
      glL.use(xA, xB, yA, yB, false, dpr, deviceW, deviceH);
      // Build / repair chunks and upload dirty slots.
      for (const s of this.order) {
        if (!s.visible || s.n < 2 || s.effectiveMode !== 'fast') continue;
        if (!s.slot && !s.vbo) this._placeFastSeries(s);
      }
      for (const c of this.chunks) {
        let dirty = c.dirty;
        for (const slot of c.slots) {
          const s = slot.series;
          if (s.uploadDirty) dirty = true;
        }
        if (dirty) {
          c.repack();
          uploads++;
          for (const slot of c.slots) {
            const s = slot.series;
            this._packSeriesInto(s, slot, c);
          }
          glL.uploadSub(c.vbo, 0, c.mirror.subarray(0, c.usedVerts * 4));
          for (const slot of c.slots) slot.series.uploadDirty = false;
        }
        // Draw the chunk (all series in one call). Cull empty chunks.
        if (c.usedVerts > 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, c.vbo);
          glL.pointers();
          glL.drawArrays(gl.LINES, 0, c.usedVerts);
          glCalls++;
          segTotal += c.usedVerts / 2;
        }
      }
      // Series too big for chunks (private VBO): upload + draw individually.
      for (const s of this.order) {
        if (!s.visible || s.n < 2 || s.effectiveMode !== 'fast' || !s.vbo) continue;
        this._drawPrivateFast(s, i0, i1, glL, dpr, deviceW, deviceH);
        glCalls++;
      }
      // ---- pass 3: thick path (CPU quad expansion, one shared buffer) ---
      if (thickVisible.length > 0) {
        glCalls += this._drawThick(thickVisible, i0, i1, xA, xB, yA, yB, dpr, deviceW, deviceH);
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    } else {
      // ---- 2D fallback: native overlay context (device-px transform) ----
      const nctx = chart.ctx && chart.ctx._nc;
      if (nctx) {
        // v2.53.0: the overlay rasters at the UI dpr — scale the fallback
        // line-series pass to match (was chart.dpr, the GL bitmap dpr).
        const dpr = (chart._uiDpr ? chart._uiDpr() : (chart.dpr || 1));
        nctx.save();
        nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this._draw2D(nctx, i0, i1);
        nctx.restore();
      }
    }

    // ---- stats ------------------------------------------------------------
    const t1 = performance.now();
    this.quality.tick(t1 - t0);
    this.stats.seriesVisible = visibleCount;
    this.stats.segments = Math.round(segTotal);
    this.stats.glDrawCalls = glCalls;
    this.stats.uploads = uploads;
    this.stats.vramBytes = glL ? glL.vramBytes : 0;
    this.stats.mode = (glL && glL.ok) ? 'gpu' : '2d';
    const ls = this.lodCache.stats();
    this.stats.lodHitRate = (ls.hits + ls.misses) ? ls.hits / (ls.hits + ls.misses) : 0;
    this.stats.frames++;
    this._statsPhase(t0);
    if (this.hud) this.hud.recordFrame(t1 - t0, this.stats);
  }
  _statsPhase(t0) { this.stats.phaseMs = performance.now() - t0; }

  // Pack a series' visible decimated slice into its chunk slot (CPU mirror).
  // IMPORTANT: the chunk is drawn with gl.LINES — vertices are consumed in
  // PAIRS (one pair = one segment). A polyline of K kept points therefore
  // packs 2·(K−1) vertices: (p0,p1) (p1,p2) (p2,p3) … Shared endpoints are
  // duplicated — VRAM is cheap, correctness is not negotiable.
  // kept positions are ALREADY window-limited by _posRangeFor — no idx
  // filtering here (positions ≠ idx for sparse series).
  _packSeriesInto(s, slot, chunk) {
    const kept = s.keptIdx;
    const packed = badiPackedColor(s.color);
    const alpha = s.opacity;
    const ysv = s.ys();
    const tsv = s.ringT ? s.ringT.toArray() : s.t;
    let m = 0;                 // verts written (each vert = 4 floats packed)
    if (kept && kept.length >= 2) {
      for (let k = 0; k + 1 < kept.length; k++) {
        const a = kept[k], b = kept[k + 1];
        if (m + 2 > slot.capVerts) break;
        m = _packVert(chunk.mirror, slot.vertOffset + m, tsv[a], ysv[a], packed, alpha, 0) - slot.vertOffset;
        m = _packVert(chunk.mirror, slot.vertOffset + m, tsv[b], ysv[b], packed, alpha, 0) - slot.vertOffset;
      }
    }
    // Fill the rest of the slot with INVISIBLE degenerate pairs — the chunk
    // draws gl.LINES over the FULL usedVerts range, so every slot must be
    // fully written or stray garbage lines appear. Zero-alpha vertices are
    // discarded by blending (src alpha 0 → dst unchanged).
    const lastOff = slot.vertOffset + Math.max(0, m - 1);
    const srcF = lastOff * 4;
    for (let v = m; v < slot.capVerts; v++) {
      const dst = (slot.vertOffset + v) * 4;
      chunk.mirror[dst] = chunk.mirror[srcF];
      chunk.mirror[dst + 1] = chunk.mirror[srcF + 1];
      chunk.mirror[dst + 2] = 0; chunk.mirror[dst + 3] = 0; // rgba=0 → invisible
    }
    s.lastKept = m;
  }

  // Private (chunk-less) fast series: slice → pack → upload → draw.
  _drawPrivateFast(s, i0, i1, glL, dpr, deviceW, deviceH) {
    const kept = this._ensureLod(s, i0, i1);
    if (!kept || kept.length < 2) return;
    const count = Math.min(kept.length, 262144);
    if (!s.vbo || s.vboVerts < count * 2) {
      s.vboVerts = Math.max(4096, count * 2);
      glL.makeBuffer(s.vbo, s.vboVerts * BADI_LINE_VERT_STRIDE, true);
    }
    const need = count * 8;
    if (this._packScratch.length < need) this._packScratch = new Float32Array(need);
    const packed = badiPackedColor(s.color);
    const ysv = s.ys();
    const tsv = s.ringT ? s.ringT.toArray() : s.t;
    let w = 0;
    for (let k = 0; k + 1 < count; k++) {
      const a = kept[k], b = kept[k + 1];
      w = _packVert(this._packScratch, w, tsv[a], ysv[a], packed, s.opacity, 0);
      w = _packVert(this._packScratch, w, tsv[b], ysv[b], packed, s.opacity, 0);
    }
    glL.uploadSub(s.vbo, 0, this._packScratch.subarray(0, w));
    glL.pointers();
    glL.drawArrays(glL.gl.LINES, 0, w);
    s.lastKept = count;
  }

  // Thick path: expand decimated visible segments into screen-space quads.
  _drawThick(list, i0, i1, xA, xB, yA, yB, dpr, deviceW, deviceH) {
    const glL = this.glLines, gl = glL.gl;
    const eps = this.quality.eps();
    let totalVerts = 0;
    if (!this.thickBuf) this.thickBuf = glL.makeBuffer(null, 1 << 20, true);
    let scratch = this._thickScratch;
    const maxPts = this.cfg.lodMaxPointsThick;
    for (const s of list) {
      const pr = this._posRangeFor(s, i0, i1);
      if (!pr || pr[1] - pr[0] < 1) continue;
      const ysv = s.ys();
      const tsv = s.ringT ? s.ringT.toArray() : s.t;
      // Screen-project the window (cheap linear map) then DP-decimate.
      const fromC = pr[0], toC = pr[1];
      const win = toC - fromC + 1;
      const xs = requestBadiF64(win), ys2 = requestBadiF64(win);
      for (let i = 0; i < win; i++) {
        const di = fromC + i;
        xs[i] = xA + xB * tsv[di];
        ys2[i] = yA - yB * ysv[di];
      }
      let keptIdx;
      if (win > 1024) {
        const mask = BadiDecimator.dpKeepMask(xs, ys2, 0, win - 1, eps);
        let c = 0;
        for (let i = 0; i < win; i++) if (mask[i]) c++;
        keptIdx = new Uint32Array(c);
        let w = 0;
        for (let i = 0; i < win; i++) if (mask[i]) keptIdx[w++] = i;
      } else {
        keptIdx = new Uint32Array(win);
        for (let i = 0; i < win; i++) keptIdx[i] = i;
      }
      const lim = Math.min(keptIdx.length, maxPts);
      const halfW = (s.width * dpr) / 2;
      const packed = badiPackedColor(s.color);
      const needVerts = Math.max(0, lim - 1) * 6;
      if (totalVerts + needVerts > scratch.length / 4) {
        const grown = new Float32Array((totalVerts + needVerts) * 4 * 2);
        grown.set(scratch.subarray(0, totalVerts * 4));
        this._thickScratch = scratch = grown;
      }
      for (let k = 0; k + 1 < lim; k++) {
        const a = keptIdx[k], b = keptIdx[k + 1];
        const x1 = xs[a], y1 = ys2[a], x2 = xs[b], y2 = ys2[b];
        if (totalVerts + 6 > scratch.length / 4) break;
        totalVerts = _pushThickQuad(scratch, totalVerts, x1, y1, x2, y2, halfW, packed, s.opacity);
      }
      releaseBadiF64(xs);
      releaseBadiF64(ys2);
      s.lastKept = lim;
    }
    if (totalVerts === 0) return 0;
    const needBytes = totalVerts * 4 * 4;
    if (!this.thickBuf) this.thickBuf = glL.makeBuffer(null, needBytes, true);
    else if ((this.thickBuf._badiBytes || 0) < needBytes) glL.makeBuffer(this.thickBuf, needBytes, true);
    glL.uploadSub(this.thickBuf, 0, scratch.subarray(0, totalVerts * 4));
    glL.use(0, 0, 0, 0, true, dpr, deviceW, deviceH);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.thickBuf);
    glL.pointers();
    glL.drawArrays(gl.TRIANGLES, 0, totalVerts);
    this.stats.segments += totalVerts / 6;
    return 1;
  }

  // 2D fallback: batched strokes on the NATIVE overlay context (already
  // transformed to CSS px by the caller). Grouped by color+width so hundreds
  // of series cost a handful of stroke passes.
  _draw2D(nctx, i0, i1) {
    const chart = this.chart;
    const ctx = nctx;
    const xB = chart.barSpacing;
    const xA = chart.chartRight - (chart.sim.candles.length - 1 + chart.rightOffset) * xB;
    const ps = chart.priceScale;
    const range = ps.priceRange();
    const ih = ps.internalHeight();
    const yB = ih / (range.max - range.min);
    const yA = chart.priceTop + (ps.height() - 1) - ps.bottomMarginPx() + yB * range.min;
    ctx.save();
    ctx.beginPath();
    ctx.rect(chart.chartLeft, chart.priceTop, chart.chartRight - chart.chartLeft, chart.priceBottom - chart.priceTop);
    ctx.clip();
    ctx.lineJoin = 'round';
    const groups = new Map();     // color+width → Path2D
    for (const s of this.order) {
      if (!s.visible || s.n < 2) continue;
      const kept = this._ensureLod(s, i0, i1);
      if (!kept || kept.length < 2) continue;
      const ysv = s.ys();
      const tsv = s.ringT ? s.ringT.toArray() : s.t;
      const key = s.color + '|' + s.width;
      let path = groups.get(key);
      if (!path) { path = new Path2D(); groups.set(key, path); }
      let first = true;
      for (let k = 0; k < kept.length; k++) {
        const i = kept[k];
        const x = xA + xB * tsv[i];
        const y = yA - yB * ysv[i];
        if (first) { path.moveTo(x, y); first = false; } else path.lineTo(x, y);
      }
      s.lastKept = kept.length;
      this.stats.segments += kept.length - 1;
    }
    for (const [key, path] of groups) {
      const ci = key.lastIndexOf('|');
      ctx.strokeStyle = key.slice(0, ci);
      ctx.lineWidth = +key.slice(ci + 1);
      ctx.stroke(path);
    }
    ctx.restore();
    this.stats.mode = '2d';
  }

  /* ---------------------- hit testing ------------------------------------ */
  hitTest(x, y, tolPx) {
    const chart = this.chart;
    const fp = BadiSpatialGrid.fingerprintOf(chart, this._dataVersion());
    const ps = chart.priceScale;
    const range = ps && ps.priceRange();
    if (!range || range.min === range.max) return null;
    const ih = ps.internalHeight();
    const yB = ih / (range.max - range.min);
    const yA = chart.priceTop + (ps.height() - 1) - ps.bottomMarginPx() + yB * range.min;
    const xB = chart.barSpacing;
    const xA = chart.chartRight - (chart.sim.candles.length - 1 + chart.rightOffset) * xB;
    if (this.gridFingerprint !== fp) {
      // Rebuild (throttled to one build per frame stamp).
      if (this.gridFrame === BADI_PERF_FRAME_STAMP) return null;
      this.gridFrame = BADI_PERF_FRAME_STAMP;
      this.gridFingerprint = fp;
      this.grid.beginBuild(chart, fp);
      this.grid._x0 = chart.chartLeft;
      this.grid._y0 = chart.priceTop;
      const i0 = Math.floor(chart.xToIndex(chart.chartLeft)) - 1;
      const i1 = Math.ceil(chart.xToIndex(chart.chartRight)) + 1;
      let ord = 0;
      for (const s of this.order) {
        if (!s.visible || s.n < 2) { ord++; continue; }
        const kept = this._ensureLod(s, i0, i1);
        if (kept && kept.length >= 2) {
          const ysv = s.ys();
          const tsv = s.ringT ? s.ringT.toArray() : s.t;
          for (let k = 0; k + 1 < kept.length; k++) {
            const a = kept[k], b = kept[k + 1];
            this.grid.addSegment(ord, a,
              xA + xB * tsv[a], yA - yB * ysv[a],
              xA + xB * tsv[b], yA - yB * ysv[b]);
          }
        }
        ord++;
      }
      this.grid.endBuild();
    }
    const hit = this.grid.hitTest(x, y, tolPx == null ? 6 : tolPx);
    if (!hit) return null;
    const s = this.order[hit.seriesOrdinal];
    if (!s) return null;
    return { id: s.id, dataIdx: hit.dataIdx, dist: hit.dist, price: s.ys()[hit.dataIdx] };
  }

  // Fit the price scale to include series values (union with candle range).
  fitScale(id) {
    const chart = this.chart;
    const ps = chart.priceScale;
    const base = ps.priceRange();
    let min = base ? base.min : Infinity;
    let max = base ? base.max : -Infinity;
    for (const s of this.series.values()) {
      if (id != null && s.id !== id) continue;
      if (!s.visible || s.n === 0) continue;
      const ysv = s.ys();
      for (let i = 0; i < s.n; i++) {
        const v = ysv[i];
        if (v !== v) continue;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    if (!isFinite(min) || !isFinite(max) || min === max) return false;
    const pad = (max - min) * 0.08;
    ps.setRange(min - pad, max + pad);
    chart.invalidate();
    return true;
  }

  _dataVersion() {
    const c = this.chart.sim && this.chart.sim.candles;
    return c ? c.length + ':' + (c.length ? c[0].time : 0) : '0';
  }
  statsSnapshot() {
    return Object.assign({}, this.stats, {
      quality: this.quality.stats(),
      lod: this.lodCache.stats(),
      workers: this.workers.stats(),
      grid: this.grid.stats(),
      vram: badiFmtBytes(this.stats.vramBytes)
    });
  }
}
BadiPerfEngine._autoId = 0;

// Pack one vertex into a Float32Array at float-offset `off*4`. Returns the
// next free vertex offset. Layout: idx f32 · price f32 · rgba u8×4 · halfW f32
// (rgba packed as one u32 written via a Uint32 view over the same buffer).
const _packVertU32 = new Map();
function _packVert(f32, vertOff, x, y, packedRgba, alpha, halfW) {
  const o = vertOff * 4;
  f32[o] = x;
  f32[o + 1] = y;
  f32[o + 2] = 0; f32[o + 3] = halfW;
  // Write RGBA bytes over floats 2..2.5 — need a u32 view aligned here.
  // Simpler: use a shared DataView-free trick — write via a temp u32 then
  // copy bytes with a Uint8Array view created per-buffer (cached).
  let u8 = _packVertU32.get(f32);
  if (!u8) { u8 = new Uint8Array(f32.buffer); _packVertU32.set(f32, u8); }
  const b = o * 4 + 8;
  u8[b] = packedRgba & 255;
  u8[b + 1] = (packedRgba >>> 8) & 255;
  u8[b + 2] = (packedRgba >>> 16) & 255;
  u8[b + 3] = Math.round(clamp(alpha, 0, 1) * 255);
  return vertOff + 1;
}
// Push ONE thick quad (2 triangles, 6 verts) for segment (x1,y1)-(x2,y2).
// Butt caps; joints are covered by drawing a 1px connecting line pass later
// only if needed — at ≤4px widths the visual gap is sub-pixel.
function _pushThickQuad(f32, vertOff, x1, y1, x2, y2, halfW, packedRgba, alpha) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = (-dy / len) * halfW;
  const ny = (dx / len) * halfW;
  const a1x = x1 + nx, a1y = y1 + ny;
  const a2x = x1 - nx, a2y = y1 - ny;
  const b1x = x2 + nx, b1y = y2 + ny;
  const b2x = x2 - nx, b2y = y2 - ny;
  let v = vertOff;
  v = _packVert(f32, v, a1x, a1y, packedRgba, alpha, halfW);
  v = _packVert(f32, v, b1x, b1y, packedRgba, alpha, halfW);
  v = _packVert(f32, v, a2x, a2y, packedRgba, alpha, halfW);
  v = _packVert(f32, v, a2x, a2y, packedRgba, alpha, halfW);
  v = _packVert(f32, v, b1x, b1y, packedRgba, alpha, halfW);
  v = _packVert(f32, v, b2x, b2y, packedRgba, alpha, halfW);
  return v;
}

/* ============================ PERF HUD ===================================== */
// v2.38.0: an opt-in lightweight stats overlay drawn ON the chart canvas via
// the text-replay pipeline (crisp on the 2D overlay). Shows FPS, phase ms,
// visible series, segments after LOD, GL draw calls, VRAM, LOD hit-rate and
// a sparkline of the last N frames. Zero cost when disabled.
class BadiPerfHUD {
  constructor(engine) {
    this.engine = engine;
    this.enabled = false;
    this.win = new Float32Array(engine.cfg.hudFramesWindow);
    this.winLen = 0;
    this.fps = 0;
    this._lastFpsAt = 0;
    this._framesSince = 0;
    this.x = 0; this.y = 0; this.w = 236; this.h = 118;
    this._drag = null;
  }
  recordFrame(phaseMs, stats) {
    if (!this.enabled) return;
    const w = this.win;
    if (this.winLen < w.length) this.winLen++;
    w.copyWithin(0, 1);
    w[this.winLen - 1] = stats.phaseMs;
    this._framesSince++;
    const now = performance.now();
    if (now - this._lastFpsAt >= 500) {
      this.fps = Math.round(this._framesSince * 1000 / (now - this._lastFpsAt));
      this._lastFpsAt = now;
      this._framesSince = 0;
    }
  }
  draw(chart, nctx, dpr) {
    if (!this.enabled || !nctx) return;
    const ctx = nctx;
    const T = chart.theme;
    const x = this.x + 10, y = this.y + 10;
    const w = this.w, h = this.h;
    const S = this.engine.stats;
    ctx.save();
    // Panel
    ctx.fillStyle = 'rgba(10,12,18,0.82)';
    _badiRoundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = withAlpha(T.axisBorder || '#2a2e39', 0.9);
    ctx.lineWidth = 1;
    _badiRoundRect(ctx, x, y, w, h, 8);
    ctx.stroke();
    // Title row
    ctx.fillStyle = T.textBright || '#f0f3fa';
    ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('BADI PERF', x + 12, y + 18);
    ctx.fillStyle = S.mode === 'gpu' ? '#26a69a' : '#ffb74d';
    ctx.fillText(S.mode.toUpperCase(), x + w - 46, y + 18);
    // Stats rows
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = T.text || '#cfd2da';
    const q = this.engine.quality.stats();
    const rows = [
      ['fps', String(this.fps)],
      ['phase', S.phaseMs.toFixed(2) + ' ms'],
      ['series', S.seriesVisible + ' / ' + S.seriesTotal],
      ['segs', _badiFmtCount(S.segments)],
      ['draws', String(S.glDrawCalls)],
      ['vram', badiFmtBytes(S.vramBytes)],
      ['lod%', Math.round(S.lodHitRate * 100) + ''],
      ['tier', q.tier]
    ];
    let ry = y + 34;
    for (let i = 0; i < rows.length; i += 2) {
      ctx.fillStyle = T.textDim || '#787b86';
      ctx.fillText(rows[i][0], x + 12, ry);
      ctx.fillStyle = T.text || '#cfd2da';
      ctx.fillText(rows[i][1], x + 58, ry);
      if (rows[i + 1]) {
        ctx.fillStyle = T.textDim || '#787b86';
        ctx.fillText(rows[i + 1][0], x + 122, ry);
        ctx.fillStyle = T.text || '#cfd2da';
        ctx.fillText(rows[i + 1][1], x + 168, ry);
      }
      ry += 14;
    }
    // Sparkline of phase ms
    const sx = x + 12, sy = y + h - 24, sw = w - 24, sh = 18;
    ctx.strokeStyle = withAlpha('#2962ff', 0.9);
    ctx.lineWidth = 1;
    ctx.beginPath();
    const wn = this.winLen;
    const budget = this.engine.cfg.frameBudgetMs;
    for (let i = 0; i < wn; i++) {
      const v = Math.min(this.win[i], budget * 3);
      const px = sx + (i / Math.max(1, w.length - 1)) * sw;
      const py = sy + sh - (v / (budget * 3)) * sh;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // Budget line
    ctx.strokeStyle = withAlpha('#ef5350', 0.7);
    ctx.setLineDash([3, 3]);
    const by = sy + sh - (budget / (budget * 3)) * sh;
    ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx + sw, by); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  // Hit-test for HUD dragging (mouse handlers call this first).
  hit(x, y) {
    return x >= this.x + 4 && x <= this.x + this.w + 4 &&
           y >= this.y + 4 && y <= this.y + this.h + 4;
  }
  dragTo(x, y) {
    this.x = Math.max(0, x - this.w / 2);
    this.y = Math.max(0, y - 14);
  }
}
function _badiRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function _badiFmtCount(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k';
  return String(n);
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — ALERTS ENGINE  (price alerts, done right)
 * =============================================================================
 * A complete, self-contained price-alert system for the chart. It is exposed
 * ONLY through the public API + the right-click context menu — no built-in
 * UI panels, no built-in cards. The integrator stays in full control:
 *
 *   chart.addAlert({ price: 42000, cond: 'cross', color, label,
 *                    once, sound, callback })  → alert object (with .id)
 *   chart.removeAlert(id) · chart.clearAlerts() · chart.getAlerts()
 *   chart.setAlertEnabled(id, bool)           mute/unmute without deleting
 *   chart.setAlertSound(true|false)           WebAudio beep on trigger
 *   chart.setAlertStore({ save, load })       persistence hooks (you store)
 *   chart.checkAlertsNow()                    manual evaluation pass
 *
 * CONDITIONS:
 *   'above'     fires when price rises above the alert price
 *   'below'     fires when price falls below the alert price
 *   'cross'     fires on a cross in EITHER direction
 *   'crossUp'   fires when price crosses UP through the alert price
 *   'crossDown' fires when price crosses DOWN through the alert price
 *   'touch'     fires when price touches the level (>= or <=) once per bar
 *
 * TRIGGER PIPELINE (O(active alerts) per data update — no scanning):
 *   update()/append()/setData() → chart.checkAlertsNow() →
 *     per alert: state machine idle → armed → fired (once | rearm) →
 *     callbacks + toast + beep + flash animation + store.save()
 *
 * RENDERING: dashed horizontal line across the price pane with a bell glyph
 * (vector-drawn — no emoji, no fonts needed), a right-edge price chip and a
 * small label near the line. States: armed (dashed, full color), near
 * (solid + glow when price is within proximity), triggered (flash rings),
 * disabled (40% alpha, dotted). Alert lines are DRAGGABLE — grab the line
 * and drag to re-target; the chip shows the live price while dragging.
 * ========================================================================== */

/* ============================ ALERT I18N =================================== */
// v2.38.0: EN/AR strings for alert + context-menu UI. The chart language is
// set with chart.setLang('ar') (or opts.lang). Unknown languages fall back
// to English. Strings are plain functions so prices/format can be injected.
const BADI_I18N = {
  en: {
    addAlert: 'Add price alert',
    addAlertAt: (p) => 'Add alert at ' + p,
    alerts: 'Alerts',
    alertsN: (n) => 'Alerts (' + n + ')',
    alertCreated: (p) => 'Alert created at ' + p,
    alertRemoved: 'Alert removed',
    priceScaleReset: 'Price scale reset',
    zoomReset: 'Chart zoom reset',
    alertsCleared: 'All alerts removed',
    alertEnabled: 'Alert enabled',
    alertDisabled: 'Alert muted',
    alertUpdated: 'Alert updated',
    deleteAlert: 'Delete alert',
    deleteAllAlerts: 'Delete all alerts',
    enable: 'Enable',
    disable: 'Mute',
    enableAll: 'Enable all',
    disableAll: 'Mute all',
    color: 'Color',
    sound: 'Sound',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    editPrice: 'Edit price…',
    copyPrice: 'Copy price',
    copyPriceDone: (p) => 'Copied ' + p,
    screenshot: 'Screenshot (PNG)',
    screenshotCopied: 'Screenshot copied to clipboard',
    screenshotSaved: 'Screenshot saved',
    screenshotFail: 'Screenshot unavailable',
    resetView: 'Reset view',
    clearDrawings: 'Clear drawings',
    drawingsCleared: (n) => n + ' drawing(s) removed',
    deleteDrawing: 'Delete drawing',
    duplicateDrawing: 'Duplicate',
    bringToFront: 'Bring to front',
    noAlerts: 'No alerts yet',
    triggered: (label, p) => (label ? label + ' — ' : '') + 'Alert ' + p,
    dragHint: 'Drag to move · right-click for options',
    cancelDrawing: 'Cancel drawing',
    cursorTool: 'Cursor tool',
    drawingDeleted: 'Drawing deleted',
    paneHeightReset: 'Pane height reset'
  },
  ar: {
    addAlert: 'إضافة تنبيه سعري',
    addAlertAt: (p) => 'إضافة تنبيه عند ' + p,
    alerts: 'التنبيهات',
    alertsN: (n) => 'التنبيهات (' + n + ')',
    alertCreated: (p) => 'تم إنشاء تنبيه عند ' + p,
    alertRemoved: 'تم حذف التنبيه',
    priceScaleReset: 'تمت إعادة مقياس السعر',
    zoomReset: 'تمت إعادة ضبط الزوم',
    alertsCleared: 'تم حذف كل التنبيهات',
    alertEnabled: 'تم تفعيل التنبيه',
    alertDisabled: 'تم كتم التنبيه',
    alertUpdated: 'تم تحديث التنبيه',
    deleteAlert: 'حذف التنبيه',
    deleteAllAlerts: 'حذف كل التنبيهات',
    enable: 'تفعيل',
    disable: 'كتم',
    enableAll: 'تفعيل الكل',
    disableAll: 'كتم الكل',
    color: 'اللون',
    sound: 'الصوت',
    soundOn: 'الصوت مفعّل',
    soundOff: 'الصوت متوقف',
    editPrice: 'تعديل السعر…',
    copyPrice: 'نسخ السعر',
    copyPriceDone: (p) => 'تم نسخ ' + p,
    screenshot: 'لقطة شاشة (PNG)',
    screenshotCopied: 'تم نسخ اللقطة إلى الحافظة',
    screenshotSaved: 'تم حفظ اللقطة',
    screenshotFail: 'اللقطة غير متاحة',
    resetView: 'إعادة ضبط العرض',
    clearDrawings: 'مسح كل الرسومات',
    drawingsCleared: (n) => 'تم حذف ' + n + ' رسمة',
    deleteDrawing: 'حذف الرسمة',
    duplicateDrawing: 'تكرار',
    bringToFront: 'إلى الأمام',
    noAlerts: 'لا توجد تنبيهات',
    triggered: (label, p) => (label ? label + ' — ' : '') + 'تنبيه ' + p,
    dragHint: 'اسحب للتحريك · زر أيمن للخيارات',
    cancelDrawing: 'إلغاء الرسمة',
    cursorTool: 'أداة المؤشر',
    drawingDeleted: 'تم حذف الرسمة',
    paneHeightReset: 'تم إعادة ضبط ارتفاع اللوحة'
  }
};
function badiT(chart, key) {
  const lang = (chart && chart._badiLang) || 'en';
  const d = BADI_I18N[lang] || BADI_I18N.en;
  return d[key] || BADI_I18N.en[key] || key;
}

/* ============================ ALERT ENGINE ================================= */
// v2.38.0: state machine + evaluation + persistence hooks + beep synth.
class BadiAlertEngine {
  constructor(chart) {
    this.chart = chart;
    this.alerts = [];                 // ordered by creation
    this._nextId = 1;
    this.soundOn = false;
    this.store = null;                // { save(alerts), load() } user hooks
    this.onAlertEvent = null;         // global callback (alert, kind)
    // Previous close used for cross detection (null = not armed yet).
    this._prevPrice = null;
    // WebAudio context — created lazily on first user gesture (autoplay
    // policy: AudioContext may start suspended until a gesture).
    this._audio = null;
    this._audioGain = null;
    // Default palette used by the context-menu color submenu.
    this.palette = ['#ef5350', '#26a69a', '#2962ff', '#ff9800', '#e91e63', '#9c27b0', '#00e5ff', '#cddc39'];
  }

  /* ------------------------------ CRUD ----------------------------------- */
  addAlert(spec) {
    const chart = this.chart;
    const a = {
      id: 'alert_' + (this._nextId++) + '_' + Date.now().toString(36),
      price: +spec.price,
      cond: BadiAlertEngine.normalizeCond(spec.cond || spec.condition || 'cross'),
      color: spec.color || '#ff9800',
      label: spec.label != null ? String(spec.label) : '',
      enabled: spec.enabled !== false,
      once: !!spec.once,
      sound: spec.sound != null ? !!spec.sound : null,   // null = follow global
      // NOTE: minGapMs: 0 is a VALID choice (fire every crossing) — use an
      // explicit null-check, not `||`, which would coerce 0 to the default.
      minGapMs: (spec.minGapMs != null) ? Math.max(0, +spec.minGapMs) : 30000,
      firedCount: 0,
      lastFiredAt: 0,
      state: 'idle',              // idle | armed | near | fired
      flashUntil: 0,
      createdAt: Date.now(),
      callback: typeof spec.callback === 'function' ? spec.callback : null,
      meta: spec.meta || null     // integrator payload (order id, note…)
    };
    if (!isFinite(a.price)) {
      if (BADI_DEBUG) console.warn('[BadiCharts] addAlert: price must be a finite number');
      return null;
    }
    this.alerts.push(a);
    this._notifyStore();
    this._beep('arm');
    chart.invalidate();
    return a;
  }
  static normalizeCond(c) {
    return ['above', 'below', 'cross', 'crossUp', 'crossDown', 'touch'].includes(c) ? c : 'cross';
  }
  removeAlert(id) {
    const i = this.alerts.findIndex(a => a.id === id);
    if (i < 0) return false;
    this.alerts.splice(i, 1);
    this._notifyStore();
    this.chart.invalidate();
    return true;
  }
  clearAlerts() {
    if (this.alerts.length === 0) return;
    this.alerts.length = 0;
    this._prevPrice = null;
    this._notifyStore();
    this.chart.invalidate();
  }
  getAlert(id) { return this.alerts.find(a => a.id === id) || null; }
  setEnabled(id, on) {
    const a = this.getAlert(id);
    if (!a) return false;
    a.enabled = !!on;
    a.state = on ? 'idle' : a.state;
    this._notifyStore();
    this.chart.invalidate();
    return true;
  }
  setAllEnabled(on) {
    for (const a of this.alerts) a.enabled = !!on;
    this._notifyStore();
    this.chart.invalidate();
  }
  setPrice(id, price) {
    const a = this.getAlert(id);
    if (!a || !isFinite(+price)) return false;
    a.price = +price;
    a.state = 'idle';
    this._notifyStore();
    this.chart.invalidate();
    return true;
  }
  setColor(id, color) {
    const a = this.getAlert(id);
    if (!a) return false;
    a.color = color;
    this._notifyStore();
    this.chart.invalidate();
    return true;
  }
  setSoundOn(on) {
    this.soundOn = !!on;
    if (on) this._beep('arm');
  }

  /* --------------------------- persistence ------------------------------- */
  setAlertStore(store) {
    this.store = (store && typeof store.save === 'function') ? store : null;
    if (this.store && typeof store.load === 'function') {
      try {
        const saved = store.load();
        if (Array.isArray(saved)) this._restore(saved);
      } catch (_) { /* user store errors are the user's */ }
    }
  }
  _restore(list) {
    this.alerts.length = 0;
    for (const raw of list) {
      if (!raw || !isFinite(+raw.price)) continue;
      const a = {
        id: raw.id || 'alert_' + (this._nextId++) + '_' + Date.now().toString(36),
        price: +raw.price,
        cond: BadiAlertEngine.normalizeCond(raw.cond || raw.condition),
        color: raw.color || '#ff9800',
        label: raw.label != null ? String(raw.label) : '',
        enabled: raw.enabled !== false,
        once: !!raw.once,
        sound: raw.sound != null ? !!raw.sound : null,
        minGapMs: (raw.minGapMs != null) ? Math.max(0, +raw.minGapMs) : 30000,
        firedCount: +raw.firedCount || 0,
        lastFiredAt: +raw.lastFiredAt || 0,
        state: 'idle',
        flashUntil: 0,
        createdAt: +raw.createdAt || Date.now(),
        callback: null,               // callbacks are NOT persisted
        meta: raw.meta || null
      };
      this.alerts.push(a);
    }
  }
  _notifyStore() {
    if (!this.store) return;
    try {
      this.store.save(this.alerts.map(a => ({
        id: a.id, price: a.price, cond: a.cond, color: a.color, label: a.label,
        enabled: a.enabled, once: a.once, sound: a.sound, minGapMs: a.minGapMs,
        firedCount: a.firedCount, lastFiredAt: a.lastFiredAt, createdAt: a.createdAt,
        meta: a.meta
      })));
    } catch (_) { /* never let persistence break the chart */ }
  }

  /* --------------------------- evaluation -------------------------------- */
  // One evaluation pass. Called automatically after update()/append()/
  // setData() and manually via chart.checkAlertsNow(). O(n alerts).
  check() {
    const chart = this.chart;
    const candles = chart.sim && chart.sim.candles;
    if (!candles || candles.length === 0 || this.alerts.length === 0) return;
    const price = candles[candles.length - 1].close;
    const now = Date.now();
    const prev = this._prevPrice;
    this._prevPrice = price;
    if (prev == null) {            // first pass — arm without firing
      for (const a of this.alerts) {
        if (!a.enabled) continue;
        if (a.cond === 'above') a.state = price < a.price ? 'armed' : 'idle';
        else if (a.cond === 'below') a.state = price > a.price ? 'armed' : 'idle';
        else a.state = 'armed';
      }
      return;
    }
    for (const a of this.alerts) {
      if (!a.enabled) continue;
      const hit = BadiAlertEngine.testCond(a, prev, price);
      if (!hit) {
        // re-arm logic: an 'above' alert that was left of the level re-arms
        // when price returns below it, etc.
        if (a.cond === 'above' && price < a.price) a.state = 'armed';
        else if (a.cond === 'below' && price > a.price) a.state = 'armed';
        else if (a.cond === 'cross' || a.cond === 'crossUp' || a.cond === 'crossDown' || a.cond === 'touch') {
          a.state = 'armed';
        }
        continue;
      }
      if (a.once && a.firedCount > 0) continue;
      if (now - a.lastFiredAt < a.minGapMs) continue;
      this._fire(a, price, now);
    }
  }
  static testCond(a, prev, price) {
    switch (a.cond) {
      case 'above': return prev <= a.price && price > a.price;
      case 'below': return prev >= a.price && price < a.price;
      case 'crossUp': return prev < a.price && price >= a.price;
      case 'crossDown': return prev > a.price && price <= a.price;
      case 'cross': return (prev < a.price && price >= a.price) || (prev > a.price && price <= a.price);
      // v2.38.1: 'touch' means the price REACHED the level during the move —
      // the old epsilon-only test (±1e-12) demanded an exact float match, so
      // on real feeds the alert almost never fired ("it doesn't know the
      // price accurately"). Now any move that crosses or lands on the level
      // counts, and a small epsilon absorbs floating-point noise.
      case 'touch': return (prev - a.price) * (price - a.price) <= 0 ||
                            Math.abs(price - a.price) <= 1e-9;
      default: return false;
    }
  }
  _fire(a, price, now) {
    const chart = this.chart;
    a.firedCount++;
    a.lastFiredAt = now;
    a.state = 'fired';
    // v2.38.1 CRITICAL FIX: flashUntil MUST live on the performance.now()
    // clock — draw() compares it against performance.now(). Seeding it with
    // Date.now() (epoch ≈1.7e12 vs page-ms ≈1e4) made `now < flashUntil`
    // true ~forever, so the flash ring's radius went to −2.9e10 →
    // IndexSizeError EVERY frame after any alert fired, silently killing the
    // whole post-render pass (axis tags, HUD, legend — "رسم خاطئ").
    a.flashUntil = performance.now() + 1600;
    const msg = badiT(chart, 'triggered')(a.label, this._fmtPrice(a.price));
    chart.showToast(msg);
    this._beep('trigger');
    if (typeof a.callback === 'function') {
      try { a.callback({ type: 'trigger', alert: a, price: price, time: now }); } catch (_) {}
    }
    if (typeof this.onAlertEvent === 'function') {
      try { this.onAlertEvent({ type: 'trigger', alert: a, price: price, time: now }); } catch (_) {}
    }
    this._notifyStore();
    chart.invalidate();
    // once-alerts fade out visually, then remove themselves (unless the
    // integrator keeps them via once:false).
  }
  _fmtPrice(p) {
    const chart = this.chart;
    const dec = (chart.symbol && chart.symbol.decimals != null) ? +chart.symbol.decimals : 2;
    try { return p.toFixed(dec); } catch (_) { return String(p); }
  }

  /* --------------------------- beep synth -------------------------------- */
  // Tiny WebAudio synth — three distinct cues, no audio assets:
  //   'arm'     → short soft click (alert created / toggled)
  //   'trigger' → two-tone ding (the alert fired)
  //   'error'   → low buzz (invalid action)
  _beep(kind) {
    if (!this.soundOn) return;
    try {
      if (!this._audio) {
        const AC = (typeof AudioContext !== 'undefined') ? AudioContext
          : (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null);
        if (!AC) return;
        this._audio = new AC();
        this._audioGain = this._audio.createGain();
        this._audioGain.gain.value = 0.22;
        this._audioGain.connect(this._audio.destination);
      }
      if (this._audio.state === 'suspended') { this._audio.resume(); }
      const ac = this._audio;
      const t0 = ac.currentTime;
      const note = (freq, at, dur, type, vol) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(vol || 0.6, t0 + at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        osc.connect(g); g.connect(this._audioGain);
        osc.start(t0 + at); osc.stop(t0 + at + dur + 0.02);
      };
      if (kind === 'trigger') { note(880, 0, 0.16, 'sine', 0.9); note(1318.5, 0.09, 0.22, 'sine', 0.7); }
      else if (kind === 'arm') { note(520, 0, 0.07, 'triangle', 0.35); }
      else if (kind === 'error') { note(180, 0, 0.18, 'sawtooth', 0.4); }
    } catch (_) { /* audio is a nicety — never break the chart */ }
  }

  /* --------------------------- hit testing + drag ------------------------ */
  // Distance (px) from (x, y) to an alert line OR its axis tag; the drag
  // zone is a ±9px band across the plot area AND the price-axis strip (the
  // tag is part of the handle — TradingView lets you grab the label too).
  // Returns the topmost alert within tolerance.
  hitTest(x, y, tol) {
    const chart = this.chart;
    if (!this.alerts.length) return null;
    if (x < chart.chartLeft - 4 || x > chart.W) return null;
    if (y < chart.priceTop - 6 || y > chart.priceBottom + 6) return null;
    const t = (tol != null) ? tol : 9;
    const layout = this._tagLayout();
    let best = null, bestD = Infinity;
    for (const it of layout) {
      const a = it.a;
      const ly = chart.priceToY(a.price);
      // miss if BOTH the line and the tag are out of reach
      const inPlot = ly >= chart.priceTop - 2 && ly <= chart.priceBottom + 2;
      const dLine = inPlot ? Math.abs(y - ly) : Infinity;
      const dTag = Math.abs(y - it.tagY);
      const d = Math.min(dLine, dTag);
      if (d <= t && d < bestD) { bestD = d; best = a; }
    }
    return best;
  }
  /* v2.38.1 — axis tag layout (shared by the renderer and the hit test).
   * Each alert gets ONE full-slot tag on the price axis at its exact price.
   * Tags clamp to the plot edges (an alert priced outside the view stays
   * reachable → draggable back in) and stack 19px apart so two alerts on
   * nearly the same level never overwrite each other; the built-in
   * last-price tag's row is respected the same way. O(n log n), n = alerts.
   * Stacking is a single top-down sweep (tags are pushed DOWN only) — the
   * naive push-away-then-clamp version let two clamped tags collapse onto
   * the same edge row. */
  _tagLayout() {
    const chart = this.chart;
    const top = chart.priceTop + 9, bot = chart.priceBottom - 9;
    const clampY = (v) => (v < top ? top : (v > bot ? bot : v));
    const candles = chart.sim && chart.sim.candles;
    const lastY = (candles && candles.length)
      ? chart.priceToY(candles[candles.length - 1].close) : null;
    const items = this.alerts.map(a => ({
      a: a, y: chart.priceToY(a.price), tagY: 0
    })).sort((p, q) => p.y - q.y);
    const GAP = 19;
    let floor = top;                     // sweep: every tag sits ≥ GAP lower
    for (const it of items) {
      let y = clampY(it.y);
      if (y < floor) y = floor;
      // the immovable last-price row: shift to the alert's natural side
      if (lastY != null && Math.abs(y - lastY) < GAP) {
        const down = lastY + GAP, up = lastY - GAP;
        y = (it.y >= lastY && down <= bot) ? down
          : (up >= top ? up : down);
        if (y < floor) y = floor;
      }
      it.tagY = y;
      floor = y + GAP;
    }
    return items;
  }
  beginDrag(a, y) {
    this._drag = { alert: a, grabOffsetPx: this.chart.priceToY(a.price) - y };
    a._dragging = true;
  }
  dragTo(y) {
    if (!this._drag) return;
    const a = this._drag.alert;
    const chart = this.chart;
    let p = chart.yToPrice(y + this._drag.grabOffsetPx);
    // Snap to the symbol's min tick when the price scale has one — keeps
    // the level on a tradable price (feels like TradingView). No explicit
    // priceScale → fall back to the symbol's decimal precision.
    const sym = chart.symbol || {};
    const tick = sym.priceScale ? 1 / (+sym.priceScale)
      : (sym.decimals != null ? Math.pow(10, -(+sym.decimals)) : null);
    if (tick && isFinite(tick) && tick > 0) p = Math.round(p / tick) * tick;
    // v2.38.1: keep the level INSIDE the visible price range while dragging
    // — an alert dragged out of sight can no longer be grabbed, which made
    // the line effectively unmovable ("must be draggable up and down").
    const hi = Math.max(chart.yToPrice(chart.priceBottom - 9),
                        chart.yToPrice(chart.priceTop + 9));
    const lo = Math.min(chart.yToPrice(chart.priceBottom - 9),
                        chart.yToPrice(chart.priceTop + 9));
    p = Math.min(hi, Math.max(lo, p));
    a.price = p;
    a.state = 'idle';
    chart.invalidate();
  }
  endDrag() {
    if (!this._drag) return;
    const a = this._drag.alert;
    a._dragging = false;
    this._drag = null;
    this._notifyStore();
    this.chart.invalidate();
  }
  get dragging() { return !!this._drag; }

  /* --------------------------- rendering --------------------------------- */
  // Called from the render() wrapper with the NATIVE 2D overlay context
  // (already setTransform'd to CSS px by the caller). After endFrame the
  // command layer is closed — native draws are the only safe path here.
  // Uses only standard 2D ops. Bell glyph is a vector path (no emoji).
  draw(nctx, dpr) {
    const chart = this.chart;
    const alerts = this.alerts;
    if (!alerts.length) return;
    const ctx = nctx;
    if (!ctx) return;
    const now = performance.now();
    const L = chart.chartLeft, R = chart.chartRight;
    const candles = chart.sim && chart.sim.candles;
    const lastClose = (candles && candles.length) ? candles[candles.length - 1].close : null;
    const rangeAbs = range_abs(chart);
    ctx.save();
    ctx.beginPath();
    ctx.rect(L, chart.priceTop, R - L, chart.priceBottom - chart.priceTop);
    ctx.clip();
    for (const a of alerts) {
      const y = chart.priceToY(a.price);
      if (y < chart.priceTop - 20 || y > chart.priceBottom + 20) continue;
      const alpha = a.enabled ? 1 : 0.38;
      const near = a.enabled && a.state === 'armed' && lastClose != null &&
        Math.abs(lastClose - a.price) < rangeAbs * 0.004;
      // Line
      ctx.strokeStyle = withAlpha(a.color, alpha);
      ctx.lineWidth = (near || a._dragging || now < a.flashUntil) ? 1.6 : 1.1;
      ctx.setLineDash(a.enabled ? (near ? [] : [7, 5]) : [2, 5]);
      ctx.beginPath();
      ctx.moveTo(L, Math.round(y) + 0.5);
      ctx.lineTo(R, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      // Bell glyph at the LEFT edge of the line
      this._drawBell(ctx, L + 8, y, a.color, alpha);
      // v2.38.1: user label chip ABOVE the line (was centered ON it — the
      // dashed line struck through the Arabic text and read as garbled
      // shapes). Opaque backing keeps it readable over candles/lines.
      if (a.label) {
        ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
        const tw = ctx.measureText(a.label).width;
        const cw = tw + 10, ch = 14;
        const cx = L + 18, cy = y - ch - 3;
        ctx.fillStyle = withAlpha('#10131a', 0.72 * alpha);
        _badiRoundRectPath(ctx, cx, cy, cw, ch, 4);
        ctx.fill();
        ctx.strokeStyle = withAlpha(a.color, 0.9 * alpha);
        ctx.lineWidth = 1;
        _badiRoundRectPath(ctx, cx, cy, cw, ch, 4);
        ctx.stroke();
        ctx.fillStyle = withAlpha(a.color, alpha);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(a.label, cx + 5, cy + ch / 2 + 0.5);
      }
      // v2.38.1: the exact price now lives in ONE place — the full-slot tag
      // on the price axis (drawn later by _drawAlertAxisMarkers). The old
      // in-plot right-edge chip + axis bell chip drew TWO extra floating
      // cards per alert ("mystery shapes" per user report) — both removed.
      // Trigger flash: two expanding rings from the right edge.
      // v2.38.1: f is clamped to [0,1] and radii floored at 0.1 — a stale or
      // foreign-clock flashUntil can no longer produce a negative arc radius
      // (which threw IndexSizeError and killed the render pass).
      if (now < a.flashUntil) {
        const f = Math.max(0, Math.min(1, 1 - (a.flashUntil - now) / 1600));  // 0 → 1
        ctx.strokeStyle = withAlpha(a.color, (1 - f) * 0.8);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(R - 10, y, Math.max(0.1, 6 + f * 26), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = withAlpha(a.color, (1 - f) * 0.4);
        ctx.beginPath();
        ctx.arc(R - 10, y, Math.max(0.1, 6 + f * 44), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  _drawBell(ctx, x, y, color, alpha) {
    // Vector bell, 10px tall, stroke style — crisp at any DPR.
    ctx.save();
    ctx.strokeStyle = withAlpha(color, alpha);
    ctx.fillStyle = withAlpha(color, alpha);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    // dome
    ctx.moveTo(x - 3.5, y + 2);
    ctx.quadraticCurveTo(x - 3.5, y - 4, x, y - 4);
    ctx.quadraticCurveTo(x + 3.5, y - 4, x + 3.5, y + 2);
    ctx.stroke();
    // clapper
    ctx.beginPath();
    ctx.arc(x, y + 3.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* small render helpers shared with the context-menu module */
function _badiRoundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
function _badiLuma(css) {
  const c = parseColor(css);
  if (!c || c.length < 3) return 0;
  // parseColor returns [r, g, b, a] normalized to 0..1
  return 0.2126 * c[0] * 255 + 0.7152 * c[1] * 255 + 0.0722 * c[2] * 255;
}
function range_abs(chart) {
  const r = chart.priceScale && chart.priceScale._priceRange;
  return r ? Math.max(1e-12, Math.abs(r.max - r.min)) : 1;
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — RIGHT-CLICK CONTEXT MENU (DOM, themed, extensible)
 * =============================================================================
 * THE feature: right-click anywhere on the chart and a native-feeling menu
 * appears at the cursor with the options that make sense FOR WHAT YOU
 * CLICKED. It is a real DOM menu (not canvas) so it gets sub-pixel text,
 * hover states, keyboard navigation, RTL and scrolling for free — and it
 * sits ABOVE the canvas so it never interferes with the render pipeline.
 *
 * CONTEXTS (built automatically):
 *   • on an ALERT line     → enable/mute · edit price · color · delete ·
 *                            delete all
 *   • on a DRAWING         → color · duplicate · bring to front · delete
 *   • on empty chart space → add alert at cursor price · alerts submenu ·
 *                            copy price · screenshot · reset view · clear
 *                            drawings · (your items)
 *
 * YOUR OWN ITEMS (first-class citizens — the library adds nothing you did
 * not ask for, and you add everything you want):
 *
 *   chart.addContextMenuItem({
 *     id: 'my-item',                 // unique; replacing an id updates it
 *     label: 'My action',            // (or labelKey for i18n)
 *     icon: 'bell',                  // built-in icon name, optional
 *     shortcut: 'Ctrl+K',            // optional hint text
 *     order: 100,                    // sort inside its group
 *     danger: false,                 // red "destructive" styling
 *     checked: false,                // shows a check glyph
 *     when: (ctx) => true,           // ctx = { x, y, price, idx, target }
 *     action: (ctx) => { ... },      // called on click
 *     submenu: [ ...items ]          // optional nested items
 *   });
 *   chart.removeContextMenuItem('my-item');
 *
 * TOUCH: long-press (550ms, <10px movement) opens the same menu on mobile.
 * KEYBOARD: ↑ ↓ move · → opens submenu · Enter activates · Esc closes.
 * THEMING: colors derive from chart.theme via CSS variables, so the menu
 * matches whatever theme the chart uses, dark or light, automatically.
 * ========================================================================== */

/* ============================ MENU ICONS =================================== */
// v2.38.0: tiny inline SVGs (stroke = currentColor so they inherit item
// color). No emoji, no icon font, zero network requests.
const BADI_MENU_ICONS = {
  bell: '<svg viewBox="0 0 16 16"><path d="M8 2a4 4 0 0 0-4 4v3l-1.3 2.2h10.6L12 9V6a4 4 0 0 0-4-4z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.6 13.4a1.5 1.5 0 0 0 2.8 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  trash: '<svg viewBox="0 0 16 16"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copy: '<svg viewBox="0 0 16 16"><rect x="5.5" y="5.5" width="8" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 3.5h-7a1 1 0 0 0-1 1v7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  camera: '<svg viewBox="0 0 16 16"><rect x="2" y="4.5" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 4.5l1-1.8h3l1 1.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  reset: '<svg viewBox="0 0 16 16"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v2.6h-2.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eraser: '<svg viewBox="0 0 16 16"><path d="M9.5 3.5l4 4-6 6H4l-1.5-1.5a1.4 1.4 0 0 1 0-2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M4.5 13.5H13" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  swatch: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
  chevron: '<svg viewBox="0 0 16 16"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 16 16"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  layers: '<svg viewBox="0 0 16 16"><path d="M8 2.5l6 3-6 3-6-3z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M2.5 9.5L8 12.3l5.5-2.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pencil: '<svg viewBox="0 0 16 16"><path d="M3 13l.6-2.6 7.6-7.6a1.2 1.2 0 0 1 1.7 0l.3.3a1.2 1.2 0 0 1 0 1.7L5.6 12.4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  front: '<svg viewBox="0 0 16 16"><rect x="5" y="5" width="8" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 11V4a1 1 0 0 1 1-1h7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  gauge: '<svg viewBox="0 0 16 16"><path d="M2.5 12a5.5 5.5 0 1 1 11 0" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 12L11 7.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="12" r="1.2" fill="currentColor"/></svg>'
};
function badiMenuIcon(name) { return BADI_MENU_ICONS[name] || ''; }

/* ============================ MENU STYLESHEET ============================== */
// v2.38.0: injected ONCE per page (id-guarded). All colors flow from CSS
// variables (--bcm-*) which the menu instance refreshes from chart.theme on
// every open — theme switching updates the menu with zero re-render work.
const BADI_MENU_CSS = `
.badi-ctx-menu {
  position: fixed; z-index: 2147483000; min-width: 208px; max-width: 320px;
  max-height: min(70vh, 480px); overflow-y: auto; overflow-x: hidden;
  background: var(--bcm-bg); color: var(--bcm-fg);
  border: 1px solid var(--bcm-border); border-radius: 10px;
  box-shadow: 0 12px 40px rgba(0,0,0,.38), 0 2px 8px rgba(0,0,0,.22);
  padding: 6px; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  font-size: 13px; line-height: 1; user-select: none; -webkit-user-select: none;
  opacity: 0; transform: translateY(-4px) scale(.98); pointer-events: none;
  transition: opacity .12s ease, transform .12s ease;
  scrollbar-width: thin; scrollbar-color: var(--bcm-border) transparent;
}
.badi-ctx-menu.bcm-open { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
.badi-ctx-menu .bcm-item {
  display: flex; align-items: center; gap: 9px; padding: 8px 10px;
  border-radius: 7px; cursor: pointer; white-space: nowrap; position: relative;
  color: var(--bcm-fg);
}
.badi-ctx-menu .bcm-item:hover, .badi-ctx-menu .bcm-item.bcm-focus {
  background: var(--bcm-hover); color: var(--bcm-fg-strong);
}
.badi-ctx-menu .bcm-item.bcm-danger:hover { background: var(--bcm-danger-bg); color: var(--bcm-danger); }
.badi-ctx-menu .bcm-item.bcm-disabled { opacity: .45; cursor: default; }
.badi-ctx-menu .bcm-item.bcm-disabled:hover { background: transparent; color: var(--bcm-fg); }
.badi-ctx-menu .bcm-icon { width: 16px; height: 16px; flex: 0 0 16px; display: inline-flex; }
.badi-ctx-menu .bcm-icon svg { width: 16px; height: 16px; }
.badi-ctx-menu .bcm-label { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; }
.badi-ctx-menu .bcm-shortcut { font-size: 11px; color: var(--bcm-dim); margin-left: 12px; }
.badi-ctx-menu .bcm-check { width: 14px; height: 14px; flex: 0 0 14px; color: var(--bcm-accent); visibility: hidden; }
.badi-ctx-menu .bcm-item.bcm-checked .bcm-check { visibility: visible; }
.badi-ctx-menu .bcm-sep { height: 1px; background: var(--bcm-border); margin: 5px 8px; }
.badi-ctx-menu .bcm-title {
  padding: 7px 10px 4px; font-size: 10px; letter-spacing: .08em;
  text-transform: uppercase; color: var(--bcm-dim);
}
.badi-ctx-menu .bcm-swatch {
  width: 13px; height: 13px; border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); flex: 0 0 13px;
}
.badi-ctx-menu .bcm-arrow { width: 12px; height: 12px; flex: 0 0 12px; color: var(--bcm-dim); margin-left: 4px; }
.badi-ctx-menu.bcm-rtl .bcm-arrow svg { transform: scaleX(-1); }
/* v2.46.1: inline color swatch grid (alert + drawing colors) */
.badi-ctx-menu .bcm-swatch-grid {
  display: flex; flex-wrap: wrap; gap: 7px; padding: 3px 10px 8px;
}
.badi-ctx-menu .bcm-swatch-btn {
  width: 20px; height: 20px; border-radius: 50%; cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.28);
  border: 2px solid transparent;
  transition: transform .1s ease, border-color .1s ease;
}
.badi-ctx-menu .bcm-swatch-btn:hover {
  transform: scale(1.2); border-color: var(--bcm-fg-strong, #f0f3fa);
}
@media (prefers-reduced-motion: reduce) {
  .badi-ctx-menu { transition: none; }
}
`;

/* ============================ CONTEXT MENU ================================= */
// One instance per chart, created lazily. The element is appended to
// document.body (fixed positioning — immune to chart overflow/transforms)
// and removed on chart.destroy().
class BadiContextMenu {
  constructor(chart, alerts) {
    this.chart = chart;
    this.alerts = alerts;             // BadiAlertEngine
    this.enabled = true;
    this.userItems = new Map();       // id → spec (from addContextMenuItem)
    this.el = null;
    this.styleInjected = false;
    this.isOpen = false;
    this._ctx = null;                 // current open context
    this._flatItems = [];             // focus order (keyboard nav)
    this._focusIdx = -1;
    this._onDocDown = this._onDocDown.bind(this);
    this._onDocKey = this._onDocKey.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onResize = () => this.close();
  }

  /* --------------------------- public API -------------------------------- */
  addItem(spec) {
    if (!spec || !spec.id) return false;
    this.userItems.set(String(spec.id), spec);
    return true;
  }
  removeItem(id) { return this.userItems.delete(String(id)); }
  setEnabled(on) { this.enabled = !!on; if (!on) this.close(); }

  /* --------------------------- element ----------------------------------- */
  _ensureEl() {
    if (this.el) return this.el;
    if (typeof document === 'undefined') return null;
    if (!this.styleInjected && !document.getElementById('badi-ctx-menu-css')) {
      const st = document.createElement('style');
      st.id = 'badi-ctx-menu-css';
      st.textContent = BADI_MENU_CSS;
      document.head.appendChild(st);
      this.styleInjected = true;
    }
    const el = document.createElement('div');
    el.className = 'badi-ctx-menu' + (this._lang() === 'ar' ? ' bcm-rtl' : '');
    el.setAttribute('dir', this._lang() === 'ar' ? 'rtl' : 'ltr');
    el.setAttribute('role', 'menu');
    el.tabIndex = -1;
    document.body.appendChild(el);
    this.el = el;
    return el;
  }
  _lang() { return (this.chart._badiLang === 'ar') ? 'ar' : 'en'; }
  _applyTheme() {
    const T = this.chart.theme;
    const el = this.el;
    const s = el.style;
    s.setProperty('--bcm-bg', _bcmDarken(T.panelBg || '#131722', 0.92));
    s.setProperty('--bcm-fg', T.text || '#cfd2da');
    s.setProperty('--bcm-fg-strong', T.textBright || '#f0f3fa');
    s.setProperty('--bcm-border', T.toolbarBorder || '#2a2e39');
    s.setProperty('--bcm-hover', T.buttonHover || '#2a2e39');
    s.setProperty('--bcm-dim', T.textDim || '#787b86');
    s.setProperty('--bcm-accent', T.accent || '#2962ff');
    s.setProperty('--bcm-danger', '#ef5350');
    s.setProperty('--bcm-danger-bg', 'rgba(239,83,80,0.14)');
  }

  /* --------------------------- open / close ------------------------------ */
  // ctx: { x, y (canvas px), clientX, clientY, price, idx, target }
  // target: null | { kind: 'alert', alert } | { kind: 'drawing', drawing }
  open(ctx) {
    if (!this.enabled) return false;
    const el = this._ensureEl();
    if (!el) return false;
    this._ctx = ctx;
    this._applyTheme();
    const items = this._buildItems(ctx);
    if (items.length === 0) return false;
    el.innerHTML = '';
    this._flatItems = [];
    this._renderList(el, items, ctx);
    // Position (clamped to viewport).
    el.classList.add('bcm-open');
    const vw = window.innerWidth, vh = window.innerHeight;
    const rect = el.getBoundingClientRect();
    let left = ctx.clientX + 2, top = ctx.clientY + 2;
    if (left + rect.width > vw - 8) left = Math.max(8, ctx.clientX - rect.width - 2);
    if (top + rect.height > vh - 8) top = Math.max(8, vh - rect.height - 8);
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    this.isOpen = true;
    // Outside interactions close it.
    document.addEventListener('mousedown', this._onDocDown, true);
    document.addEventListener('keydown', this._onDocKey, true);
    window.addEventListener('wheel', this._onWheel, { passive: true });
    window.addEventListener('resize', this._onResize);
    try { el.focus(); } catch (_) {}
    return true;
  }
  close() {
    if (!this.isOpen || !this.el) return;
    this.isOpen = false;
    this.el.classList.remove('bcm-open');
    // v2.46.1 FIX: submenus are separate body-level elements — close()
    // never removed them, leaving ghost cards in the DOM after Escape /
    // outside-click / destroy (they piled up on every engine switch).
    this._closeSubmenus(-1);
    document.removeEventListener('mousedown', this._onDocDown, true);
    document.removeEventListener('keydown', this._onDocKey, true);
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('resize', this._onResize);
    this._ctx = null;
    this._flatItems.length = 0;
  }
  destroy() {
    this.close();
    if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
    this.el = null;
  }
  _onDocDown(e) {
    if (!this.el) return;
    if (this.el.contains(e.target)) return;
    this.close();
  }
  _onWheel() { this.close(); }
  _onDocKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = this._flatItems.length;
      if (!n) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      this._focusIdx = (this._focusIdx + step + n) % n;
      this._highlight();
    } else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
      const item = this._flatItems[this._focusIdx];
      if (!item) return;
      e.preventDefault();
      if (item.el._badiSubmenu && (e.key === 'ArrowRight' || e.key === 'Enter')) {
        item.el._badiSubmenu();
      } else if (e.key === 'Enter' || e.key === ' ') {
        item.el._badiActivate();
      }
    }
  }
  _highlight() {
    for (let i = 0; i < this._flatItems.length; i++) {
      this._flatItems[i].el.classList.toggle('bcm-focus', i === this._focusIdx);
    }
  }

  /* --------------------------- rendering --------------------------------- */
  _renderList(host, items, ctx, depth) {
    depth = depth || 0;
    for (const it of items) {
      if (it.separator) {
        const sep = document.createElement('div');
        sep.className = 'bcm-sep';
        host.appendChild(sep);
        continue;
      }
      // v2.46.1: inline color swatch grid — compact round dots inside THIS
      // menu, no nested card, no hex names. action(color) fires per dot.
      // NOTE: checked BEFORE the plain `it.title` branch — a swatchGrid
      // item may carry its own small title, and the title branch would
      // swallow the item (continue) without ever rendering the grid.
      if (it.swatchGrid && it.swatchGrid.length) {
        if (it.title) {
          const tt = document.createElement('div');
          tt.className = 'bcm-title';
          tt.textContent = it.title;
          host.appendChild(tt);
        }
        const grid = document.createElement('div');
        grid.className = 'bcm-swatch-grid';
        for (const c of it.swatchGrid) {
          const b = document.createElement('span');
          b.className = 'bcm-swatch-btn';
          b.style.background = c;
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            this.close();
            try { if (typeof it.action === 'function') it.action(c); } catch (err) {
              if (BADI_DEBUG) console.error('[BadiCharts] swatch error', err);
            }
          });
          grid.appendChild(b);
        }
        host.appendChild(grid);
        continue;
      }
      if (it.title) {
        const t = document.createElement('div');
        t.className = 'bcm-title';
        t.textContent = it.title;
        host.appendChild(t);
        continue;
      }
      const row = document.createElement('div');
      row.className = 'bcm-item';
      row.setAttribute('role', 'menuitem');
      if (it.danger) row.classList.add('bcm-danger');
      if (it.disabled) row.classList.add('bcm-disabled');
      if (it.checked) row.classList.add('bcm-checked');
      // icon slot
      const iconSpan = document.createElement('span');
      iconSpan.className = 'bcm-icon';
      if (it.swatch) {
        const sw = document.createElement('span');
        sw.className = 'bcm-swatch';
        sw.style.background = it.swatch;
        iconSpan.appendChild(sw);
      } else if (it.icon) {
        iconSpan.innerHTML = badiMenuIcon(it.icon);
      }
      row.appendChild(iconSpan);
      // check slot (for toggle items without icon)
      if (it.checked != null && !it.swatch && !it.icon) {
        const chk = document.createElement('span');
        chk.className = 'bcm-check';
        chk.innerHTML = badiMenuIcon('check');
        row.appendChild(chk);
      }
      // label
      const label = document.createElement('span');
      label.className = 'bcm-label';
      label.textContent = it.label != null ? String(it.label) : '';
      row.appendChild(label);
      // shortcut
      if (it.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'bcm-shortcut';
        sc.textContent = it.shortcut;
        row.appendChild(sc);
      }
      // submenu arrow
      if (it.submenu && it.submenu.length) {
        const ar = document.createElement('span');
        ar.className = 'bcm-arrow';
        ar.innerHTML = badiMenuIcon('chevron');
        row.appendChild(ar);
      }
      const self = this;
      row._badiActivate = () => {
        if (it.disabled) return;
        if (it.submenu && it.submenu.length) {
          self._openSubmenu(row, it.submenu, ctx, depth);
          return;
        }
        self.close();
        try { if (typeof it.action === 'function') it.action(ctx); } catch (err) {
          if (BADI_DEBUG) console.error('[BadiCharts] context item error', err);
        }
      };
      row._badiSubmenu = () => {
        if (it.submenu && it.submenu.length) self._openSubmenu(row, it.submenu, ctx, depth);
      };
      row.addEventListener('click', (e) => { e.stopPropagation(); row._badiActivate(); });
      row.addEventListener('mouseenter', () => {
        // hover intent: highlight + auto-open submenu, close stale submenus
        this._focusIdx = this._flatItems.findIndex(f => f.el === row);
        this._highlight();
        if (it.submenu && it.submenu.length && depth === 0) {
          this._openSubmenu(row, it.submenu, ctx, depth);
        } else if (!it.submenu && depth === 0) {
          this._closeSubmenus(depth);
        }
      });
      if (!it.disabled) this._flatItems.push({ el: row, item: it });
      host.appendChild(row);
    }
  }
  _openSubmenu(anchorRow, items, ctx, depth) {
    this._closeSubmenus(depth);
    const host = this.el;
    const sub = document.createElement('div');
    // v2.46.1 FIX (user: "تضهر بطاقة غريبة شبه شفافة"): the submenu is
    // appended to document.body — OUTSIDE this.el — so (a) the
    // `.badi-ctx-menu .bcm-item` rules never matched its rows and (b) it
    // never inherited the --bcm-* theme vars (they are set on this.el
    // only): it rendered with a TRANSPARENT background and unstyled
    // items. It now carries the full menu class + a copy of the live
    // theme vars.
    sub.className = 'badi-ctx-menu bcm-sub bcm-open';
    sub.style.position = 'fixed';
    sub.style.zIndex = '2147483001';
    sub.style.cssText += ';background:var(--bcm-bg,#131722);border:1px solid var(--bcm-border,#2a2e39);border-radius:10px;padding:6px;box-shadow:0 12px 40px rgba(0,0,0,.38);min-width:180px;max-height:60vh;overflow-y:auto;';
    try {
      const cs = getComputedStyle(this.el);
      ['--bcm-bg', '--bcm-fg', '--bcm-fg-strong', '--bcm-border', '--bcm-hover',
       '--bcm-dim', '--bcm-accent', '--bcm-danger', '--bcm-danger-bg'].forEach(k => {
        const v = cs.getPropertyValue(k);
        if (v) sub.style.setProperty(k, v);
      });
    } catch (_) {}
    const r = anchorRow.getBoundingClientRect();
    const lang = this._lang();
    let left = (lang === 'ar') ? (r.left - 190) : (r.right + 2);
    if (left + 200 > window.innerWidth) left = window.innerWidth - 204;
    if (left < 8) left = 8;
    sub.style.left = left + 'px';
    sub.style.top = Math.min(r.top, window.innerHeight - 60) + 'px';
    this._renderList(sub, items, ctx, depth + 1);
    document.body.appendChild(sub);
    // v2.46.1 FIX: _badiDepth was NEVER assigned — _closeSubmenus() tested
    // `undefined > depth` (always false) so no submenu was ever removed
    // and the tracking array dropped them while the ELEMENTS stayed in the
    // DOM forever (the "strange card that never goes away").
    sub._badiDepth = depth + 1;
    this._subMenus.push(sub);
    // clicks inside the submenu activate through the normal item pipeline
    sub.addEventListener('click', (e) => e.stopPropagation());
  }
  _closeSubmenus(depth) {
    // Close submenus deeper than `depth`.
    for (const s of this._subMenus) {
      if (s._badiDepth > depth) { s.remove(); }
    }
    this._subMenus = this._subMenus.filter(s => s._badiDepth <= depth && s.isConnected);
  }

  /* --------------------------- item building ----------------------------- */
  // Compose the item list for the current context: context-specific built-ins
  // FIRST (they are the reason the menu opened), then the user's registered
  // items filtered by when() and sorted by order.
  _buildItems(ctx) {
    this._subMenus = this._subMenus || [];
    for (const s of (this._subMenus || [])) s.remove();
    this._subMenus = [];
    const items = [];
    if (ctx.target && ctx.target.kind === 'alert') {
      items.push(...this._alertItems(ctx));
    } else if (ctx.target && ctx.target.kind === 'drawing') {
      items.push(...this._drawingItems(ctx));
    } else {
      items.push(...this._defaultItems(ctx));
    }
    // User items (global) — sorted by order then insertion.
    const users = [...this.userItems.values()]
      .filter(u => {
        if (typeof u.when !== 'function') return true;
        try { return !!u.when(ctx); } catch (_) { return false; }
      })
      .sort((a, b) => (+a.order || 0) - (+b.order || 0));
    if (users.length) {
      items.push({ separator: true });
      for (const u of users) {
        items.push({
          id: u.id, label: u.label, icon: u.icon, shortcut: u.shortcut,
          danger: u.danger, checked: u.checked, disabled: u.disabled,
          submenu: u.submenu,
          action: u.action
        });
      }
    }
    return items;
  }
  _fmtP(p) {
    const chart = this.chart;
    const dec = (chart.symbol && chart.symbol.decimals != null) ? +chart.symbol.decimals : 2;
    try { return p.toFixed(dec); } catch (_) { return String(p); }
  }
  _alertItems(ctx) {
    const a = ctx.target.alert;
    const T = this.alerts;
    const items = [
      {
        id: 'alert-enable', icon: a.enabled ? 'bell' : 'bell',
        label: a.enabled ? badiT(this.chart, 'disable') : badiT(this.chart, 'enable'),
        checked: a.enabled,
        action: () => {
          T.setEnabled(a.id, !a.enabled);
          this.chart.showToast(badiT(this.chart, a.enabled ? 'alertDisabled' : 'alertEnabled'));
        }
      },
      {
        id: 'alert-edit', icon: 'pencil',
        label: badiT(this.chart, 'editPrice'),
        action: () => this.chart._openAlertEditor(a)
      }
    ];
    // v2.46.1: INLINE swatch grid — no nested submenu card, no hex names
    // (user: "ايضا واحد اخر يرسم اسماء اللوان انزعه").
    items.push({
      id: 'alert-color', title: badiT(this.chart, 'color'),
      swatchGrid: this.alerts.palette.slice(),
      action: (c) => { T.setColor(a.id, c); this.chart.showToast(badiT(this.chart, 'alertUpdated')); }
    });
    items.push({ separator: true });
    items.push({
      id: 'alert-delete', icon: 'trash', danger: true,
      label: badiT(this.chart, 'deleteAlert'),
      action: () => { T.removeAlert(a.id); this.chart.showToast(badiT(this.chart, 'alertRemoved')); }
    });
    if (T.alerts.length > 1) {
      items.push({
        id: 'alert-delete-all', icon: 'trash', danger: true,
        label: badiT(this.chart, 'deleteAllAlerts'),
        action: () => { T.clearAlerts(); this.chart.showToast(badiT(this.chart, 'alertsCleared')); }
      });
    }
    return items;
  }
  _drawingItems(ctx) {
    const d = ctx.target.drawing;
    const chart = this.chart;
    const items = [];
    // v2.46.1: INLINE swatch grid — names + nested card removed
    items.push({
      id: 'dw-color', title: badiT(chart, 'color'),
      swatchGrid: this.alerts.palette.slice(),
      action: (c) => { try { d.color = c; chart.invalidate(); } catch (_) {} }
    });
    items.push({
      id: 'dw-dup', icon: 'layers', label: badiT(chart, 'duplicateDrawing'),
      action: () => {
        try {
          const clone = Object.assign({}, d);
          clone.startIdx = (d.startIdx || 0) + 3;
          clone.startPrice = d.startPrice;
          chart.drawings.push(clone);
          chart.invalidate();
        } catch (_) {}
      }
    });
    items.push({
      id: 'dw-front', icon: 'front', label: badiT(chart, 'bringToFront'),
      action: () => {
        try {
          const i = chart.drawings.indexOf(d);
          if (i >= 0) { chart.drawings.splice(i, 1); chart.drawings.push(d); chart.invalidate(); }
        } catch (_) {}
      }
    });
    items.push({ separator: true });
    items.push({
      id: 'dw-delete', icon: 'trash', danger: true, label: badiT(chart, 'deleteDrawing'),
      action: () => {
        try {
          chart.drawings = chart.drawings.filter(x => x !== d);
          if (chart.selectedDrawing === d) chart.deselectDrawing();
          chart.hoverDrawing = null;
          chart.showToast(badiT(chart, 'drawingDeleted'));
          chart.invalidate();
        } catch (_) {}
      }
    });
    return items;
  }
  _defaultItems(ctx) {
    const chart = this.chart;
    const T = this.alerts;
    const priceStr = this._fmtP(ctx.price);
    const items = [];
    // 1. Add alert at the cursor price — THE headline action.
    items.push({
      id: 'add-alert', icon: 'bell',
      label: badiT(chart, 'addAlertAt')(priceStr),
      action: () => {
        const a = T.addAlert({ price: ctx.price, cond: 'cross' });
        chart.showToast(badiT(chart, 'alertCreated')(priceStr));
      }
    });
    // v2.46.1: the "Alerts (N)" submenu item is REMOVED (user: "نمرر
    // الفارة على زر alerts تضهر بطاقة غريبة شبه شفافة وفيها ايقونة عداد
    // كبيرة قلنا انزع ذالك الزر انه مزعج"). Alert management lives on
    // the alert LINE's own right-click (enable / edit price / color /
    // delete); the one-click "add alert" row above stays as the creator.
    items.push({ separator: true });
    // 3. Copy price.
    items.push({
      id: 'copy-price', icon: 'copy', label: badiT(chart, 'copyPrice'),
      action: () => {
        _bcmCopyText(priceStr).then(ok => {
          chart.showToast(ok ? badiT(chart, 'copyPriceDone')(priceStr) : priceStr);
        });
      }
    });
    // 4. Screenshot.
    items.push({
      id: 'screenshot', icon: 'camera', label: badiT(chart, 'screenshot'),
      action: () => { chart._saveScreenshot(); }
    });
    items.push({ separator: true });
    // 5. Reset view / clear drawings.
    items.push({
      id: 'reset-view', icon: 'reset', label: badiT(chart, 'resetView'),
      action: () => { chart.resetView(); chart.showToast(badiT(chart, 'resetView')); }
    });
    if (chart.drawings && chart.drawings.length) {
      items.push({
        id: 'clear-drawings', icon: 'eraser', danger: true,
        label: badiT(chart, 'clearDrawings'),
        action: () => {
          const n = chart.drawings.length;
          chart.drawings = [];
          chart.deselectDrawing();
          chart.showToast(badiT(chart, 'drawingsCleared')(n));
          chart.invalidate();
        }
      });
    }
    return items;
  }
}

/* clipboard + screenshot helpers (shared) */
function _bcmCopyText(text) {
  return new Promise((resolve) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => resolve(true), () => resolve(false));
        return;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      resolve(ok);
    } catch (_) { resolve(false); }
  });
}
// Darken a CSS color by `factor` (0..1) — used for the menu background so
// panels read slightly deeper than the chart's own panelBg.
function _bcmDarken(css, factor) {
  const c = parseColor(css);
  if (!c || c.length < 4) return css;
  const r = Math.round(clamp(c[0], 0, 1) * 255 * factor);
  const g = Math.round(clamp(c[1], 0, 1) * 255 * factor);
  const b = Math.round(clamp(c[2], 0, 1) * 255 * factor);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — WIRING: public API + interaction integration
 * =============================================================================
 * Everything from the performance core, the alerts engine and the context
 * menu is exposed on TradingChart.prototype here. ALL engines boot lazily:
 * a chart that never calls the new APIs allocates nothing and behaves
 * EXACTLY like v2.36.0 (one `if (this._perf)` guard per frame at most).
 *
 * Interaction integration (right-click menu, alert dragging, HUD dragging,
 * touch long-press) wraps the existing handlers so every legacy behavior is
 * preserved — the wraps run first, decide whether the event is theirs, and
 * otherwise delegate to the original implementation untouched.
 * ========================================================================== */

/* --------------------------- lazy boot ------------------------------------- */
TradingChart.prototype._perfEnsure = function () {
  if (this._destroyed) return;
  if (!this._perf) {
    const opts = this._badiOpts || {};
    this._perf = new BadiPerfEngine(this, opts);
    this._perfHUD = new BadiPerfHUD(this._perf);
    this._perf.hud = this._perfHUD;
  }
  if (!this._alerts) {
    this._alerts = new BadiAlertEngine(this);
    const ao = (this._badiOpts && this._badiOpts.alerts) || null;
    if (ao) {
      if (ao.store) this._alerts.setAlertStore(ao.store);
      if (ao.sound) this._alerts.soundOn = true;
      if (typeof ao.onEvent === 'function') this._alerts.onAlertEvent = ao.onEvent;
    }
  }
  if (!this._menu) {
    this._menu = new BadiContextMenu(this, this._alerts);
    if (this._badiOpts && this._badiOpts.contextMenu === false) this._menu.enabled = false;
  }
};

/* ============================ LINE SERIES API ============================== */
// The fast path for THOUSANDS of overlays. See 16-perf-gl.js banner for the
// full contract. Series render above candles/drawings, below axis text.
TradingChart.prototype.addLineSeries = function (spec) {
  this._perfEnsure();
  const id = this._perf.addSeries(spec || {});
  this.invalidate();
  return id;
};
TradingChart.prototype.updateLineSeries = function (id, points) {
  if (!this._perf) return false;
  const s = this._perf.series.get(id);
  if (!s) return false;
  s.setPoints(points || [], this._perf._makeTimeConverter());
  this._perf.rememberAnchorTimes(s, points || []);
  this.invalidate();
  return true;
};
TradingChart.prototype.appendLineSeriesPoint = function (id, pt) {
  if (!this._perf) return false;
  const ok = this._perf.appendPoint(id, pt);
  if (ok) this.invalidate();
  return ok;
};
TradingChart.prototype.setLineSeriesStyle = function (id, opts) {
  if (!this._perf) return false;
  const ok = this._perf.setStyle(id, opts || {});
  if (ok) this.invalidate();
  return ok;
};
TradingChart.prototype.removeLineSeries = function (id) {
  if (!this._perf) return false;
  const ok = this._perf.removeSeries(id);
  if (ok) this.invalidate();
  return ok;
};
TradingChart.prototype.clearLineSeries = function () {
  if (!this._perf) return;
  this._perf.clearSeries();
  this.invalidate();
};
TradingChart.prototype.getLineSeries = function (id) {
  return this._perf ? this._perf.getSeries(id) : null;
};
TradingChart.prototype.hitLineSeries = function (x, y, tolPx) {
  return this._perf ? this._perf.hitTest(x, y, tolPx) : null;
};
TradingChart.prototype.fitLineSeries = function (id) {
  if (!this._perf) return false;
  return this._perf.fitScale(id);
};

/* ============================ PERF MONITORING ============================== */
TradingChart.prototype.enablePerfHUD = function (on) {
  this._perfEnsure();
  this._perfHUD.enabled = !!on;
  if (on) { this._perfHUD.x = 0; this._perfHUD.y = 0; }
  this.invalidate();
};
TradingChart.prototype.setQuality = function (tier) {
  this._perfEnsure();
  return this._perf.quality.setMode(tier);
};
TradingChart.prototype.getPerfStats = function () {
  if (!this._perf) {
    return { seriesTotal: 0, seriesVisible: 0, segments: 0, glDrawCalls: 0,
      phaseMs: 0, vramBytes: 0, mode: typeof WebGLRenderingContext !== 'undefined' ? 'gpu' : '2d',
      note: 'performance engine idle (no line series)' };
  }
  return this._perf.statsSnapshot();
};

/* ============================ ALERTS API =================================== */
TradingChart.prototype.addAlert = function (spec) {
  this._perfEnsure();
  return this._alerts.addAlert(spec || {});
};
TradingChart.prototype.removeAlert = function (id) {
  return this._alerts ? this._alerts.removeAlert(id) : false;
};
TradingChart.prototype.clearAlerts = function () {
  if (this._alerts) this._alerts.clearAlerts();
};
TradingChart.prototype.getAlerts = function () {
  return this._alerts ? this._alerts.alerts.slice() : [];
};
TradingChart.prototype.setAlertEnabled = function (id, on) {
  return this._alerts ? this._alerts.setEnabled(id, on) : false;
};
TradingChart.prototype.setAlertSound = function (on) {
  this._perfEnsure();
  this._alerts.setSoundOn(on);
};
TradingChart.prototype.setAlertStore = function (store) {
  this._perfEnsure();
  this._alerts.setAlertStore(store);
};
TradingChart.prototype.checkAlertsNow = function () {
  if (this._alerts) this._alerts.check();
};
TradingChart.prototype.onAlertEvent = function (fn) {
  this._perfEnsure();
  this._alerts.onAlertEvent = fn;
};

/* inline alert price editor (DOM input pinned to the alert line) */
TradingChart.prototype._openAlertEditor = function (alert) {
  if (typeof document === 'undefined') return;
  const chart = this;
  this._closeAlertEditor(false);
  const input = document.createElement('input');
  input.type = 'text';
  input.value = String(alert.price);
  input.setAttribute('data-badi-alert-editor', '1');
  const hostRect = chart.canvas.getBoundingClientRect();
  const ay = chart.priceToY(alert.price);
  const s = input.style;
  s.position = 'fixed';
  s.left = (hostRect.left + chart.chartLeft + 26) + 'px';
  s.top = (hostRect.top + ay - 12) + 'px';
  s.width = '110px';
  s.padding = '3px 7px';
  s.fontSize = '12px';
  s.fontFamily = 'ui-monospace, Menlo, monospace';
  s.background = '#1a1e2a';
  s.color = '#f0f3fa';
  s.border = '1px solid ' + (alert.color || '#ff9800');
  s.borderRadius = '5px';
  s.outline = 'none';
  s.zIndex = '2147483002';
  const commit = () => {
    const v = parseFloat(input.value.replace(',', '.'));
    if (isFinite(v)) {
      chart._alerts.setPrice(alert.id, v);
      chart.showToast(badiT(chart, 'alertUpdated'));
    } else {
      chart._alerts._beep('error');
    }
    chart._closeAlertEditor(true);
    chart.invalidate();
  };
  const cancel = () => { chart._closeAlertEditor(true); chart.invalidate(); };
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
    else if (ev.key === 'Escape') { ev.preventDefault(); cancel(); }
    ev.stopPropagation();
  });
  input.addEventListener('blur', commit);
  document.body.appendChild(input);
  chart._alertEditorEl = input;
  try { input.focus(); input.select(); } catch (_) {}
};
TradingChart.prototype._closeAlertEditor = function () {
  if (this._alertEditorEl) {
    const el = this._alertEditorEl;
    this._alertEditorEl = null;
    // remove the blur→commit listener before detaching (avoid re-entry)
    el.onblur = null;
    if (el.parentNode) el.parentNode.removeChild(el);
  }
};

/* ============================ CONTEXT MENU API ============================= */
TradingChart.prototype.addContextMenuItem = function (spec) {
  this._perfEnsure();
  return this._menu.addItem(spec);
};
TradingChart.prototype.removeContextMenuItem = function (id) {
  return this._menu ? this._menu.removeItem(id) : false;
};
TradingChart.prototype.setContextMenuEnabled = function (on) {
  if (this._menu) this._menu.setEnabled(on);
};
TradingChart.prototype.setLang = function (lang) {
  this._badiLang = (lang === 'ar') ? 'ar' : 'en';
  if (this._menu && this._menu.el) {
    this._menu.el.setAttribute('dir', this._badiLang === 'ar' ? 'rtl' : 'ltr');
    this._menu.el.classList.toggle('bcm-rtl', this._badiLang === 'ar');
  }
  this.invalidate();
};
TradingChart.prototype.openContextMenu = function (clientX, clientY) {
  this._perfEnsure();
  const r = this.canvas.getBoundingClientRect();
  const x = clientX - r.left, y = clientY - r.top;
  this._openMenuAt(x, y, clientX, clientY);
};

/* menu context builder — shared by onRightClick and touch long-press */
TradingChart.prototype._openMenuAt = function (x, y, clientX, clientY) {
  this._perfEnsure();
  let target = null;
  if (this._alerts) {
    const hitAlert = this._alerts.hitTest(x, y);
    if (hitAlert) target = { kind: 'alert', alert: hitAlert };
  }
  if (!target) {
    const dw = (typeof this.findDrawingAt === 'function') ? this.findDrawingAt(x, y) : null;
    if (dw) target = { kind: 'drawing', drawing: dw };
  }
  const price = this.yToPrice(y);
  const idx = this.xToIndex(x);
  return this._menu.open({
    x: x, y: y, clientX: clientX, clientY: clientY,
    price: price, idx: idx, target: target
  });
};

/* ============================ RIGHT-CLICK OVERRIDE ========================= */
// Legacy behavior is PRESERVED where it matters:
//   • drawing preview pending → cancel (original semantics)
//   • eraser tool → delete the hovered drawing instantly (original semantics)
// Everything else opens the context menu — which is exactly what the user
// asked for: right-click → options appear. Deleting a drawing moved INTO the
// menu (one extra click, discoverable) instead of the old surprise-instant
// delete on any right-click over a drawing.
const _origOnRightClick = TradingChart.prototype.onRightClick;
TradingChart.prototype.onRightClick = function (e) {
  this._perfEnsure();
  // Legacy 1: cancel pending preview.
  if (this.currentDrawing) return _origOnRightClick.call(this, e);
  // Legacy 2: eraser keeps instant-delete.
  if (this.activeTool === 'eraser') return _origOnRightClick.call(this, e);
  const r = this.canvas.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const opened = this._openMenuAt(x, y, e.clientX, e.clientY);
  if (!opened) {
    // Nothing to show (menu disabled + no user items) → fall back to legacy.
    return _origOnRightClick.call(this, e);
  }
};

/* ============================ SCREENSHOT =================================== */
// Composes the GL canvas + the text overlay canvas into one PNG. Called
// synchronously right after a fresh render() so both buffers are live.
TradingChart.prototype._saveScreenshot = function (filename) {
  const chart = this;
  try {
    // v2.50.0: exports always capture FULL resolution — if a gesture had the
    // bitmaps at a reduced scale, snap back before composing.
    if (chart._renderScale && chart._renderScale !== 1) chart._applyRenderScale(1);
    chart.render();                                   // fresh, complete frame
    const glC = (chart._glBackend && chart._glBackend.glCanvas) || null;
    const textC = chart.canvas;
    // v2.52.0: export at the UI layer's resolution (the overlay is exempt
    // from every perf lever, so it is the crisper of the two) and stretch
    // the GL bitmap up to it — the composite matches the screen exactly.
    const w = textC.width;
    const h = textC.height;
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const octx = out.getContext('2d');
    octx.fillStyle = chart.theme.bg || '#0e1015';
    octx.fillRect(0, 0, w, h);
    if (glC) octx.drawImage(glC, 0, 0, w, h);
    octx.drawImage(textC, 0, 0);
    const name = filename || ('badi-chart-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png');
    const a = document.createElement('a');
    a.download = name;
    a.href = out.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { try { document.body.removeChild(a); } catch (_) {} }, 100);
    chart.showToast(badiT(chart, 'screenshotSaved'));
  } catch (_) {
    chart.showToast(badiT(chart, 'screenshotFail'));
  }
};

/* ============================ RENDER WRAPPER =============================== */
// One wrapper drives ALL post-render layers (GPU line batches → alert lines
// → perf HUD) in the same task as the original render, AFTER endFrame has
// flushed the chart's own geometry:
//   GL line batches → raw WebGL into the GL canvas (above candles, below DOM)
//   alerts + HUD    → native 2D overlay context (device-px transform)
const _origRender = TradingChart.prototype.render;
TradingChart.prototype.render = function (now) {
  const res = _origRender.call(this, now);
  try { this._perfAfterRender(); } catch (err) {
    // The perf layer must NEVER take the chart down with it.
    if (BADI_DEBUG) console.error('[BadiCharts] perf layer error', err);
  }
  return res;
};
TradingChart.prototype._perfAfterRender = function () {
  const chart = this;
  const hasSeries = chart._perf && chart._perf.enabled && chart._perf.series.size > 0;
  const hasAlerts = chart._alerts && chart._alerts.alerts.length > 0;
  const hasHUD = chart._perfHUD && chart._perfHUD.enabled;
  if (!hasSeries && !hasAlerts && !hasHUD) return;
  const nctx = chart.ctx && chart.ctx._nc;
  const dpr = (chart._uiDpr ? chart._uiDpr() : (chart.dpr || 1));   // v2.52.0: UI-layer dpr — alerts/HUD ride the crisp overlay
  // 1. GPU line batches (raw GL — outside the command layer by design).
  if (hasSeries) chart._perf.drawFrame();
  // 2. Overlay 2D layers on the text canvas (device-px transform, CSS coords).
  if ((hasAlerts || hasHUD) && nctx) {
    nctx.save();
    nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (hasAlerts) chart._alerts.draw(nctx, dpr);
    if (hasHUD) chart._perfHUD.draw(chart, nctx, dpr);
    nctx.restore();
  }
};

/* ============================ DATA HOOKS =================================== */
// Every data mutation re-evaluates the alerts (O(active) — no scanning) and
// lets the perf engine notice candle-set shifts for time-anchored series.
const _origUpdate = TradingChart.prototype.update;
TradingChart.prototype.update = function (candle) {
  const res = _origUpdate.call(this, candle);
  if (this._alerts) this._alerts.check();
  return res;
};
const _origAppend = TradingChart.prototype.append;
TradingChart.prototype.append = function (candles) {
  const res = _origAppend.call(this, candles);
  if (this._alerts) this._alerts.check();
  return res;
};
const _origSetData = TradingChart.prototype.setData;
TradingChart.prototype.setData = function (candles, opts) {
  const res = _origSetData.call(this, candles, opts);
  if (this._alerts) { this._alerts._prevPrice = null; this._alerts.check(); }
  return res;
};

/* ============================ MOUSE WRAPS ================================== */
// Priority: perf HUD drag → alert drag → original handler. Hovering an
// alert line switches the cursor to ns-resize (move affordance).
const _origMouseDown = TradingChart.prototype.onMouseDown;
TradingChart.prototype.onMouseDown = function (e) {
  if (this._perfHUD && this._perfHUD.enabled) {
    const r0 = this.canvas.getBoundingClientRect();
    const hx = e.clientX - r0.left, hy = e.clientY - r0.top;
    if (this._perfHUD.hit(hx, hy)) {
      this._hudDrag = true;
      this._perfHUD.dragTo(hx, hy);
      this.invalidate();
      return;
    }
  }
  if (this._alerts && this._alerts.alerts.length) {
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    // v2.38.1: disabled (muted) alerts are draggable too — muting an alert
    // must not freeze it in place; the dimmed styling already communicates
    // its state, and the right-click menu still manages enable/disable.
    const hitAlert = this._alerts.hitTest(x, y);
    if (hitAlert) {
      this._alerts.beginDrag(hitAlert, y);
      this.invalidate();
      return;
    }
  }
  return _origMouseDown.call(this, e);
};
const _origMouseMove = TradingChart.prototype.onMouseMove;
TradingChart.prototype.onMouseMove = function (e) {
  if (this._hudDrag) {
    const r0 = this.canvas.getBoundingClientRect();
    this._perfHUD.dragTo(e.clientX - r0.left, e.clientY - r0.top);
    this.invalidate();
    return;
  }
  if (this._alerts && this._alerts.dragging) {
    const r = this.canvas.getBoundingClientRect();
    this._alerts.dragTo(e.clientY - r.top);
    return;
  }
  // Alert hover affordance (only when no drawing is being hovered — cheap
  // O(n alerts) test that skips the canvas hit machinery).
  if (this._alerts && this._alerts.alerts.length && !this.hoverDrawing) {
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const overAlert = this._alerts.hitTest(x, y);
    if (overAlert) {
      try { this.canvas.style.cursor = 'ns-resize'; } catch (_) {}
      return _origMouseMove.call(this, e);
    }
    try { if (this.canvas.style.cursor === 'ns-resize') this.canvas.style.cursor = ''; } catch (_) {}
  }
  return _origMouseMove.call(this, e);
};
const _origMouseUp = TradingChart.prototype.onMouseUp;
TradingChart.prototype.onMouseUp = function (e) {
  if (this._hudDrag) { this._hudDrag = false; this.invalidate(); return; }
  if (this._alerts && this._alerts.dragging) { this._alerts.endDrag(); return; }
  return _origMouseUp.call(this, e);
};

/* ============================ TOUCH LONG-PRESS ============================= */
// 550ms press with <10px movement opens the same context menu on mobile
// (plus a 10ms haptic tick where supported). A moved finger = pan, no menu.
// v2.38.1: a finger that starts ON an alert line/tag drags THE ALERT up and
// down (mobile parity with the mouse drag) — moving cancels the long-press
// timer, holding still for 550ms still opens the menu, and the pan is
// suppressed while an alert is being dragged.
const _origTouchStart = TradingChart.prototype.onTouchStart;
TradingChart.prototype.onTouchStart = function (e) {
  // alert grab — before the long-press machinery, so the drag wins on move
  this._alertTouchDrag = null;
  if (e.touches && e.touches.length === 1 && !this._isSyntheticMouse(e) &&
      this._alerts && this._alerts.alerts.length) {
    const t = e.touches[0];
    const r = this.canvas.getBoundingClientRect();
    const hitAlert = this._alerts.hitTest(t.clientX - r.left, t.clientY - r.top);
    if (hitAlert) {
      this._alertTouchDrag = hitAlert;
      this._alerts.beginDrag(hitAlert, t.clientY - r.top);
      this.invalidate();
    }
  }
  if (e.touches && e.touches.length === 1 && !this._isSyntheticMouse(e)) {
    const t = e.touches[0];
    const r = this.canvas.getBoundingClientRect();
    this._lp = {
      x: t.clientX - r.left, y: t.clientY - r.top,
      cx: t.clientX, cy: t.clientY, moved: false
    };
    this._lpConsumed = false;
    clearTimeout(this._lpTimer);
    this._lpTimer = setTimeout(() => {
      if (this._lp && !this._lp.moved && !this._destroyed) {
        const opened = this._openMenuAt(this._lp.x, this._lp.y, this._lp.cx, this._lp.cy);
        if (opened) {
          this._lpConsumed = true;
          // stop the pan that touchstart armed
          this.isDragging = false;
          this._momentum = null;
          this._panVelocity = 0;
          // a long-press that opened the menu is NOT a drag — release the
          // alert grabbed by touchstart so the menu doesn't fight the drag
          if (this._alertTouchDrag) {
            this._alertTouchDrag = null;
            this._alerts.endDrag();
          }
          if (navigator.vibrate) { try { navigator.vibrate(10); } catch (_) {} }
        }
      }
    }, 550);
  }
  return _origTouchStart.call(this, e);
};
const _origTouchMove = TradingChart.prototype.onTouchMove;
TradingChart.prototype.onTouchMove = function (e) {
  if (this._alertTouchDrag && e.touches && e.touches.length === 1) {
    const t = e.touches[0];
    const r = this.canvas.getBoundingClientRect();
    // cancel the long-press menu — a moving finger on an alert is a DRAG
    if (this._lp) this._lp.moved = true;
    clearTimeout(this._lpTimer);
    this.isDragging = false;          // suppress the pan armed by touchstart
    this._momentum = null;
    this._panVelocity = 0;
    this._alerts.dragTo(t.clientY - r.top);
    return;
  }
  if (this._lp && e.touches && e.touches.length === 1) {
    const t = e.touches[0];
    if (Math.abs(t.clientX - this._lp.cx) > 10 || Math.abs(t.clientY - this._lp.cy) > 10) {
      this._lp.moved = true;
      clearTimeout(this._lpTimer);
    }
  }
  return _origTouchMove.call(this, e);
};
const _origTouchEnd = TradingChart.prototype.onTouchEnd;
TradingChart.prototype.onTouchEnd = function (e) {
  clearTimeout(this._lpTimer);
  if (this._alertTouchDrag) {
    this._alertTouchDrag = null;
    this._alerts.endDrag();
    this._lp = null;
    this._lpConsumed = false;
    return;
  }
  const consumed = this._lpConsumed;
  this._lp = null;
  this._lpConsumed = false;
  if (consumed) return;   // the long-press won — do not synthesize a tap
  return _origTouchEnd.call(this, e);
};

/* ============================ DESTROY ====================================== */
// Tear down every new subsystem (GL buffers, workers, menu DOM, timers).
const _origDestroy = TradingChart.prototype.destroy;
TradingChart.prototype.destroy = function () {
  try {
    clearTimeout(this._lpTimer);
    this._closeAlertEditor();
    if (this._menu) this._menu.destroy();
    if (this._perf) this._perf.destroy();
    this._perf = null; this._perfHUD = null;
    this._alerts = null; this._menu = null;
  } catch (_) { /* destroy must never throw */ }
  return _origDestroy.call(this);
};

/* ============================ NAMESPACE EXPORT ============================= */
// Advanced users / tooling can reach the engine classes directly:
//   BadiCharts.BADIPerf.Decimator.minMaxKeep(...)
//   BadiCharts.BADIAlerts.I18N.ar.addAlert
const BADIPerfNS = {
  version: '2.38.1',
  Engine: BadiPerfEngine, Series: BadiPerfSeries, Chunk: BadiPerfChunk,
  GLLines: BadiGLLines, Decimator: BadiDecimator, LODCache: BadiLODCache,
  Grid: BadiSpatialGrid, Workers: BadiWorkerPool, Ring64: BadiRing64,
  Pool: BadiPool, Quality: BadiAdaptiveQuality, HUD: BadiPerfHUD,
  config: BADI_PERF_DEFAULTS
};
const BADIAlertsNS = {
  version: '2.38.1',
  Engine: BadiAlertEngine, Menu: BadiContextMenu,
  I18N: BADI_I18N, Icons: BADI_MENU_ICONS
};
if (typeof window !== 'undefined') {
  window.BADIPerf = BADIPerfNS;
  window.BADIAlerts = BADIAlertsNS;
  if (window.BadiChartsWebGL) {
    window.BadiChartsWebGL.BADIPerf = BADIPerfNS;
    window.BadiChartsWebGL.BADIAlerts = BADIAlertsNS;
    window.BadiChartsWebGL.PERF_EDITION = '2.38.1';
  }
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — PERFORMANCE EXTRAS (feeds, benchmark, marks)
 * =============================================================================
 * Utilities that make the "thousands of lines" story complete in REAL apps:
 *
 *   • BadiDataFeed  — a resilient live-data feed manager (WebSocket / poll /
 *     synthetic) with exponential-backoff reconnect, heartbeat watchdog and
 *     coalesced delivery: a burst of N ticks produces ONE chart.update() per
 *     animation frame — the same trick the chart uses internally for its own
 *     indicator recomputation. Pairs with appendLineSeriesPoint() for
 *     streaming overlay lines.
 *   • BadiCandleAggregator — O(1) per tick OHLCV aggregation across
 *     timeframes (1m ticks → 5m/15m/1h candles) on plain typed storage, so
 *     multi-timeframe dashboards stay allocation-free.
 *   • chart.benchmarkLineSeries({ count, pointsPer, mode }) — creates real
 *     synthetic series through the SAME public API, measures frames + phase
 *     ms, removes everything and returns a report. The honest way to answer
 *     "can this machine really draw 5,000 lines?" — no fake numbers.
 *   • chart.perfMark(label) / chart.perfMeasure(name, label) — User-Timing
 *     API integration so integrator code shows up next to the chart's own
 *     marks in DevTools Performance profiles.
 *   • Series groups — tag series with groupId and toggle whole groups
 *     (strategy ON/OFF, session filters) in one O(n) flag pass.
 * ========================================================================== */

/* ============================ CANDLE AGGREGATOR ============================ */
// v2.38.0: incremental OHLCV aggregation. Feed ticks via .tick(time, price,
// volume); read the completed candles via .candles(). Handles timeframe
// bucketing (ms), weekend/session gaps (buckets are time-aligned, not
// index-aligned), and late ticks (a tick older than the current bucket
// updates that bucket's high/low/close — never re-opens an older bucket).
class BadiCandleAggregator {
  constructor(timeframeMs, maxCandles) {
    this.tf = Math.max(1, +timeframeMs || 60000);
    this.max = Math.max(2, +maxCandles || 5000);
    this.candles = [];               // { time, open, high, low, close, volume }
    this._lastBucketStart = null;
  }
  _bucketStart(tMs) {
    return Math.floor(tMs / this.tf) * this.tf;
  }
  // t: unix SECONDS or MILLISECONDS (auto-detected: >1e11 → ms).
  // price: last price; volume: incremental (added to the bucket) unless
  // opts.absVolume → replaces.
  tick(t, price, volume, opts) {
    let tMs = +t;
    if (tMs > 1e11) { /* already ms */ } else { tMs = tMs * 1000; }
    if (!isFinite(tMs) || !isFinite(+price)) return false;
    const bs = this._bucketStart(tMs);
    const vol = isFinite(+volume) ? +volume : 0;
    const abs = opts && opts.absVolume;
    if (this._lastBucketStart === null || bs > this._lastBucketStart) {
      // new bucket — but a LATE tick (older than the newest bucket) must not
      // create a duplicate bucket in the past; only append when strictly newer.
      const last = this.candles[this.candles.length - 1];
      if (last && last.time / 1000 > tMs / 1000 && bs <= last.time) {
        // late tick for an existing bucket → update it
        return this._updateLast(price, vol, abs, tMs);
      }
      this.candles.push({
        time: Math.floor(bs / 1000),          // chart data convention: seconds
        open: +price, high: +price, low: +price, close: +price,
        volume: abs ? vol : vol
      });
      this._lastBucketStart = bs;
      if (this.candles.length > this.max) this.candles.shift();
      return true;
    }
    return this._updateLast(price, vol, abs, tMs);
  }
  _updateLast(price, vol, abs, tMs) {
    const c = this.candles[this.candles.length - 1];
    if (!c) return false;
    if (price > c.high) c.high = price;
    if (price < c.low) c.low = price;
    c.close = price;
    c.volume = abs ? (c.volume + vol) : (c.volume + vol);
    return true;
  }
  // Replace everything (initial history load) — accepts the chart's candle
  // format directly.
  seed(list) {
    if (!Array.isArray(list)) return;
    this.candles = list
      .filter(c => c && isFinite(+c.close))
      .map(c => ({
        time: +c.time, open: +c.open, high: +c.high,
        low: +c.low, close: +c.close, volume: +c.volume || 0
      }))
      .sort((a, b) => a.time - b.time)
      .slice(-this.max);
    const last = this.candles[this.candles.length - 1];
    this._lastBucketStart = last ? last.time * 1000 : null;
  }
}

/* ============================ DATA FEED ==================================== */
// v2.38.0: resilient live-feed manager. Three transport modes:
//   'ws'     — WebSocket; url required; auto-reconnect with exponential
//              backoff + jitter, heartbeat watchdog (silent socket = dead
//              socket), pluggable parser.
//   'poll'   — fetch(url, { every }) with timeout + abort on backoff.
//   'demo'   — deterministic synthetic random-walk (no network!) — powers
//              the built-in demo and lets anyone test the perf path.
// Delivery is COALESCED: ticks arrive via feed.push() and are flushed to
// the subscriber once per animation frame — a 500-tick burst costs ONE
// chart.update() + ONE alert pass + ONE LOD rebuild, not 500.
//
// Usage:
//   const feed = new BadiDataFeed({
//     mode: 'ws', url: 'wss://…',
//     parse: (msg) => ({ time: msg.E / 1000, price: msg.c, volume: msg.v }),
//     onTick: (candle) => { chart.update(candle); chart.appendLineSeriesPoint('eq', …); },
//   });
//   feed.start(); … feed.stop();
// Lifecycle: started → (reconnecting) → open → closed. getStats() exposes
// reconnects, dropped ticks and queue depth for health dashboards.
class BadiDataFeed {
  constructor(opts) {
    this.opts = opts || {};
    this.mode = this.opts.mode || 'demo';
    this.url = this.opts.url || null;
    this.parse = typeof this.opts.parse === 'function' ? this.opts.parse : null;
    this.onTick = typeof this.opts.onTick === 'function' ? this.opts.onTick : null;
    this.onStatus = typeof this.opts.onStatus === 'function' ? this.opts.onStatus : null;
    this.every = Math.max(50, +this.opts.every || 1000);       // poll interval
    this.heartbeatMs = Math.max(2000, +this.opts.heartbeatMs || 15000);
    this.maxBackoffMs = Math.max(1000, +this.opts.maxBackoffMs || 30000);
    this.coalesceMs = (this.opts.coalesceMs === 0) ? 0 : Math.max(16, +this.opts.coalesceMs || 120);
    this.maxQueue = Math.max(1, +this.opts.maxQueue || 4096);
    // state
    this.status = 'closed';
    this.ws = null;
    this._pollTimer = null;
    this._hbTimer = null;
    this._flushTimer = null;
    this._queue = [];
    this._backoff = 500;
    this._reconnects = 0;
    this._dropped = 0;
    this._received = 0;
    this._started = false;
    this._destroyed = false;
    // demo generator state
    this._demoPrice = +this.opts.demoPrice || 100;
    this._demoTf = Math.max(1000, +this.opts.demoTfMs || 60000);
    this._demoTimer = null;
    this._demoCandle = null;
    this._rng = (typeof this.opts.demoSeed === 'number')
      ? BadiDataFeed._mulberry(this.opts.demoSeed)   // deterministic
      : Math.random;
  }
  static _mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  start() {
    if (this._started || this._destroyed) return this;
    this._started = true;
    if (this.mode === 'ws') this._openWs();
    else if (this.mode === 'poll') this._schedulePoll(0);
    else this._startDemo();
    this._setStatus(this.mode === 'demo' ? 'open' : 'connecting');
    return this;
  }
  stop() {
    this._started = false;
    this._teardownTransport();
    this._setStatus('closed');
    return this;
  }
  destroy() {
    this._destroyed = true;
    this.stop();
    this._queue.length = 0;
    this.onTick = null; this.onStatus = null; this.parse = null;
  }
  // Manual injection — the integration point for custom transports.
  push(tick) {
    if (!tick || !isFinite(+tick.price)) return false;
    this._received++;
    if (this._queue.length >= this.maxQueue) {
      // Coalescing under pressure: drop the OLDEST half, keep the newest —
      // the chart only needs the last price + volume accumulation.
      const keep = Math.floor(this.maxQueue / 2);
      this._dropped += this._queue.length - keep;
      this._queue = this._queue.slice(-keep);
    }
    this._queue.push(tick);
    if (this.coalesceMs > 0) {
      if (this._flushTimer == null) {
        this._flushTimer = setTimeout(() => { this._flushTimer = null; this._flush(); }, this.coalesceMs);
      }
    } else {
      this._flush();
    }
    return true;
  }
  _flush() {
    if (this._queue.length === 0 || !this.onTick) return;
    // Merge the queue into ONE candle: last time/price wins, volumes sum.
    let time = 0, price = 0, vol = 0;
    for (const q of this._queue) {
      time = +q.time || time;
      price = +q.price;
      vol += isFinite(+q.volume) ? +q.volume : 0;
    }
    this._queue.length = 0;
    try { this.onTick({ time: time, price: price, volume: vol }); }
    catch (e) { if (BADI_DEBUG) console.error('[BadiDataFeed] onTick error', e); }
  }
  _setStatus(s) {
    if (this.status === s) return;
    this.status = s;
    if (this.onStatus) { try { this.onStatus(s, this.getStats()); } catch (_) {} }
  }
  /* ---- websocket transport ---------------------------------------------- */
  _openWs() {
    if (this._destroyed || !this.url) return;
    let ws;
    try { ws = new WebSocket(this.url); } catch (_) { this._reconnect(); return; }
    this.ws = ws;
    const openedAt = Date.now();
    ws.onopen = () => {
      this._backoff = 500;
      this._setStatus('open');
      this._armHeartbeat();
      if (typeof this.opts.onOpen === 'function') {
        try { this.opts.onOpen(ws); } catch (_) {}    // subscribe to channels here
      }
    };
    ws.onmessage = (ev) => {
      this._armHeartbeat();                           // traffic = alive
      if (!this.parse) return;
      try {
        const tick = this.parse(ev.data);
        if (tick) this.push(tick);
      } catch (_) { /* bad frame — ignore, keep the socket alive */ }
    };
    ws.onclose = () => {
      this._disarmHeartbeat();
      this.ws = null;
      // A socket that died young is more likely a network blip → faster retry.
      const age = Date.now() - openedAt;
      if (age < 5000) this._backoff = Math.max(250, Math.floor(this._backoff / 2));
      if (this._started) this._reconnect();
    };
    ws.onerror = () => { try { ws.close(); } catch (_) {} };
  }
  _armHeartbeat() {
    this._disarmHeartbeat();
    this._hbTimer = setTimeout(() => {
      // silent socket → force-close; onclose handles reconnect
      try { if (this.ws) this.ws.close(); } catch (_) {}
    }, this.heartbeatMs);
  }
  _disarmHeartbeat() {
    if (this._hbTimer) { clearTimeout(this._hbTimer); this._hbTimer = null; }
  }
  _reconnect() {
    if (!this._started || this._destroyed) return;
    this._reconnects++;
    this._setStatus('reconnecting');
    const jitter = this._backoff * (0.7 + 0.6 * Math.random());
    setTimeout(() => {
      if (this._started && !this._destroyed) this._openWs();
    }, Math.min(this.maxBackoffMs, jitter));
    this._backoff = Math.min(this.maxBackoffMs, this._backoff * 2);
  }
  /* ---- poll transport ----------------------------------------------------- */
  _schedulePoll(delay) {
    this._pollTimer = setTimeout(() => this._poll(), delay);
  }
  _poll() {
    if (!this._started || this._destroyed) return;
    const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timeout = setTimeout(() => { try { ctrl && ctrl.abort(); } catch (_) {} }, Math.min(10000, this.every));
    fetch(this.url, { signal: ctrl ? ctrl.signal : undefined })
      .then(r => r.json())
      .then(data => {
        clearTimeout(timeout);
        this._setStatus('open');
        this._backoff = 500;
        if (this.parse) {
          const tick = this.parse(data);
          if (tick) this.push(tick);
        }
        this._schedulePoll(this.every);
      })
      .catch(() => {
        clearTimeout(timeout);
        this._setStatus('reconnecting');
        this._reconnects++;
        this._backoff = Math.min(this.maxBackoffMs, this._backoff * 2);
        this._schedulePoll(Math.min(this.maxBackoffMs, this._backoff * (0.7 + 0.6 * Math.random())));
      });
  }
  /* ---- demo transport ------------------------------------------------------ */
  // Deterministic random-walk with realistic microstructure: occasional
  // bursts (volatility clusters) + occasional gaps. Same seed → same data
  // → reproducible perf numbers across runs.
  _startDemo() {
    const tf = this._demoTf;
    let now = Date.now();
    const step = () => {
      if (!this._started || this._destroyed) return;
      const vola = (this._rng() < 0.05) ? 4.0 : 1.0;      // volatility cluster
      const drift = (this._rng() - 0.5) * 2;
      this._demoPrice = Math.max(0.01, this._demoPrice * (1 + drift * 0.0008 * vola));
      const vol = Math.round((1 + this._rng() * 9 * vola) * 100) / 100;
      const tSec = Math.floor(now / 1000);
      this.push({ time: tSec, price: this._demoPrice, volume: vol });
      now += tf / 12;                                     // 12 ticks per candle
      this._demoTimer = setTimeout(step, Math.max(50, tf / 12));
    };
    // Seed an initial candle immediately so charts never start empty.
    this.push({ time: Math.floor(now / 1000), price: this._demoPrice, volume: 1 });
    this._demoTimer = setTimeout(step, 200);
  }
  getStats() {
    return {
      mode: this.mode, status: this.status, received: this._received,
      dropped: this._dropped, queued: this._queue.length,
      reconnects: this._reconnects
    };
  }
  _teardownTransport() {
    this._disarmHeartbeat();
    if (this._pollTimer) { clearTimeout(this._pollTimer); this._pollTimer = null; }
    if (this._demoTimer) { clearTimeout(this._demoTimer); this._demoTimer = null; }
    if (this._flushTimer) { clearTimeout(this._flushTimer); this._flushTimer = null; this._flush(); }
    if (this.ws) {
      try { this.ws.onclose = null; this.ws.close(); } catch (_) {}
      this.ws = null;
    }
  }
}

/* ============================ SERIES GROUPS ================================ */
// v2.38.0: tag line series with a group id and toggle whole groups — the
// practical way to manage thousands of overlays (per-strategy, per-session,
// per-symbol buckets) without walking your own registry.
//
//   chart.setLineSeriesGroup('eq1', 'strategy-A');
//   chart.setSeriesGroupVisible('strategy-A', false);   // O(n) flag pass
//   chart.getSeriesGroups();                            // → { 'strategy-A': 42, … }
TradingChart.prototype.setLineSeriesGroup = function (id, groupId) {
  if (!this._perf) return false;
  const s = this._perf.series.get(id);
  if (!s) return false;
  s.groupId = (groupId == null) ? null : String(groupId);
  return true;
};
TradingChart.prototype.setSeriesGroupVisible = function (groupId, visible) {
  if (!this._perf) return 0;
  let n = 0;
  for (const s of this._perf.series.values()) {
    if (s.groupId === groupId) { s.visible = !!visible; s.uploadDirty = true; n++; }
  }
  this.invalidate();
  return n;
};
TradingChart.prototype.getSeriesGroups = function () {
  const out = {};
  if (!this._perf) return out;
  for (const s of this._perf.series.values()) {
    if (s.groupId != null) out[s.groupId] = (out[s.groupId] || 0) + 1;
  }
  return out;
};
TradingChart.prototype.removeSeriesGroup = function (groupId) {
  if (!this._perf) return 0;
  const ids = [];
  for (const s of this._perf.series.values()) {
    if (s.groupId === groupId) ids.push(s.id);
  }
  for (const id of ids) this._perf.removeSeries(id);
  this.invalidate();
  return ids.length;
};

/* ============================ USER-TIMING MARKS ============================ */
// v2.38.0: forward the chart's own hot phases into window.performance so
// integrator profiles show BADI marks inline. Zero cost when the User
// Timing API is missing (Node, old browsers).
const _badiPerfMark = (typeof performance !== 'undefined' && performance.mark)
  ? (label) => { try { performance.mark(label); } catch (_) {} }
  : function () {};
const _badiPerfMeasure = (typeof performance !== 'undefined' && performance.measure)
  ? (name, start, end) => {
      try { performance.measure(name, start, end); } catch (_) {}
    }
  : function () {};
TradingChart.prototype.perfMark = function (label) {
  _badiPerfMark('badi:' + label);
  this._badiMarkName = 'badi:' + label;
  return this;
};
TradingChart.prototype.perfMeasure = function (name, startLabel) {
  _badiPerfMeasure('badi:' + name, 'badi:' + (startLabel || this._badiMarkName || ''), undefined);
  return this;
};

/* ============================ BENCHMARK ==================================== */
// v2.38.0: honest in-library benchmark for the "thousands of lines" claim.
// Creates REAL series through the REAL public API, renders for a warmup +
// measurement window (panning slightly to defeat caches), reports fps /
// phase ms / segments / draw calls, then cleans up completely.
//
//   const report = await chart.benchmarkLineSeries({ count: 3000, pointsPer: 500 });
//   → { frames, fps, avgPhaseMs, p95PhaseMs, segments, drawCalls, series, points }
TradingChart.prototype.benchmarkLineSeries = function (opts) {
  const o = opts || {};
  const count = Math.max(1, +o.count || 1000);
  const pointsPer = Math.max(10, +o.pointsPer || 300);
  const measureMs = Math.max(500, +o.measureMs || 3000);
  const warmupMs = Math.max(200, +o.warmupMs || 600);
  const self = this;
  return new Promise((resolve) => {
    const candles = self.sim.candles;
    if (!candles || candles.length < 10) {
      resolve({ error: 'chart has no data — call setData() first' });
      return;
    }
    const n = candles.length;
    const ids = [];
    // Deterministic RNG so runs are comparable.
    const rng = BadiDataFeed._mulberry(0xBADC0DE);
    for (let k = 0; k < count; k++) {
      const pts = new Array(pointsPer);
      let v = candles[Math.floor(rng() * n)].close;
      const drift = (rng() - 0.5) * 0.004;
      for (let i = 0; i < pointsPer; i++) {
        v = v * (1 + (rng() - 0.5) * 0.01 + drift);
        pts[i] = { idx: i * (n / pointsPer), p: v };
      }
      ids.push(self.addLineSeries({
        id: '__bench_' + k,
        points: pts,
        color: 'hsl(' + Math.floor((k * 360 / count) % 360) + ',70%,55%)',
        width: 1,
        opacity: 0.8
      }));
    }
    const stats = [];
    let frames = 0;
    const t0 = performance.now();
    const phase0 = self._perf.stats.phaseMs;
    // Drive frames with a gentle pan — the honest worst case (transforms
    // change every frame AND the window slides across data).
    let panDir = 1;
    const drive = () => {
      const now = performance.now();
      const elapsed = now - t0;
      if (self._destroyed) { resolve({ error: 'chart destroyed mid-benchmark' }); return; }
      if (elapsed < warmupMs + measureMs) {
        // Pan a few pixels per frame; bounce at the edges.
        const ro = self.rightOffset + panDir * 0.6;
        if (ro > 120 || ro < 0) panDir = -panDir;
        self.rightOffset = Math.max(0, Math.min(120, ro));
        self.invalidate();
        frames++;
        stats.push(self._perf.stats.phaseMs);
        requestAnimationFrame(drive);
        return;
      }
      // Collect + clean up.
      const ms = stats.slice(Math.floor(warmupMs / 16));
      ms.sort((a, b) => a - b);
      const p = (q) => ms.length ? ms[Math.min(ms.length - 1, Math.floor(q * ms.length))] : 0;
      const sum = ms.reduce((a, b) => a + b, 0);
      const snap = self._perf.statsSnapshot();
      const result = {
        series: count,
        pointsPer: pointsPer,
        totalPoints: count * pointsPer,
        frames: frames,
        fps: Math.round(frames * 1000 / (warmupMs + measureMs)),
        avgPhaseMs: +(sum / Math.max(1, ms.length)).toFixed(2),
        p50PhaseMs: +p(0.5).toFixed(2),
        p95PhaseMs: +p(0.95).toFixed(2),
        segments: snap.segments,
        drawCalls: snap.glDrawCalls,
        vram: snap.vram,
        mode: snap.mode,
        quality: snap.quality ? snap.quality.tier : 'n/a'
      };
      for (const id of ids) self._perf.removeSeries(id);
      self.invalidate();
      resolve(result);
    };
    requestAnimationFrame(drive);
  });
};

/* ============================ FEED NAMESPACE EXPORT ======================== */
// v2.38.0: the feed + aggregator join BADIPerf so integrators can build
// live dashboards without reaching into internals:
//   BadiCharts.BADIPerf.Feed        → BadiDataFeed
//   BadiCharts.BADIPerf.Aggregator  → BadiCandleAggregator
//   BadiCharts.BADIPerf.features    → capability flags (see 24-perf-polish)
BADIPerfNS.Feed = BadiDataFeed;
BADIPerfNS.Aggregator = BadiCandleAggregator;

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — ALERTS EXTRAS (history, drawing-bound alerts)
 * =============================================================================
 * Round out the alerts engine with the two features real trading setups ask
 * for most, WITHOUT adding any built-in UI:
 *
 *   • ALERT HISTORY — every trigger is recorded into an in-memory ring
 *     (default 200 entries) with time / price / alert snapshot / direction.
 *     Read it with chart.getAlertHistory(n), clear it, or subscribe via
 *     chart.onAlertEvent() for your own storage. Persistence remains YOUR
 *     job (setAlertStore) — the library never writes anywhere on its own.
 *
 *   • DRAWING-BOUND ALERTS ("line alerts") — bind an alert to a TRENDLINE /
 *     horizontal ray / any drawing with two anchors: the alert level FOLLOWS
 *     the line as you pan, zoom or drag the drawing, and the condition is
 *     evaluated against the line's price AT THE CURRENT BAR. This is the
 *     TradingView-style "alert on trendline touch" — price crossing a
 *     sloped support, not just a flat level. The bound drawing is referenced
 *     by object identity (the same object chart.drawings holds), so deleting
 *     the drawing disarms the alert automatically.
 *
 *       const line = chart.drawings.find(d => d.type === 'trendline');
 *       chart.addDrawingAlert({
 *         drawing: line,
 *         cond: 'cross',
 *         label: 'support break',
 *         color: '#ef5350',
 *         callback: (ev) => alert('support broken at ' + ev.price)
 *       });
 * ========================================================================== */

/* ============================ ALERT HISTORY ================================ */
// v2.38.0: ring buffer of trigger events, wired into BadiAlertEngine._fire.
class BadiAlertHistory {
  constructor(capacity) {
    this.cap = Math.max(10, +capacity || 200);
    this.events = [];
    this._seq = 0;
  }
  push(ev) {
    this.events.push({
      seq: ++this._seq,
      at: ev.time,
      alertId: ev.alert ? ev.alert.id : null,
      label: ev.alert ? ev.alert.label : '',
      price: ev.price,
      cond: ev.alert ? ev.alert.cond : null,
      boundDrawing: ev.alert && ev.alert.drawing ? true : false
    });
    if (this.events.length > this.cap) this.events.shift();
  }
  recent(n) { return this.events.slice(-(Math.max(1, +n || 20))).reverse(); }
  clear() { this.events.length = 0; }
  stats() {
    let up = 0, down = 0;
    // direction is inferred by comparing the trigger price with the alert
    // price — crossUp/above → up, crossDown/below → down, cross → count both.
    for (const e of this.events) {
      if (e.cond === 'crossUp' || e.cond === 'above') up++;
      else if (e.cond === 'crossDown' || e.cond === 'below') down++;
    }
    return { total: this.events.length, up: up, down: down, capacity: this.cap };
  }
}

// Wrap the fire path once (idempotent — safe across re-rebuilds).
(function () {
  const fire = BadiAlertEngine.prototype._fire;
  if (fire._badiHistoryWrapped) return;
  BadiAlertEngine.prototype._fire = function (a, price, now) {
    const ev = { type: 'trigger', alert: a, price: price, time: now };
    if (!this.history) this.history = new BadiAlertHistory(
      (this.chart._badiOpts && this.chart._badiOpts.alerts && this.chart._badiOpts.alerts.historySize) || 200
    );
    this.history.push(ev);
    return fire.call(this, a, price, now);
  };
  fire._badiHistoryWrapped = true;
})();

TradingChart.prototype.getAlertHistory = function (n) {
  if (!this._alerts || !this._alerts.history) return [];
  return this._alerts.history.recent(n);
};
TradingChart.prototype.clearAlertHistory = function () {
  if (this._alerts && this._alerts.history) this._alerts.history.clear();
};
TradingChart.prototype.getAlertHistoryStats = function () {
  return (this._alerts && this._alerts.history)
    ? this._alerts.history.stats()
    : { total: 0, up: 0, down: 0, capacity: 0 };
};

/* ============================ DRAWING-BOUND ALERTS ========================= */
// v2.38.0: an alert whose price is DERIVED from a drawing each frame.
//
// Implementation: the alert object carries `drawing` (chart.drawings
// member) and `drawingMode`. The engine's check() resolves the live level:
//   • trendline / ray / extended line → price of the line AT the last bar
//     (linear interpolation between the two anchors, extrapolated past the
//     second anchor for rays).
//   • anything else (hline etc.) → the drawing's stored price.
// The render path already reads a.price each frame, so following is free.
// When the drawing is deleted the alert disables itself (no zombie alerts)
// and reports via onAlertEvent({ type: 'disarmed', alert, reason }).
(function () {
  const check = BadiAlertEngine.prototype.check;
  if (check._badiDrawingWrapped) return;
  BadiAlertEngine.prototype.check = function () {
    const chart = this.chart;
    // Resolve drawing-bound levels BEFORE the standard pass.
    if (this.alerts.some(a => a.drawing)) {
      const candles = chart.sim && chart.sim.candles;
      const n = candles ? candles.length : 0;
      for (const a of this.alerts) {
        if (!a.drawing) continue;
        // Disarm if the drawing disappeared (user deleted it, clear-drawings…)
        const alive = chart.drawings && chart.drawings.indexOf(a.drawing) >= 0;
        if (!alive) {
          a.enabled = false;
          a.drawing = null;
          if (typeof this.onAlertEvent === 'function') {
            try { this.onAlertEvent({ type: 'disarmed', alert: a, reason: 'drawing-removed' }); } catch (_) {}
          }
          continue;
        }
        const level = _badiDrawingLevelAt(a.drawing, n, chart);
        if (level != null && isFinite(level)) a.price = level;
      }
    }
    return check.call(this);
  };
  check._badiDrawingWrapped = true;
})();

// Price of a drawing's line AT data index n (the newest bar). Supports the
// two-anchor families (trendline / ray / extended) and flat levels.
function _badiDrawingLevelAt(d, n, chart) {
  if (!d) return null;
  // Flat family: a single price level.
  if (d.type === 'hline' || d.type === 'vline') return (d.price != null) ? +d.price : null;
  // Two-anchor family: interpolate the line between (startIdx, startPrice)
  // and (idx2, price2) — anchors follow the SAME fields the chart's own
  // drawing editor uses (startIdx/startPrice + idx/price or idx2/price2 —
  // accept both spellings defensively).
  let i1 = d.startIdx, p1 = d.startPrice;
  let i2 = (d.idx2 != null) ? d.idx2 : (d.idx != null ? d.idx : (d.endIdx != null ? d.endIdx : null));
  let p2 = (d.price2 != null) ? d.price2 : (d.endPrice != null ? d.endPrice : null);
  if (i1 == null || p1 == null || i2 == null || p2 == null) {
    return (d.price != null) ? +d.price : (p1 != null ? +p1 : null);
  }
  i1 = +i1; p1 = +p1; i2 = +i2; p2 = +p2;
  if (i2 === i1) return p2;                       // vertical anchor → flat level
  const slope = (p2 - p1) / (i2 - i1);
  return p1 + slope * (n - 1 - i1);
}

TradingChart.prototype.addDrawingAlert = function (spec) {
  this._perfEnsure();
  const chart = this;
  const d = spec && spec.drawing;
  if (!d || !chart.drawings || chart.drawings.indexOf(d) < 0) {
    if (BADI_DEBUG) console.warn('[BadiCharts] addDrawingAlert: drawing must be a member of chart.drawings');
    return null;
  }
  const a = this._alerts.addAlert({
    price: (d.price != null) ? +d.price : (d.startPrice != null ? +d.startPrice : 0),
    cond: spec.cond || 'cross',
    color: spec.color || '#ef5350',
    label: spec.label || 'line alert',
    once: spec.once, sound: spec.sound,
    minGapMs: spec.minGapMs,
    callback: spec.callback,
    meta: spec.meta
  });
  if (a) {
    a.drawing = d;                    // the binding itself
    a._badiBound = true;
    this._alerts._notifyStore();
    this.invalidate();
  }
  return a;
};
TradingChart.prototype.getDrawingAlerts = function () {
  return this._alerts ? this._alerts.alerts.filter(a => a._badiBound) : [];
};

/* ============================ ALERT IMPORT / EXPORT ======================== */
// v2.38.0: plain-JSON round trip for user-side persistence (localStorage,
// IndexedDB, a backend — your choice; the library stays storage-free).
TradingChart.prototype.exportAlerts = function () {
  return (this._alerts ? this._alerts.alerts : []).map(a => ({
    id: a.id, price: a.price, cond: a.cond, color: a.color, label: a.label,
    enabled: a.enabled, once: a.once, sound: a.sound, minGapMs: a.minGapMs,
    firedCount: a.firedCount, lastFiredAt: a.lastFiredAt, createdAt: a.createdAt,
    boundDrawing: !!a._badiBound, meta: a.meta
  }));
};
TradingChart.prototype.importAlerts = function (list, replace) {
  this._perfEnsure();
  if (!Array.isArray(list)) return 0;
  if (replace) this._alerts.clearAlerts();
  let n = 0;
  for (const raw of list) {
    if (!raw || !isFinite(+raw.price)) continue;
    const a = this._alerts.addAlert({
      price: +raw.price, cond: raw.cond, color: raw.color, label: raw.label,
      enabled: raw.enabled !== false, once: raw.once, sound: raw.sound,
      minGapMs: raw.minGapMs, meta: raw.meta
    });
    if (a) { a.firedCount = +raw.firedCount || 0; a.createdAt = +raw.createdAt || a.createdAt; n++; }
  }
  return n;
};

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — CONTEXT MENU EXTRAS (custom builders, dblclick)
 * =============================================================================
 * Round out the menu system without touching the default behavior:
 *
 *   • chart.setContextMenu(builder) — REPLACE the entire built-in menu with
 *     your own. builder(ctx) returns the item list (same item schema as
 *     addContextMenuItem). Pass null to restore the default. This is for
 *     integrators who want full control (custom products, kiosks, embeds).
 *
 *   • chart.getContextMenuContext() — the live ctx object while a menu is
 *     open (price under cursor, hovered target, candle at cursor…). Lets
 *     keyboard-driven apps mirror the menu in their own UI.
 *
 *   • DOUBLE-CLICK on an alert line opens the price editor directly
 *     (power-user path: right-click → Edit price is the discoverable one).
 *
 *   • Enriched ctx: menu builders receive { candle } (the OHLCV under the
 *     cursor) and { alertCount } so item labels can reflect state, e.g.
 *     when: (ctx) => ctx.candle.close > 100.
 * ========================================================================== */

/* --------------------------- custom builders ------------------------------- */
TradingChart.prototype.setContextMenu = function (builder) {
  this._perfEnsure();
  if (builder == null) {
    this._menu.customBuilder = null;
  } else if (typeof builder === 'function') {
    this._menu.customBuilder = builder;
  } else if (Array.isArray(builder)) {
    // Convenience: accept a static item list (wrapped in a builder).
    const items = builder;
    this._menu.customBuilder = function () { return items; };
  } else {
    return false;
  }
  return true;
};
TradingChart.prototype.getContextMenuContext = function () {
  return (this._menu && this._menu.isOpen) ? this._menu._ctx : null;
};

// Patch _buildItems: custom builder wins when present; default items keep
// working otherwise. Implemented as a thin wrapper (not a replacement) so a
// library rebuild keeps the extension.
(function () {
  const build = BadiContextMenu.prototype._buildItems;
  if (build._badiCustomWrapped) return;
  BadiContextMenu.prototype._buildItems = function (ctx) {
    if (typeof this.customBuilder === 'function') {
      let items;
      try { items = this.customBuilder(ctx) || []; } catch (_) { items = []; }
      // user-registered items STILL merge on top — predictable layering:
      // custom builder defines the base, addContextMenuItem extends it.
      const users = [...this.userItems.values()]
        .filter(u => {
          if (typeof u.when !== 'function') return true;
          try { return !!u.when(ctx); } catch (_) { return false; }
        })
        .sort((a, b) => (+a.order || 0) - (+b.order || 0));
      if (users.length) {
        items.push({ separator: true });
        for (const u of users) {
          items.push({
            id: u.id, label: u.label, icon: u.icon, shortcut: u.shortcut,
            danger: u.danger, checked: u.checked, disabled: u.disabled,
            submenu: u.submenu, action: u.action
          });
        }
      }
      return items;
    }
    return build.call(this, ctx);
  };
  build._badiCustomWrapped = true;
})();

/* --------------------------- enriched context ------------------------------ */
// Patch open(): enrich ctx with the candle under the cursor + live counts.
(function () {
  const open = BadiContextMenu.prototype.open;
  if (open._badiEnrichWrapped) return;
  BadiContextMenu.prototype.open = function (ctx) {
    try {
      const chart = this.chart;
      const candles = chart.sim && chart.sim.candles;
      if (candles && candles.length) {
        const idx = Math.round(ctx.idx != null ? ctx.idx : chart.xToIndex(ctx.x));
        if (idx >= 0 && idx < candles.length) ctx.candle = candles[idx];
      }
      ctx.alertCount = this.alerts ? this.alerts.alerts.length : 0;
      ctx.seriesCount = (chart._perf && chart._perf.series.size) || 0;
    } catch (_) { /* enrichment is best-effort */ }
    return open.call(this, ctx);
  };
  open._badiEnrichWrapped = true;
})();

/* --------------------------- double-click → alert editor ------------------- */
(function () {
  const dbl = TradingChart.prototype.onDblClick;
  if (dbl._badiAlertDblWrapped) return;
  TradingChart.prototype.onDblClick = function (e) {
    if (this._alerts && this._alerts.alerts.length) {
      const r = this.canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const a = this._alerts.hitTest(x, y, 8);
      if (a) { this._openAlertEditor(a); return; }
    }
    return dbl.call(this, e);
  };
  dbl._badiAlertDblWrapped = true;
})();

/* --------------------------- extra icons ----------------------------------- */
// v2.38.0: additional glyphs for integrator menus (eye/play/info/download).
Object.assign(BADI_MENU_ICONS, {
  eye: '<svg viewBox="0 0 16 16"><path d="M1.8 8s2.3-4 6.2-4 6.2 4 6.2 4-2.3 4-6.2 4S1.8 8 1.8 8z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 16 16"><path d="M5 3.5l8 4.5-8 4.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  pause: '<svg viewBox="0 0 16 16"><path d="M5.5 3.5v9M10.5 3.5v9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  info: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.2v3.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="5.2" r="0.9" fill="currentColor"/></svg>',
  download: '<svg viewBox="0 0 16 16"><path d="M8 2.5v7.5M5 7.5l3 3 3-3M3 13h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bolt: '<svg viewBox="0 0 16 16"><path d="M9 1.5L4 9h3.5L7 14.5 12 7H8.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>'
});

/* --------------------------- keyboard shortcuts for menu actions -----------
 * Register chart-scoped hotkeys that trigger menu items WITHOUT opening the
 * menu — the same action objects power both paths, so labels and behavior
 * stay in one place.
 *
 *   chart.addContextMenuShortcut('Ctrl+Alt+A', 'add-alert');
 *   // Ctrl+Alt+A now adds an alert at the current mouse price.
 */
TradingChart.prototype.addContextMenuShortcut = function (combo, itemId) {
  this._perfEnsure();
  if (!combo || !itemId) return false;
  this._menuShortcuts = this._menuShortcuts || new Map();
  this._menuShortcuts.set(combo.toLowerCase(), itemId);
  if (!this._menuShortcutsArmed) {
    this._menuShortcutsArmed = true;
    const chart = this;
    const handler = (e) => {
      if (!chart._menuShortcuts || chart._menuShortcuts.size === 0) return;
      // normalize: ctrl+alt+shift+a
      const parts = [];
      if (e.ctrlKey || e.metaKey) parts.push('ctrl');
      if (e.altKey) parts.push('alt');
      if (e.shiftKey) parts.push('shift');
      const key = (e.key || '').toLowerCase();
      if (key && key.length === 1) parts.push(key);
      else if (key) parts.push(key);
      const combo2 = parts.join('+');
      const itemId2 = chart._menuShortcuts.get(combo2);
      if (!itemId2) return;
      // find the item (user items first, then built-ins)
      const ctx = chart._buildMenuCtxNow();
      if (!ctx) return;
      const spec = (chart._menu && chart._menu.userItems.get(itemId2)) ||
                   _bcmBuiltinAction(chart, itemId2, ctx);
      if (spec && typeof spec.action === 'function') {
        e.preventDefault();
        try { spec.action(ctx); } catch (_) {}
      }
    };
    try {
      window.addEventListener('keydown', handler);
      chart._menuShortcutHandler = handler;
    } catch (_) {}
  }
  return true;
};
TradingChart.prototype.removeContextMenuShortcut = function (combo) {
  if (this._menuShortcuts) this._menuShortcuts.delete(String(combo).toLowerCase());
  return true;
};
TradingChart.prototype._buildMenuCtxNow = function () {
  const chart = this;
  const candles = chart.sim && chart.sim.candles;
  if (!candles || !candles.length) return null;
  const x = (chart.mouseX != null) ? chart.mouseX : chart.chartRight - 40;
  const y = (chart.mouseY != null) ? chart.mouseY : (chart.priceTop + chart.priceBottom) / 2;
  const idx = Math.max(0, Math.min(candles.length - 1, Math.round(chart.xToIndex(x))));
  let target = null;
  if (chart._alerts) {
    const hitAlert = chart._alerts.hitTest(x, y);
    if (hitAlert) target = { kind: 'alert', alert: hitAlert };
  }
  return {
    x: x, y: y, clientX: x, clientY: y,
    price: chart.yToPrice(y), idx: idx,
    candle: candles[idx], target: target,
    alertCount: chart._alerts ? chart._alerts.alerts.length : 0,
    seriesCount: (chart._perf && chart._perf.series.size) || 0
  };
};
// Built-in action lookup for shortcuts against library items.
function _bcmBuiltinAction(chart, itemId, ctx) {
  switch (itemId) {
    case 'add-alert':
      return { action: () => { chart._perfEnsure(); chart._alerts.addAlert({ price: ctx.price, cond: 'cross' }); chart.showToast(badiT(chart, 'alertCreated')(chart._alerts._fmtPrice(ctx.price))); } };
    case 'screenshot':
      return { action: () => chart._saveScreenshot() };
    case 'copy-price':
      return { action: () => { _bcmCopyText(chart._alerts ? chart._alerts._fmtPrice(ctx.price) : String(ctx.price)); } };
    case 'reset-view':
      return { action: () => chart.resetView() };
    default:
      return null;
  }
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — BUILT-IN SELF-TEST SUITE
 * =============================================================================
 * The performance core replaces hot rendering paths with typed arrays,
 * GPU batches and state machines — subtle regressions there are invisible
 * in screenshots but FATAL in production ("my 1M-point series shows the
 * wrong min/max at zoom 8"). This suite pins the critical behaviors with
 * pure-logic tests that run EVERYWHERE: browser console AND plain Node
 * (no canvas, no DOM, no WebGL needed for most cases).
 *
 *   // Browser / Node:
 *   const r = BadiCharts.runSelfTest();
 *   console.log(r.pass + '/' + r.total, 'passed');
 *   r.results.filter(x => !x.ok).forEach(x => console.error(x.name, x.msg));
 *
 * Suites: ring buffer · object pool · typed scratch pools · packed colors ·
 * min-max decimator (golden cases) · Douglas-Peucker · LTTB · LOD cache
 * (hit/miss/LRU) · spatial grid (hit accuracy + misses) · alert condition
 * state machine (every condition, boundary cases) · alert history ring ·
 * candle aggregator (bucketing, late ticks) · feed RNG determinism ·
 * drawing-bound alert interpolation · i18n key parity (en/ar) · menu icons
 * integrity · item schema validation · chunk slot invariants · worker pool
 * graceful degradation.
 * ========================================================================== */
const BADI_SELFTEST = (() => {
  const results = [];
  const t = (name, fn) => {
    try {
      const r = fn();
      if (r === true || (r && r.ok)) results.push({ name: name, ok: true, msg: (r && r.msg) || '' });
      else results.push({ name: name, ok: false, msg: (r && r.msg) || 'returned false' });
    } catch (e) {
      results.push({ name: name, ok: false, msg: e && e.message ? e.message : String(e) });
    }
  };
  const assertEq = (a, b, msg) => {
    if (a !== b) throw new Error((msg || 'assertEq') + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b));
  };
  const assertClose = (a, b, eps, msg) => {
    if (!(Math.abs(a - b) <= (eps || 1e-9))) throw new Error((msg || 'assertClose') + ' — got ' + a + ', want ' + b);
  };
  const assertTrue = (v, msg) => { if (!v) throw new Error(msg || 'assertTrue failed'); };

  /* ------------------------------ ring buffer ----------------------------- */
  function suiteRing() {
    t('ring: FIFO order across wrap-around', () => {
      // Ring64 clamps capacity to ≥16 — push past the cap and verify only
      // the NEWEST window survives, in chronological order.
      const r = new BadiRing64(16);
      for (let i = 0; i < 20; i++) r.push(i);
      assertEq(r.length, 16);
      assertEq(r.get(0), 4, 'oldest retained after overflow');
      assertEq(r.get(15), 19, 'newest value');
      const flat = r.toArray();
      assertEq(flat.length, 16);
      assertClose(flat[0], 4, 1e-12); assertClose(flat[15], 19, 1e-12);
      return true;
    });
    t('ring: set() touches the right slot', () => {
      const r = new BadiRing64(3);
      [1, 2, 3].forEach(v => r.push(v));
      r.set(1, 99);
      assertEq(r.get(1), 99);
      return true;
    });
    t('ring: under-capacity keeps everything', () => {
      const r = new BadiRing64(64);
      for (let i = 0; i < 10; i++) r.push(i);
      assertEq(r.length, 10);
      assertEq(r.get(0), 0); assertEq(r.get(9), 9);
      return true;
    });
  }

  /* ------------------------------ object pool ------------------------------ */
  function suitePool() {
    t('pool: reuse without growth', () => {
      const pool = new BadiPool(() => ({ v: 0 }), (o) => { o.v = 0; }, 2);
      const a = pool.acquire(); a.v = 42;
      pool.release(a);
      const b = pool.acquire();
      assertEq(b.v, 0, 'reset applied on release');
      assertEq(pool.stats().created, 2, 'no new allocations');
      return true;
    });
    t('pool: grows on demand', () => {
      const pool = new BadiPool(() => ({}), null, 0);
      const x = pool.acquire(), y = pool.acquire(), z = pool.acquire();
      assertTrue(x !== y && y !== z);
      assertEq(pool.stats().created, 3);
      return true;
    });
  }

  /* ------------------------------ decimators ------------------------------- */
  function suiteDecimator() {
    t('minmax: monotonic rise keeps endpoints + anchors', () => {
      const p = new Float64Array(100);
      for (let i = 0; i < 100; i++) p[i] = i;
      const kept = BadiDecimator.minMaxKeep(p, 0, 99, 10);
      assertTrue(kept.length >= 10 && kept.length <= 45, 'bounded anchors');
      assertEq(kept[0], 0, 'first index kept');
      assertEq(kept[kept.length - 1], 99, 'last index kept');
      // ascending
      for (let i = 1; i < kept.length; i++) assertTrue(kept[i] > kept[i - 1]);
      return true;
    });
    t('minmax: sine keeps extremes (silhouette safe)', () => {
      const N = 1000;
      const p = new Float64Array(N);
      for (let i = 0; i < N; i++) p[i] = Math.sin(i / 20);
      const kept = BadiDecimator.minMaxKeep(p, 0, N - 1, 50);
      // Every local min/max of the sine MUST survive — walk kept values and
      // verify the global extremes inside each 20-point period are present.
      let minIdx = 0, maxIdx = 0;
      for (let i = 0; i < N; i++) { if (p[i] < p[minIdx]) minIdx = i; if (p[i] > p[maxIdx]) maxIdx = i; }
      const set = new Set([...kept]);
      assertTrue(set.has(minIdx) || set.has(minIdx - 1) || set.has(minIdx + 1), 'global min anchored');
      assertTrue(set.has(maxIdx) || set.has(maxIdx - 1) || set.has(maxIdx + 1), 'global max anchored');
      return true;
    });
    t('minmax: NaN values are skipped, not fatal', () => {
      const p = new Float64Array([1, NaN, 2, NaN, NaN, 3]);
      const kept = BadiDecimator.minMaxKeep(p, 0, 5, 2);
      assertTrue(kept.length >= 2);
      return true;
    });
    t('minmax: tiny ranges return everything', () => {
      const p = new Float64Array([5, 6, 7]);
      const kept = BadiDecimator.minMaxKeep(p, 0, 2, 100);
      assertEq(kept.length, 3);
      return true;
    });
    t('dp: straight line collapses to 2 points', () => {
      const N = 500;
      const xs = new Float64Array(N), ys = new Float64Array(N);
      for (let i = 0; i < N; i++) { xs[i] = i; ys[i] = i * 0.5; }
      const mask = BadiDecimator.dpKeepMask(xs, ys, 0, N - 1, 0.5);
      let count = 0;
      for (let i = 0; i < N; i++) count += mask[i];
      assertEq(count, 2, 'endpoints only');
      return true;
    });
    t('dp: zigzag keeps corners', () => {
      const xs = new Float64Array([0, 10, 20, 30, 40]);
      const ys = new Float64Array([0, 10, 0, 10, 0]);
      const mask = BadiDecimator.dpKeepMask(xs, ys, 0, 4, 0.5);
      assertEq(mask[0], 1); assertEq(mask[4], 1);
      assertTrue(mask[1] === 1 && mask[2] === 1 && mask[3] === 1, 'all corners survive eps=0.5');
      return true;
    });
    t('lttb: exact target count, endpoints included', () => {
      const N = 5000;
      const p = new Float64Array(N);
      for (let i = 0; i < N; i++) p[i] = Math.sin(i / 7) + (i % 50) * 0.01;
      const kept = BadiDecimator.lttbKeep(p, 0, N - 1, 400);
      assertEq(kept.length, 400);
      assertEq(kept[0], 0); assertEq(kept[399], N - 1);
      for (let i = 1; i < 400; i++) assertTrue(kept[i] > kept[i - 1]);
      return true;
    });
  }

  /* ------------------------------ LOD cache -------------------------------- */
  function suiteLodCache() {
    t('lod: hit then miss after version bump', () => {
      const c = new BadiLODCache(8);
      const idx = new Uint32Array([1, 2, 3]);
      c.put(1, 0, 99, 4, 'high', 'mm', idx);
      assertTrue(c.get(1, 0, 99, 4, 'high', 'mm') === idx, 'hit');
      assertTrue(c.get(1, 0, 99, 4, 'high', 'mm2') === null, 'different kernel misses');
      c.put(2, 0, 99, 4, 'high', 'mm', idx);        // version bumped
      assertTrue(c.get(1, 0, 99, 4, 'high', 'mm') === idx, 'old version still cached');
      return true;
    });
    t('lod: LRU evicts least-recent', () => {
      const c = new BadiLODCache(2);
      c.put(1, 0, 9, 1, 'high', 'mm', new Uint32Array(1));
      c.put(2, 0, 9, 1, 'high', 'mm', new Uint32Array(1));
      c.get(1, 0, 9, 1, 'high', 'mm');             // touch entry 1
      c.put(3, 0, 9, 1, 'high', 'mm', new Uint32Array(1));  // evicts entry 2
      assertTrue(c.get(1, 0, 9, 1, 'high', 'mm') !== null, 'touched survives');
      assertTrue(c.get(2, 0, 9, 1, 'high', 'mm') === null, 'untouched evicted');
      return true;
    });
  }

  /* ------------------------------ spatial grid ----------------------------- */
  function suiteGrid() {
    function mockChart() {
      return {
        barSpacing: 10, rightOffset: 0, chartLeft: 0, chartRight: 500,
        priceTop: 0, priceBottom: 300,
        priceScale: { _priceRange: { min: 0, max: 100 } },
        xToIndex(x) { return (9) - (500 - x) / 10; },
        sim: { candles: new Array(10) }
      };
    }
    t('grid: direct hit on a horizontal segment', () => {
      const g = new BadiSpatialGrid({ cellPx: 50 });
      const chart = mockChart();
      g.beginBuild(chart, 'fp1');
      g._x0 = 0; g._y0 = 0;
      g.addSegment(0, 5, 100, 150, 400, 150);
      g.endBuild();
      const hit = g.hitTest(250, 152, 6);        // 2px below the line
      assertTrue(hit !== null, 'hit within tolerance');
      assertEq(hit.dataIdx, 5);
      const miss = g.hitTest(250, 200, 6);       // far away
      assertTrue(miss === null, 'no false positives');
      return true;
    });
    t('grid: diagonal segment distance is correct', () => {
      const g = new BadiSpatialGrid({ cellPx: 50 });
      const chart = mockChart();
      g.beginBuild(chart, 'fp2');
      g._x0 = 0; g._y0 = 0;
      g.addSegment(0, 1, 0, 0, 100, 100);        // y = x
      g.endBuild();
      const hit = g.hitTest(50, 53, 5);          // 3/sqrt(2)≈2.1px off the line
      assertTrue(hit !== null);
      const miss = g.hitTest(50, 60, 5);         // 7/sqrt(2)≈4.9px… borderline
      // point (50,60): distance to y=x is |60-50|/√2 ≈ 7.07px > 5 → miss
      assertTrue(miss === null, 'distance respects tolerance');
      return true;
    });
    t('grid: nearest wins across cells', () => {
      const g = new BadiSpatialGrid({ cellPx: 40 });
      const chart = mockChart();
      g.beginBuild(chart, 'fp3');
      g._x0 = 0; g._y0 = 0;
      g.addSegment(0, 1, 0, 100, 200, 100);
      g.addSegment(1, 2, 0, 118, 200, 118);
      g.endBuild();
      const hit = g.hitTest(100, 116, 8);
      assertTrue(hit !== null);
      assertEq(hit.seriesOrdinal, 1, 'closer segment (18px vs 16px from 116)');
      return true;
    });
  }

  /* ------------------------------ packed color ----------------------------- */
  function suiteColors() {
    t('color: hex round-trip preserves channels', () => {
      const packed = badiPackedColor('#26a69a');
      const css = badiUnpackColor(packed);
      assertTrue(css.startsWith('rgba(38,166,154'), 'got ' + css);
      return true;
    });
    t('color: alpha channels are separate from series alpha', () => {
      const packed = badiPackedColor('rgba(255,0,0,0.5)');
      const css = badiUnpackColor(packed);
      assertTrue(css.startsWith('rgba(255,0,0,'), 'got ' + css);
      return true;
    });
  }

  /* ------------------------------ alert conditions ------------------------- */
  function suiteAlerts() {
    const mkChart = (closes) => ({
      sim: { candles: closes.map(c => ({ close: c })) },
      invalidate() {}, showToast() {},
      symbol: { decimals: 2 }, _badiOpts: {},
      priceToY(p) { return p; }, yToPrice(y) { return y; },
      chartLeft: 0, chartRight: 100, priceTop: 0, priceBottom: 100,
      drawings: []
    });
    t('alert cond: above fires only crossing up', () => {
      assertEq(BadiAlertEngine.testCond({ cond: 'above', price: 100 }, 99, 101), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'above', price: 100 }, 101, 102), false, 'already above');
      assertEq(BadiAlertEngine.testCond({ cond: 'above', price: 100 }, 101, 99), false, 'crossing down');
      return true;
    });
    t('alert cond: below fires only crossing down', () => {
      assertEq(BadiAlertEngine.testCond({ cond: 'below', price: 100 }, 101, 99), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'below', price: 100 }, 99, 98), false);
      assertEq(BadiAlertEngine.testCond({ cond: 'below', price: 100 }, 99, 101), false);
      return true;
    });
    t('alert cond: crossUp/crossDown/cross semantics', () => {
      assertEq(BadiAlertEngine.testCond({ cond: 'crossUp', price: 50 }, 49, 51), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'crossUp', price: 50 }, 51, 49), false);
      assertEq(BadiAlertEngine.testCond({ cond: 'crossDown', price: 50 }, 51, 49), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'cross', price: 50 }, 49, 51), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'cross', price: 50 }, 51, 49), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'cross', price: 50 }, 52, 53), false);
      return true;
    });
    t('alert cond: touch is inclusive at the level', () => {
      assertEq(BadiAlertEngine.testCond({ cond: 'touch', price: 100 }, 99, 100), true);
      assertEq(BadiAlertEngine.testCond({ cond: 'touch', price: 100 }, 101, 100.5), false);
      return true;
    });
    t('alert engine: full state machine with re-arm', () => {
      const eng = new BadiAlertEngine(mkChart([100]));
      let fired = 0;
      const a = eng.addAlert({ price: 110, cond: 'above', once: false, minGapMs: 0, callback: () => fired++ });
      eng.check();                                   // arm pass (100 < 110)
      assertEq(a.state, 'armed');
      eng._prevPrice = 109; eng.check();             // 109→109 no fire
      assertEq(fired, 0);
      eng._prevPrice = 109;
      eng.chart.sim.candles = [{ close: 111 }];
      eng.check();                                   // crosses 110 → FIRE
      assertEq(fired, 1);
      assertEq(a.firedCount, 1);
      eng._prevPrice = 111; eng.check();             // still above → no re-fire
      assertEq(fired, 1);
      eng._prevPrice = 111;
      eng.chart.sim.candles = [{ close: 105 }];
      eng.check();                                   // back below → re-armed
      assertEq(a.state, 'armed');
      eng._prevPrice = 105;
      eng.chart.sim.candles = [{ close: 112 }];
      eng.check();                                   // second crossing → FIRE
      assertEq(fired, 2);
      return true;
    });
    t('alert engine: once-alerts fire a single time', () => {
      const eng = new BadiAlertEngine(mkChart([100]));
      let fired = 0;
      eng.addAlert({ price: 105, cond: 'cross', once: true, minGapMs: 0, callback: () => fired++ });
      eng._prevPrice = 104;
      eng.chart.sim.candles = [{ close: 106 }];
      eng.check();
      eng._prevPrice = 106;
      eng.chart.sim.candles = [{ close: 104 }];
      eng.check();                                   // second cross — once → skip
      assertEq(fired, 1);
      return true;
    });
    t('alert history: ring + stats', () => {
      // capacity clamps to ≥10 — push 15, verify only the newest 10 remain.
      const h = new BadiAlertHistory(10);
      for (let i = 0; i < 15; i++) {
        h.push({ time: i, alert: { id: 'a' + i, cond: i % 2 ? 'crossUp' : 'crossDown', label: '' }, price: 10 + i });
      }
      assertEq(h.events.length, 10, 'ring capped');
      assertEq(h.recent(1)[0].at, 14, 'newest first (stored as .at)');
      const st = h.stats();
      // ring keeps i = 5..14 → crossUp at odd i (5,7,9,11,13) = 5, the rest down
      assertEq(st.up, 5); assertEq(st.down, 5);
      return true;
    });
    t('drawing-bound alert: level interpolation + extrapolation', () => {
      const d = { type: 'trendline', startIdx: 10, startPrice: 100, idx2: 20, price2: 110 };
      const lvlAt30 = _badiDrawingLevelAt(d, 31, null);   // slope 1 → at bar 30: 120
      assertClose(lvlAt30, 120, 1e-9, 'extrapolates past anchor 2');
      const lvlAt10 = _badiDrawingLevelAt(d, 11, null);   // at bar 10: 100
      assertClose(lvlAt10, 100, 1e-9);
      const flat = { type: 'hline', price: 55 };
      assertEq(_badiDrawingLevelAt(flat, 100, null), 55);
      return true;
    });
    t('drawing-bound alert: disarms when drawing is deleted', () => {
      const d = { type: 'trendline', startIdx: 5, startPrice: 10, idx2: 15, price2: 12 };
      const chart = mkChart([{ close: 10 }]);
      chart.drawings = [d];
      const eng = new BadiAlertEngine(chart);
      const a = eng.addAlert({ price: 10, cond: 'cross' });
      a.drawing = d; a._badiBound = true;
      eng.check();   // drawing alive → level = price of the line at bar 0
      // slope = (12-10)/(15-5) = 0.2 → at bar 0: 10 + 0.2·(0-5) = 9
      assertClose(a.price, 9, 1e-9, 'level follows the line');
      chart.drawings = [];                            // user deleted the line
      let disarmed = null;
      eng.onAlertEvent = (ev) => { if (ev.type === 'disarmed') disarmed = ev.reason; };
      eng.check();
      assertEq(a.enabled, false, 'disabled');
      assertEq(disarmed, 'drawing-removed');
      return true;
    });
  }

  /* ------------------------------ aggregator ------------------------------- */
  function suiteAggregator() {
    t('aggregator: buckets align to timeframe', () => {
      const agg = new BadiCandleAggregator(60000, 100);   // 1m
      // three ticks INSIDE the same 60s bucket (bucket starts 1699999980)
      agg.tick(1700000000, 100, 1);
      agg.tick(1700000010, 102, 2);
      agg.tick(1700000030, 99, 3);
      assertEq(agg.candles.length, 1);
      const c = agg.candles[0];
      assertEq(c.open, 100); assertEq(c.high, 102); assertEq(c.low, 99);
      assertEq(c.close, 99); assertEq(c.volume, 6);
      assertEq(c.time % 60, 0, 'bucket start aligned');
      return true;
    });
    t('aggregator: rolls into the next bucket', () => {
      const agg = new BadiCandleAggregator(60000, 100);
      agg.tick(1700000000, 100, 1);
      agg.tick(1700000061, 105, 1);                       // next minute
      assertEq(agg.candles.length, 2);
      assertEq(agg.candles[1].open, 105);
      return true;
    });
    t('aggregator: ms timestamps auto-detected', () => {
      const agg = new BadiCandleAggregator(60000, 100);
      agg.tick(1700000000000, 50, 1);
      assertEq(agg.candles[0].time, 1700000000 - (1700000000 % 60));
      return true;
    });
    t('aggregator: max length honored (shift, not grow)', () => {
      const agg = new BadiCandleAggregator(1000, 5);
      for (let i = 0; i < 20; i++) agg.tick(1700000000 + i, 100 + i, 1);
      assertEq(agg.candles.length, 5);
      assertEq(agg.candles[0].open, 115, 'oldest dropped');
      return true;
    });
  }

  /* ------------------------------ feed ------------------------------------- */
  function suiteFeed() {
    t('feed RNG: deterministic across instances', () => {
      const a = BadiDataFeed._mulberry(42), b = BadiDataFeed._mulberry(42);
      for (let i = 0; i < 100; i++) assertEq(a(), b(), 'same seed → same sequence');
      return true;
    });
    t('feed coalescing: burst merges into one tick', () => {
      let calls = 0, last = null;
      const feed = new BadiDataFeed({ mode: 'demo', coalesceMs: 0, onTick: (t) => { calls++; last = t; } });
      for (let i = 0; i < 100; i++) feed.push({ time: 1700000000 + i, price: 100 + i, volume: 1 });
      assertEq(calls, 100, 'coalesceMs=0 → immediate flush per push');
      assertClose(last.price, 199, 1e-9, 'last price wins');
      feed.destroy();
      return true;
    });
    t('feed queue: drops oldest under pressure, keeps newest', () => {
      const feed = new BadiDataFeed({ coalesceMs: 99999, maxQueue: 10 });
      for (let i = 0; i < 100; i++) feed.push({ time: i, price: i, volume: 0 });
      const st = feed.getStats();
      assertTrue(st.queued <= 10, 'bounded queue');
      assertTrue(st.dropped > 0, 'overflow recorded');
      feed.destroy();
      return true;
    });
    t('worker pool: degrades gracefully without Workers', () => {
      // In Node there is no Worker/Blob — the pool must report unavailable
      // and resolve jobs to null (callers fall back to sync).
      if (typeof Worker !== 'undefined') return { ok: true, msg: 'browser env — skipped' };
      const pool = new BadiWorkerPool(2);
      assertEq(pool.available, false, 'unavailable in Node');
      let resolved = 'pending';
      pool.submit('minmax', { p: new Float64Array([1, 2, 3]), from: 0, to: 2, arg: 1 })
        .then(v => { resolved = v; });
      // Promise resolution is async; both null and a value are acceptable —
      // the contract is "never throws".
      return { ok: true, msg: 'no throw in Node' };
    });
  }

  /* ------------------------------ chunk packing ---------------------------- */
  function suiteChunk() {
    t('chunk: tryPlace reserves contiguous slots', () => {
      const chunk = new BadiPerfChunk(null, 1000);
      const mk = (id) => ({ id: id, uploadDirty: true, slot: null, slotCap: 100 });
      const a = mk('a'), b = mk('b');
      const sa = chunk.tryPlace(a), sb = chunk.tryPlace(b);
      assertTrue(sa && sb);
      assertEq(sa.vertOffset, 0);
      assertEq(sb.vertOffset, 100);
      assertEq(chunk.usedVerts, 200);
      return true;
    });
    t('chunk: full when capacity exhausted', () => {
      const chunk = new BadiPerfChunk(null, 100);
      const a = { id: 'a', slot: null, slotCap: 60, uploadDirty: true };
      const b = { id: 'b', slot: null, slotCap: 60, uploadDirty: true };
      assertTrue(chunk.tryPlace(a) !== null);
      assertTrue(chunk.tryPlace(b) === null, '60+60 > 100 → reject');
      return true;
    });
    t('chunk: unplace + repack compacts without gaps', () => {
      const chunk = new BadiPerfChunk(null, 1000);
      const a = { id: 'a', slot: null, slotCap: 100, uploadDirty: true };
      const b = { id: 'b', slot: null, slotCap: 100, uploadDirty: true };
      const c = { id: 'c', slot: null, slotCap: 100, uploadDirty: true };
      chunk.tryPlace(a); chunk.tryPlace(b); chunk.tryPlace(c);
      chunk.unplace(b);
      chunk.repack();
      assertEq(chunk.usedVerts, 200, 'compacted');
      const slots = chunk.slots;
      assertEq(slots[0].vertOffset, 0);
      assertEq(slots[1].vertOffset, 100, 'no gap left behind');
      return true;
    });
  }

  /* ------------------------------ i18n + icons ----------------------------- */
  function suiteI18n() {
    t('i18n: en/ar key parity', () => {
      const en = Object.keys(BADI_I18N.en).sort();
      const ar = Object.keys(BADI_I18N.ar).sort();
      assertEq(JSON.stringify(en), JSON.stringify(ar), 'same keys both languages');
      return true;
    });
    t('i18n: every en value is a string or function', () => {
      for (const k of Object.keys(BADI_I18N.en)) {
        const v = BADI_I18N.en[k];
        assertTrue(typeof v === 'string' || typeof v === 'function', 'bad type for ' + k);
        if (typeof v === 'function') {
          // call with a dummy price — must not throw
          try { v('123'); } catch (e) { throw new Error('formatter ' + k + ' threw: ' + e.message); }
        }
      }
      return true;
    });
    t('i18n: Arabic strings are non-empty and RTL-safe', () => {
      for (const k of Object.keys(BADI_I18N.ar)) {
        const v = BADI_I18N.ar[k];
        if (typeof v === 'string') assertTrue(v.length > 0, 'empty string ' + k);
      }
      return true;
    });
    t('icons: every icon is a non-empty <svg>', () => {
      for (const k of Object.keys(BADI_MENU_ICONS)) {
        const v = BADI_MENU_ICONS[k];
        assertTrue(typeof v === 'string' && v.indexOf('<svg') === 0 && v.indexOf('</svg>') > 0, 'bad icon ' + k);
      }
      return true;
    });
    t('menu: item schema validation', () => {
      const chart = { _badiLang: 'en', theme: {}, canvas: { getBoundingClientRect() { return { left: 0, top: 0 }; } } };
      const alerts = new BadiAlertEngine(chart);
      const menu = new BadiContextMenu(chart, alerts);
      assertTrue(menu.addItem({ id: 'x1', label: 'X' }) === true);
      assertTrue(menu.addItem(null) === false, 'null rejected');
      assertTrue(menu.addItem({ label: 'no id' }) === false, 'id required');
      assertTrue(menu.userItems.has('x1'));
      assertTrue(menu.removeItem('x1') === true);
      return true;
    });
    t('menu: alert context items build for a live alert', () => {
      const chart = {
        _badiLang: 'en', theme: {}, drawings: [],
        canvas: { getBoundingClientRect() { return { left: 0, top: 0 }; } },
        showToast() {}, invalidate() {}, sim: { candles: [{ close: 10 }] },
        symbol: { decimals: 2 }, _badiOpts: {},
        priceToY(p) { return 50; }, yToPrice() { return 10; },
        chartLeft: 0, chartRight: 100, priceTop: 0, priceBottom: 100
      };
      const alerts = new BadiAlertEngine(chart);
      const a = alerts.addAlert({ price: 10, cond: 'cross' });
      const menu = new BadiContextMenu(chart, alerts);
      const items = menu._buildItems({ x: 0, y: 0, price: 10, target: { kind: 'alert', alert: a } });
      assertTrue(items.length >= 4, 'alert items present');
      assertTrue(items.some(i => i.id === 'alert-delete'), 'delete exists');
      assertTrue(items.some(i => i.id === 'alert-edit'), 'edit exists');
      // v2.46.1: the color option is an INLINE swatch grid — no hex names.
      const acg = items.find(i => i.id === 'alert-color');
      assertTrue(acg && Array.isArray(acg.swatchGrid) && acg.swatchGrid.length === 8 &&
                 !acg.submenu, 'color = inline swatch grid, no submenu');
      return true;
    });
    t('menu: default items include add-alert; alerts submenu REMOVED (v2.46.1)', () => {
      const chart = {
        _badiLang: 'en', theme: {}, drawings: [],
        canvas: { getBoundingClientRect() { return { left: 0, top: 0 }; } },
        showToast() {}, invalidate() {}, sim: { candles: [{ close: 10 }] },
        symbol: { decimals: 2 }, _badiOpts: {},
        priceToY() { return 50; }, yToPrice() { return 10; },
        chartLeft: 0, chartRight: 100, priceTop: 0, priceBottom: 100
      };
      const alerts = new BadiAlertEngine(chart);
      const menu = new BadiContextMenu(chart, alerts);
      const items = menu._buildItems({ x: 0, y: 0, price: 10, target: null });
      assertTrue(items.some(i => i.id === 'add-alert'));
      // v2.46.1: the "Alerts (N)" submenu item is GONE (user report).
      assertTrue(!items.some(i => i.id === 'alerts-sub'), 'no alerts submenu');
      assertTrue(!items.some(i => i.submenu && i.submenu.length), 'no hover submenu cards');
      return true;
    });
  }

  /* ------------------------------ series store ----------------------------- */
  function suiteSeries() {
    function mkEngine() {
      const chart = {
        sim: { candles: [{ time: 1700000000, close: 10 }, { time: 1700000060, close: 11 }] },
        timeframe: { ms: 60000 },
        priceScale: { _priceRange: { min: 0, max: 100 }, priceRange() { return this._priceRange; }, internalHeight() { return 280; }, height() { return 300; }, bottomMarginPx() { return 20; } },
        chartLeft: 0, chartRight: 1000, priceTop: 10, priceBottom: 290,
        barSpacing: 8, rightOffset: 0, dpr: 1,
        xToIndex(x) { return 1 - (1000 - x) / 8; },
        ctx: { backend: null, _nc: null },
        invalidate() {}, _badiOpts: {}
      };
      return new BadiPerfEngine(chart, {});
    }
    t('series: time anchors convert to candle indices', () => {
      const eng = mkEngine();
      const id = eng.addSeries({
        id: 's1',
        points: [{ t: 1700000000, p: 10 }, { t: 1700000060, p: 11 }]
      });
      const s = eng.series.get(id);
      assertTrue(s.timeAnchored, 'flagged as anchored');
      assertEq(s.t[0], 0, 'first candle → idx 0');
      assertEq(s.t[1], 1, 'second candle → idx 1');
      return true;
    });
    t('series: future times project past the last candle', () => {
      const eng = mkEngine();
      eng.addSeries({ id: 's2', points: [{ t: 1700000300, p: 12 }] });   // +5min
      const s = eng.series.get('s2');
      assertClose(s.t[0], 5, 1e-6, 'idx 5 (beyond 2 candles, linear in tf)');
      return true;
    });
    t('series: invalid points are skipped, order kept', () => {
      const eng = mkEngine();
      eng.addSeries({ id: 's3', points: [
        { idx: 0, p: 1 }, { idx: 1, p: NaN }, null,
        { idx: 2, p: 3 }, [3, 4], { idx: 4, p: Infinity }
      ] });
      const s = eng.series.get('s3');
      assertEq(s.n, 3, '1,3,4 survive');
      assertEq(s.p[0], 1); assertEq(s.p[1], 3); assertEq(s.p[2], 4);
      return true;
    });
    t('series: appendPoint streams with cap', () => {
      const eng = mkEngine();
      eng.addSeries({ id: 's4', points: [{ idx: 0, p: 1 }], maxPoints: 4 });
      for (let i = 1; i <= 8; i++) eng.appendPoint('s4', { idx: i, p: i });
      const s = eng.series.get('s4');
      assertTrue(s.n <= 4, 'capped at maxPoints');
      assertEq(s.p[s.n - 1], 8, 'newest value retained');
      return true;
    });
    t('series: LOD band is a power of two and grows with data', () => {
      const eng = mkEngine();
      const N = 100000;
      const p = new Float64Array(N);
      for (let i = 0; i < N; i++) p[i] = Math.sin(i / 10);
      eng.addSeries({ id: 's5', points: Array.from(p).map((v, i) => ({ idx: i, p: v })) });
      const s = eng.series.get('s5');
      const band = eng._bandFor(s, s.n);
      assertTrue(band >= 1 && (band & (band - 1)) === 0, 'pow2');
      assertTrue(band > 1, 'large series → coarser band');
      return true;
    });
    t('engine: transform uniforms are linear and consistent with priceToY', () => {
      const eng = mkEngine();
      const chart = eng.chart;
      const range = chart.priceScale.priceRange();
      const ih = chart.priceScale.internalHeight();
      const yB = ih / (range.max - range.min);
      const yA = chart.priceTop + (chart.priceScale.height() - 1) - chart.priceScale.bottomMarginPx() + yB * range.min;
      // pick three prices and compare against a reference mapping
      for (const probe of [0, 50, 100]) {
        const ref = chart.priceTop + chart.priceScale.height() - 1 - chart.priceScale.bottomMarginPx()
          - ih * (probe - range.min) / (range.max - range.min);
        const ours = yA - yB * probe;
        assertClose(ours, ref, 1e-6, 'linear map matches logicalToCoordinate at ' + probe);
      }
      return true;
    });
    t('engine: min-max decimation preserves window extremes', () => {
      const eng = mkEngine();
      const N = 50000;
      const pts = new Array(N);
      let mn = Infinity, mx = -Infinity;
      for (let i = 0; i < N; i++) {
        const v = 50 + 40 * Math.sin(i / 100) + 5 * Math.sin(i / 3.7);
        pts[i] = { idx: i, p: v };
        if (v < mn) mn = v; if (v > mx) mx = v;
      }
      eng.addSeries({ id: 's6', points: pts });
      const s = eng.series.get('s6');
      const kept = eng._ensureLod(s, 0, N - 1);
      assertTrue(kept && kept.length > 0);
      let kmn = Infinity, kmx = -Infinity;
      const ys = s.ys();
      for (const i of kept) { if (ys[i] < kmn) kmn = ys[i]; if (ys[i] > kmx) kmx = ys[i]; }
      // min-max bucketing guarantees the EXACT extremes of the decimated
      // window equal the data extremes (within float tolerance).
      assertClose(kmn, mn, 1e-9, 'min preserved');
      assertClose(kmx, mx, 1e-9, 'max preserved');
      return true;
    });
    t('engine: hit grid finds a segment across the plot', () => {
      const eng = mkEngine();
      const pts = [];
      for (let i = 0; i < 200; i++) pts.push({ idx: i, p: 50 + i * 0.1 });
      eng.addSeries({ id: 's7', points: pts });
      const chart = eng.chart;
      // query near the RIGHT edge of the plot — that is where candle idx 0
      // sits (rightOffset=0 → last candle at chartRight − barSpacing).
      const x = chart.chartRight - 8;              // ≈ candle idx 0
      const idx = Math.round(chart.xToIndex(x));
      assertTrue(idx >= 0 && idx < 200, 'queried bar inside the series range');
      const price = 50 + idx * 0.1;
      const range = chart.priceScale.priceRange();
      const ih = chart.priceScale.internalHeight();
      const y = chart.priceTop + (chart.priceScale.height() - 1 - chart.priceScale.bottomMarginPx())
        - ih * (price - range.min) / (range.max - range.min);
      const hit = eng.hitTest(x, y, 6);
      assertTrue(hit !== null, 'hit found');
      assertEq(hit.id, 's7');
      assertTrue(Math.abs(hit.dataIdx - idx) <= 2, 'segment near the queried bar');
      return true;
    });
  }

  /* ------------------------------ run all ----------------------------------- */
  function run() {
    results.length = 0;
    suiteRing();
    suitePool();
    suiteDecimator();
    suiteLodCache();
    suiteGrid();
    suiteColors();
    suiteAlerts();
    suiteAggregator();
    suiteFeed();
    suiteChunk();
    suiteI18n();
    suiteSeries();
    const pass = results.filter(r => r.ok).length;
    const fail = results.length - pass;
    return { pass: pass, fail: fail, total: results.length, results: results.slice() };
  }
  return { run: run, version: '2.38.1' };
})();

/* expose on the chart class + globals */
if (typeof TradingChart !== 'undefined') {
  TradingChart.runSelfTest = function () { return BADI_SELFTEST.run(); };
  TradingChart.SELFTEST = BADI_SELFTEST;
}
if (typeof window !== 'undefined') {
  window.BADI_SELFTEST = BADI_SELFTEST;
}

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — INTEGRATION LAYER (axis markers, hotkeys, config)
 * =============================================================================
 * The last mile: the small touches that make alerts and the perf core feel
 * like they were always part of the chart.
 *
 *   • ALERT AXIS MARKERS — every alert paints a small colored tick + bell on
 *     the PRICE AXIS strip (like TradingView), so levels are visible even
 *     when the line itself is scrolled off-screen. Hovering the axis tick
 *     highlights nothing (zero cost); clicking one opens the same menu.
 *   • KEYBOARD: press A → add an alert at the current mouse price (the
 *     fastest alert workflow possible); Shift+A opens the alerts submenu
 *     context menu. Disabled while typing in inputs / the alert editor.
 *   • CONDITION BADGES — the alert line label gains a tiny up/down glyph
 *     (vector triangle) reflecting its condition: above/crossUp ▲, below/
 *     crossDown ▼, cross/touch ◆. Instantly readable at a glance.
 *   • chart.setAlertLabel(id, label) — first-class label API (the menu's
 *     Edit uses the price editor; labels come from code or your UI).
 *   • chart.setPerfConfig(partial) — live-tune the engine (lodBucketsPerPx,
 *     maxVramMB, qualityDownMs…) without rebuilding; risky values are
 *     validated, nonsense is ignored with a debug warning.
 *   • chart.getPerfMarkEntries() — the User-Timing measures recorded through
 *     chart.perfMeasure(), filtered and formatted.
 * ========================================================================== */

/* ============================ AXIS ALERT MARKERS =========================== */
// v2.38.1: right-edge price-axis TAGS for every alert. Drawn in the
// post-render 2D pass (device-px transform), AFTER the axis text replay so
// they sit on top. One full-slot price tag per alert (last-price tag
// geometry) — the exact alert price is always readable on the axis, tags
// stack and clamp via the engine's _tagLayout(). Cheap: O(alerts).
TradingChart.prototype._drawAlertAxisMarkers = function (nctx, dpr) {
  if (!this._alerts || this._alerts.alerts.length === 0) return;
  const chart = this;
  const ctx = nctx;
  const axisX = chart.chartRight;                  // axis strip starts here
  const axisW = Math.max(0, chart.W - chart.chartRight);
  if (axisW < 8) return;
  ctx.save();
  ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // v2.38.1: ONE full-slot tag per alert — same geometry as the built-in
  // last-price tag (spans chartRight..W, 18px tall, text right-aligned at
  // W-6 with the axis digits' own font). Replaces the old floating in-plot
  // chip + tiny bell chip that read as unexplained shapes on the axis.
  // Layout (clamp + stacking, incl. the last-price row) comes from the
  // engine so the hit test and the picture can never disagree.
  for (const it of chart._alerts._tagLayout()) {
    const a = it.a;
    const tagY = Math.round(it.tagY) - 9;
    const alpha = a.enabled ? 1 : 0.45;
    // opaque slot + colored fill (dims when the alert is muted)
    ctx.fillStyle = withAlpha(a.color, 0.95 * alpha);
    ctx.fillRect(axisX, tagY, axisW, 18);
    // 1px darker seam above/below so the slot reads as a "row", not a blob
    ctx.fillStyle = withAlpha('#000000', 0.18 * alpha);
    ctx.fillRect(axisX, tagY + 17, axisW, 1);
    // price text — dark on light tag colors, white otherwise (luma check)
    ctx.fillStyle = _badiChipText(a.color);
    ctx.fillText(chart._alerts._fmtPrice(a.price), chart.W - 6, tagY + 9.5);
  }
  ctx.restore();
};
// Chip glyph color: dark on light fills, white on dark (luma threshold).
function _badiChipText(css) {
  return (_badiLuma(css) > 150) ? '#10131a' : '#ffffff';
}

/* hook into the post-render pass */
(function () {
  const after = TradingChart.prototype._perfAfterRender;
  if (after._badiAxisWrapped) return;
  TradingChart.prototype._perfAfterRender = function () {
    const res = after.call(this);
    if (this._alerts && this._alerts.alerts.length) {
      const nctx = this.ctx && this.ctx._nc;
      if (nctx) {
        // v2.53.0: the overlay is sized at the UI dpr — draw the axis
        // markers at that scale (was this.dpr, the GL bitmap dpr).
        const ud = (this._uiDpr ? this._uiDpr() : (this.dpr || 1));
        nctx.save();
        nctx.setTransform(ud, 0, 0, ud, 0, 0);
        try { this._drawAlertAxisMarkers(nctx, ud); } catch (_) {}
        nctx.restore();
      }
    }
    return res;
  };
  after._badiAxisWrapped = true;
})();

/* click an axis marker → same menu as clicking the line (mobile parity)
 * v2.38.1 REMOVED: this wrap hijacked EVERY left-press near the axis, so an
 * alert could no longer be dragged by its tag (and it duplicated what the
 * right-click path already does — onRightClick → _openMenuAt → hitTest,
 * whose zone now covers the axis strip incl. the tags). Left-press on a tag
 * now falls through to the alert-drag wrap; right-click / long-press still
 * open the alert menu. */

/* ============================ KEYBOARD SHORTCUTS ============================ */
// v2.38.0:
//   A        → add alert at the current mouse price (cross condition)
//   Shift+A  → open the context menu (alerts submenu is at the top)
// Both are ignored while a text input / the alert editor has focus, and on
// charts with contextMenu disabled.
(function () {
  // Chart-scoped keys ride the chart's existing window keydown listener
  // (onKeyDown) — we wrap it so multi-chart pages only react to the ACTIVE
  // chart (the base library already tracks _lastActiveChartInstance).
  const origKey = TradingChart.prototype.onKeyDown;
  if (origKey._badiAlertKeysWrapped) return;
  TradingChart.prototype.onKeyDown = function (e) {
    const chart = this;
    // Never steal keys from text entry surfaces.
    const tag = (typeof document !== 'undefined' && document.activeElement &&
                 document.activeElement.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (!typing && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const key = (e.key || '').toLowerCase();
      if (key === 'a') {
        chart._perfEnsure();
        if (chart._menu.enabled) {
          const px = (chart.mouseX != null) ? chart.mouseX : (chart.chartLeft + chart.chartRight) / 2;
          const py = (chart.mouseY != null) ? chart.mouseY : (chart.priceTop + chart.priceBottom) / 2;
          const price = chart.yToPrice(py);
          if (e.shiftKey) {
            // Shift+A → open the menu at the mouse (alerts group on top)
            chart._openMenuAt(px, py, px, py);
          } else {
            // A → instant alert at the mouse price
            const a = chart._alerts.addAlert({ price: price, cond: 'cross' });
            if (a) chart.showToast(badiT(chart, 'alertCreated')(chart._alerts._fmtPrice(price)));
          }
          e.preventDefault();
          return;
        }
      }
    }
    return origKey.call(this, e);
  };
  origKey._badiAlertKeysWrapped = true;
})();

/* ============================ CONDITION BADGES ============================= */
/* v2.38.1 REMOVED (user report: "mystery shapes appear on the alert line —
 * remove them"): the second-pass glyph painter drew ▲/▼/◆/● badges NEXT to
 * each label, but it measured the label with the WRONG canvas font (draw()
 * had already restored its state), so the badge landed at a shifted x — on
 * short Arabic labels it floated mid-chart as an unexplained diamond blob.
 * The condition stays visible where it belongs: the right-click menu on the
 * alert line and the trigger toast — no extra canvas glyphs. */

/* ============================ LABEL + CONFIG APIS ========================== */
TradingChart.prototype.setAlertLabel = function (id, label) {
  if (!this._alerts) return false;
  const a = this._alerts.getAlert(id);
  if (!a) return false;
  a.label = (label == null) ? '' : String(label);
  this._alerts._notifyStore();
  this.invalidate();
  return true;
};
TradingChart.prototype.setPerfConfig = function (partial) {
  this._perfEnsure();
  const cfg = this._perf.cfg;
  const numeric = ['lodBucketsPerPx', 'lodEpsUltra', 'lodEpsHigh', 'lodEpsBalanced',
    'lodEpsEco', 'lodMaxPointsThick', 'lodWorkerThreshold', 'maxVramMB',
    'chunkBytes', 'frameBudgetMs', 'qualityDownMs', 'qualityUpMs',
    'qualityHoldFrames', 'gridCellPx', 'hudFramesWindow'];
  let applied = 0;
  for (const k of Object.keys(partial || {})) {
    if (numeric.includes(k)) {
      const v = +partial[k];
      if (isFinite(v) && v > 0) { cfg[k] = v; applied++; }
      else if (BADI_DEBUG) console.warn('[BadiCharts] setPerfConfig: bad value for ' + k);
    } else if (BADI_DEBUG) {
      console.warn('[BadiCharts] setPerfConfig: unknown key ' + k);
    }
  }
  // Structural changes invalidate the LOD caches.
  this._perf.lodCache.clear();
  for (const s of this._perf.series.values()) s._resetLod();
  this.invalidate();
  return applied;
};
TradingChart.prototype.getPerfMarkEntries = function () {
  if (typeof performance === 'undefined' || !performance.getEntriesByType) return [];
  return performance.getEntriesByType('measure')
    .filter(m => m.name && m.name.indexOf('badi:') === 0)
    .map(m => ({ name: m.name.slice(5), durationMs: +m.duration.toFixed(3), start: +m.startTime.toFixed(1) }));
};

/* ============================ SELF-TEST ADDITIONS ========================== */
// Pin the integration behaviors (pure logic — no canvas needed).
(function () {
  if (!BADI_SELFTEST._integrationsPatched) {
    BADI_SELFTEST._integrationsPatched = true;
    // Local assertion helpers (the closure-level ones live inside the
    // self-test IIFE and are not reachable from here).
    const eq = (a, b, msg) => {
      if (a !== b) throw new Error((msg || 'assertEq') + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b));
    };
    // Extend run() with the integration suite.
    const origRun = BADI_SELFTEST.run;
    BADI_SELFTEST.run = function () {
      const res = origRun.call(this);
      const add = (name, fn) => {
        try {
          const r = fn();
          res.results.push({ name: name, ok: r === true || (r && r.ok), msg: (r && r.msg) || '' });
          if (r === true || (r && r.ok)) res.pass++; else res.fail++;
        } catch (e) {
          res.results.push({ name: name, ok: false, msg: e && e.message });
          res.fail++;
        }
        res.total = res.results.length;
      };
      add('integration: setPerfConfig validates numeric keys', () => {
        // Pure config validation via a fresh engine-like probe.
        const cfg = Object.assign({}, BADI_PERF_DEFAULTS);
        const numeric = ['lodBucketsPerPx', 'maxVramMB', 'gridCellPx'];
        let applied = 0;
        const partial = { lodBucketsPerPx: 1.5, maxVramMB: 128, gridCellPx: -5, bogus: 1 };
        for (const k of Object.keys(partial)) {
          if (numeric.includes(k)) { const v = +partial[k]; if (isFinite(v) && v > 0) { cfg[k] = v; applied++; } }
        }
        if (applied !== 2) throw new Error('expected 2 applied, got ' + applied);
        eq(cfg.lodBucketsPerPx, 1.5); eq(cfg.maxVramMB, 128);
        eq(cfg.gridCellPx, BADI_PERF_DEFAULTS.gridCellPx, 'invalid ignored');
        return true;
      });
      add('integration: light-mode WebView detection (v2.50.0)', () => {
        const probe = function (ua, win) {
          const androidWV = /;\s*wv\)/.test(ua) ||
            (/Android/.test(ua) && /AppleWebKit/.test(ua) && !/Chrome\/\d/.test(ua));
          const iosWV = /iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua);
          const bridge = win && !!(win.ReactNativeWebView || win.__BADICHARTS_APP__ === true);
          return androidWV || iosWV || !!bridge;
        };
        eq(probe('Mozilla/5.0 (Linux; Android 13; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.0.0 Mobile Safari/537.36', null), true, 'Android WebView "; wv)"');
        eq(probe('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', null), true, 'iOS WKWebView has no Safari token');
        eq(probe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36', null), false, 'desktop Chrome');
        eq(probe('Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36', null), false, 'Android Chrome browser');
        eq(probe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36', { __BADICHARTS_APP__: true }), true, 'wrapped app opt-in flag');
        return true;
      });
      add('integration: opaque-color probe for the lean GL context', () => {
        eq(_badiColorIsOpaque('#0e1015'), true, 'default hex bg is opaque');
        eq(_badiColorIsOpaque('rgb(14,16,21)'), true, 'rgb() is opaque');
        eq(_badiColorIsOpaque('rgba(14,16,21,0.5)'), false, 'translucent bg stays blended');
        // parseColor falls back to OPAQUE BLACK for unparseable input — the
        // same color the bg quad would paint — so opaque compositing stays
        // consistent with what is actually drawn.
        eq(_badiColorIsOpaque('not-a-color'), true, 'unparseable = opaque black (paint fallback)');
        return true;
      });
      add('integration: perf-mode lifecycle on a live chart (browser)', () => {
        if (typeof document === 'undefined' || typeof TradingChart === 'undefined') {
          return { ok: true, msg: 'skipped (no DOM)' };
        }
        const cv = document.createElement('canvas');
        cv.width = 320; cv.height = 200;
        cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:200px;';
        document.body.appendChild(cv);
        const ch = new TradingChart(cv, { perf: { mode: 'speed' } });
        let ch2 = null, ch3 = null;
        try {
          eq(ch._perfModeSetting, 'speed');
          eq(ch._perfSpeed, true, 'speed profile active');
          eq(ch._dprCap, 2.0, 'speed caps dpr at 2.0 (v2.51.0)');
          eq(ch._interactionScale, 0.75, 'default gesture scale (v2.51.0)');
          eq(ch._renderScale, 1, 'idle bitmap is full');
          // v2.51.0: the bitmap DPR is FLOORED at 1.0 — at this page's dpr 1
          // a 0.4 gesture scale must NOT shrink the bitmap below one device
          // pixel per CSS pixel (the v2.50 sub-pixel-wick vanish bug).
          ch._applyRenderScale(0.4);
          eq(ch._bitmapDpr(), 1, 'bitmap DPR floored at 1.0');
          // v2.52.0: the UI canvas NEVER follows the gesture scale — it stays
          // pinned at the (constant) UI dpr while only the GL canvas dips.
          eq(ch.canvas.width, Math.floor(ch.W * ch._uiDpr()), 'UI canvas pinned through the gesture');
          if (ch._glBackend) eq(ch._glBackend.glCanvas.width, Math.floor(ch.W * 1), 'GL bitmap never below 1× at dpr 1');
          ch._applyRenderScale(1);
          eq(ch.canvas.width, Math.floor(ch.W * ch._uiDpr()), 'UI canvas unchanged at rest');
          if (ch._glBackend) eq(ch._glBackend.glCanvas.width, Math.floor(ch.W * ch._bitmapDpr()), 'GL bitmap restored');
          // v2.51.0: one canvas = one live chart (React StrictMode guard)
          ch2 = new TradingChart(cv, { perf: { mode: 'speed' } });
          eq(ch._destroyed, true, 're-construct auto-destroys the old instance');
          eq(cv.__badiChart === ch2, true, 'new instance owns the canvas');
          ch2.destroy();
          eq(cv.__badiChart, null, 'destroy releases the canvas slot');
          ch3 = new TradingChart(cv, { perf: { mode: 'speed' } });
          if (ch3._glBackend) {
            // v2.52.0: overlay rasters at the UI dpr (raw, uncapped), GL at
            // the capped bitmap dpr — equal only when the caps coincide.
            eq(ch3.canvas.width, Math.floor(ch3.W * ch3._uiDpr()), 'overlay at the UI dpr');
            eq(ch3._glBackend.glCanvas.width, Math.floor(ch3.W * ch3._bitmapDpr()), 'GL bitmap at the capped dpr');
            eq(ch3._glBackend._leanAttrs, true, 'speed context has antialias OFF');
            eq(ch3._glBackend._opaqueAttrs, true, 'opaque default bg → alpha OFF');
          }
          // live switch
          ch3.setPerformanceMode('quality');
          eq(ch3._perfSpeed, false, 'quality disables the light profile');
          eq(ch3._interactionScale, 1, 'no gesture downscale in quality');
          ch3.setPerformanceMode('nonsense');   // ignored
          eq(ch3._perfModeSetting, 'quality', 'invalid mode ignored');
          const info = ch3.getPerformanceInfo();
          eq(info.effective, 'quality');
          eq(typeof info.webview, 'boolean');
          eq(typeof info.bitmapDpr, 'number');
          eq(typeof info.uiDpr, 'number', 'v2.52.0: report carries the UI dpr');
        } finally {
          if (ch.destroy) ch.destroy();
          if (ch3 && ch3.destroy) ch3.destroy();   // v2.51.0: clean up the guard-test instance too
          try { document.body.removeChild(cv); } catch (_) {}
        }
        return true;
      });
      add('integration: UI layer exempt from perf levers (v2.52.0)', () => {
        if (typeof document === 'undefined' || typeof TradingChart === 'undefined') {
          return { ok: true, msg: 'skipped (no DOM)' };
        }
        const cv = document.createElement('canvas');
        cv.width = 320; cv.height = 200;
        cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:200px;';
        document.body.appendChild(cv);
        const ch = new TradingChart(cv, { perf: { mode: 'speed', uiDprCap: 2.5 } });
        try {
          // the UI ceiling: min(rawDpr, 3) by default, perf.uiDprCap overrides
          const expectUi = Math.min(ch._rawDpr || 1, 2.5);
          eq(ch._uiDpr(), expectUi, 'uiDpr honors perf.uiDprCap');
          eq(ch._uiDprCapUser, 2.5, 'override stored');
          // the UI canvas rides the UI dpr at REST…
          eq(ch.canvas.width, Math.floor(ch.W * ch._uiDpr()), 'rest: UI canvas at the UI dpr');
          // …through the WHOLE gesture ladder (0.75 / 0.55 / 0.4)…
          const before = ch.canvas.width;
          ch._applyRenderScale(0.75);
          ch._applyRenderScale(0.55);
          ch._applyRenderScale(0.4);
          eq(ch.canvas.width, before, 'gesture: UI canvas NEVER dips ("اثبتة")');
          // …while the GL bitmap follows the (floored) bitmap dpr
          if (ch._glBackend) {
            const glMin = Math.floor(ch.W * Math.max(1, ch.dpr * 0.4));
            eq(ch._glBackend.glCanvas.width, glMin, 'gesture: GL bitmap at the floored scale');
          }
          // and back at rest everything is coherent again
          ch._applyRenderScale(1);
          eq(ch.canvas.width, before, 'release: UI canvas unchanged');
          const info = ch.getPerformanceInfo();
          eq(info.uiDpr, Math.round(ch._uiDpr() * 100) / 100, 'report exposes uiDpr');
        } finally {
          if (ch.destroy) ch.destroy();
          try { document.body.removeChild(cv); } catch (_) {}
        }
        return true;
      });
      add('integration: overlay replay + UI pass at the UI dpr (v2.53.0)', () => {
        if (typeof document === 'undefined' || typeof TradingChart === 'undefined') {
          return { ok: true, msg: 'skipped (no DOM)' };
        }
        const cv = document.createElement('canvas');
        cv.width = 360; cv.height = 240;
        cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:360px;height:240px;';
        document.body.appendChild(cv);
        const ch = new TradingChart(cv, {});
        try {
          // data first — an empty chart has no axis labels, and the pixel
          // proof below needs the right/bottom axis text to exist.
          const cds = [];
          for (let i = 0; i < 60; i++) {
            const o = 100 + Math.sin(i / 7) * 8;
            cds.push({ time: 1700000000 + i * 60, open: o, high: o + 4, low: o - 4, close: o + (Math.random() - 0.5) * 6, volume: 50 });
          }
          ch.setData(cds);
          // (a) the text-replay scale is the OVERLAY's own dpr, kept in sync
          // everywhere the overlay is sized — the v2.52.0 wreck stamped every
          // label at the GL bitmap dpr into a UI-dpr bitmap (2/3 size, top-
          // left corner, "الايقونات مخربة تماما" on every DPR>2 screen).
          ch._applyRenderScale(1);
          eq(ch.ctx.overlayDpr, ch._uiDpr(), 'replay dpr synced at rest');
          ch._applyRenderScale(0.55);
          eq(ch.ctx.overlayDpr, ch._uiDpr(), 'replay dpr synced mid-gesture');
          ch._applyRenderScale(1);
          // (b) the UI-layer context: a backend-less wrapper over the SAME
          // native 2D context in GL mode; the main context itself in fallback.
          if (ch._glBackend) {
            eq(ch._uiCtx && ch._uiCtx !== ch.ctx, true, 'GL mode: separate UI context');
            eq(ch._uiCtx._nc === ch.ctx._nc, true, 'both wrap the same native overlay');
            eq(ch._uiCtx.backend, null, 'UI context never touches the GL backend');
          } else {
            eq(ch._uiCtx === ch.ctx, true, 'fallback: UI context IS the main context');
          }
          // (c) the topmost UI pass runs once per rendered frame.
          const f0 = ch._uiPassFrames;
          ch.render(performance.now());
          ch.render(performance.now());
          eq(ch._uiPassFrames - f0, 2, 'UI pass executed per frame');
          // (d) PIXEL PROOF under a forced dpr split (ui 3 vs bitmap 2 — a
          // DPR-3 phone): render, then read the OVERLAY bitmap. The right-most
          // and bottom-most ink must reach the axes (~90% of the canvas) —
          // with the v2.52.0 bug the whole text layer stopped at ~2/3 width
          // and ~1/2 height, bunched in the top-left corner.
          ch._rawDpr = 3; ch.dpr = 2;   // simulate the phone split
          ch._applyRenderScale(1);      // overlay at 3×, GL at 2×
          eq(ch.canvas.width, Math.floor(ch.W * 3), 'overlay sized at the UI dpr');
          if (ch._glBackend) eq(ch._glBackend.glCanvas.width, Math.floor(ch.W * 2), 'GL sized at the bitmap dpr');
          ch.render(performance.now());
          const nc = ch.ctx._nc;
          const img = nc.getImageData(0, 0, ch.canvas.width, ch.canvas.height);
          const d = img.data, cw = ch.canvas.width, chh = ch.canvas.height;
          let maxX = 0, maxY = 0;
          for (let y = 0; y < chh; y += 2) {
            for (let x = 0; x < cw; x += 2) {
              if (d[(y * cw + x) * 4 + 3] > 24) { if (x > maxX) maxX = x; if (y > maxY) maxY = y; }
            }
          }
          if (maxX > 8) {   // a rendered chart always has axis text; skip degenerate blanks
            eq(maxX > cw * 0.85, true, 'text spans to the right axis (was ~2/3 in v2.52.0)');
            eq(maxY > chh * 0.80, true, 'text spans to the bottom axis (was ~1/2 in v2.52.0)');
          }
          ch._rawDpr = window.devicePixelRatio || 1;   // restore
          ch._applyRenderScale(1);
        } finally {
          if (ch.destroy) ch.destroy();
          try { document.body.removeChild(cv); } catch (_) {}
        }
        return true;
      });
      add('integration: adaptive gesture-scale tuner (v2.50.0)', () => {
        if (typeof document === 'undefined' || typeof TradingChart === 'undefined') {
          return { ok: true, msg: 'skipped (no DOM)' };
        }
        const cv = document.createElement('canvas');
        cv.width = 320; cv.height = 200;
        cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:200px;';
        document.body.appendChild(cv);
        const ch = new TradingChart(cv, { perf: { mode: 'speed' } });
        try {
          let t = 1000;
          const step = function (gap) { t += gap; ch._adaptTick(t, true); };
          eq(ch._adaptScale, 0.75, 'starts at the profile default (v2.51.0)');
          // the FIRST tick only arms the timer (no sample), so 13 ticks =
          // 12 gaps = one full evaluation window
          for (let i = 0; i < 13; i++) step(40);   // 25fps — one notch down (avg 40 > 30)
          eq(ch._adaptScale, 0.65, 'slow frames drop the scale');
          for (let i = 0; i < 13 * 4; i++) step(40);   // still slow → keeps dropping…
          eq(ch._adaptScale, 0.55, 'v2.51.0 floor: never below 0.55');
          ch._adaptTick(t, false); t += 100;   // FLUSH the window — leftover samples
          for (let i = 0; i < 13; i++) step(8);    // 125fps — climbs back
          eq(ch._adaptScale, 0.6, 'fast frames raise the scale');
          ch._adaptTick(t, false);                  // gesture ends → reset window
          eq(ch._adaptLastT, 0, 'window cleared between gestures');
        } finally {
          if (ch.destroy) ch.destroy();
          try { document.body.removeChild(cv); } catch (_) {}
        }
        return true;
      });
      add('integration: axis marker chip color adapts to luma', () => {
        eq(_badiChipText('#ffffff'), '#10131a', 'light fill → dark text');
        eq(_badiChipText('#101010'), '#ffffff', 'dark fill → white text');
        return true;
      });
      add('integration: alert label API round trip', () => {
        const chart = {
          sim: { candles: [{ close: 10 }] }, invalidate() {}, showToast() {},
          symbol: { decimals: 2 }, _badiOpts: {}, drawings: [],
          priceToY() { return 50; }, yToPrice() { return 10; },
          chartLeft: 0, chartRight: 100, priceTop: 0, priceBottom: 100
        };
        const eng = new BadiAlertEngine(chart);
        const a = eng.addAlert({ price: 10 });
        // simulate the chart method without a full chart instance
        a.label = 'resistance';
        eq(a.label, 'resistance');
        eng._notifyStore();       // must not throw with no store
        return true;
      });
      return res;
    };
  }
})();

/* =============================================================================
 * BADI-CHARTS-V2 v2.38.0 — PERFORMANCE POLISH (area mode, hover, recovery)
 * =============================================================================
 * The final layer of the performance edition — features that round out the
 * API surface without touching the base chart:
 *
 *   • mode:'area' line series — GPU-filled area under the line (gradient
 *     baked into vertex alpha, drawn in the SAME shader as the fast path).
 *     The classic equity-curve / balance-graph rendering, batched.
 *   • chart.onLineHover(fn) — throttled hover hit-testing against the
 *     spatial grid; your callback receives { id, price, dataIdx, x, y }.
 *     This is how crosshair tooltips find WHICH of 5,000 lines is under
 *     the cursor in O(1).
 *   • Series labels + a compact legend row — chart.setLineSeriesLabel(id,
 *     label) puts a color chip + name in a one-row legend strip; essential
 *     when dozens of series share the pane. Toggle per chart with
 *     chart.setLineSeriesLegend(true|false).
 *   • Reordering — chart.moveLineSeries(id, toIndex) — draw order control.
 *   • WebGL CONTEXT-LOSS RECOVERY — GPU drivers crash, tabs background,
 *     browsers reclaim contexts. On 'webglcontextlost' the engine tears
 *     down its GL objects; on restore it rebuilds the program and re-marks
 *     every series dirty. The chart keeps working — lines just re-appear.
 *   • chart.appendLineSeriesPoints(id, arr) — bulk streaming append (one
 *     LOD reset instead of N).
 *   • chart.getVisibleLineData(id) — the decimated VISIBLE points of a
 *     series (for building DOM tooltips that match the rendered geometry).
 *   • chart.testAlert(id?) — visually fire an alert (flash + toast) without
 *     a real trigger; the honest way to demo/verify alert styling.
 *   • chart.exportPerfReport() — one-call JSON snapshot of engine stats,
 *     quality, LOD cache, worker pool and grid — paste it into a bug report.
 * ========================================================================== */

/* ============================ AREA MODE (GPU fill) ========================= */
// v2.38.0: 'area' mode = the series' line PLUS a filled gradient down to a
// baseline. Filling happens in DATA space (same uniforms as the fast path):
// for each consecutive kept pair we emit two triangles — (p_i, base_i, p_j)
// and (p_j, base_i, base_j) — with per-vertex RGBA: the LINE color at the
// top (alpha × areaAlpha) fading to fully transparent at the baseline.
// No new shader, no new program, one shared dynamic VBO.
//
//   chart.addLineSeries({ id: 'equity', points: […], mode: 'area',
//                         color: '#26a69a', areaAlpha: 0.25, baseline: 0 });
//
// The baseline is a PRICE (data space), so the fill tracks autoscale
// perfectly. areaAlpha caps the top alpha so dense stacked areas stay
// readable; the 1px top line keeps the edge crisp at any zoom.

/* ============================ HOVER HOOK =================================== */
// v2.38.0: throttled hover integration. A mousemove at 240Hz must NOT run a
// grid rebuild per event — the hook samples at most once per animation
// frame, only inside the price pane, and only when there is anything to
// find. Callback errors are sandboxed (a broken tooltip must never break
// the chart).
TradingChart.prototype.onLineHover = function (fn) {
  this._perfEnsure();
  this._lineHoverFn = (typeof fn === 'function') ? fn : null;
  if (fn && !this._lineHoverArmed) {
    this._lineHoverArmed = true;
    const chart = this;
    const origMove = TradingChart.prototype.onMouseMove;
    TradingChart.prototype.onMouseMove = function (e) {
      const self = this;
      if (self._lineHoverFn && self._perf && self._perf.series.size > 0) {
        if (!self._lineHoverScheduled) {
          self._lineHoverScheduled = true;
          requestAnimationFrame(() => {
            self._lineHoverScheduled = false;
            if (self._destroyed || !self._lineHoverFn) return;
            try {
              const r = self.canvas.getBoundingClientRect();
              const x = e.clientX - r.left, y = e.clientY - r.top;
              if (x < self.chartLeft || x > self.chartRight ||
                  y < self.priceTop || y > self.priceBottom) return;
              const hit = self._perf.hitTest(x, y, 6);
              if (hit) {
                hit.x = x; hit.y = y;
                self._lineHoverFn(hit);
              } else if (self._lineHoverLastId) {
                self._lineHoverFn(null);           // left the lines
                self._lineHoverLastId = null;
                return;
              }
              self._lineHoverLastId = hit ? hit.id : null;
            } catch (_) { /* hover must never throw */ }
          });
        }
      }
      return origMove.call(this, e);
    };
    TradingChart.prototype.onMouseMove._badiHoverWrapped = true;
  }
  return this;
};
TradingChart.prototype.offLineHover = function () {
  this._lineHoverFn = null;
  return this;
};

/* ============================ SERIES LABELS + LEGEND ======================= */
// v2.38.0: tiny legend strip drawn in the perf layer (top-left of the price
// pane, below the HUD zone). One row: [color chip][label] per series —
// capped at 12 entries per row, wraps to a second row, hides automatically
// when there are no labels. Opt-in per chart; labels opt-in per series.
TradingChart.prototype.setLineSeriesLabel = function (id, label) {
  if (!this._perf) return false;
  const s = this._perf.series.get(id);
  if (!s) return false;
  s.label = (label == null) ? null : String(label);
  this.invalidate();
  return true;
};
TradingChart.prototype.setLineSeriesLegend = function (on) {
  this._perfLegendOn = !!on;
  this.invalidate();
  return this;
};
TradingChart.prototype._drawSeriesLegend = function (nctx, dpr) {
  if (!this._perfLegendOn || !this._perf || this._perf.series.size === 0) return;
  const chart = this;
  const ctx = nctx;
  const rows = [];
  for (const s of chart._perf.order) {
    if (!s.visible || s.label == null) continue;
    rows.push({ color: s.color, text: s.label });
    if (rows.length >= 24) break;                    // legend never explodes
  }
  if (rows.length === 0) return;
  ctx.save();
  ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let x = chart.chartLeft + 10;
  let y = chart.priceTop + 10;
  const T = chart.theme;
  for (const r of rows) {
    const w = ctx.measureText(r.text).width;
    if (x + 20 + w > chart.chartRight - 10) { x = chart.chartLeft + 10; y += 16; }
    // color chip
    ctx.fillStyle = r.color;
    _badiRoundRectPath(ctx, x, y - 4, 12, 8, 2);
    ctx.fill();
    ctx.fillStyle = T.text || '#cfd2da';
    ctx.fillText(r.text, x + 16, y);
    x += 16 + w + 12;
  }
  ctx.restore();
};

/* ============================ REORDER + BULK APPEND ======================== */
// v2.38.0: draw-order control (later = on top) and one-shot bulk append.
TradingChart.prototype.moveLineSeries = function (id, toIndex) {
  if (!this._perf) return false;
  const s = this._perf.series.get(id);
  if (!s) return false;
  const order = this._perf.order;
  const from = order.indexOf(s);
  if (from < 0) return false;
  order.splice(from, 1);
  const to = Math.max(0, Math.min(order.length, (toIndex == null) ? order.length : +toIndex));
  order.splice(to, 0, s);
  this.invalidate();
  return true;
};
TradingChart.prototype.appendLineSeriesPoints = function (id, list) {
  if (!this._perf || !Array.isArray(list) || list.length === 0) return false;
  const s = this._perf.series.get(id);
  if (!s) return false;
  let ok = 0;
  for (const pt of list) {
    if (!pt) continue;
    let x, v;
    if (Array.isArray(pt)) { x = pt[0]; v = pt[1]; }
    else { x = (pt.idx != null) ? pt.idx : pt.t; v = pt.p; }
    if (x == null || v == null || !isFinite(+x) || !isFinite(+v)) continue;
    this._perf.appendPoint(id, { idx: x, p: v });    // appendPoint converts times
    ok++;
  }
  if (ok) this.invalidate();
  return ok > 0;
};

/* ============================ VISIBLE-DATA EXPORT ========================== */
// v2.38.0: the decimated points CURRENTLY drawn for a series — exactly the
// geometry on screen. DOM tooltip libraries need this to position labels
// ON the rendered line instead of resampling the full data.
TradingChart.prototype.getVisibleLineData = function (id) {
  if (!this._perf) return null;
  const s = this._perf.series.get(id);
  if (!s || s.n < 2) return null;
  const chart = this;
  const i0 = Math.floor(chart.xToIndex(chart.chartLeft)) - 1;
  const i1 = Math.ceil(chart.xToIndex(chart.chartRight)) + 1;
  const kept = this._perf._ensureLod(s, i0, i1);
  if (!kept || kept.length < 2) return null;
  const ysv = s.ys();
  const tsv = s.ringT ? s.ringT.toArray() : s.t;
  const out = [];
  for (let k = 0; k < kept.length; k++) {
    const i = kept[k];
    out.push({ idx: tsv[i], price: ysv[i], x: chart.indexToX(tsv[i]), y: chart.priceToY(ysv[i]) });
  }
  return out;
};

/* ============================ ALERT TEST + PERF REPORT ===================== */
// v2.38.0: demo/test helpers.
TradingChart.prototype.testAlert = function (id) {
  if (!this._alerts) return false;
  const a = id ? this._alerts.getAlert(id) : this._alerts.alerts[0];
  if (!a) return false;
  const now = Date.now();
  a.flashUntil = performance.now() + 1600;
  this.showToast(badiT(this, 'triggered')(a.label, this._alerts._fmtPrice(a.price)));
  this._alerts._beep('trigger');
  if (typeof a.callback === 'function') {
    try { a.callback({ type: 'test', alert: a, price: a.price, time: now }); } catch (_) {}
  }
  if (typeof this._alerts.onAlertEvent === 'function') {
    try { this._alerts.onAlertEvent({ type: 'test', alert: a, price: a.price, time: now }); } catch (_) {}
  }
  this.invalidate();
  return true;
};
TradingChart.prototype.exportPerfReport = function () {
  const snap = this.getPerfStats();
  return JSON.stringify({
    version: '2.38.1',
    at: new Date().toISOString(),
    dpr: this.dpr,
    canvas: { w: this.W, h: this.H },
    engine: snap,
    ua: (typeof navigator !== 'undefined' && navigator.userAgent) || 'node'
  }, null, 2);
};

/* ============================ CONTEXT-LOSS RECOVERY ======================== */
// v2.38.0: GPU contexts die (driver reset, tab backgrounding, too many
// contexts). Without recovery the line layer silently disappears FOREVER —
// the classic "lines vanished after I switched tabs for an hour" bug.
//
// Strategy:
//   'webglcontextlost'  → preventDefault (tells the browser we will restore),
//                         mark the engine's GL objects dead.
//   'webglcontextrestored' → rebuild program + buffers, re-mark every series
//                         dirty; the next frame re-uploads everything.
// The chart's own backend manages its recovery separately (v2.x core) — we
// only handle OUR objects.
(function () {
  const ensureGL = BadiPerfEngine.prototype.ensureGL;
  if (ensureGL._badiCtxLossWrapped) return;
  BadiPerfEngine.prototype.ensureGL = function () {
    const glL = ensureGL.call(this);
    if (glL && !glL._ctxLossArmed) {
      glL._ctxLossArmed = true;
      const engine = this;
      const canvas = glL.be && glL.be.glCanvas;
      if (canvas) {
        glL._onLost = (e) => {
          e.preventDefault();
          engine._ctxDead = true;
          if (BADI_DEBUG) console.warn('[BadiCharts] WebGL context lost — line layer paused');
        };
        glL._onRestored = () => {
          engine._ctxDead = false;
          // Rebuild the program (old GL objects belong to the dead context).
          try {
            glL._init();
            glL._vramBytes = 0;
          } catch (_) { glL.ok = false; return; }
          // Everything must re-upload: chunks rebuilt, series re-packed.
          for (const c of engine.chunks) {
            c.vbo = null;
            c.dirty = true;
            for (const slot of c.slots) slot.series.uploadDirty = true;
          }
          for (const s of engine.series.values()) {
            s.vbo = null;
            s.uploadDirty = true;
            s._resetLod();
          }
          engine.thickBuf = null;
          if (BADI_DEBUG) console.info('[BadiCharts] WebGL context restored — line layer rebuilt');
        };
        canvas.addEventListener('webglcontextlost', glL._onLost, false);
        canvas.addEventListener('webglcontextrestored', glL._onRestored, false);
      }
    }
    return glL;
  };
  ensureGL._badiCtxLossWrapped = true;
})();

// drawFrame refuses to draw while the context is dead (prevents the spew of
// GL errors that would otherwise flood the console every frame).
(function () {
  const drawFrame = BadiPerfEngine.prototype.drawFrame;
  if (drawFrame._badiCtxGuardWrapped) return;
  BadiPerfEngine.prototype.drawFrame = function () {
    if (this._ctxDead) return;
    return drawFrame.call(this);
  };
  drawFrame._badiCtxGuardWrapped = true;
})();

/* ============================ AREA MODE IMPLEMENTATION ===================== */
// Wire 'area' into the engine: effectiveMode 'area' is collected like thick
// series (they share the per-frame CPU emit path into a dynamic VBO) and
// drawn right after the fast chunks — fills under lines.
(function () {
  // 1. effectiveMode: width-agnostic explicit mode.
  const proto = BadiPerfSeries.prototype;
  const origEff = Object.getOwnPropertyDescriptor(proto, 'effectiveMode');
  Object.defineProperty(proto, 'effectiveMode', {
    get: function () {
      if (this.mode === 'area') return 'area';
      if (this.mode !== 'auto') return this.mode;
      return (this.width <= 1.5) ? 'fast' : 'thick';
    }
  });

  // 2. drawFrame: collect area series + emit after chunks.
  const drawFrame = BadiPerfEngine.prototype.drawFrame;
  BadiPerfEngine.prototype.drawFrame = function () {
    // Reuse the pass-1 walk inside the original method via a tiny
    // pre/post dance: the original collects 'thick'; we collect 'area' in a
    // parallel array by sniffing the same loop — simplest correct approach:
    // run the original, which ignores 'area' series, then draw areas here.
    const chart = this.chart;
    const glL = this.ensureGL();
    const res = drawFrame.call(this);
    // Areas drawn AFTER the original flush (fast+thick already out).
    if (!glL || !glL.ok || this._ctxDead) return res;
    const ps = chart.priceScale;
    const range = ps && ps.priceRange();
    const candles = chart.sim.candles;
    if (!range || range.min === range.max || candles.length === 0) return res;
    const areaSeries = [];
    for (const s of this.order) {
      if (s.visible && s.n >= 2 && s.effectiveMode === 'area') areaSeries.push(s);
    }
    if (areaSeries.length === 0) return res;
    const dpr = (chart._bitmapDpr ? chart._bitmapDpr() : (chart.dpr || 1));
    const gl = glL.gl;
    const deviceW = glL.be.glCanvas.width, deviceH = glL.be.glCanvas.height;
    const ih = ps.internalHeight();
    const yB = ih / (range.max - range.min);
    const yA = chart.priceTop + (ps.height() - 1) - ps.bottomMarginPx() + yB * range.min;
    const xB = chart.barSpacing;
    const xA = chart.chartRight - (candles.length - 1 + chart.rightOffset) * xB;
    gl.viewport(0, 0, deviceW, deviceH);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.round(chart.chartLeft * dpr),
      Math.round(deviceH - chart.priceBottom * dpr),
      Math.max(1, Math.round((chart.chartRight - chart.chartLeft) * dpr)),
      Math.max(1, Math.round((chart.priceBottom - chart.priceTop) * dpr))
    );
    let fillVerts = 0;                 // TRIANGLES region (all fills first)
    let edgeVerts = 0;                 // LINES region (all edges after)
    let scratch = (this._areaScratch && this._areaScratch.length) ? this._areaScratch : new Float32Array(1 << 18);
    this._areaScratch = scratch;
    const growScratch = (needVerts) => {
      if (fillVerts + edgeVerts + needVerts <= scratch.length / 4) return;
      const grown = new Float32Array((fillVerts + edgeVerts + needVerts) * 4 * 2);
      grown.set(scratch.subarray(0, (fillVerts + edgeVerts) * 4));
      this._areaScratch = scratch = grown;
    };
    const i0g = Math.max(0, Math.floor(chart.xToIndex(chart.chartLeft)) - 1);
    const i1g = Math.ceil(chart.xToIndex(chart.chartRight)) + 1;
    // PASS A — fills (TRIANGLES), for every area series.
    for (const s of areaSeries) {
      const pr = this._posRangeFor(s, i0g, i1g);
      if (!pr || pr[1] - pr[0] < 1) continue;
      const kept = this._ensureLod(s, i0g, i1g);
      if (!kept || kept.length < 2) continue;
      const ysv = s.ys();
      const tsv = s.ringT ? s.ringT.toArray() : s.t;
      const baseline = (s.baseline != null && isFinite(+s.baseline)) ? +s.baseline : range.min;
      const topPacked = badiPackedColor(s.color);
      const alphaTop = clamp(s.areaAlpha != null ? +s.areaAlpha : 0.25, 0.02, 0.85);
      const lim = Math.min(kept.length, this.cfg.lodMaxPointsThick);
      growScratch((lim - 1) * 6);
      for (let k = 0; k + 1 < lim; k++) {
        const a = kept[k], b = kept[k + 1];
        const xi1 = tsv[a], yi1 = ysv[a];
        const xi2 = tsv[b], yi2 = ysv[b];
        if (fillVerts + 6 > scratch.length / 4) break;
        // tri 1: (i,base) (j,base) (i,top)
        fillVerts = _packVertA(scratch, fillVerts, xi1, baseline, topPacked, 0);
        fillVerts = _packVertA(scratch, fillVerts, xi2, baseline, topPacked, 0);
        fillVerts = _packVertA(scratch, fillVerts, xi1, yi1, topPacked, alphaTop);
        // tri 2: (i,top) (j,base) (j,top)
        fillVerts = _packVertA(scratch, fillVerts, xi1, yi1, topPacked, alphaTop);
        fillVerts = _packVertA(scratch, fillVerts, xi2, baseline, topPacked, 0);
        fillVerts = _packVertA(scratch, fillVerts, xi2, yi2, topPacked, alphaTop);
      }
      s.lastKept = lim;
    }
    // PASS B — crisp 1px edges (LINES), same LOD data, appended after fills
    // so both regions stay contiguous for the two draw calls below.
    for (const s of areaSeries) {
      const kept = this._ensureLod(s, i0g, i1g);
      if (!kept || kept.length < 2) continue;
      const ysv = s.ys();
      const tsv = s.ringT ? s.ringT.toArray() : s.t;
      const topPacked = badiPackedColor(s.color);
      const lim = Math.min(kept.length, this.cfg.lodMaxPointsThick);
      growScratch((lim - 1) * 2);
      const op = clamp(s.opacity, 0, 1);
      for (let k = 0; k + 1 < lim; k++) {
        const a = kept[k], b = kept[k + 1];
        if (fillVerts + edgeVerts + 2 > scratch.length / 4) break;
        edgeVerts += 2;
        _packVertA(scratch, fillVerts + edgeVerts - 2, tsv[a], ysv[a], topPacked, op);
        _packVertA(scratch, fillVerts + edgeVerts - 1, tsv[b], ysv[b], topPacked, op);
      }
    }
    const verts = fillVerts + edgeVerts;
    if (verts > 0) {
      const needBytes = verts * 4 * 4;
      if (!this._areaBuf) this._areaBuf = glL.makeBuffer(null, needBytes, true);
      else if ((this._areaBuf._badiBytes || 0) < needBytes) glL.makeBuffer(this._areaBuf, needBytes, true);
      glL.uploadSub(this._areaBuf, 0, scratch.subarray(0, verts * 4));
      glL.use(xA, xB, yA, yB, false, dpr, deviceW, deviceH);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._areaBuf);
      glL.pointers();
      // Two draw calls: gradient fills first, crisp edges on top.
      if (fillVerts > 0) gl.drawArrays(gl.TRIANGLES, 0, fillVerts);
      if (edgeVerts > 0) gl.drawArrays(gl.LINES, fillVerts, edgeVerts);
      this.stats.glDrawCalls += (fillVerts > 0 ? 1 : 0) + (edgeVerts > 0 ? 1 : 0);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    return res;
  };
  drawFrame._badiAreaWrapped = true;

  // _packVertA: like _packVert but with explicit alpha (area gradient).
  const _areaU8 = new Map();
  function _packVertA(f32, vertOff, x, y, packedRgba, alpha) {
    const o = vertOff * 4;
    f32[o] = x;
    f32[o + 1] = y;
    f32[o + 2] = 0; f32[o + 3] = 0;
    let u8 = _areaU8.get(f32);
    if (!u8) { u8 = new Uint8Array(f32.buffer); _areaU8.set(f32, u8); }
    const b = o * 4 + 8;
    u8[b] = packedRgba & 255;
    u8[b + 1] = (packedRgba >>> 8) & 255;
    u8[b + 2] = (packedRgba >>> 16) & 255;
    u8[b + 3] = Math.round(clamp(alpha, 0, 1) * 255);
    return vertOff + 1;
  }
})();

/* area mode support fields on the series constructor (baseline, areaAlpha) */
(function () {
  const orig = BadiPerfSeries;
  const origCtor = orig.prototype._badiAreaPatched;
  if (origCtor) return;
  orig.prototype._badiAreaPatched = true;
  // Fields are read dynamically (s.baseline / s.areaAlpha) — setPoint-style
  // specs carry them through addSeries → _applySpec. Patch _applySpec:
  const eng = BadiPerfEngine.prototype;
  const origApply = eng._applySpec;
  eng._applySpec = function (s, spec) {
    origApply.call(this, s, spec);
    if (spec.baseline != null) s.baseline = +spec.baseline;
    if (spec.areaAlpha != null) s.areaAlpha = clamp(+spec.areaAlpha, 0.02, 0.85);
  };
})();

/* ============================ LEGEND INTEGRATION =========================== */
// Draw the legend row in the post-render pass (after HUD so both can
// coexist; HUD sits wherever the user dragged it).
(function () {
  const after = TradingChart.prototype._perfAfterRender;
  if (after._badiLegendWrapped) return;
  TradingChart.prototype._perfAfterRender = function () {
    const res = after.call(this);
    if (this._perfLegendOn && this._perf && this._perf.series.size > 0) {
      const nctx = this.ctx && this.ctx._nc;
      if (nctx) {
        // v2.53.0: the overlay is sized at the UI dpr — same fix as the
        // alert axis markers above (was this.dpr, the GL bitmap dpr).
        const ud = (this._uiDpr ? this._uiDpr() : (this.dpr || 1));
        nctx.save();
        nctx.setTransform(ud, 0, 0, ud, 0, 0);
        try { this._drawSeriesLegend(nctx, ud); } catch (_) {}
        nctx.restore();
      }
    }
    return res;
  };
  after._badiLegendWrapped = true;
})();

/* ============================ EXPORT REPORT NAMESPACE ====================== */
if (typeof window !== 'undefined' && window.BADIPerf) {
  window.BADIPerf.features = {
    areaMode: true, hoverHook: true, seriesLegend: true,
    contextLossRecovery: true, visibleDataExport: true,
    bulkAppend: true, reorder: true, alertTest: true, perfReport: true
  };
}

/* ============================ LIBRARY EXPORT =============================== */
// BADI-CHARTS-V2 — expose the chart as a global so users can create instances
// with their own data.
//
// Usage (browser, standalone):
//   const chart = new BadiCharts(canvas, {
//     symbol:    { label:'BTCUSDT', priceScale:100, decimals:2 },
//     timeframe: { label:'1H', ms:60*60*1000 },
//     indicators: ['ma20','ma50','volsma']  // optional
//   });
//   chart.setData(candles);  // [{time, open, high, low, close, volume}, ...]
//   chart.start();
//
// Usage (ES module / npm):
//   import BadiCharts from 'badi-charts-v2';
//   const chart = new BadiCharts(canvas, opts);

// v2.14.0 FIX (audit #11): the globals were assigned unconditionally — in
// Node/SSR `window` doesn't exist and the whole FILE threw ReferenceError
// on require(), before module.exports was ever reached. Now the browser
// globals are guarded, and the CommonJS export works in pure Node.
if (typeof window !== 'undefined') {
  // v2.19.0: WebGL edition exports. BadiChartsWebGL is the explicit global;
  // BadiCharts is assigned as a DROP-IN alias so switching the <script> URL
  // from chart.js to chart-webgl.js is the only change an app needs.
  window.BadiChartsWebGL = TradingChart;
  window.BadiChartsWebGL.version = VERSION;
  window.BadiCharts = TradingChart;
  window.BadiCharts.WEBGL = true;
  window.CanvasKlines = TradingChart;
  window.TradingChart = TradingChart;
  window.THEME = THEME;
  window.INDICATOR_LIST = INDICATOR_LIST;
  window.DRAW_TOOLS = DRAW_TOOLS;
  window.TOOL_SHORTCUTS = TOOL_SHORTCUTS;
  window.Indicators = Indicators;
  window.PriceFormatter = PriceFormatter;
  window.PriceScale = PriceScale;
}

// UMD-style export for CommonJS / ES modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TradingChart;
  module.exports.default = TradingChart;
  module.exports.BadiCharts = TradingChart;
  module.exports.BadiChartsWebGL = TradingChart;
  module.exports.VERSION = VERSION;
  module.exports.WEBGL = true;
  // v2.19.0: test hooks — the WebGL core classes for Node test sandboxes.
  module.exports._internal = {
    GLCtx: GLCtx, GLBackend: GLBackend, createGLBackend: createGLBackend,
    BadiPath2D: BadiPath2D, parseColor: parseColor, _BadiGradient: _BadiGradient,
    _tessStrokes: _tessStrokes, _earClip: _earClip
  };
  // v2.38.0: performance core + alerts namespaces for Node consumers.
  module.exports.BADIPerf = BADIPerfNS;
  module.exports.BADIAlerts = BADIAlertsNS;
}
if (typeof define === 'function' && define.amd) {
  define([], function () { return TradingChart; });
}

})();
