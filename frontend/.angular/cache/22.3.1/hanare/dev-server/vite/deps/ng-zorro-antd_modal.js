import { A as EMPTY, C as startWith, D as concat, E as debounceTime, F as ReplaySubject, M as async, N as asyncScheduler, O as mergeAll, P as asapScheduler, S as takeUntil, T as take, _ as warn, a as NzIconDirective, b as Directionality, c as onConfigChangeEventForComponent, d as isNotNil, f as isNumberFinite, g as toDecimal, h as sum, i as NzStringTemplateOutletDirective, j as animationFrameScheduler, k as isObservable, l as fromEventOutsideAngular, m as isTemplateRef, n as NzButtonModule, o as NzIconModule, p as isPromise, r as NzOutletModule, s as NzConfigService, t as NzButtonComponent, u as getElementOffset, v as takeUntilDestroyed, w as share, x as tap, y as BidiModule } from "./ng-zorro-antd-button-PN1oBqjF.js";
import { $n as Output, $o as ɵɵloadQuery, Ao as ɵɵgetInheritedFactory, Cc as EnvironmentInjector, Da as ɵɵcontentQuery, Dr as ViewEncapsulation, Ea as ɵɵconditionalCreate, En as ElementRef, Er as ViewContainerRef, Es as ɵɵrepeaterTrackByIdentity, Fn as Injectable, Gl as BehaviorSubject, Gs as ɵɵtemplate, Hl as ɵɵresetView, Hs as ɵɵstyleProp, In as Input, Jl as hasLift, Kl as Subject, Ll as ɵɵinject, M as createComponent, Mc as InjectionToken, Mr as afterNextRender, Ms as ɵɵsanitizeHtml, Nc as Injector, Nl as ɵɵdefineInjectable, O as booleanAttribute, Ol as signal, Pl as ɵɵdefineInjector, Qo as ɵɵlistener, S as ViewChild, Sa as ɵɵclassProp, So as ɵɵelementStart, Tc as EventEmitter, Ts as ɵɵrepeaterCreate, Ul as ɵɵrestoreView, Vc as NgZone, Vs as ɵɵstyleMap, Wi as setClassMetadata, Wl as map, X as input, Xc as SecurityContext, Xl as Observable, Yl as operate, Ys as ɵɵtextInterpolate1, Zl as identity, Zn as NgModuleRef$1, _c as CSP_NONCE, _o as ɵɵelement, ao as ɵɵdefinePipe, ar as RendererFactory2, at as output, bc as DestroyRef, bo as ɵɵelementContainerStart, bu as _defineProperty, ca as ɵɵNgOnChangesFeature, cn as Component, co as ɵɵdomElement, cs as ɵɵprojectionDef, dr as Service, er as Pipe, es as ɵɵnextContext, fc as _objectWithoutProperties, fo as ɵɵdomElementEnd, fs as ɵɵpureFunction2, hc as APP_ID, i as ContentChild, io as ɵɵdefineNgModule, ir as Renderer2, ko as ɵɵgetCurrentView, la as ɵɵProvidersFeature, ll as forwardRef, ls as ɵɵproperty, mc as ANIMATION_MODULE_TYPE, ml as inject, no as ɵɵdefineComponent, ns as ɵɵpipeBind1, nu as Subscription, oa as ɵɵHostDirectivesFeature, oo as ɵɵdefineService, p as IterableDiffers, pc as _asyncToGenerator, po as ɵɵdomElementStart, ql as createOperatorSubscriber, qn as NgModule, qs as ɵɵtext, qt as untracked, r as ChangeDetectorRef, ro as ɵɵdefineDirective, rt as numberAttribute, sa as ɵɵInheritDefinitionFeature, sl as effect, ss as ɵɵprojection, tn as ApplicationRef, ts as ɵɵpipe, ua as ɵɵadvance, uc as ɵɵviewQuery, uu as __extends, va as ɵɵattribute, vr as TemplateRef, wa as ɵɵconditional, wn as Directive, ws as ɵɵrepeater, xa as ɵɵclassMap, xo as ɵɵelementEnd, xs as ɵɵqueryRefresh, yc as DOCUMENT, yo as ɵɵelementContainerEnd, yu as _objectSpread2 } from "./core-BETz00my.js";
import { D as FormStyle, gt as getLocaleDayPeriods, jt as Location, nt as TranslationWidth, ot as formatDate } from "./common-CaJXts5s.js";
import { r as NzWaveDirective, s as Platform } from "./ng-zorro-antd-core-wave-CBKgEa7f.js";
import { H as switchMap, K as of, W as filter } from "./http-DClq68_-.js";
import { a as popNumber, c as isScheduler, n as executeSchedule, o as popResultSelector, r as innerFrom, s as popScheduler, t as from } from "./from-DHfuvN8R.js";
import { DomSanitizer } from "./@angular_platform-browser.js";
import { n as argsArgArrayOrObject, t as createObject } from "./createObject-BJl1uXih.js";
import { t as mapOneOrManyArgs } from "./mapOneOrManyArgs-DNQVKEO5.js";
import { ɵNzTransitionPatchDirective as NzTransitionPatchDirective } from "./ng-zorro-antd_core_transition-patch.js";
// node_modules/rxjs/dist/esm5/internal/operators/refCount.js
function refCount() {
	return operate(function(source, subscriber) {
		var connection = null;
		source._refCount++;
		var refCounter = createOperatorSubscriber(subscriber, void 0, void 0, void 0, function() {
			if (!source || source._refCount <= 0 || 0 < --source._refCount) {
				connection = null;
				return;
			}
			var sharedConnection = source._connection;
			var conn = connection;
			connection = null;
			if (sharedConnection && (!conn || sharedConnection === conn)) sharedConnection.unsubscribe();
			subscriber.unsubscribe();
		});
		source.subscribe(refCounter);
		if (!refCounter.closed) connection = source.connect();
	});
}
// node_modules/rxjs/dist/esm5/internal/observable/ConnectableObservable.js
var ConnectableObservable = function(_super) {
	__extends(ConnectableObservable, _super);
	function ConnectableObservable(source, subjectFactory) {
		var _this = _super.call(this) || this;
		_this.source = source;
		_this.subjectFactory = subjectFactory;
		_this._subject = null;
		_this._refCount = 0;
		_this._connection = null;
		if (hasLift(source)) _this.lift = source.lift;
		return _this;
	}
	ConnectableObservable.prototype._subscribe = function(subscriber) {
		return this.getSubject().subscribe(subscriber);
	};
	ConnectableObservable.prototype.getSubject = function() {
		var subject = this._subject;
		if (!subject || subject.isStopped) this._subject = this.subjectFactory();
		return this._subject;
	};
	ConnectableObservable.prototype._teardown = function() {
		this._refCount = 0;
		var _connection = this._connection;
		this._subject = this._connection = null;
		_connection === null || _connection === void 0 || _connection.unsubscribe();
	};
	ConnectableObservable.prototype.connect = function() {
		var _this = this;
		var connection = this._connection;
		if (!connection) {
			connection = this._connection = new Subscription();
			var subject_1 = this.getSubject();
			connection.add(this.source.subscribe(createOperatorSubscriber(subject_1, void 0, function() {
				_this._teardown();
				subject_1.complete();
			}, function(err) {
				_this._teardown();
				subject_1.error(err);
			}, function() {
				return _this._teardown();
			})));
			if (connection.closed) {
				this._connection = null;
				connection = Subscription.EMPTY;
			}
		}
		return connection;
	};
	ConnectableObservable.prototype.refCount = function() {
		return refCount()(this);
	};
	return ConnectableObservable;
}(Observable);
// node_modules/rxjs/dist/esm5/internal/util/isDate.js
function isValidDate(value) {
	return value instanceof Date && !isNaN(value);
}
// node_modules/rxjs/dist/esm5/internal/observable/combineLatest.js
function combineLatest() {
	var args = [];
	for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
	var scheduler = popScheduler(args);
	var resultSelector = popResultSelector(args);
	var _a = argsArgArrayOrObject(args), observables = _a.args, keys = _a.keys;
	if (observables.length === 0) return from([], scheduler);
	var result = new Observable(combineLatestInit(observables, scheduler, keys ? function(values) {
		return createObject(keys, values);
	} : identity));
	return resultSelector ? result.pipe(mapOneOrManyArgs(resultSelector)) : result;
}
function combineLatestInit(observables, scheduler, valueTransform) {
	if (valueTransform === void 0) valueTransform = identity;
	return function(subscriber) {
		maybeSchedule(scheduler, function() {
			var length = observables.length;
			var values = new Array(length);
			var active = length;
			var remainingFirstValues = length;
			var _loop_1 = function(i) {
				maybeSchedule(scheduler, function() {
					var source = from(observables[i], scheduler);
					var hasFirstValue = false;
					source.subscribe(createOperatorSubscriber(subscriber, function(value) {
						values[i] = value;
						if (!hasFirstValue) {
							hasFirstValue = true;
							remainingFirstValues--;
						}
						if (!remainingFirstValues) subscriber.next(valueTransform(values.slice()));
					}, function() {
						if (!--active) subscriber.complete();
					}));
				}, subscriber);
			};
			for (var i = 0; i < length; i++) _loop_1(i);
		}, subscriber);
	};
}
function maybeSchedule(scheduler, execute, subscription) {
	if (scheduler) executeSchedule(subscription, scheduler, execute);
	else execute();
}
// node_modules/rxjs/dist/esm5/internal/observable/defer.js
function defer(observableFactory) {
	return new Observable(function(subscriber) {
		innerFrom(observableFactory()).subscribe(subscriber);
	});
}
// node_modules/rxjs/dist/esm5/internal/observable/timer.js
function timer(dueTime, intervalOrScheduler, scheduler) {
	if (dueTime === void 0) dueTime = 0;
	if (scheduler === void 0) scheduler = async;
	var intervalDuration = -1;
	if (intervalOrScheduler != null) {
		if (isScheduler(intervalOrScheduler)) scheduler = intervalOrScheduler;
		else intervalDuration = intervalOrScheduler;
	}
	return new Observable(function(subscriber) {
		var due = isValidDate(dueTime) ? +dueTime - scheduler.now() : dueTime;
		if (due < 0) due = 0;
		var n = 0;
		return scheduler.schedule(function() {
			if (!subscriber.closed) {
				subscriber.next(n++);
				if (0 <= intervalDuration) this.schedule(void 0, intervalDuration);
				else subscriber.complete();
			}
		}, due);
	});
}
// node_modules/rxjs/dist/esm5/internal/observable/interval.js
function interval(period, scheduler) {
	if (period === void 0) period = 0;
	if (scheduler === void 0) scheduler = asyncScheduler;
	if (period < 0) period = 0;
	return timer(period, period, scheduler);
}
// node_modules/rxjs/dist/esm5/internal/observable/merge.js
function merge() {
	var args = [];
	for (var _i = 0; _i < arguments.length; _i++) args[_i] = arguments[_i];
	var scheduler = popScheduler(args);
	var concurrent = popNumber(args, Infinity);
	var sources = args;
	return !sources.length ? EMPTY : sources.length === 1 ? innerFrom(sources[0]) : mergeAll(concurrent)(from(sources, scheduler));
}
// node_modules/rxjs/dist/esm5/internal/operators/audit.js
function audit(durationSelector) {
	return operate(function(source, subscriber) {
		var hasValue = false;
		var lastValue = null;
		var durationSubscriber = null;
		var isComplete = false;
		var endDuration = function() {
			durationSubscriber === null || durationSubscriber === void 0 || durationSubscriber.unsubscribe();
			durationSubscriber = null;
			if (hasValue) {
				hasValue = false;
				var value = lastValue;
				lastValue = null;
				subscriber.next(value);
			}
			isComplete && subscriber.complete();
		};
		var cleanupDuration = function() {
			durationSubscriber = null;
			isComplete && subscriber.complete();
		};
		source.subscribe(createOperatorSubscriber(subscriber, function(value) {
			hasValue = true;
			lastValue = value;
			if (!durationSubscriber) innerFrom(durationSelector(value)).subscribe(durationSubscriber = createOperatorSubscriber(subscriber, endDuration, cleanupDuration));
		}, function() {
			isComplete = true;
			(!hasValue || !durationSubscriber || durationSubscriber.closed) && subscriber.complete();
		}));
	});
}
// node_modules/rxjs/dist/esm5/internal/operators/auditTime.js
function auditTime(duration, scheduler) {
	if (scheduler === void 0) scheduler = asyncScheduler;
	return audit(function() {
		return timer(duration, scheduler);
	});
}
// node_modules/rxjs/dist/esm5/internal/operators/distinctUntilChanged.js
function distinctUntilChanged(comparator, keySelector) {
	if (keySelector === void 0) keySelector = identity;
	comparator = comparator !== null && comparator !== void 0 ? comparator : defaultCompare;
	return operate(function(source, subscriber) {
		var previousKey;
		var first = true;
		source.subscribe(createOperatorSubscriber(subscriber, function(value) {
			var currentKey = keySelector(value);
			if (first || !comparator(previousKey, currentKey)) {
				first = false;
				previousKey = currentKey;
				subscriber.next(value);
			}
		}));
	});
}
function defaultCompare(a, b) {
	return a === b;
}
// node_modules/rxjs/dist/esm5/internal/operators/pairwise.js
function pairwise() {
	return operate(function(source, subscriber) {
		var prev;
		var hasPrev = false;
		source.subscribe(createOperatorSubscriber(subscriber, function(value) {
			var p = prev;
			prev = value;
			hasPrev && subscriber.next([p, value]);
			hasPrev = true;
		}));
	});
}
// node_modules/rxjs/dist/esm5/internal/operators/shareReplay.js
function shareReplay(configOrBufferSize, windowTime, scheduler) {
	var _a, _b, _c;
	var bufferSize;
	var refCount = false;
	if (configOrBufferSize && typeof configOrBufferSize === "object") _a = configOrBufferSize.bufferSize, bufferSize = _a === void 0 ? Infinity : _a, _b = configOrBufferSize.windowTime, windowTime = _b === void 0 ? Infinity : _b, _c = configOrBufferSize.refCount, refCount = _c === void 0 ? false : _c, scheduler = configOrBufferSize.scheduler;
	else bufferSize = configOrBufferSize !== null && configOrBufferSize !== void 0 ? configOrBufferSize : Infinity;
	return share({
		connector: function() {
			return new ReplaySubject(bufferSize, windowTime, scheduler);
		},
		resetOnError: true,
		resetOnComplete: false,
		resetOnRefCountZero: refCount
	});
}
// node_modules/rxjs/dist/esm5/internal/operators/skip.js
function skip(count) {
	return filter(function(_, index) {
		return count <= index;
	});
}
// node_modules/rxjs/dist/esm5/internal/operators/takeWhile.js
function takeWhile(predicate, inclusive) {
	if (inclusive === void 0) inclusive = false;
	return operate(function(source, subscriber) {
		var index = 0;
		source.subscribe(createOperatorSubscriber(subscriber, function(value) {
			var result = predicate(value, index++);
			(result || inclusive) && subscriber.next(value);
			!result && subscriber.complete();
		}));
	});
}
// node_modules/@angular/cdk/fesm2022/_number-property-chunk.mjs
function coerceNumberProperty(value, fallbackValue = 0) {
	if (_isNumberValue(value)) return Number(value);
	return arguments.length === 2 ? fallbackValue : 0;
}
function _isNumberValue(value) {
	return !isNaN(parseFloat(value)) && !isNaN(Number(value));
}
// node_modules/@angular/cdk/fesm2022/_array-chunk.mjs
function coerceArray(value) {
	return Array.isArray(value) ? value : [value];
}
// node_modules/@angular/cdk/fesm2022/_css-pixel-value-chunk.mjs
function coerceCssPixelValue(value) {
	if (value == null) return "";
	return typeof value === "string" ? value : `${value}px`;
}
// node_modules/@angular/cdk/fesm2022/_element-chunk.mjs
function coerceElement(elementOrRef) {
	return elementOrRef instanceof ElementRef ? elementOrRef.nativeElement : elementOrRef;
}
// node_modules/@angular/cdk/fesm2022/_scrolling-chunk.mjs
var RtlScrollAxisType;
(function(RtlScrollAxisType) {
	RtlScrollAxisType[RtlScrollAxisType["NORMAL"] = 0] = "NORMAL";
	RtlScrollAxisType[RtlScrollAxisType["NEGATED"] = 1] = "NEGATED";
	RtlScrollAxisType[RtlScrollAxisType["INVERTED"] = 2] = "INVERTED";
})(RtlScrollAxisType || (RtlScrollAxisType = {}));
var rtlScrollAxisType;
var scrollBehaviorSupported$1;
function supportsScrollBehavior() {
	if (scrollBehaviorSupported$1 == null) {
		var _document$documentEle;
		if (typeof document !== "object" || !document || typeof Element !== "function" || !Element) {
			scrollBehaviorSupported$1 = false;
			return scrollBehaviorSupported$1;
		}
		if (((_document$documentEle = document.documentElement) === null || _document$documentEle === void 0 ? void 0 : _document$documentEle.style) && "scrollBehavior" in document.documentElement.style) scrollBehaviorSupported$1 = true;
		else {
			const scrollToFunction = Element.prototype.scrollTo;
			if (scrollToFunction) scrollBehaviorSupported$1 = !/\{\s*\[native code\]\s*\}/.test(scrollToFunction.toString());
			else scrollBehaviorSupported$1 = false;
		}
	}
	return scrollBehaviorSupported$1;
}
function getRtlScrollAxisType() {
	if (typeof document !== "object" || !document) return RtlScrollAxisType.NORMAL;
	if (rtlScrollAxisType == null) {
		const scrollContainer = document.createElement("div");
		const containerStyle = scrollContainer.style;
		scrollContainer.dir = "rtl";
		containerStyle.width = "1px";
		containerStyle.overflow = "auto";
		containerStyle.visibility = "hidden";
		containerStyle.pointerEvents = "none";
		containerStyle.position = "absolute";
		const content = document.createElement("div");
		const contentStyle = content.style;
		contentStyle.width = "2px";
		contentStyle.height = "1px";
		scrollContainer.appendChild(content);
		document.body.appendChild(scrollContainer);
		rtlScrollAxisType = RtlScrollAxisType.NORMAL;
		if (scrollContainer.scrollLeft === 0) {
			scrollContainer.scrollLeft = 1;
			rtlScrollAxisType = scrollContainer.scrollLeft === 0 ? RtlScrollAxisType.NEGATED : RtlScrollAxisType.INVERTED;
		}
		scrollContainer.remove();
	}
	return rtlScrollAxisType;
}
// node_modules/@angular/cdk/fesm2022/_shadow-dom-chunk.mjs
var shadowDomIsSupported;
function _supportsShadowDom() {
	if (shadowDomIsSupported == null) {
		const head = typeof document !== "undefined" ? document.head : null;
		shadowDomIsSupported = !!(head && (head.createShadowRoot || head.attachShadow));
	}
	return shadowDomIsSupported;
}
function _getShadowRoot(element) {
	if (_supportsShadowDom()) {
		const rootNode = element.getRootNode ? element.getRootNode() : null;
		if (typeof ShadowRoot !== "undefined" && ShadowRoot && rootNode instanceof ShadowRoot) return rootNode;
	}
	return null;
}
function _getFocusedElementPierceShadowDom() {
	let activeElement = typeof document !== "undefined" && document ? document.activeElement : null;
	while (activeElement && activeElement.shadowRoot) {
		const newActiveElement = activeElement.shadowRoot.activeElement;
		if (newActiveElement === activeElement) break;
		else activeElement = newActiveElement;
	}
	return activeElement;
}
function _getEventTarget(event) {
	if (event.composedPath) try {
		return event.composedPath()[0];
	} catch (_unused) {}
	return event.target;
}
// node_modules/@angular/cdk/fesm2022/_test-environment-chunk.mjs
function _isTestEnvironment() {
	return typeof __karma__ !== "undefined" && !!__karma__ || typeof jasmine !== "undefined" && !!jasmine || typeof jest !== "undefined" && !!jest || typeof Mocha !== "undefined" && !!Mocha;
}
// node_modules/@angular/cdk/fesm2022/_passive-listeners-chunk.mjs
var supportsPassiveEvents;
function supportsPassiveEventListeners() {
	if (supportsPassiveEvents == null && typeof window !== "undefined") try {
		window.addEventListener("test", null, Object.defineProperty({}, "passive", { get: () => supportsPassiveEvents = true }));
	} finally {
		supportsPassiveEvents = supportsPassiveEvents || false;
	}
	return supportsPassiveEvents;
}
function normalizePassiveListenerOptions(options) {
	return supportsPassiveEventListeners() ? options : !!options.capture;
}
// node_modules/@angular/cdk/fesm2022/_style-loader-chunk.mjs
var _CdkPrivateStyleLoader2;
var appsWithLoaders = /* @__PURE__ */ new WeakMap();
var _CdkPrivateStyleLoader = class {
	constructor() {
		_defineProperty(this, "_appRef", void 0);
		_defineProperty(this, "_injector", inject(Injector));
		_defineProperty(this, "_environmentInjector", inject(EnvironmentInjector));
	}
	load(loader) {
		const appRef = this._appRef = this._appRef || this._injector.get(ApplicationRef);
		let data = appsWithLoaders.get(appRef);
		if (!data) {
			data = {
				loaders: /* @__PURE__ */ new Set(),
				refs: []
			};
			appsWithLoaders.set(appRef, data);
			appRef.onDestroy(() => {
				var _appsWithLoaders$get;
				(_appsWithLoaders$get = appsWithLoaders.get(appRef)) === null || _appsWithLoaders$get === void 0 || _appsWithLoaders$get.refs.forEach((ref) => ref.destroy());
				appsWithLoaders.delete(appRef);
			});
		}
		if (!data.loaders.has(loader)) {
			data.loaders.add(loader);
			data.refs.push(createComponent(loader, { environmentInjector: this._environmentInjector }));
		}
	}
};
_CdkPrivateStyleLoader2 = _CdkPrivateStyleLoader;
_defineProperty(_CdkPrivateStyleLoader, "ɵfac", function _CdkPrivateStyleLoader_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkPrivateStyleLoader2)();
});
_defineProperty(_CdkPrivateStyleLoader, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _CdkPrivateStyleLoader2,
	factory: _CdkPrivateStyleLoader2.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(_CdkPrivateStyleLoader, [{ type: Service }], null, null);
})();
// node_modules/@angular/cdk/fesm2022/_virtual-scroll-viewport-chunk.mjs
var _ScrollDispatcher;
var _CdkScrollable;
var _ViewportRuler;
var _CdkVirtualScrollable;
var _CdkVirtualScrollViewport;
var VIRTUAL_SCROLL_STRATEGY = new InjectionToken("VIRTUAL_SCROLL_STRATEGY");
var ScrollDispatcher = class {
	constructor() {
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_renderer", inject(RendererFactory2).createRenderer(null, null));
		_defineProperty(this, "_cleanupGlobalListener", void 0);
		_defineProperty(this, "_scrolled", new Subject());
		_defineProperty(this, "_scrolledCount", 0);
		_defineProperty(this, "scrollContainers", /* @__PURE__ */ new Map());
	}
	register(target) {
		if (!this.scrollContainers.has(target)) this.scrollContainers.set(target, target.elementScrolled().subscribe(() => this._scrolled.next(target)));
	}
	deregister(target) {
		const ref = this.scrollContainers.get(target);
		if (ref) {
			ref.unsubscribe();
			this.scrollContainers.delete(target);
		}
	}
	scrolled(auditTimeInMs = 20) {
		if (!this._platform.isBrowser) return of();
		return new Observable((observer) => {
			if (!this._cleanupGlobalListener) this._cleanupGlobalListener = this._ngZone.runOutsideAngular(() => this._renderer.listen("document", "scroll", () => this._scrolled.next()));
			const subscription = auditTimeInMs > 0 ? this._scrolled.pipe(auditTime(auditTimeInMs)).subscribe(observer) : this._scrolled.subscribe(observer);
			this._scrolledCount++;
			return () => {
				subscription.unsubscribe();
				this._scrolledCount--;
				if (!this._scrolledCount) {
					var _this$_cleanupGlobalL;
					(_this$_cleanupGlobalL = this._cleanupGlobalListener) === null || _this$_cleanupGlobalL === void 0 || _this$_cleanupGlobalL.call(this);
					this._cleanupGlobalListener = void 0;
				}
			};
		});
	}
	ngOnDestroy() {
		var _this$_cleanupGlobalL2;
		(_this$_cleanupGlobalL2 = this._cleanupGlobalListener) === null || _this$_cleanupGlobalL2 === void 0 || _this$_cleanupGlobalL2.call(this);
		this._cleanupGlobalListener = void 0;
		this.scrollContainers.forEach((_, container) => this.deregister(container));
		this._scrolled.complete();
	}
	ancestorScrolled(elementOrElementRef, auditTimeInMs) {
		const ancestors = this.getAncestorScrollContainers(elementOrElementRef);
		return this.scrolled(auditTimeInMs).pipe(filter((target) => !target || ancestors.indexOf(target) > -1));
	}
	getAncestorScrollContainers(elementOrElementRef) {
		const scrollingContainers = [];
		this.scrollContainers.forEach((_, target) => {
			if (this._targetContainsElement(target, elementOrElementRef)) scrollingContainers.push(target);
		});
		return scrollingContainers;
	}
	_targetContainsElement(scrollable, elementOrElementRef) {
		let element = coerceElement(elementOrElementRef);
		let targetElement = scrollable.getElementRef().nativeElement;
		do
			if (element == targetElement) return true;
		while (element = element.parentElement);
		return false;
	}
};
_ScrollDispatcher = ScrollDispatcher;
_defineProperty(ScrollDispatcher, "ɵfac", function ScrollDispatcher_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ScrollDispatcher)();
});
_defineProperty(ScrollDispatcher, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _ScrollDispatcher,
	factory: _ScrollDispatcher.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ScrollDispatcher, [{ type: Service }], null, null);
})();
var CdkScrollable = class {
	constructor() {
		_defineProperty(this, "elementRef", inject(ElementRef));
		_defineProperty(this, "scrollDispatcher", inject(ScrollDispatcher));
		_defineProperty(this, "ngZone", inject(NgZone));
		_defineProperty(this, "dir", inject(Directionality, { optional: true }));
		_defineProperty(this, "_scrollElement", this.elementRef.nativeElement);
		_defineProperty(this, "_destroyed", new Subject());
		_defineProperty(this, "_renderer", inject(Renderer2));
		_defineProperty(this, "_cleanupScroll", void 0);
		_defineProperty(this, "_elementScrolled", new Subject());
	}
	ngOnInit() {
		this._cleanupScroll = this.ngZone.runOutsideAngular(() => this._renderer.listen(this._scrollElement, "scroll", (event) => this._elementScrolled.next(event)));
		this.scrollDispatcher.register(this);
	}
	ngOnDestroy() {
		var _this$_cleanupScroll;
		(_this$_cleanupScroll = this._cleanupScroll) === null || _this$_cleanupScroll === void 0 || _this$_cleanupScroll.call(this);
		this._elementScrolled.complete();
		this.scrollDispatcher.deregister(this);
		this._destroyed.next();
		this._destroyed.complete();
	}
	elementScrolled() {
		return this._elementScrolled;
	}
	getElementRef() {
		return this.elementRef;
	}
	scrollTo(options) {
		const el = this.elementRef.nativeElement;
		const isRtl = this.dir && this.dir.value == "rtl";
		if (options.left == null) options.left = isRtl ? options.end : options.start;
		if (options.right == null) options.right = isRtl ? options.start : options.end;
		if (options.bottom != null) options.top = el.scrollHeight - el.clientHeight - options.bottom;
		if (isRtl && getRtlScrollAxisType() != RtlScrollAxisType.NORMAL) {
			if (options.left != null) options.right = el.scrollWidth - el.clientWidth - options.left;
			if (getRtlScrollAxisType() == RtlScrollAxisType.INVERTED) options.left = options.right;
			else if (getRtlScrollAxisType() == RtlScrollAxisType.NEGATED) options.left = options.right ? -options.right : options.right;
		} else if (options.right != null) options.left = el.scrollWidth - el.clientWidth - options.right;
		this._applyScrollToOptions(options);
	}
	_applyScrollToOptions(options) {
		const el = this.elementRef.nativeElement;
		if (supportsScrollBehavior()) el.scrollTo(options);
		else {
			if (options.top != null) el.scrollTop = options.top;
			if (options.left != null) el.scrollLeft = options.left;
		}
	}
	measureScrollOffset(from) {
		const LEFT = "left";
		const RIGHT = "right";
		const el = this.elementRef.nativeElement;
		if (from == "top") return el.scrollTop;
		if (from == "bottom") return el.scrollHeight - el.clientHeight - el.scrollTop;
		const isRtl = this.dir && this.dir.value == "rtl";
		if (from == "start") from = isRtl ? RIGHT : LEFT;
		else if (from == "end") from = isRtl ? LEFT : RIGHT;
		if (isRtl && getRtlScrollAxisType() == RtlScrollAxisType.INVERTED) {
			if (from == LEFT) return el.scrollWidth - el.clientWidth - el.scrollLeft;
			else return el.scrollLeft;
		} else if (isRtl && getRtlScrollAxisType() == RtlScrollAxisType.NEGATED) {
			if (from == LEFT) return el.scrollLeft + el.scrollWidth - el.clientWidth;
			else return -el.scrollLeft;
		} else if (from == LEFT) return el.scrollLeft;
		else return el.scrollWidth - el.clientWidth - el.scrollLeft;
	}
};
_CdkScrollable = CdkScrollable;
_defineProperty(CdkScrollable, "ɵfac", function CdkScrollable_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkScrollable)();
});
_defineProperty(CdkScrollable, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkScrollable,
	selectors: [[
		"",
		"cdk-scrollable",
		""
	], [
		"",
		"cdkScrollable",
		""
	]]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkScrollable, [{
		type: Directive,
		args: [{ selector: "[cdk-scrollable], [cdkScrollable]" }]
	}], null, null);
})();
var ViewportRuler = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_listeners", void 0);
		_defineProperty(this, "_viewportSize", null);
		_defineProperty(this, "_change", new Subject());
		_defineProperty(this, "_document", inject(DOCUMENT));
		const ngZone = inject(NgZone);
		const renderer = inject(RendererFactory2).createRenderer(null, null);
		ngZone.runOutsideAngular(() => {
			if (this._platform.isBrowser) {
				const changeListener = (event) => this._change.next(event);
				this._listeners = [renderer.listen("window", "resize", changeListener), renderer.listen("window", "orientationchange", changeListener)];
			}
			this.change().subscribe(() => this._viewportSize = null);
		});
	}
	ngOnDestroy() {
		var _this$_listeners;
		(_this$_listeners = this._listeners) === null || _this$_listeners === void 0 || _this$_listeners.forEach((cleanup) => cleanup());
		this._change.complete();
	}
	getViewportSize() {
		if (!this._viewportSize) this._updateViewportSize();
		const output = {
			width: this._viewportSize.width,
			height: this._viewportSize.height
		};
		if (!this._platform.isBrowser) this._viewportSize = null;
		return output;
	}
	getViewportRect() {
		const scrollPosition = this.getViewportScrollPosition();
		const { width, height } = this.getViewportSize();
		return {
			top: scrollPosition.top,
			left: scrollPosition.left,
			bottom: scrollPosition.top + height,
			right: scrollPosition.left + width,
			height,
			width
		};
	}
	getViewportScrollPosition() {
		var _document$body, _document$body2;
		if (!this._platform.isBrowser) return {
			top: 0,
			left: 0
		};
		const document = this._document;
		const window = this._getWindow();
		const documentElement = document.documentElement;
		const documentRect = documentElement.getBoundingClientRect();
		return {
			top: -documentRect.top || ((_document$body = document.body) === null || _document$body === void 0 ? void 0 : _document$body.scrollTop) || window.scrollY || documentElement.scrollTop || 0,
			left: -documentRect.left || ((_document$body2 = document.body) === null || _document$body2 === void 0 ? void 0 : _document$body2.scrollLeft) || window.scrollX || documentElement.scrollLeft || 0
		};
	}
	change(throttleTime = 20) {
		return throttleTime > 0 ? this._change.pipe(auditTime(throttleTime)) : this._change;
	}
	_getWindow() {
		return this._document.defaultView || window;
	}
	_updateViewportSize() {
		const window = this._getWindow();
		this._viewportSize = this._platform.isBrowser ? {
			width: window.innerWidth,
			height: window.innerHeight
		} : {
			width: 0,
			height: 0
		};
	}
};
_ViewportRuler = ViewportRuler;
_defineProperty(ViewportRuler, "ɵfac", function ViewportRuler_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ViewportRuler)();
});
_defineProperty(ViewportRuler, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _ViewportRuler,
	factory: _ViewportRuler.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ViewportRuler, [{ type: Service }], () => [], null);
})();
var VIRTUAL_SCROLLABLE = new InjectionToken("VIRTUAL_SCROLLABLE");
var CdkVirtualScrollable = class extends CdkScrollable {
	measureViewportSize(orientation) {
		const viewportEl = this.elementRef.nativeElement;
		return orientation === "horizontal" ? viewportEl.clientWidth : viewportEl.clientHeight;
	}
};
_CdkVirtualScrollable = CdkVirtualScrollable;
_defineProperty(CdkVirtualScrollable, "ɵfac", /*@__PURE__*/ (() => {
	let ɵCdkVirtualScrollable_BaseFactory = void 0;
	return function CdkVirtualScrollable_Factory(__ngFactoryType__) {
		return (ɵCdkVirtualScrollable_BaseFactory || (ɵCdkVirtualScrollable_BaseFactory = ɵɵgetInheritedFactory(_CdkVirtualScrollable)))(__ngFactoryType__ || _CdkVirtualScrollable);
	};
})());
_defineProperty(CdkVirtualScrollable, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkVirtualScrollable,
	features: [ɵɵInheritDefinitionFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkVirtualScrollable, [{ type: Directive }], null, null);
})();
function rangesEqual(r1, r2) {
	return r1.start == r2.start && r1.end == r2.end;
}
var SCROLL_SCHEDULER = typeof requestAnimationFrame !== "undefined" ? animationFrameScheduler : asapScheduler;
var CDK_VIRTUAL_SCROLL_VIEWPORT = new InjectionToken("CDK_VIRTUAL_SCROLL_VIEWPORT");
var CdkVirtualScrollViewport = class extends CdkVirtualScrollable {
	get orientation() {
		return this._orientation;
	}
	set orientation(orientation) {
		if (this._orientation !== orientation) {
			this._orientation = orientation;
			this._calculateSpacerSize();
		}
	}
	constructor() {
		super();
		_defineProperty(this, "elementRef", inject(ElementRef));
		_defineProperty(this, "_changeDetectorRef", inject(ChangeDetectorRef));
		_defineProperty(this, "_scrollStrategy", inject(VIRTUAL_SCROLL_STRATEGY, { optional: true }));
		_defineProperty(this, "scrollable", inject(VIRTUAL_SCROLLABLE, { optional: true }));
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_detachedSubject", new Subject());
		_defineProperty(this, "_renderedRangeSubject", new Subject());
		_defineProperty(this, "_renderedContentOffsetSubject", new Subject());
		_defineProperty(this, "_orientation", "vertical");
		_defineProperty(this, "appendOnly", false);
		_defineProperty(this, "scrolledIndexChange", new Observable((observer) => this._scrollStrategy.scrolledIndexChange.subscribe((index) => Promise.resolve().then(() => this.ngZone.run(() => observer.next(index))))));
		_defineProperty(this, "_contentWrapper", void 0);
		_defineProperty(this, "renderedRangeStream", this._renderedRangeSubject);
		_defineProperty(this, "renderedContentOffset", this._renderedContentOffsetSubject.pipe(filter((offset) => offset !== null), distinctUntilChanged()));
		_defineProperty(this, "_totalContentSize", 0);
		_defineProperty(this, "_totalContentWidth", signal("", ...ngDevMode ? [{ debugName: "_totalContentWidth" }] : []));
		_defineProperty(this, "_totalContentHeight", signal("", ...ngDevMode ? [{ debugName: "_totalContentHeight" }] : []));
		_defineProperty(this, "_renderedContentTransform", void 0);
		_defineProperty(this, "_renderedRange", {
			start: 0,
			end: 0
		});
		_defineProperty(this, "_dataLength", 0);
		_defineProperty(this, "_viewportSize", 0);
		_defineProperty(this, "_forOf", null);
		_defineProperty(this, "_renderedContentOffset", 0);
		_defineProperty(this, "_renderedContentOffsetNeedsRewrite", false);
		_defineProperty(this, "_changeDetectionNeeded", signal(false, ...ngDevMode ? [{ debugName: "_changeDetectionNeeded" }] : []));
		_defineProperty(this, "_runAfterChangeDetection", []);
		_defineProperty(this, "_viewportChanges", Subscription.EMPTY);
		_defineProperty(this, "_injector", inject(Injector));
		_defineProperty(this, "_isDestroyed", false);
		const viewportRuler = inject(ViewportRuler);
		if (!this._scrollStrategy && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("Error: cdk-virtual-scroll-viewport requires the \"itemSize\" property to be set.");
		this._viewportChanges = viewportRuler.change().subscribe(() => {
			this.checkViewportSize();
		});
		if (!this.scrollable) {
			this.elementRef.nativeElement.classList.add("cdk-virtual-scrollable");
			this.scrollable = this;
		}
		const ref = effect(() => {
			if (this._changeDetectionNeeded()) this._doChangeDetection();
		}, _objectSpread2(_objectSpread2({}, ngDevMode ? { debugName: "ref" } : {}), {}, { injector: inject(ApplicationRef).injector }));
		inject(DestroyRef).onDestroy(() => void ref.destroy());
	}
	ngOnInit() {
		if (!this._platform.isBrowser) return;
		if (this.scrollable === this) super.ngOnInit();
		this.ngZone.runOutsideAngular(() => Promise.resolve().then(() => {
			this._measureViewportSize();
			this._scrollStrategy.attach(this);
			this.scrollable.elementScrolled().pipe(startWith(null), auditTime(0, SCROLL_SCHEDULER), takeUntil(this._destroyed)).subscribe(() => this._scrollStrategy.onContentScrolled());
			this._markChangeDetectionNeeded();
		}));
	}
	ngOnDestroy() {
		this.detach();
		this._scrollStrategy.detach();
		this._renderedRangeSubject.complete();
		this._detachedSubject.complete();
		this._viewportChanges.unsubscribe();
		this._isDestroyed = true;
		super.ngOnDestroy();
	}
	attach(forOf) {
		if (this._forOf && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("CdkVirtualScrollViewport is already attached.");
		this.ngZone.runOutsideAngular(() => {
			this._forOf = forOf;
			this._forOf.dataStream.pipe(takeUntil(this._detachedSubject)).subscribe((data) => {
				const newLength = data.length;
				if (newLength !== this._dataLength) {
					this._dataLength = newLength;
					this._scrollStrategy.onDataLengthChanged();
				}
				this._doChangeDetection();
			});
		});
	}
	detach() {
		this._forOf = null;
		this._detachedSubject.next();
	}
	getDataLength() {
		return this._dataLength;
	}
	getViewportSize() {
		return this._viewportSize;
	}
	getRenderedRange() {
		return this._renderedRange;
	}
	measureBoundingClientRectWithScrollOffset(from) {
		return this.getElementRef().nativeElement.getBoundingClientRect()[from];
	}
	setTotalContentSize(size) {
		if (this._totalContentSize !== size) {
			this._totalContentSize = size;
			this._calculateSpacerSize();
			this._markChangeDetectionNeeded();
		}
	}
	setRenderedRange(range) {
		if (!rangesEqual(this._renderedRange, range)) {
			if (this.appendOnly) range = {
				start: 0,
				end: Math.max(this._renderedRange.end, range.end)
			};
			this._renderedRangeSubject.next(this._renderedRange = range);
			this._markChangeDetectionNeeded(() => this._scrollStrategy.onContentRendered());
		}
	}
	getOffsetToRenderedContentStart() {
		return this._renderedContentOffsetNeedsRewrite ? null : this._renderedContentOffset;
	}
	setRenderedContentOffset(offset, to = "to-start") {
		offset = this.appendOnly && to === "to-start" ? 0 : offset;
		const isRtl = this.dir && this.dir.value == "rtl";
		const isHorizontal = this.orientation == "horizontal";
		const axis = isHorizontal ? "X" : "Y";
		let transform = `translate${axis}(${Number((isHorizontal && isRtl ? -1 : 1) * offset)}px)`;
		this._renderedContentOffset = offset;
		if (to === "to-end") {
			transform += ` translate${axis}(-100%)`;
			this._renderedContentOffsetNeedsRewrite = true;
		}
		if (this._renderedContentTransform != transform) {
			this._renderedContentTransform = transform;
			this._markChangeDetectionNeeded(() => {
				if (this._renderedContentOffsetNeedsRewrite) {
					this._renderedContentOffset -= this.measureRenderedContentSize();
					this._renderedContentOffsetNeedsRewrite = false;
					this.setRenderedContentOffset(this._renderedContentOffset);
				} else this._scrollStrategy.onRenderedOffsetChanged();
			});
		}
	}
	scrollToOffset(offset, behavior = "auto") {
		const options = { behavior };
		if (this.orientation === "horizontal") options.start = offset;
		else options.top = offset;
		this.scrollable.scrollTo(options);
	}
	scrollToIndex(index, behavior = "auto") {
		this._scrollStrategy.scrollToIndex(index, behavior);
	}
	measureScrollOffset(from) {
		let measureScrollOffset;
		if (this.scrollable == this) measureScrollOffset = (_from) => super.measureScrollOffset(_from);
		else measureScrollOffset = (_from) => this.scrollable.measureScrollOffset(_from);
		return Math.max(0, measureScrollOffset(from !== null && from !== void 0 ? from : this.orientation === "horizontal" ? "start" : "top") - this.measureViewportOffset());
	}
	measureViewportOffset(from) {
		var _this$dir;
		let fromRect;
		const LEFT = "left";
		const RIGHT = "right";
		const isRtl = ((_this$dir = this.dir) === null || _this$dir === void 0 ? void 0 : _this$dir.value) == "rtl";
		if (from == "start") fromRect = isRtl ? RIGHT : LEFT;
		else if (from == "end") fromRect = isRtl ? LEFT : RIGHT;
		else if (from) fromRect = from;
		else fromRect = this.orientation === "horizontal" ? "left" : "top";
		const scrollerClientRect = this.scrollable.measureBoundingClientRectWithScrollOffset(fromRect);
		return this.elementRef.nativeElement.getBoundingClientRect()[fromRect] - scrollerClientRect;
	}
	measureRenderedContentSize() {
		const contentEl = this._contentWrapper.nativeElement;
		return this.orientation === "horizontal" ? contentEl.offsetWidth : contentEl.offsetHeight;
	}
	measureRangeSize(range) {
		if (!this._forOf) return 0;
		return this._forOf.measureRangeSize(range, this.orientation);
	}
	checkViewportSize() {
		this._measureViewportSize();
		this._scrollStrategy.onDataLengthChanged();
	}
	_measureViewportSize() {
		this._viewportSize = this.scrollable.measureViewportSize(this.orientation);
	}
	_markChangeDetectionNeeded(runAfter) {
		if (runAfter) this._runAfterChangeDetection.push(runAfter);
		if (untracked(this._changeDetectionNeeded)) return;
		this.ngZone.runOutsideAngular(() => {
			Promise.resolve().then(() => {
				this.ngZone.run(() => {
					this._changeDetectionNeeded.set(true);
				});
			});
		});
	}
	_doChangeDetection() {
		if (this._isDestroyed) return;
		this.ngZone.run(() => {
			this._changeDetectorRef.markForCheck();
			this._contentWrapper.nativeElement.style.transform = this._renderedContentTransform;
			this._renderedContentOffsetSubject.next(this.getOffsetToRenderedContentStart());
			afterNextRender(() => {
				this._changeDetectionNeeded.set(false);
				const runAfterChangeDetection = this._runAfterChangeDetection;
				this._runAfterChangeDetection = [];
				for (const fn of runAfterChangeDetection) fn();
			}, { injector: this._injector });
		});
	}
	_calculateSpacerSize() {
		this._totalContentHeight.set(this.orientation === "horizontal" ? "" : `${this._totalContentSize}px`);
		this._totalContentWidth.set(this.orientation === "horizontal" ? `${this._totalContentSize}px` : "");
	}
};
_CdkVirtualScrollViewport = CdkVirtualScrollViewport;
_defineProperty(CdkVirtualScrollViewport, "ɵfac", function CdkVirtualScrollViewport_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkVirtualScrollViewport)();
});
_defineProperty(CdkVirtualScrollViewport, "ɵcmp", (function() {
	const _c0 = ["contentWrapper"];
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _CdkVirtualScrollViewport,
		selectors: [["cdk-virtual-scroll-viewport"]],
		viewQuery: function CdkVirtualScrollViewport_Query(rf, ctx) {
			if (rf & 1) ɵɵviewQuery(_c0, 7);
			if (rf & 2) {
				let _t = void 0;
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx._contentWrapper = _t.first);
			}
		},
		hostAttrs: [1, "cdk-virtual-scroll-viewport"],
		hostVars: 4,
		hostBindings: function CdkVirtualScrollViewport_HostBindings(rf, ctx) {
			if (rf & 2) ɵɵclassProp("cdk-virtual-scroll-orientation-horizontal", ctx.orientation === "horizontal")("cdk-virtual-scroll-orientation-vertical", ctx.orientation !== "horizontal");
		},
		inputs: {
			orientation: "orientation",
			appendOnly: [
				2,
				"appendOnly",
				"appendOnly",
				booleanAttribute
			]
		},
		outputs: { scrolledIndexChange: "scrolledIndexChange" },
		features: [ɵɵProvidersFeature([{
			provide: CdkScrollable,
			useFactory: () => inject(VIRTUAL_SCROLLABLE, { optional: true }) || inject(_CdkVirtualScrollViewport)
		}, {
			provide: CDK_VIRTUAL_SCROLL_VIEWPORT,
			useExisting: _CdkVirtualScrollViewport
		}]), ɵɵInheritDefinitionFeature],
		ngContentSelectors: ["*"],
		decls: 4,
		vars: 4,
		consts: [
			["contentWrapper", ""],
			[1, "cdk-virtual-scroll-content-wrapper"],
			[1, "cdk-virtual-scroll-spacer"]
		],
		template: function CdkVirtualScrollViewport_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵprojectionDef();
				ɵɵdomElementStart(0, "div", 1, 0);
				ɵɵprojection(2);
				ɵɵdomElementEnd();
				ɵɵdomElement(3, "div", 2);
			}
			if (rf & 2) {
				ɵɵadvance(3);
				ɵɵstyleProp("width", ctx._totalContentWidth())("height", ctx._totalContentHeight());
			}
		},
		styles: ["cdk-virtual-scroll-viewport {\n  display: block;\n  position: relative;\n  transform: translateZ(0);\n}\n\n.cdk-virtual-scrollable {\n  overflow: auto;\n  will-change: scroll-position;\n  contain: strict;\n  overflow-anchor: none;\n  scroll-behavior: auto;\n}\n\n.cdk-virtual-scroll-content-wrapper {\n  position: absolute;\n  top: 0;\n  left: 0;\n  contain: content;\n}\n[dir=rtl] .cdk-virtual-scroll-content-wrapper {\n  right: 0;\n  left: auto;\n}\n\n.cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper {\n  min-height: 100%;\n}\n.cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > dl:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > ol:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > table:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > ul:not([cdkVirtualFor]) {\n  padding-left: 0;\n  padding-right: 0;\n  margin-left: 0;\n  margin-right: 0;\n  border-left-width: 0;\n  border-right-width: 0;\n  outline: none;\n}\n\n.cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper {\n  min-width: 100%;\n}\n.cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > dl:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > ol:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > table:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > ul:not([cdkVirtualFor]) {\n  padding-top: 0;\n  padding-bottom: 0;\n  margin-top: 0;\n  margin-bottom: 0;\n  border-top-width: 0;\n  border-bottom-width: 0;\n  outline: none;\n}\n\n.cdk-virtual-scroll-spacer {\n  height: 1px;\n  transform-origin: 0 0;\n  flex: 0 0 auto;\n}\n[dir=rtl] .cdk-virtual-scroll-spacer {\n  transform-origin: 100% 0;\n}\n"],
		encapsulation: 2
	});
})());
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkVirtualScrollViewport, [{
		type: Component,
		args: [{
			selector: "cdk-virtual-scroll-viewport",
			host: {
				"class": "cdk-virtual-scroll-viewport",
				"[class.cdk-virtual-scroll-orientation-horizontal]": "orientation === \"horizontal\"",
				"[class.cdk-virtual-scroll-orientation-vertical]": "orientation !== \"horizontal\""
			},
			encapsulation: ViewEncapsulation.None,
			providers: [{
				provide: CdkScrollable,
				useFactory: () => inject(VIRTUAL_SCROLLABLE, { optional: true }) || inject(CdkVirtualScrollViewport)
			}, {
				provide: CDK_VIRTUAL_SCROLL_VIEWPORT,
				useExisting: CdkVirtualScrollViewport
			}],
			template: "<!--\n  Wrap the rendered content in an element that will be used to offset it based on the scroll\n  position.\n-->\n<div #contentWrapper class=\"cdk-virtual-scroll-content-wrapper\">\n  <ng-content></ng-content>\n</div>\n<!--\n  Spacer used to force the scrolling container to the correct size for the *total* number of items\n  so that the scrollbar captures the size of the entire data set.\n-->\n<div class=\"cdk-virtual-scroll-spacer\"\n     [style.width]=\"_totalContentWidth()\" [style.height]=\"_totalContentHeight()\"></div>\n",
			styles: ["cdk-virtual-scroll-viewport {\n  display: block;\n  position: relative;\n  transform: translateZ(0);\n}\n\n.cdk-virtual-scrollable {\n  overflow: auto;\n  will-change: scroll-position;\n  contain: strict;\n  overflow-anchor: none;\n  scroll-behavior: auto;\n}\n\n.cdk-virtual-scroll-content-wrapper {\n  position: absolute;\n  top: 0;\n  left: 0;\n  contain: content;\n}\n[dir=rtl] .cdk-virtual-scroll-content-wrapper {\n  right: 0;\n  left: auto;\n}\n\n.cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper {\n  min-height: 100%;\n}\n.cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > dl:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > ol:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > table:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-horizontal .cdk-virtual-scroll-content-wrapper > ul:not([cdkVirtualFor]) {\n  padding-left: 0;\n  padding-right: 0;\n  margin-left: 0;\n  margin-right: 0;\n  border-left-width: 0;\n  border-right-width: 0;\n  outline: none;\n}\n\n.cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper {\n  min-width: 100%;\n}\n.cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > dl:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > ol:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > table:not([cdkVirtualFor]), .cdk-virtual-scroll-orientation-vertical .cdk-virtual-scroll-content-wrapper > ul:not([cdkVirtualFor]) {\n  padding-top: 0;\n  padding-bottom: 0;\n  margin-top: 0;\n  margin-bottom: 0;\n  border-top-width: 0;\n  border-bottom-width: 0;\n  outline: none;\n}\n\n.cdk-virtual-scroll-spacer {\n  height: 1px;\n  transform-origin: 0 0;\n  flex: 0 0 auto;\n}\n[dir=rtl] .cdk-virtual-scroll-spacer {\n  transform-origin: 100% 0;\n}\n"]
		}]
	}], () => [], {
		orientation: [{ type: Input }],
		appendOnly: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		scrolledIndexChange: [{ type: Output }],
		_contentWrapper: [{
			type: ViewChild,
			args: ["contentWrapper", { static: true }]
		}]
	});
})();
// node_modules/@angular/cdk/fesm2022/_id-generator-chunk.mjs
var _IdGenerator2;
var counters = /* @__PURE__ */ new Map();
var _IdGenerator = class _IdGenerator {
	constructor() {
		_defineProperty(this, "_appId", inject(APP_ID));
	}
	getId(prefix, randomize = false) {
		if (this._appId !== "ng") prefix += this._appId;
		let count = counters.get(prefix);
		if (count === void 0) count = 0;
		else count++;
		counters.set(prefix, count);
		return `${prefix}${randomize ? _IdGenerator._infix + "-" : ""}${count}`;
	}
};
_IdGenerator2 = _IdGenerator;
_defineProperty(_IdGenerator, "_infix", `a${Math.floor(Math.random() * 1e5).toString()}`);
_defineProperty(_IdGenerator, "ɵfac", function _IdGenerator_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _IdGenerator2)();
});
_defineProperty(_IdGenerator, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _IdGenerator2,
	factory: _IdGenerator2.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(_IdGenerator, [{ type: Service }], null, null);
})();
// node_modules/@angular/cdk/fesm2022/_dom-portal-outlet-chunk.mjs
function throwNullPortalError() {
	throw Error("Must provide a portal to attach");
}
function throwPortalAlreadyAttachedError() {
	throw Error("Host already has a portal attached");
}
function throwPortalOutletAlreadyDisposedError() {
	throw Error("This PortalOutlet has already been disposed");
}
function throwUnknownPortalTypeError() {
	throw Error("Attempting to attach an unknown Portal type. BasePortalOutlet accepts either a ComponentPortal or a TemplatePortal.");
}
function throwNullPortalOutletError() {
	throw Error("Attempting to attach a portal to a null PortalOutlet");
}
function throwNoPortalAttachedError() {
	throw Error("Attempting to detach a portal that is not attached to a host");
}
var Portal = class {
	constructor() {
		_defineProperty(this, "_attachedHost", null);
	}
	attach(host) {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			if (host == null) throwNullPortalOutletError();
			if (host.hasAttached()) throwPortalAlreadyAttachedError();
		}
		this._attachedHost = host;
		return host.attach(this);
	}
	detach() {
		let host = this._attachedHost;
		if (host != null) {
			this._attachedHost = null;
			host.detach();
		} else if (typeof ngDevMode === "undefined" || ngDevMode) throwNoPortalAttachedError();
	}
	get isAttached() {
		return this._attachedHost != null;
	}
	setAttachedHost(host) {
		this._attachedHost = host;
	}
};
var ComponentPortal = class extends Portal {
	constructor(component, viewContainerRef, injector, projectableNodes, bindings, directives) {
		super();
		_defineProperty(this, "component", void 0);
		_defineProperty(this, "viewContainerRef", void 0);
		_defineProperty(this, "injector", void 0);
		_defineProperty(this, "projectableNodes", void 0);
		_defineProperty(this, "bindings", void 0);
		_defineProperty(this, "directives", void 0);
		this.component = component;
		this.viewContainerRef = viewContainerRef;
		this.injector = injector;
		this.projectableNodes = projectableNodes;
		this.bindings = bindings || null;
		this.directives = directives || null;
	}
};
var TemplatePortal = class extends Portal {
	constructor(templateRef, viewContainerRef, context, injector) {
		super();
		_defineProperty(this, "templateRef", void 0);
		_defineProperty(this, "viewContainerRef", void 0);
		_defineProperty(this, "context", void 0);
		_defineProperty(this, "injector", void 0);
		this.templateRef = templateRef;
		this.viewContainerRef = viewContainerRef;
		this.context = context;
		this.injector = injector;
	}
	get origin() {
		return this.templateRef.elementRef;
	}
	attach(host, context = this.context) {
		this.context = context;
		return super.attach(host);
	}
	detach() {
		this.context = void 0;
		return super.detach();
	}
};
var DomPortal = class extends Portal {
	constructor(element) {
		super();
		_defineProperty(this, "element", void 0);
		this.element = element instanceof ElementRef ? element.nativeElement : element;
	}
};
var BasePortalOutlet = class {
	constructor() {
		_defineProperty(this, "_attachedPortal", null);
		_defineProperty(this, "_disposeFn", null);
		_defineProperty(this, "_isDisposed", false);
		_defineProperty(this, "attachDomPortal", null);
	}
	hasAttached() {
		return !!this._attachedPortal;
	}
	attach(portal) {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			if (!portal) throwNullPortalError();
			if (this.hasAttached()) throwPortalAlreadyAttachedError();
			if (this._isDisposed) throwPortalOutletAlreadyDisposedError();
		}
		if (portal instanceof ComponentPortal) {
			this._attachedPortal = portal;
			return this.attachComponentPortal(portal);
		} else if (portal instanceof TemplatePortal) {
			this._attachedPortal = portal;
			return this.attachTemplatePortal(portal);
		} else if (this.attachDomPortal && portal instanceof DomPortal) {
			this._attachedPortal = portal;
			return this.attachDomPortal(portal);
		}
		if (typeof ngDevMode === "undefined" || ngDevMode) throwUnknownPortalTypeError();
	}
	detach() {
		if (this._attachedPortal) {
			this._attachedPortal.setAttachedHost(null);
			this._attachedPortal = null;
		}
		this._invokeDisposeFn();
	}
	dispose() {
		if (this.hasAttached()) this.detach();
		this._invokeDisposeFn();
		this._isDisposed = true;
	}
	setDisposeFn(fn) {
		this._disposeFn = fn;
	}
	_invokeDisposeFn() {
		if (this._disposeFn) {
			this._disposeFn();
			this._disposeFn = null;
		}
	}
};
var DomPortalOutlet = class extends BasePortalOutlet {
	constructor(outletElement, _appRef, _defaultInjector) {
		super();
		_defineProperty(this, "outletElement", void 0);
		_defineProperty(this, "_appRef", void 0);
		_defineProperty(this, "_defaultInjector", void 0);
		_defineProperty(this, "attachDomPortal", (portal) => {
			const element = portal.element;
			if (!element.parentNode && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("DOM portal content must be attached to a parent node.");
			const anchorNode = this.outletElement.ownerDocument.createComment("dom-portal");
			element.parentNode.insertBefore(anchorNode, element);
			this.outletElement.appendChild(element);
			this._attachedPortal = portal;
			super.setDisposeFn(() => {
				if (anchorNode.parentNode) anchorNode.parentNode.replaceChild(element, anchorNode);
			});
		});
		this.outletElement = outletElement;
		this._appRef = _appRef;
		this._defaultInjector = _defaultInjector;
	}
	attachComponentPortal(portal) {
		let componentRef;
		if (portal.viewContainerRef) {
			const injector = portal.injector || portal.viewContainerRef.injector;
			const ngModuleRef = injector.get(NgModuleRef$1, null, { optional: true }) || void 0;
			componentRef = portal.viewContainerRef.createComponent(portal.component, {
				index: portal.viewContainerRef.length,
				injector,
				ngModuleRef,
				projectableNodes: portal.projectableNodes || void 0,
				bindings: portal.bindings || void 0,
				directives: portal.directives || void 0
			});
			this.setDisposeFn(() => componentRef.destroy());
		} else {
			if ((typeof ngDevMode === "undefined" || ngDevMode) && !this._appRef) throw Error("Cannot attach component portal to outlet without an ApplicationRef.");
			const appRef = this._appRef;
			const elementInjector = portal.injector || this._defaultInjector || Injector.NULL;
			const environmentInjector = elementInjector.get(EnvironmentInjector, appRef.injector);
			componentRef = createComponent(portal.component, {
				elementInjector,
				environmentInjector,
				projectableNodes: portal.projectableNodes || void 0,
				bindings: portal.bindings || void 0,
				directives: portal.directives || void 0
			});
			appRef.attachView(componentRef.hostView);
			this.setDisposeFn(() => {
				if (appRef.viewCount > 0) appRef.detachView(componentRef.hostView);
				componentRef.destroy();
			});
		}
		this.outletElement.appendChild(this._getComponentRootNode(componentRef));
		this._attachedPortal = portal;
		return componentRef;
	}
	attachTemplatePortal(portal) {
		let viewContainer = portal.viewContainerRef;
		let viewRef = viewContainer.createEmbeddedView(portal.templateRef, portal.context, { injector: portal.injector });
		viewRef.rootNodes.forEach((rootNode) => this.outletElement.appendChild(rootNode));
		viewRef.detectChanges();
		this.setDisposeFn(() => {
			let index = viewContainer.indexOf(viewRef);
			if (index !== -1) viewContainer.remove(index);
		});
		this._attachedPortal = portal;
		return viewRef;
	}
	dispose() {
		super.dispose();
		this.outletElement.remove();
	}
	_getComponentRootNode(componentRef) {
		return componentRef.hostView.rootNodes[0];
	}
};
// node_modules/@angular/cdk/fesm2022/keycodes.mjs
function hasModifierKey(event, ...modifiers) {
	if (modifiers.length) return modifiers.some((modifier) => event[modifier]);
	return event.altKey || event.shiftKey || event.ctrlKey || event.metaKey;
}
// node_modules/@angular/cdk/fesm2022/_recycle-view-repeater-strategy-chunk.mjs
var _ViewRepeaterOperation;
(function(_ViewRepeaterOperation) {
	_ViewRepeaterOperation[_ViewRepeaterOperation["REPLACED"] = 0] = "REPLACED";
	_ViewRepeaterOperation[_ViewRepeaterOperation["INSERTED"] = 1] = "INSERTED";
	_ViewRepeaterOperation[_ViewRepeaterOperation["MOVED"] = 2] = "MOVED";
	_ViewRepeaterOperation[_ViewRepeaterOperation["REMOVED"] = 3] = "REMOVED";
})(_ViewRepeaterOperation || (_ViewRepeaterOperation = {}));
var _RecycleViewRepeaterStrategy = class {
	constructor() {
		_defineProperty(this, "viewCacheSize", 20);
		_defineProperty(this, "_viewCache", []);
	}
	applyChanges(changes, viewContainerRef, itemContextFactory, itemValueResolver, itemViewChanged) {
		changes.forEachOperation((record, adjustedPreviousIndex, currentIndex) => {
			let view;
			let operation;
			if (record.previousIndex == null) {
				const viewArgsFactory = () => itemContextFactory(record, adjustedPreviousIndex, currentIndex);
				view = this._insertView(viewArgsFactory, currentIndex, viewContainerRef, itemValueResolver(record));
				operation = view ? _ViewRepeaterOperation.INSERTED : _ViewRepeaterOperation.REPLACED;
			} else if (currentIndex == null) {
				this._detachAndCacheView(adjustedPreviousIndex, viewContainerRef);
				operation = _ViewRepeaterOperation.REMOVED;
			} else {
				view = this._moveView(adjustedPreviousIndex, currentIndex, viewContainerRef, itemValueResolver(record));
				operation = _ViewRepeaterOperation.MOVED;
			}
			if (itemViewChanged) itemViewChanged({
				context: view === null || view === void 0 ? void 0 : view.context,
				operation,
				record
			});
		});
	}
	detach() {
		for (const view of this._viewCache) view.destroy();
		this._viewCache = [];
	}
	_insertView(viewArgsFactory, currentIndex, viewContainerRef, value) {
		const cachedView = this._insertViewFromCache(currentIndex, viewContainerRef);
		if (cachedView) {
			cachedView.context.$implicit = value;
			return;
		}
		const viewArgs = viewArgsFactory();
		return viewContainerRef.createEmbeddedView(viewArgs.templateRef, viewArgs.context, viewArgs.index);
	}
	_detachAndCacheView(index, viewContainerRef) {
		const detachedView = viewContainerRef.detach(index);
		this._maybeCacheView(detachedView, viewContainerRef);
	}
	_moveView(adjustedPreviousIndex, currentIndex, viewContainerRef, value) {
		const view = viewContainerRef.get(adjustedPreviousIndex);
		viewContainerRef.move(view, currentIndex);
		view.context.$implicit = value;
		return view;
	}
	_maybeCacheView(view, viewContainerRef) {
		if (this._viewCache.length < this.viewCacheSize) this._viewCache.push(view);
		else {
			const index = viewContainerRef.indexOf(view);
			if (index === -1) view.destroy();
			else viewContainerRef.remove(index);
		}
	}
	_insertViewFromCache(index, viewContainerRef) {
		const cachedView = this._viewCache.pop();
		if (cachedView) viewContainerRef.insert(cachedView, index);
		return cachedView || null;
	}
};
// node_modules/@angular/cdk/fesm2022/_data-source-chunk.mjs
var DataSource = class {};
function isDataSource(value) {
	return value && typeof value.connect === "function" && !(value instanceof ConnectableObservable);
}
// node_modules/@angular/cdk/fesm2022/_array-data-source-chunk.mjs
var ArrayDataSource = class extends DataSource {
	constructor(_data) {
		super();
		_defineProperty(this, "_data", void 0);
		this._data = _data;
	}
	connect() {
		return isObservable(this._data) ? this._data : of(this._data);
	}
	disconnect() {}
};
// node_modules/@angular/cdk/fesm2022/scrolling.mjs
var _CdkFixedSizeVirtualScroll;
var _CdkVirtualForOf;
var _CdkVirtualScrollableElement;
var _CdkVirtualScrollableWindow;
var _CdkScrollableModule;
var _ScrollingModule;
var FixedSizeVirtualScrollStrategy = class {
	constructor(itemSize, minBufferPx, maxBufferPx) {
		_defineProperty(this, "_scrolledIndexChange", new Subject());
		_defineProperty(this, "scrolledIndexChange", this._scrolledIndexChange.pipe(distinctUntilChanged()));
		_defineProperty(this, "_viewport", null);
		_defineProperty(this, "_itemSize", void 0);
		_defineProperty(this, "_minBufferPx", void 0);
		_defineProperty(this, "_maxBufferPx", void 0);
		this._itemSize = itemSize;
		this._minBufferPx = minBufferPx;
		this._maxBufferPx = maxBufferPx;
	}
	attach(viewport) {
		this._viewport = viewport;
		this._updateTotalContentSize();
		this._updateRenderedRange();
	}
	detach() {
		this._scrolledIndexChange.complete();
		this._viewport = null;
	}
	updateItemAndBufferSize(itemSize, minBufferPx, maxBufferPx) {
		if (maxBufferPx < minBufferPx && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("CDK virtual scroll: maxBufferPx must be greater than or equal to minBufferPx");
		this._itemSize = itemSize;
		this._minBufferPx = minBufferPx;
		this._maxBufferPx = maxBufferPx;
		this._updateTotalContentSize();
		this._updateRenderedRange();
	}
	onContentScrolled() {
		this._updateRenderedRange();
	}
	onDataLengthChanged() {
		this._updateTotalContentSize();
		this._updateRenderedRange();
	}
	onContentRendered() {}
	onRenderedOffsetChanged() {}
	scrollToIndex(index, behavior) {
		if (this._viewport) this._viewport.scrollToOffset(index * this._itemSize, behavior);
	}
	_updateTotalContentSize() {
		if (!this._viewport) return;
		this._viewport.setTotalContentSize(this._viewport.getDataLength() * this._itemSize);
	}
	_updateRenderedRange() {
		if (!this._viewport) return;
		const renderedRange = this._viewport.getRenderedRange();
		const newRange = {
			start: renderedRange.start,
			end: renderedRange.end
		};
		const viewportSize = this._viewport.getViewportSize();
		const dataLength = this._viewport.getDataLength();
		let scrollOffset = this._viewport.measureScrollOffset();
		let firstVisibleIndex = this._itemSize > 0 ? scrollOffset / this._itemSize : 0;
		if (newRange.end > dataLength) {
			const maxVisibleItems = Math.ceil(viewportSize / this._itemSize);
			const newVisibleIndex = Math.max(0, Math.min(firstVisibleIndex, dataLength - maxVisibleItems));
			if (firstVisibleIndex != newVisibleIndex) {
				firstVisibleIndex = newVisibleIndex;
				scrollOffset = newVisibleIndex * this._itemSize;
				newRange.start = Math.floor(firstVisibleIndex);
			}
			newRange.end = Math.max(0, Math.min(dataLength, newRange.start + maxVisibleItems));
		}
		const startBuffer = scrollOffset - newRange.start * this._itemSize;
		if (startBuffer < this._minBufferPx && newRange.start != 0) {
			const expandStart = Math.ceil((this._maxBufferPx - startBuffer) / this._itemSize);
			newRange.start = Math.max(0, newRange.start - expandStart);
			newRange.end = Math.min(dataLength, Math.ceil(firstVisibleIndex + (viewportSize + this._minBufferPx) / this._itemSize));
		} else {
			const endBuffer = newRange.end * this._itemSize - (scrollOffset + viewportSize);
			if (endBuffer < this._minBufferPx && newRange.end != dataLength) {
				const expandEnd = Math.ceil((this._maxBufferPx - endBuffer) / this._itemSize);
				if (expandEnd > 0) {
					newRange.end = Math.min(dataLength, newRange.end + expandEnd);
					newRange.start = Math.max(0, Math.floor(firstVisibleIndex - this._minBufferPx / this._itemSize));
				}
			}
		}
		this._viewport.setRenderedRange(newRange);
		this._viewport.setRenderedContentOffset(Math.round(this._itemSize * newRange.start));
		this._scrolledIndexChange.next(Math.floor(firstVisibleIndex));
	}
};
function _fixedSizeVirtualScrollStrategyFactory(fixedSizeDir) {
	return fixedSizeDir._scrollStrategy;
}
var CdkFixedSizeVirtualScroll = class {
	constructor() {
		_defineProperty(this, "_itemSize", 20);
		_defineProperty(this, "_minBufferPx", 100);
		_defineProperty(this, "_maxBufferPx", 200);
		_defineProperty(this, "_scrollStrategy", new FixedSizeVirtualScrollStrategy(this.itemSize, this.minBufferPx, this.maxBufferPx));
	}
	get itemSize() {
		return this._itemSize;
	}
	set itemSize(value) {
		this._itemSize = coerceNumberProperty(value);
	}
	get minBufferPx() {
		return this._minBufferPx;
	}
	set minBufferPx(value) {
		this._minBufferPx = coerceNumberProperty(value);
	}
	get maxBufferPx() {
		return this._maxBufferPx;
	}
	set maxBufferPx(value) {
		this._maxBufferPx = coerceNumberProperty(value);
	}
	ngOnChanges() {
		this._scrollStrategy.updateItemAndBufferSize(this.itemSize, this.minBufferPx, this.maxBufferPx);
	}
};
_CdkFixedSizeVirtualScroll = CdkFixedSizeVirtualScroll;
_defineProperty(CdkFixedSizeVirtualScroll, "ɵfac", function CdkFixedSizeVirtualScroll_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkFixedSizeVirtualScroll)();
});
_defineProperty(CdkFixedSizeVirtualScroll, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkFixedSizeVirtualScroll,
	selectors: [[
		"cdk-virtual-scroll-viewport",
		"itemSize",
		""
	]],
	inputs: {
		itemSize: "itemSize",
		minBufferPx: "minBufferPx",
		maxBufferPx: "maxBufferPx"
	},
	features: [ɵɵProvidersFeature([{
		provide: VIRTUAL_SCROLL_STRATEGY,
		useFactory: _fixedSizeVirtualScrollStrategyFactory,
		deps: [forwardRef(() => {
			return _CdkFixedSizeVirtualScroll;
		})]
	}]), ɵɵNgOnChangesFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkFixedSizeVirtualScroll, [{
		type: Directive,
		args: [{
			selector: "cdk-virtual-scroll-viewport[itemSize]",
			providers: [{
				provide: VIRTUAL_SCROLL_STRATEGY,
				useFactory: _fixedSizeVirtualScrollStrategyFactory,
				deps: [forwardRef(() => CdkFixedSizeVirtualScroll)]
			}]
		}]
	}], null, {
		itemSize: [{ type: Input }],
		minBufferPx: [{ type: Input }],
		maxBufferPx: [{ type: Input }]
	});
})();
function getOffset(orientation, direction, node) {
	const el = node;
	if (!el.getBoundingClientRect) return 0;
	const rect = el.getBoundingClientRect();
	if (orientation === "horizontal") return direction === "start" ? rect.left : rect.right;
	return direction === "start" ? rect.top : rect.bottom;
}
var CdkVirtualForOf = class {
	get cdkVirtualForOf() {
		return this._cdkVirtualForOf;
	}
	set cdkVirtualForOf(value) {
		this._cdkVirtualForOf = value;
		if (isDataSource(value)) this._dataSourceChanges.next(value);
		else this._dataSourceChanges.next(new ArrayDataSource(isObservable(value) ? value : Array.from(value || [])));
	}
	get cdkVirtualForTrackBy() {
		return this._cdkVirtualForTrackBy;
	}
	set cdkVirtualForTrackBy(fn) {
		this._needsUpdate = true;
		this._cdkVirtualForTrackBy = fn ? (index, item) => fn(index + (this._renderedRange ? this._renderedRange.start : 0), item) : void 0;
	}
	set cdkVirtualForTemplate(value) {
		if (value) {
			this._needsUpdate = true;
			this._template = value;
		}
	}
	get cdkVirtualForTemplateCacheSize() {
		return this._viewRepeater.viewCacheSize;
	}
	set cdkVirtualForTemplateCacheSize(size) {
		this._viewRepeater.viewCacheSize = coerceNumberProperty(size);
	}
	constructor() {
		_defineProperty(this, "_viewContainerRef", inject(ViewContainerRef));
		_defineProperty(this, "_template", inject(TemplateRef));
		_defineProperty(this, "_differs", inject(IterableDiffers));
		_defineProperty(this, "_viewRepeater", new _RecycleViewRepeaterStrategy());
		_defineProperty(this, "_viewport", inject(CDK_VIRTUAL_SCROLL_VIEWPORT, { skipSelf: true }));
		_defineProperty(this, "viewChange", new Subject());
		_defineProperty(this, "_dataSourceChanges", new Subject());
		_defineProperty(this, "_cdkVirtualForOf", void 0);
		_defineProperty(this, "_cdkVirtualForTrackBy", void 0);
		_defineProperty(this, "dataStream", this._dataSourceChanges.pipe(startWith(null), pairwise(), switchMap(([prev, cur]) => this._changeDataSource(prev, cur)), shareReplay(1)));
		_defineProperty(this, "_differ", null);
		_defineProperty(this, "_data", []);
		_defineProperty(this, "_renderedItems", []);
		_defineProperty(this, "_renderedRange", {
			start: 0,
			end: 0
		});
		_defineProperty(this, "_needsUpdate", false);
		_defineProperty(this, "_destroyed", new Subject());
		const ngZone = inject(NgZone);
		this.dataStream.subscribe((data) => {
			this._data = data;
			this._onRenderedDataChange();
		});
		this._viewport.renderedRangeStream.pipe(takeUntil(this._destroyed)).subscribe((range) => {
			this._renderedRange = range;
			if (this.viewChange.observers.length) ngZone.run(() => this.viewChange.next(this._renderedRange));
			this._onRenderedDataChange();
		});
		this._viewport.attach(this);
	}
	measureRangeSize(range, orientation) {
		if (range.start >= range.end) return 0;
		if ((range.start < this._renderedRange.start || range.end > this._renderedRange.end) && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error(`Error: attempted to measure an item that isn't rendered.`);
		const renderedStartIndex = range.start - this._renderedRange.start;
		const rangeLen = range.end - range.start;
		let firstNode;
		let lastNode;
		for (let i = 0; i < rangeLen; i++) {
			const view = this._viewContainerRef.get(i + renderedStartIndex);
			if (view && view.rootNodes.length) {
				firstNode = lastNode = view.rootNodes[0];
				break;
			}
		}
		for (let i = rangeLen - 1; i > -1; i--) {
			const view = this._viewContainerRef.get(i + renderedStartIndex);
			if (view && view.rootNodes.length) {
				lastNode = view.rootNodes[view.rootNodes.length - 1];
				break;
			}
		}
		return firstNode && lastNode ? getOffset(orientation, "end", lastNode) - getOffset(orientation, "start", firstNode) : 0;
	}
	ngDoCheck() {
		if (this._differ && this._needsUpdate) {
			const changes = this._differ.diff(this._renderedItems);
			if (!changes) this._updateContext();
			else this._applyChanges(changes);
			this._needsUpdate = false;
		}
	}
	ngOnDestroy() {
		this._viewport.detach();
		this._dataSourceChanges.next(void 0);
		this._dataSourceChanges.complete();
		this.viewChange.complete();
		this._destroyed.next();
		this._destroyed.complete();
		this._viewRepeater.detach();
	}
	_onRenderedDataChange() {
		if (!this._renderedRange) return;
		this._renderedItems = this._data.slice(this._renderedRange.start, this._renderedRange.end);
		if (!this._differ) this._differ = this._differs.find(this._renderedItems).create((index, item) => {
			return this.cdkVirtualForTrackBy ? this.cdkVirtualForTrackBy(index, item) : item;
		});
		this._needsUpdate = true;
	}
	_changeDataSource(oldDs, newDs) {
		if (oldDs) oldDs.disconnect(this);
		this._needsUpdate = true;
		return newDs ? newDs.connect(this) : of();
	}
	_updateContext() {
		const count = this._data.length;
		let i = this._viewContainerRef.length;
		while (i--) {
			const view = this._viewContainerRef.get(i);
			view.context.index = this._renderedRange.start + i;
			view.context.count = count;
			this._updateComputedContextProperties(view.context);
			view.detectChanges();
		}
	}
	_applyChanges(changes) {
		this._viewRepeater.applyChanges(changes, this._viewContainerRef, (record, _adjustedPreviousIndex, currentIndex) => this._getEmbeddedViewArgs(record, currentIndex), (record) => record.item);
		changes.forEachIdentityChange((record) => {
			const view = this._viewContainerRef.get(record.currentIndex);
			view.context.$implicit = record.item;
		});
		const count = this._data.length;
		let i = this._viewContainerRef.length;
		while (i--) {
			const view = this._viewContainerRef.get(i);
			view.context.index = this._renderedRange.start + i;
			view.context.count = count;
			this._updateComputedContextProperties(view.context);
		}
	}
	_updateComputedContextProperties(context) {
		context.first = context.index === 0;
		context.last = context.index === context.count - 1;
		context.even = context.index % 2 === 0;
		context.odd = !context.even;
	}
	_getEmbeddedViewArgs(record, index) {
		return {
			templateRef: this._template,
			context: {
				$implicit: record.item,
				cdkVirtualForOf: this._cdkVirtualForOf,
				index: -1,
				count: -1,
				first: false,
				last: false,
				odd: false,
				even: false
			},
			index
		};
	}
	static ngTemplateContextGuard(directive, context) {
		return true;
	}
};
_CdkVirtualForOf = CdkVirtualForOf;
_defineProperty(CdkVirtualForOf, "ɵfac", function CdkVirtualForOf_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkVirtualForOf)();
});
_defineProperty(CdkVirtualForOf, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkVirtualForOf,
	selectors: [[
		"",
		"cdkVirtualFor",
		"",
		"cdkVirtualForOf",
		""
	]],
	inputs: {
		cdkVirtualForOf: "cdkVirtualForOf",
		cdkVirtualForTrackBy: "cdkVirtualForTrackBy",
		cdkVirtualForTemplate: "cdkVirtualForTemplate",
		cdkVirtualForTemplateCacheSize: "cdkVirtualForTemplateCacheSize"
	},
	features: [ɵɵProvidersFeature([{
		provide: VIRTUAL_SCROLLABLE,
		useValue: null
	}, {
		provide: CDK_VIRTUAL_SCROLL_VIEWPORT,
		useValue: null
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkVirtualForOf, [{
		type: Directive,
		args: [{
			selector: "[cdkVirtualFor][cdkVirtualForOf]",
			providers: [{
				provide: VIRTUAL_SCROLLABLE,
				useValue: null
			}, {
				provide: CDK_VIRTUAL_SCROLL_VIEWPORT,
				useValue: null
			}]
		}]
	}], () => [], {
		cdkVirtualForOf: [{ type: Input }],
		cdkVirtualForTrackBy: [{ type: Input }],
		cdkVirtualForTemplate: [{ type: Input }],
		cdkVirtualForTemplateCacheSize: [{ type: Input }]
	});
})();
var CdkVirtualScrollableElement = class extends CdkVirtualScrollable {
	measureBoundingClientRectWithScrollOffset(from) {
		return this.getElementRef().nativeElement.getBoundingClientRect()[from] - this.measureScrollOffset(from);
	}
};
_CdkVirtualScrollableElement = CdkVirtualScrollableElement;
_defineProperty(CdkVirtualScrollableElement, "ɵfac", /*@__PURE__*/ (() => {
	let ɵCdkVirtualScrollableElement_BaseFactory = void 0;
	return function CdkVirtualScrollableElement_Factory(__ngFactoryType__) {
		return (ɵCdkVirtualScrollableElement_BaseFactory || (ɵCdkVirtualScrollableElement_BaseFactory = ɵɵgetInheritedFactory(_CdkVirtualScrollableElement)))(__ngFactoryType__ || _CdkVirtualScrollableElement);
	};
})());
_defineProperty(CdkVirtualScrollableElement, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkVirtualScrollableElement,
	selectors: [[
		"",
		"cdkVirtualScrollingElement",
		""
	]],
	hostAttrs: [1, "cdk-virtual-scrollable"],
	features: [ɵɵProvidersFeature([{
		provide: VIRTUAL_SCROLLABLE,
		useExisting: _CdkVirtualScrollableElement
	}]), ɵɵInheritDefinitionFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkVirtualScrollableElement, [{
		type: Directive,
		args: [{
			selector: "[cdkVirtualScrollingElement]",
			providers: [{
				provide: VIRTUAL_SCROLLABLE,
				useExisting: CdkVirtualScrollableElement
			}],
			host: { "class": "cdk-virtual-scrollable" }
		}]
	}], null, null);
})();
var CdkVirtualScrollableWindow = class extends CdkVirtualScrollable {
	constructor() {
		super();
		const document = inject(DOCUMENT);
		this.elementRef = new ElementRef(document.documentElement);
		this._scrollElement = document;
	}
	measureBoundingClientRectWithScrollOffset(from) {
		return this.getElementRef().nativeElement.getBoundingClientRect()[from];
	}
};
_CdkVirtualScrollableWindow = CdkVirtualScrollableWindow;
_defineProperty(CdkVirtualScrollableWindow, "ɵfac", function CdkVirtualScrollableWindow_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkVirtualScrollableWindow)();
});
_defineProperty(CdkVirtualScrollableWindow, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkVirtualScrollableWindow,
	selectors: [[
		"cdk-virtual-scroll-viewport",
		"scrollWindow",
		""
	]],
	features: [ɵɵProvidersFeature([{
		provide: VIRTUAL_SCROLLABLE,
		useExisting: _CdkVirtualScrollableWindow
	}]), ɵɵInheritDefinitionFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkVirtualScrollableWindow, [{
		type: Directive,
		args: [{
			selector: "cdk-virtual-scroll-viewport[scrollWindow]",
			providers: [{
				provide: VIRTUAL_SCROLLABLE,
				useExisting: CdkVirtualScrollableWindow
			}]
		}]
	}], () => [], null);
})();
var CdkScrollableModule = class {};
_CdkScrollableModule = CdkScrollableModule;
_defineProperty(CdkScrollableModule, "ɵfac", function CdkScrollableModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkScrollableModule)();
});
_defineProperty(CdkScrollableModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _CdkScrollableModule,
	imports: [CdkScrollable],
	exports: [CdkScrollable]
}));
_defineProperty(CdkScrollableModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkScrollableModule, [{
		type: NgModule,
		args: [{
			exports: [CdkScrollable],
			imports: [CdkScrollable]
		}]
	}], null, null);
})();
var ScrollingModule = class {};
_ScrollingModule = ScrollingModule;
_defineProperty(ScrollingModule, "ɵfac", function ScrollingModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ScrollingModule)();
});
_defineProperty(ScrollingModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _ScrollingModule,
	imports: [
		BidiModule,
		CdkScrollableModule,
		CdkVirtualScrollViewport,
		CdkFixedSizeVirtualScroll,
		CdkVirtualForOf,
		CdkVirtualScrollableWindow,
		CdkVirtualScrollableElement
	],
	exports: [
		BidiModule,
		CdkScrollableModule,
		CdkFixedSizeVirtualScroll,
		CdkVirtualForOf,
		CdkVirtualScrollViewport,
		CdkVirtualScrollableWindow,
		CdkVirtualScrollableElement
	]
}));
_defineProperty(ScrollingModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({ imports: [
	BidiModule,
	CdkScrollableModule,
	BidiModule,
	CdkScrollableModule
] }));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ScrollingModule, [{
		type: NgModule,
		args: [{
			imports: [
				BidiModule,
				CdkScrollableModule,
				CdkVirtualScrollViewport,
				CdkFixedSizeVirtualScroll,
				CdkVirtualForOf,
				CdkVirtualScrollableWindow,
				CdkVirtualScrollableElement
			],
			exports: [
				BidiModule,
				CdkScrollableModule,
				CdkFixedSizeVirtualScroll,
				CdkVirtualForOf,
				CdkVirtualScrollViewport,
				CdkVirtualScrollableWindow,
				CdkVirtualScrollableElement
			]
		}]
	}], null, null);
})();
// node_modules/@angular/cdk/fesm2022/_overlay-module-chunk.mjs
var _ScrollStrategyOptions;
var _BaseOverlayDispatcher;
var _OverlayKeyboardDispatcher;
var _OverlayOutsideClickDispatcher;
var _CdkOverlayStyleLoader2;
var _OverlayContainer;
var _OverlayPositionBuilder;
var _Overlay;
var _CdkOverlayOrigin;
var _CdkConnectedOverlay;
var _OverlayModule;
var scrollBehaviorSupported = supportsScrollBehavior();
function createBlockScrollStrategy(injector) {
	return new BlockScrollStrategy(injector.get(ViewportRuler), injector.get(DOCUMENT));
}
var BlockScrollStrategy = class {
	constructor(_viewportRuler, document) {
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "_previousHTMLStyles", {
			top: "",
			left: ""
		});
		_defineProperty(this, "_previousScrollPosition", void 0);
		_defineProperty(this, "_isEnabled", false);
		_defineProperty(this, "_document", void 0);
		this._viewportRuler = _viewportRuler;
		this._document = document;
	}
	attach() {}
	enable() {
		if (this._canBeEnabled()) {
			const root = this._document.documentElement;
			this._previousScrollPosition = this._viewportRuler.getViewportScrollPosition();
			this._previousHTMLStyles.left = root.style.left || "";
			this._previousHTMLStyles.top = root.style.top || "";
			root.style.left = coerceCssPixelValue(-this._previousScrollPosition.left);
			root.style.top = coerceCssPixelValue(-this._previousScrollPosition.top);
			root.classList.add("cdk-global-scrollblock");
			this._isEnabled = true;
		}
	}
	disable() {
		if (this._isEnabled) {
			const html = this._document.documentElement;
			const body = this._document.body;
			const htmlStyle = html.style;
			const bodyStyle = body.style;
			const previousHtmlScrollBehavior = htmlStyle.scrollBehavior || "";
			const previousBodyScrollBehavior = bodyStyle.scrollBehavior || "";
			this._isEnabled = false;
			htmlStyle.left = this._previousHTMLStyles.left;
			htmlStyle.top = this._previousHTMLStyles.top;
			html.classList.remove("cdk-global-scrollblock");
			if (scrollBehaviorSupported) htmlStyle.scrollBehavior = bodyStyle.scrollBehavior = "auto";
			window.scroll(this._previousScrollPosition.left, this._previousScrollPosition.top);
			if (scrollBehaviorSupported) {
				htmlStyle.scrollBehavior = previousHtmlScrollBehavior;
				bodyStyle.scrollBehavior = previousBodyScrollBehavior;
			}
		}
	}
	_canBeEnabled() {
		if (this._document.documentElement.classList.contains("cdk-global-scrollblock") || this._isEnabled) return false;
		const rootElement = this._document.documentElement;
		const viewport = this._viewportRuler.getViewportSize();
		return rootElement.scrollHeight > viewport.height || rootElement.scrollWidth > viewport.width;
	}
};
function getMatScrollStrategyAlreadyAttachedError() {
	return Error(`Scroll strategy has already been attached.`);
}
function createCloseScrollStrategy(injector, config) {
	return new CloseScrollStrategy(injector.get(ScrollDispatcher), injector.get(NgZone), injector.get(ViewportRuler), config);
}
var CloseScrollStrategy = class {
	constructor(_scrollDispatcher, _ngZone, _viewportRuler, _config) {
		_defineProperty(this, "_scrollDispatcher", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "_config", void 0);
		_defineProperty(this, "_scrollSubscription", null);
		_defineProperty(this, "_overlayRef", void 0);
		_defineProperty(this, "_initialScrollPosition", void 0);
		_defineProperty(this, "_detach", () => {
			this.disable();
			if (this._overlayRef.hasAttached()) this._ngZone.run(() => this._overlayRef.detach());
		});
		this._scrollDispatcher = _scrollDispatcher;
		this._ngZone = _ngZone;
		this._viewportRuler = _viewportRuler;
		this._config = _config;
	}
	attach(overlayRef) {
		if (this._overlayRef && (typeof ngDevMode === "undefined" || ngDevMode)) throw getMatScrollStrategyAlreadyAttachedError();
		this._overlayRef = overlayRef;
	}
	enable() {
		if (this._scrollSubscription) return;
		const stream = this._scrollDispatcher.scrolled(0).pipe(filter((scrollable) => {
			return !scrollable || !this._overlayRef.overlayElement.contains(scrollable.getElementRef().nativeElement);
		}));
		if (this._config && this._config.threshold && this._config.threshold > 1) {
			this._initialScrollPosition = this._viewportRuler.getViewportScrollPosition().top;
			this._scrollSubscription = stream.subscribe(() => {
				const scrollPosition = this._viewportRuler.getViewportScrollPosition().top;
				if (Math.abs(scrollPosition - this._initialScrollPosition) > this._config.threshold) this._detach();
				else this._overlayRef.updatePosition();
			});
		} else this._scrollSubscription = stream.subscribe(this._detach);
	}
	disable() {
		if (this._scrollSubscription) {
			this._scrollSubscription.unsubscribe();
			this._scrollSubscription = null;
		}
	}
	detach() {
		this.disable();
		this._overlayRef = null;
	}
};
var NoopScrollStrategy = class {
	enable() {}
	disable() {}
	attach() {}
};
function isElementScrolledOutsideView(element, scrollContainers) {
	return scrollContainers.some((containerBounds) => {
		const outsideAbove = element.bottom < containerBounds.top;
		const outsideBelow = element.top > containerBounds.bottom;
		const outsideLeft = element.right < containerBounds.left;
		const outsideRight = element.left > containerBounds.right;
		return outsideAbove || outsideBelow || outsideLeft || outsideRight;
	});
}
function isElementClippedByScrolling(element, scrollContainers) {
	return scrollContainers.some((scrollContainerRect) => {
		const clippedAbove = element.top < scrollContainerRect.top;
		const clippedBelow = element.bottom > scrollContainerRect.bottom;
		const clippedLeft = element.left < scrollContainerRect.left;
		const clippedRight = element.right > scrollContainerRect.right;
		return clippedAbove || clippedBelow || clippedLeft || clippedRight;
	});
}
function createRepositionScrollStrategy(injector, config) {
	return new RepositionScrollStrategy(injector.get(ScrollDispatcher), injector.get(ViewportRuler), injector.get(NgZone), config);
}
var RepositionScrollStrategy = class {
	constructor(_scrollDispatcher, _viewportRuler, _ngZone, _config) {
		_defineProperty(this, "_scrollDispatcher", void 0);
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_config", void 0);
		_defineProperty(this, "_scrollSubscription", null);
		_defineProperty(this, "_overlayRef", void 0);
		this._scrollDispatcher = _scrollDispatcher;
		this._viewportRuler = _viewportRuler;
		this._ngZone = _ngZone;
		this._config = _config;
	}
	attach(overlayRef) {
		if (this._overlayRef && (typeof ngDevMode === "undefined" || ngDevMode)) throw getMatScrollStrategyAlreadyAttachedError();
		this._overlayRef = overlayRef;
	}
	enable() {
		if (!this._scrollSubscription) {
			const throttle = this._config ? this._config.scrollThrottle : 0;
			this._scrollSubscription = this._scrollDispatcher.scrolled(throttle).subscribe(() => {
				this._overlayRef.updatePosition();
				if (this._config && this._config.autoClose) {
					const overlayRect = this._overlayRef.overlayElement.getBoundingClientRect();
					const { width, height } = this._viewportRuler.getViewportSize();
					if (isElementScrolledOutsideView(overlayRect, [{
						width,
						height,
						bottom: height,
						right: width,
						top: 0,
						left: 0
					}])) {
						this.disable();
						this._ngZone.run(() => this._overlayRef.detach());
					}
				}
			});
		}
	}
	disable() {
		if (this._scrollSubscription) {
			this._scrollSubscription.unsubscribe();
			this._scrollSubscription = null;
		}
	}
	detach() {
		this.disable();
		this._overlayRef = null;
	}
};
var ScrollStrategyOptions = class {
	constructor() {
		_defineProperty(this, "_injector", inject(Injector));
		_defineProperty(this, "noop", () => new NoopScrollStrategy());
		_defineProperty(this, "close", (config) => createCloseScrollStrategy(this._injector, config));
		_defineProperty(this, "block", () => createBlockScrollStrategy(this._injector));
		_defineProperty(this, "reposition", (config) => createRepositionScrollStrategy(this._injector, config));
	}
};
_ScrollStrategyOptions = ScrollStrategyOptions;
_defineProperty(ScrollStrategyOptions, "ɵfac", function ScrollStrategyOptions_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ScrollStrategyOptions)();
});
_defineProperty(ScrollStrategyOptions, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _ScrollStrategyOptions,
	factory: _ScrollStrategyOptions.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ScrollStrategyOptions, [{ type: Service }], null, null);
})();
var OverlayConfig = class {
	constructor(config) {
		_defineProperty(this, "positionStrategy", void 0);
		_defineProperty(this, "scrollStrategy", new NoopScrollStrategy());
		_defineProperty(this, "panelClass", "");
		_defineProperty(this, "hasBackdrop", false);
		_defineProperty(this, "backdropClass", "cdk-overlay-dark-backdrop");
		_defineProperty(this, "disableAnimations", void 0);
		_defineProperty(this, "width", void 0);
		_defineProperty(this, "height", void 0);
		_defineProperty(this, "minWidth", void 0);
		_defineProperty(this, "minHeight", void 0);
		_defineProperty(this, "maxWidth", void 0);
		_defineProperty(this, "maxHeight", void 0);
		_defineProperty(this, "direction", void 0);
		_defineProperty(this, "disposeOnNavigation", false);
		_defineProperty(this, "usePopover", void 0);
		_defineProperty(this, "eventPredicate", void 0);
		if (config) {
			const configKeys = Object.keys(config);
			for (const key of configKeys) if (config[key] !== void 0) this[key] = config[key];
		}
	}
};
var ConnectionPositionPair = class {
	constructor(origin, overlay, offsetX, offsetY, panelClass) {
		_defineProperty(this, "offsetX", void 0);
		_defineProperty(this, "offsetY", void 0);
		_defineProperty(this, "panelClass", void 0);
		_defineProperty(this, "originX", void 0);
		_defineProperty(this, "originY", void 0);
		_defineProperty(this, "overlayX", void 0);
		_defineProperty(this, "overlayY", void 0);
		this.offsetX = offsetX;
		this.offsetY = offsetY;
		this.panelClass = panelClass;
		this.originX = origin.originX;
		this.originY = origin.originY;
		this.overlayX = overlay.overlayX;
		this.overlayY = overlay.overlayY;
	}
};
var ConnectedOverlayPositionChange = class {
	constructor(connectionPair, scrollableViewProperties) {
		_defineProperty(this, "connectionPair", void 0);
		_defineProperty(this, "scrollableViewProperties", void 0);
		this.connectionPair = connectionPair;
		this.scrollableViewProperties = scrollableViewProperties;
	}
};
function validateVerticalPosition(property, value) {
	if (value !== "top" && value !== "bottom" && value !== "center") throw Error(`ConnectedPosition: Invalid ${property} "${value}". Expected "top", "bottom" or "center".`);
}
function validateHorizontalPosition(property, value) {
	if (value !== "start" && value !== "end" && value !== "center") throw Error(`ConnectedPosition: Invalid ${property} "${value}". Expected "start", "end" or "center".`);
}
var BaseOverlayDispatcher = class {
	constructor() {
		_defineProperty(this, "_attachedOverlays", []);
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_isAttached", false);
	}
	ngOnDestroy() {
		this.detach();
	}
	add(overlayRef) {
		this.remove(overlayRef);
		this._attachedOverlays.push(overlayRef);
	}
	remove(overlayRef) {
		const index = this._attachedOverlays.indexOf(overlayRef);
		if (index > -1) this._attachedOverlays.splice(index, 1);
		if (this._attachedOverlays.length === 0) this.detach();
	}
	canReceiveEvent(overlayRef, event, stream) {
		if (stream.observers.length < 1) return false;
		if (overlayRef.eventPredicate) return overlayRef.eventPredicate(event);
		return true;
	}
};
_BaseOverlayDispatcher = BaseOverlayDispatcher;
_defineProperty(BaseOverlayDispatcher, "ɵfac", function BaseOverlayDispatcher_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _BaseOverlayDispatcher)();
});
_defineProperty(BaseOverlayDispatcher, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _BaseOverlayDispatcher,
	factory: _BaseOverlayDispatcher.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BaseOverlayDispatcher, [{ type: Service }], null, null);
})();
var OverlayKeyboardDispatcher = class extends BaseOverlayDispatcher {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_renderer", inject(RendererFactory2).createRenderer(null, null));
		_defineProperty(this, "_cleanupKeydown", void 0);
		_defineProperty(this, "_keydownListener", (event) => {
			const overlays = this._attachedOverlays;
			for (let i = overlays.length - 1; i > -1; i--) {
				const overlayRef = overlays[i];
				if (this.canReceiveEvent(overlayRef, event, overlayRef._keydownEvents)) {
					this._ngZone.run(() => overlayRef._keydownEvents.next(event));
					break;
				}
			}
		});
	}
	add(overlayRef) {
		super.add(overlayRef);
		if (!this._isAttached) {
			this._ngZone.runOutsideAngular(() => {
				this._cleanupKeydown = this._renderer.listen("body", "keydown", this._keydownListener);
			});
			this._isAttached = true;
		}
	}
	detach() {
		if (this._isAttached) {
			var _this$_cleanupKeydown;
			(_this$_cleanupKeydown = this._cleanupKeydown) === null || _this$_cleanupKeydown === void 0 || _this$_cleanupKeydown.call(this);
			this._isAttached = false;
		}
	}
};
_OverlayKeyboardDispatcher = OverlayKeyboardDispatcher;
_defineProperty(OverlayKeyboardDispatcher, "ɵfac", function OverlayKeyboardDispatcher_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _OverlayKeyboardDispatcher)();
});
_defineProperty(OverlayKeyboardDispatcher, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _OverlayKeyboardDispatcher,
	factory: _OverlayKeyboardDispatcher.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(OverlayKeyboardDispatcher, [{ type: Service }], null, null);
})();
var OverlayOutsideClickDispatcher = class extends BaseOverlayDispatcher {
	constructor(..._args2) {
		super(..._args2);
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_renderer", inject(RendererFactory2).createRenderer(null, null));
		_defineProperty(this, "_cursorOriginalValue", void 0);
		_defineProperty(this, "_cursorStyleIsSet", false);
		_defineProperty(this, "_pointerDownEventTarget", null);
		_defineProperty(this, "_cleanups", void 0);
		_defineProperty(this, "_pointerDownListener", (event) => {
			this._pointerDownEventTarget = _getEventTarget(event);
		});
		_defineProperty(this, "_clickListener", (event) => {
			const target = _getEventTarget(event);
			const origin = event.type === "click" && this._pointerDownEventTarget ? this._pointerDownEventTarget : target;
			this._pointerDownEventTarget = null;
			const overlays = this._attachedOverlays.slice();
			for (let i = overlays.length - 1; i > -1; i--) {
				const overlayRef = overlays[i];
				const outsidePointerEvents = overlayRef._outsidePointerEvents;
				if (!overlayRef.hasAttached() || !this.canReceiveEvent(overlayRef, event, outsidePointerEvents)) continue;
				if (containsPierceShadowDom(overlayRef.overlayElement, target) || containsPierceShadowDom(overlayRef.overlayElement, origin)) break;
				if (this._ngZone) this._ngZone.run(() => outsidePointerEvents.next(event));
				else outsidePointerEvents.next(event);
			}
		});
	}
	add(overlayRef) {
		super.add(overlayRef);
		if (!this._isAttached) {
			const body = this._document.body;
			const eventOptions = { capture: true };
			const renderer = this._renderer;
			this._cleanups = this._ngZone.runOutsideAngular(() => [
				renderer.listen(body, "pointerdown", this._pointerDownListener, eventOptions),
				renderer.listen(body, "click", this._clickListener, eventOptions),
				renderer.listen(body, "auxclick", this._clickListener, eventOptions),
				renderer.listen(body, "contextmenu", this._clickListener, eventOptions)
			]);
			if (this._platform.IOS && !this._cursorStyleIsSet) {
				this._cursorOriginalValue = body.style.cursor;
				body.style.cursor = "pointer";
				this._cursorStyleIsSet = true;
			}
			this._isAttached = true;
		}
	}
	detach() {
		if (this._isAttached) {
			var _this$_cleanups;
			(_this$_cleanups = this._cleanups) === null || _this$_cleanups === void 0 || _this$_cleanups.forEach((cleanup) => cleanup());
			this._cleanups = void 0;
			if (this._platform.IOS && this._cursorStyleIsSet) {
				this._document.body.style.cursor = this._cursorOriginalValue;
				this._cursorStyleIsSet = false;
			}
			this._isAttached = false;
		}
	}
};
_OverlayOutsideClickDispatcher = OverlayOutsideClickDispatcher;
_defineProperty(OverlayOutsideClickDispatcher, "ɵfac", function OverlayOutsideClickDispatcher_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _OverlayOutsideClickDispatcher)();
});
_defineProperty(OverlayOutsideClickDispatcher, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _OverlayOutsideClickDispatcher,
	factory: _OverlayOutsideClickDispatcher.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(OverlayOutsideClickDispatcher, [{ type: Service }], null, null);
})();
function containsPierceShadowDom(parent, child) {
	const supportsShadowRoot = typeof ShadowRoot !== "undefined" && ShadowRoot;
	let current = child;
	while (current) {
		if (current === parent) return true;
		current = supportsShadowRoot && current instanceof ShadowRoot ? current.host : current.parentNode;
	}
	return false;
}
var _CdkOverlayStyleLoader = class {};
_CdkOverlayStyleLoader2 = _CdkOverlayStyleLoader;
_defineProperty(_CdkOverlayStyleLoader, "ɵfac", function _CdkOverlayStyleLoader_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkOverlayStyleLoader2)();
});
_defineProperty(_CdkOverlayStyleLoader, "ɵcmp", /*@__PURE__*/ ɵɵdefineComponent({
	type: _CdkOverlayStyleLoader2,
	selectors: [["ng-component"]],
	hostAttrs: ["cdk-overlay-style-loader", ""],
	decls: 0,
	vars: 0,
	template: function _CdkOverlayStyleLoader_Template(rf, ctx) {},
	styles: [".cdk-overlay-container, .cdk-global-overlay-wrapper {\n  pointer-events: none;\n  top: 0;\n  left: 0;\n  height: 100%;\n  width: 100%;\n}\n\n.cdk-overlay-container {\n  position: fixed;\n}\n@layer cdk-overlay {\n  .cdk-overlay-container {\n    z-index: 1000;\n  }\n}\n.cdk-overlay-container:empty {\n  display: none;\n}\n\n.cdk-global-overlay-wrapper {\n  display: flex;\n  position: absolute;\n}\n@layer cdk-overlay {\n  .cdk-global-overlay-wrapper {\n    z-index: 1000;\n  }\n}\n\n.cdk-overlay-pane {\n  position: absolute;\n  pointer-events: auto;\n  box-sizing: border-box;\n  display: flex;\n  max-width: 100%;\n  max-height: 100%;\n}\n@layer cdk-overlay {\n  .cdk-overlay-pane {\n    z-index: 1000;\n  }\n}\n\n.cdk-overlay-backdrop {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: 0;\n  right: 0;\n  pointer-events: auto;\n  -webkit-tap-highlight-color: transparent;\n  opacity: 0;\n  touch-action: manipulation;\n}\n@layer cdk-overlay {\n  .cdk-overlay-backdrop {\n    z-index: 1000;\n    transition: opacity 400ms cubic-bezier(0.25, 0.8, 0.25, 1);\n  }\n}\n@media (prefers-reduced-motion) {\n  .cdk-overlay-backdrop {\n    transition-duration: 1ms;\n  }\n}\n\n.cdk-overlay-backdrop-showing {\n  opacity: 1;\n}\n@media (forced-colors: active) {\n  .cdk-overlay-backdrop-showing {\n    opacity: 0.6;\n  }\n}\n\n@layer cdk-overlay {\n  .cdk-overlay-dark-backdrop {\n    background: rgba(0, 0, 0, 0.32);\n  }\n}\n\n.cdk-overlay-transparent-backdrop {\n  transition: visibility 1ms linear, opacity 1ms linear;\n  visibility: hidden;\n  opacity: 1;\n}\n.cdk-overlay-transparent-backdrop.cdk-overlay-backdrop-showing, .cdk-high-contrast-active .cdk-overlay-transparent-backdrop {\n  opacity: 0;\n  visibility: visible;\n}\n\n.cdk-overlay-backdrop-noop-animation {\n  transition: none;\n}\n\n.cdk-overlay-connected-position-bounding-box {\n  position: absolute;\n  display: flex;\n  flex-direction: column;\n  min-width: 1px;\n  min-height: 1px;\n}\n@layer cdk-overlay {\n  .cdk-overlay-connected-position-bounding-box {\n    z-index: 1000;\n  }\n}\n\n.cdk-global-scrollblock {\n  position: fixed;\n  width: 100%;\n  overflow-y: scroll;\n}\n\n.cdk-overlay-popover {\n  background: none;\n  border: none;\n  padding: 0;\n  outline: 0;\n  overflow: visible;\n  position: fixed;\n  pointer-events: none;\n  white-space: normal;\n  color: inherit;\n  text-decoration: none;\n  width: 100%;\n  height: 100%;\n  inset: auto;\n  top: 0;\n  left: 0;\n}\n.cdk-overlay-popover::backdrop {\n  display: none;\n}\n.cdk-overlay-popover .cdk-overlay-backdrop {\n  position: fixed;\n  z-index: auto;\n}\n"],
	encapsulation: 2
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(_CdkOverlayStyleLoader, [{
		type: Component,
		args: [{
			template: "",
			encapsulation: ViewEncapsulation.None,
			host: { "cdk-overlay-style-loader": "" },
			styles: [".cdk-overlay-container, .cdk-global-overlay-wrapper {\n  pointer-events: none;\n  top: 0;\n  left: 0;\n  height: 100%;\n  width: 100%;\n}\n\n.cdk-overlay-container {\n  position: fixed;\n}\n@layer cdk-overlay {\n  .cdk-overlay-container {\n    z-index: 1000;\n  }\n}\n.cdk-overlay-container:empty {\n  display: none;\n}\n\n.cdk-global-overlay-wrapper {\n  display: flex;\n  position: absolute;\n}\n@layer cdk-overlay {\n  .cdk-global-overlay-wrapper {\n    z-index: 1000;\n  }\n}\n\n.cdk-overlay-pane {\n  position: absolute;\n  pointer-events: auto;\n  box-sizing: border-box;\n  display: flex;\n  max-width: 100%;\n  max-height: 100%;\n}\n@layer cdk-overlay {\n  .cdk-overlay-pane {\n    z-index: 1000;\n  }\n}\n\n.cdk-overlay-backdrop {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: 0;\n  right: 0;\n  pointer-events: auto;\n  -webkit-tap-highlight-color: transparent;\n  opacity: 0;\n  touch-action: manipulation;\n}\n@layer cdk-overlay {\n  .cdk-overlay-backdrop {\n    z-index: 1000;\n    transition: opacity 400ms cubic-bezier(0.25, 0.8, 0.25, 1);\n  }\n}\n@media (prefers-reduced-motion) {\n  .cdk-overlay-backdrop {\n    transition-duration: 1ms;\n  }\n}\n\n.cdk-overlay-backdrop-showing {\n  opacity: 1;\n}\n@media (forced-colors: active) {\n  .cdk-overlay-backdrop-showing {\n    opacity: 0.6;\n  }\n}\n\n@layer cdk-overlay {\n  .cdk-overlay-dark-backdrop {\n    background: rgba(0, 0, 0, 0.32);\n  }\n}\n\n.cdk-overlay-transparent-backdrop {\n  transition: visibility 1ms linear, opacity 1ms linear;\n  visibility: hidden;\n  opacity: 1;\n}\n.cdk-overlay-transparent-backdrop.cdk-overlay-backdrop-showing, .cdk-high-contrast-active .cdk-overlay-transparent-backdrop {\n  opacity: 0;\n  visibility: visible;\n}\n\n.cdk-overlay-backdrop-noop-animation {\n  transition: none;\n}\n\n.cdk-overlay-connected-position-bounding-box {\n  position: absolute;\n  display: flex;\n  flex-direction: column;\n  min-width: 1px;\n  min-height: 1px;\n}\n@layer cdk-overlay {\n  .cdk-overlay-connected-position-bounding-box {\n    z-index: 1000;\n  }\n}\n\n.cdk-global-scrollblock {\n  position: fixed;\n  width: 100%;\n  overflow-y: scroll;\n}\n\n.cdk-overlay-popover {\n  background: none;\n  border: none;\n  padding: 0;\n  outline: 0;\n  overflow: visible;\n  position: fixed;\n  pointer-events: none;\n  white-space: normal;\n  color: inherit;\n  text-decoration: none;\n  width: 100%;\n  height: 100%;\n  inset: auto;\n  top: 0;\n  left: 0;\n}\n.cdk-overlay-popover::backdrop {\n  display: none;\n}\n.cdk-overlay-popover .cdk-overlay-backdrop {\n  position: fixed;\n  z-index: auto;\n}\n"]
		}]
	}], null, null);
})();
var OverlayContainer = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_containerElement", void 0);
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_styleLoader", inject(_CdkPrivateStyleLoader));
	}
	ngOnDestroy() {
		var _this$_containerEleme;
		(_this$_containerEleme = this._containerElement) === null || _this$_containerEleme === void 0 || _this$_containerEleme.remove();
	}
	getContainerElement() {
		this._loadStyles();
		if (!this._containerElement) this._createContainer();
		return this._containerElement;
	}
	_createContainer() {
		const containerClass = "cdk-overlay-container";
		if (this._platform.isBrowser || _isTestEnvironment()) {
			const oppositePlatformContainers = this._document.querySelectorAll(`.${containerClass}[platform="server"], .${containerClass}[platform="test"]`);
			for (let i = 0; i < oppositePlatformContainers.length; i++) oppositePlatformContainers[i].remove();
		}
		const container = this._document.createElement("div");
		container.classList.add(containerClass);
		if (_isTestEnvironment()) container.setAttribute("platform", "test");
		else if (!this._platform.isBrowser) container.setAttribute("platform", "server");
		this._document.body.appendChild(container);
		this._containerElement = container;
	}
	_loadStyles() {
		this._styleLoader.load(_CdkOverlayStyleLoader);
	}
};
_OverlayContainer = OverlayContainer;
_defineProperty(OverlayContainer, "ɵfac", function OverlayContainer_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _OverlayContainer)();
});
_defineProperty(OverlayContainer, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _OverlayContainer,
	factory: _OverlayContainer.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(OverlayContainer, [{ type: Service }], null, null);
})();
var BackdropRef = class {
	constructor(document, _renderer, _ngZone, onClick) {
		_defineProperty(this, "_renderer", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "element", void 0);
		_defineProperty(this, "_cleanupClick", void 0);
		_defineProperty(this, "_cleanupTransitionEnd", void 0);
		_defineProperty(this, "_fallbackTimeout", void 0);
		_defineProperty(this, "dispose", () => {
			var _this$_cleanupClick, _this$_cleanupTransit;
			clearTimeout(this._fallbackTimeout);
			(_this$_cleanupClick = this._cleanupClick) === null || _this$_cleanupClick === void 0 || _this$_cleanupClick.call(this);
			(_this$_cleanupTransit = this._cleanupTransitionEnd) === null || _this$_cleanupTransit === void 0 || _this$_cleanupTransit.call(this);
			this._cleanupClick = this._cleanupTransitionEnd = this._fallbackTimeout = void 0;
			this.element.remove();
		});
		this._renderer = _renderer;
		this._ngZone = _ngZone;
		this.element = document.createElement("div");
		this.element.classList.add("cdk-overlay-backdrop");
		this._cleanupClick = _renderer.listen(this.element, "click", onClick);
	}
	detach() {
		this._ngZone.runOutsideAngular(() => {
			var _this$_cleanupTransit2;
			const element = this.element;
			clearTimeout(this._fallbackTimeout);
			(_this$_cleanupTransit2 = this._cleanupTransitionEnd) === null || _this$_cleanupTransit2 === void 0 || _this$_cleanupTransit2.call(this);
			this._cleanupTransitionEnd = this._renderer.listen(element, "transitionend", this.dispose);
			this._fallbackTimeout = setTimeout(this.dispose, 500);
			element.style.pointerEvents = "none";
			element.classList.remove("cdk-overlay-backdrop-showing");
		});
	}
};
function isElement(value) {
	return value && value.nodeType === 1;
}
var attachedOverlaysInternal = signal([], ...ngDevMode ? [{ debugName: "attachedOverlaysInternal" }] : []);
attachedOverlaysInternal.asReadonly();
var OverlayRef = class {
	constructor(_portalOutlet, _host, _pane, _config, _ngZone, _keyboardDispatcher, _document, _location, _outsideClickDispatcher, _animationsDisabled = false, _injector, _renderer) {
		_defineProperty(this, "_portalOutlet", void 0);
		_defineProperty(this, "_host", void 0);
		_defineProperty(this, "_pane", void 0);
		_defineProperty(this, "_config", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_keyboardDispatcher", void 0);
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_location", void 0);
		_defineProperty(this, "_outsideClickDispatcher", void 0);
		_defineProperty(this, "_animationsDisabled", void 0);
		_defineProperty(this, "_injector", void 0);
		_defineProperty(this, "_renderer", void 0);
		_defineProperty(this, "_backdropClick", new Subject());
		_defineProperty(this, "_attachments", new Subject());
		_defineProperty(this, "_detachments", new Subject());
		_defineProperty(this, "_positionStrategy", void 0);
		_defineProperty(this, "_scrollStrategy", void 0);
		_defineProperty(this, "_locationChanges", void 0);
		_defineProperty(this, "_backdropRef", null);
		_defineProperty(this, "_detachContentMutationObserver", void 0);
		_defineProperty(this, "_detachContentAfterRenderRef", void 0);
		_defineProperty(this, "_disposed", false);
		_defineProperty(this, "_previousHostParent", void 0);
		_defineProperty(this, "_keydownEvents", new Subject());
		_defineProperty(this, "_outsidePointerEvents", new Subject());
		_defineProperty(this, "_afterNextRenderRef", void 0);
		this._portalOutlet = _portalOutlet;
		this._host = _host;
		this._pane = _pane;
		this._config = _config;
		this._ngZone = _ngZone;
		this._keyboardDispatcher = _keyboardDispatcher;
		this._document = _document;
		this._location = _location;
		this._outsideClickDispatcher = _outsideClickDispatcher;
		this._animationsDisabled = _animationsDisabled;
		this._injector = _injector;
		this._renderer = _renderer;
		if (_config.scrollStrategy) {
			this._scrollStrategy = _config.scrollStrategy;
			this._scrollStrategy.attach(this);
		}
		this._positionStrategy = _config.positionStrategy;
	}
	get overlayElement() {
		return this._pane;
	}
	get backdropElement() {
		var _this$_backdropRef;
		return ((_this$_backdropRef = this._backdropRef) === null || _this$_backdropRef === void 0 ? void 0 : _this$_backdropRef.element) || null;
	}
	get hostElement() {
		return this._host;
	}
	get eventPredicate() {
		var _this$_config;
		return ((_this$_config = this._config) === null || _this$_config === void 0 ? void 0 : _this$_config.eventPredicate) || null;
	}
	attach(portal) {
		var _this$_positionStrate, _this$_afterNextRende;
		if (this._disposed) return null;
		this._attachHost();
		const attachResult = this._portalOutlet.attach(portal);
		(_this$_positionStrate = this._positionStrategy) === null || _this$_positionStrate === void 0 || _this$_positionStrate.attach(this);
		this._updateStackingOrder();
		this._updateElementSize();
		this._updateElementDirection();
		untracked(() => {
			attachedOverlaysInternal.update((prev) => prev.includes(this) ? prev : [...prev, this]);
		});
		if (this._scrollStrategy) this._scrollStrategy.enable();
		(_this$_afterNextRende = this._afterNextRenderRef) === null || _this$_afterNextRende === void 0 || _this$_afterNextRende.destroy();
		this._afterNextRenderRef = afterNextRender(() => {
			if (this.hasAttached()) this.updatePosition();
		}, { injector: this._injector });
		this._togglePointerEvents(true);
		if (this._config.hasBackdrop) this._attachBackdrop();
		if (this._config.panelClass) this._toggleClasses(this._pane, this._config.panelClass, true);
		this._attachments.next();
		this._completeDetachContent();
		this._keyboardDispatcher.add(this);
		if (this._config.disposeOnNavigation === true || this._config.disposeOnNavigation === "pop-state") {
			const subscription = this._location.subscribe(() => this.dispose());
			this._locationChanges = () => subscription.unsubscribe();
		} else if (this._config.disposeOnNavigation === "url-change") this._locationChanges = this._location.onUrlChange(() => this.dispose());
		this._outsideClickDispatcher.add(this);
		if (typeof (attachResult === null || attachResult === void 0 ? void 0 : attachResult.onDestroy) === "function") attachResult.onDestroy(() => {
			if (this.hasAttached()) this._ngZone.runOutsideAngular(() => Promise.resolve().then(() => this.detach()));
		});
		return attachResult;
	}
	detach() {
		var _this$_locationChange;
		if (!this.hasAttached()) return;
		this.detachBackdrop();
		this._togglePointerEvents(false);
		if (this._positionStrategy && this._positionStrategy.detach) this._positionStrategy.detach();
		if (this._scrollStrategy) this._scrollStrategy.disable();
		const detachmentResult = this._portalOutlet.detach();
		this._detachments.next();
		this._completeDetachContent();
		this._keyboardDispatcher.remove(this);
		this._detachContentWhenEmpty();
		(_this$_locationChange = this._locationChanges) === null || _this$_locationChange === void 0 || _this$_locationChange.call(this);
		this._outsideClickDispatcher.remove(this);
		untracked(() => {
			attachedOverlaysInternal.update((prev) => prev.filter((o) => o !== this));
		});
		return detachmentResult;
	}
	dispose() {
		var _this$_backdropRef2, _this$_locationChange2, _this$_host, _this$_afterNextRende2;
		if (this._disposed) return;
		const isAttached = this.hasAttached();
		if (this._positionStrategy) this._positionStrategy.dispose();
		this._disposeScrollStrategy();
		(_this$_backdropRef2 = this._backdropRef) === null || _this$_backdropRef2 === void 0 || _this$_backdropRef2.dispose();
		(_this$_locationChange2 = this._locationChanges) === null || _this$_locationChange2 === void 0 || _this$_locationChange2.call(this);
		this._keyboardDispatcher.remove(this);
		this._portalOutlet.dispose();
		this._attachments.complete();
		this._backdropClick.complete();
		this._keydownEvents.complete();
		this._outsidePointerEvents.complete();
		this._outsideClickDispatcher.remove(this);
		(_this$_host = this._host) === null || _this$_host === void 0 || _this$_host.remove();
		(_this$_afterNextRende2 = this._afterNextRenderRef) === null || _this$_afterNextRende2 === void 0 || _this$_afterNextRende2.destroy();
		this._previousHostParent = this._pane = this._host = this._backdropRef = null;
		if (isAttached) this._detachments.next();
		this._detachments.complete();
		this._completeDetachContent();
		this._disposed = true;
		untracked(() => {
			attachedOverlaysInternal.update((prev) => prev.filter((o) => o !== this));
		});
	}
	hasAttached() {
		return this._portalOutlet.hasAttached();
	}
	backdropClick() {
		return this._backdropClick;
	}
	attachments() {
		return this._attachments;
	}
	detachments() {
		return this._detachments;
	}
	keydownEvents() {
		return this._keydownEvents;
	}
	outsidePointerEvents() {
		return this._outsidePointerEvents;
	}
	getConfig() {
		return this._config;
	}
	updatePosition() {
		if (this._positionStrategy) this._positionStrategy.apply();
	}
	updatePositionStrategy(strategy) {
		if (strategy === this._positionStrategy) return;
		if (this._positionStrategy) this._positionStrategy.dispose();
		this._positionStrategy = strategy;
		if (this.hasAttached()) {
			strategy.attach(this);
			this.updatePosition();
		}
	}
	updateSize(sizeConfig) {
		this._config = _objectSpread2(_objectSpread2({}, this._config), sizeConfig);
		this._updateElementSize();
	}
	setDirection(dir) {
		this._config = _objectSpread2(_objectSpread2({}, this._config), {}, { direction: dir });
		this._updateElementDirection();
	}
	addPanelClass(classes) {
		if (this._pane) this._toggleClasses(this._pane, classes, true);
	}
	removePanelClass(classes) {
		if (this._pane) this._toggleClasses(this._pane, classes, false);
	}
	getDirection() {
		const direction = this._config.direction;
		if (!direction) return "ltr";
		return typeof direction === "string" ? direction : direction.value;
	}
	updateScrollStrategy(strategy) {
		if (strategy === this._scrollStrategy) return;
		this._disposeScrollStrategy();
		this._scrollStrategy = strategy;
		if (this.hasAttached()) {
			strategy.attach(this);
			strategy.enable();
		}
	}
	_updateElementDirection() {
		this._host.setAttribute("dir", this.getDirection());
	}
	_updateElementSize() {
		if (!this._pane) return;
		const style = this._pane.style;
		style.width = coerceCssPixelValue(this._config.width);
		style.height = coerceCssPixelValue(this._config.height);
		style.minWidth = coerceCssPixelValue(this._config.minWidth);
		style.minHeight = coerceCssPixelValue(this._config.minHeight);
		style.maxWidth = coerceCssPixelValue(this._config.maxWidth);
		style.maxHeight = coerceCssPixelValue(this._config.maxHeight);
	}
	_togglePointerEvents(enablePointer) {
		this._pane.style.pointerEvents = enablePointer ? "" : "none";
	}
	_attachHost() {
		if (!this._host.parentElement) {
			var _this$_positionStrate2, _this$_positionStrate3;
			const customInsertionPoint = this._config.usePopover ? (_this$_positionStrate2 = this._positionStrategy) === null || _this$_positionStrate2 === void 0 || (_this$_positionStrate3 = _this$_positionStrate2.getPopoverInsertionPoint) === null || _this$_positionStrate3 === void 0 ? void 0 : _this$_positionStrate3.call(_this$_positionStrate2) : null;
			if (isElement(customInsertionPoint)) customInsertionPoint.after(this._host);
			else if ((customInsertionPoint === null || customInsertionPoint === void 0 ? void 0 : customInsertionPoint.type) === "parent") customInsertionPoint.element.appendChild(this._host);
			else {
				var _this$_previousHostPa;
				(_this$_previousHostPa = this._previousHostParent) === null || _this$_previousHostPa === void 0 || _this$_previousHostPa.appendChild(this._host);
			}
		}
		if (this._config.usePopover) try {
			this._host["showPopover"]();
		} catch (_unused) {}
	}
	_attachBackdrop() {
		var _this$_backdropRef3;
		const showingClass = "cdk-overlay-backdrop-showing";
		(_this$_backdropRef3 = this._backdropRef) === null || _this$_backdropRef3 === void 0 || _this$_backdropRef3.dispose();
		this._backdropRef = new BackdropRef(this._document, this._renderer, this._ngZone, (event) => {
			this._backdropClick.next(event);
		});
		if (this._animationsDisabled) this._backdropRef.element.classList.add("cdk-overlay-backdrop-noop-animation");
		if (this._config.backdropClass) this._toggleClasses(this._backdropRef.element, this._config.backdropClass, true);
		if (this._config.usePopover) this._host.prepend(this._backdropRef.element);
		else this._host.parentElement.insertBefore(this._backdropRef.element, this._host);
		if (!this._animationsDisabled && typeof requestAnimationFrame !== "undefined") this._ngZone.runOutsideAngular(() => {
			requestAnimationFrame(() => {
				var _this$_backdropRef4;
				return (_this$_backdropRef4 = this._backdropRef) === null || _this$_backdropRef4 === void 0 ? void 0 : _this$_backdropRef4.element.classList.add(showingClass);
			});
		});
		else this._backdropRef.element.classList.add(showingClass);
	}
	_updateStackingOrder() {
		if (!this._config.usePopover && this._host.nextSibling) this._host.parentNode.appendChild(this._host);
	}
	detachBackdrop() {
		if (this._animationsDisabled) {
			var _this$_backdropRef5;
			(_this$_backdropRef5 = this._backdropRef) === null || _this$_backdropRef5 === void 0 || _this$_backdropRef5.dispose();
			this._backdropRef = null;
		} else {
			var _this$_backdropRef6;
			(_this$_backdropRef6 = this._backdropRef) === null || _this$_backdropRef6 === void 0 || _this$_backdropRef6.detach();
		}
	}
	_toggleClasses(element, cssClasses, isAdd) {
		const classes = coerceArray(cssClasses || []).filter((c) => !!c);
		if (classes.length) isAdd ? element.classList.add(...classes) : element.classList.remove(...classes);
	}
	_detachContentWhenEmpty() {
		let rethrow = false;
		try {
			this._detachContentAfterRenderRef = afterNextRender(() => {
				rethrow = true;
				this._detachContent();
			}, { injector: this._injector });
		} catch (e) {
			if (rethrow) throw e;
			this._detachContent();
		}
		if (globalThis.MutationObserver && this._pane) {
			this._detachContentMutationObserver || (this._detachContentMutationObserver = new globalThis.MutationObserver(() => {
				this._detachContent();
			}));
			this._detachContentMutationObserver.observe(this._pane, { childList: true });
		}
	}
	_detachContent() {
		if (!this._pane || !this._host || this._pane.children.length === 0) {
			if (this._pane && this._config.panelClass) this._toggleClasses(this._pane, this._config.panelClass, false);
			if (this._host && this._host.parentElement) {
				this._previousHostParent = this._host.parentElement;
				this._host.remove();
			}
			this._completeDetachContent();
		}
	}
	_completeDetachContent() {
		var _this$_detachContentA, _this$_detachContentM;
		(_this$_detachContentA = this._detachContentAfterRenderRef) === null || _this$_detachContentA === void 0 || _this$_detachContentA.destroy();
		this._detachContentAfterRenderRef = void 0;
		(_this$_detachContentM = this._detachContentMutationObserver) === null || _this$_detachContentM === void 0 || _this$_detachContentM.disconnect();
	}
	_disposeScrollStrategy() {
		var _scrollStrategy$detac;
		const scrollStrategy = this._scrollStrategy;
		scrollStrategy === null || scrollStrategy === void 0 || scrollStrategy.disable();
		scrollStrategy === null || scrollStrategy === void 0 || (_scrollStrategy$detac = scrollStrategy.detach) === null || _scrollStrategy$detac === void 0 || _scrollStrategy$detac.call(scrollStrategy);
	}
};
var boundingBoxClass = "cdk-overlay-connected-position-bounding-box";
var cssUnitPattern = /([A-Za-z%]+)$/;
function createFlexibleConnectedPositionStrategy(injector, origin) {
	return new FlexibleConnectedPositionStrategy(origin, injector.get(ViewportRuler), injector.get(DOCUMENT), injector.get(Platform), injector.get(OverlayContainer));
}
var FlexibleConnectedPositionStrategy = class {
	get positions() {
		return this._preferredPositions;
	}
	constructor(connectedTo, _viewportRuler, _document, _platform, _overlayContainer) {
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_platform", void 0);
		_defineProperty(this, "_overlayContainer", void 0);
		_defineProperty(this, "_overlayRef", void 0);
		_defineProperty(this, "_isInitialRender", false);
		_defineProperty(this, "_lastBoundingBoxSize", {
			width: 0,
			height: 0
		});
		_defineProperty(this, "_isPushed", false);
		_defineProperty(this, "_canPush", true);
		_defineProperty(this, "_growAfterOpen", false);
		_defineProperty(this, "_hasFlexibleDimensions", true);
		_defineProperty(this, "_positionLocked", false);
		_defineProperty(this, "_originRect", void 0);
		_defineProperty(this, "_overlayRect", void 0);
		_defineProperty(this, "_viewportRect", void 0);
		_defineProperty(this, "_containerRect", void 0);
		_defineProperty(this, "_viewportMargin", 0);
		_defineProperty(this, "_scrollables", []);
		_defineProperty(this, "_preferredPositions", []);
		_defineProperty(this, "_origin", void 0);
		_defineProperty(this, "_pane", void 0);
		_defineProperty(this, "_isDisposed", false);
		_defineProperty(this, "_boundingBox", null);
		_defineProperty(this, "_lastPosition", null);
		_defineProperty(this, "_lastScrollVisibility", null);
		_defineProperty(this, "_positionChanges", new Subject());
		_defineProperty(this, "_resizeSubscription", Subscription.EMPTY);
		_defineProperty(this, "_offsetX", 0);
		_defineProperty(this, "_offsetY", 0);
		_defineProperty(this, "_transformOriginSelector", void 0);
		_defineProperty(this, "_appliedPanelClasses", []);
		_defineProperty(this, "_previousPushAmount", null);
		_defineProperty(this, "_popoverLocation", "global");
		_defineProperty(this, "positionChanges", this._positionChanges);
		this._viewportRuler = _viewportRuler;
		this._document = _document;
		this._platform = _platform;
		this._overlayContainer = _overlayContainer;
		this.setOrigin(connectedTo);
	}
	attach(overlayRef) {
		if (this._overlayRef && overlayRef !== this._overlayRef && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("This position strategy is already attached to an overlay");
		this._validatePositions();
		overlayRef.hostElement.classList.add(boundingBoxClass);
		this._overlayRef = overlayRef;
		this._boundingBox = overlayRef.hostElement;
		this._pane = overlayRef.overlayElement;
		this._isDisposed = false;
		this._isInitialRender = true;
		this._lastPosition = null;
		this._resizeSubscription.unsubscribe();
		this._resizeSubscription = this._viewportRuler.change().subscribe(() => {
			this._isInitialRender = true;
			this.apply();
		});
	}
	apply() {
		if (this._isDisposed || !this._platform.isBrowser) return;
		if (!this._isInitialRender && this._positionLocked && this._lastPosition) {
			this.reapplyLastPosition();
			return;
		}
		this._clearPanelClasses();
		this._resetOverlayElementStyles();
		this._resetBoundingBoxStyles();
		this._viewportRect = this._getNarrowedViewportRect();
		this._originRect = this._getOriginRect();
		this._overlayRect = this._pane.getBoundingClientRect();
		this._containerRect = this._getContainerRect();
		const originRect = this._originRect;
		const overlayRect = this._overlayRect;
		const viewportRect = this._viewportRect;
		const containerRect = this._containerRect;
		const flexibleFits = [];
		let fallback;
		for (let pos of this._preferredPositions) {
			let originPoint = this._getOriginPoint(originRect, containerRect, pos);
			let overlayPoint = this._getOverlayPoint(originPoint, overlayRect, pos);
			let overlayFit = this._getOverlayFit(overlayPoint, overlayRect, viewportRect, pos);
			if (overlayFit.isCompletelyWithinViewport) {
				this._isPushed = false;
				this._applyPosition(pos, originPoint);
				return;
			}
			if (this._canFitWithFlexibleDimensions(overlayFit, overlayPoint, viewportRect)) {
				flexibleFits.push({
					position: pos,
					origin: originPoint,
					overlayRect,
					boundingBoxRect: this._calculateBoundingBoxRect(originPoint, pos)
				});
				continue;
			}
			if (!fallback || fallback.overlayFit.visibleArea < overlayFit.visibleArea) fallback = {
				overlayFit,
				overlayPoint,
				originPoint,
				position: pos,
				overlayRect
			};
		}
		if (flexibleFits.length) {
			let bestFit = null;
			let bestScore = -1;
			for (const fit of flexibleFits) {
				const score = fit.boundingBoxRect.width * fit.boundingBoxRect.height * (fit.position.weight || 1);
				if (score > bestScore) {
					bestScore = score;
					bestFit = fit;
				}
			}
			this._isPushed = false;
			this._applyPosition(bestFit.position, bestFit.origin);
			return;
		}
		if (this._canPush) {
			this._isPushed = true;
			this._applyPosition(fallback.position, fallback.originPoint);
			return;
		}
		this._applyPosition(fallback.position, fallback.originPoint);
	}
	detach() {
		this._clearPanelClasses();
		this._lastPosition = null;
		this._previousPushAmount = null;
		this._resizeSubscription.unsubscribe();
	}
	dispose() {
		if (this._isDisposed) return;
		if (this._boundingBox) extendStyles$1(this._boundingBox.style, {
			top: "",
			left: "",
			right: "",
			bottom: "",
			height: "",
			width: "",
			alignItems: "",
			justifyContent: ""
		});
		if (this._pane) this._resetOverlayElementStyles();
		if (this._overlayRef) this._overlayRef.hostElement.classList.remove(boundingBoxClass);
		this.detach();
		this._positionChanges.complete();
		this._overlayRef = this._boundingBox = null;
		this._isDisposed = true;
	}
	reapplyLastPosition() {
		if (this._isDisposed || !this._platform.isBrowser) return;
		const lastPosition = this._lastPosition;
		if (lastPosition) {
			this._originRect = this._getOriginRect();
			this._overlayRect = this._pane.getBoundingClientRect();
			this._viewportRect = this._getNarrowedViewportRect();
			this._containerRect = this._getContainerRect();
			this._applyPosition(lastPosition, this._getOriginPoint(this._originRect, this._containerRect, lastPosition));
		} else this.apply();
	}
	withScrollableContainers(scrollables) {
		this._scrollables = scrollables;
		return this;
	}
	withPositions(positions) {
		this._preferredPositions = positions;
		if (positions.indexOf(this._lastPosition) === -1) this._lastPosition = null;
		this._validatePositions();
		return this;
	}
	withViewportMargin(margin) {
		this._viewportMargin = margin;
		return this;
	}
	withFlexibleDimensions(flexibleDimensions = true) {
		this._hasFlexibleDimensions = flexibleDimensions;
		return this;
	}
	withGrowAfterOpen(growAfterOpen = true) {
		this._growAfterOpen = growAfterOpen;
		return this;
	}
	withPush(canPush = true) {
		this._canPush = canPush;
		return this;
	}
	withLockedPosition(isLocked = true) {
		this._positionLocked = isLocked;
		return this;
	}
	setOrigin(origin) {
		this._origin = origin;
		return this;
	}
	withDefaultOffsetX(offset) {
		this._offsetX = offset;
		return this;
	}
	withDefaultOffsetY(offset) {
		this._offsetY = offset;
		return this;
	}
	withTransformOriginOn(selector) {
		this._transformOriginSelector = selector;
		return this;
	}
	withPopoverLocation(location) {
		this._popoverLocation = location;
		return this;
	}
	getPopoverInsertionPoint() {
		if (this._popoverLocation === "global") return null;
		else if (this._popoverLocation !== "inline") return this._popoverLocation;
		if (this._origin instanceof ElementRef) return this._origin.nativeElement;
		else if (isElement(this._origin)) return this._origin;
		else return null;
	}
	_getOriginPoint(originRect, containerRect, pos) {
		let x;
		if (pos.originX == "center") x = originRect.left + originRect.width / 2;
		else {
			const startX = this._isRtl() ? originRect.right : originRect.left;
			const endX = this._isRtl() ? originRect.left : originRect.right;
			x = pos.originX == "start" ? startX : endX;
		}
		if (containerRect.left < 0) x -= containerRect.left;
		let y;
		if (pos.originY == "center") y = originRect.top + originRect.height / 2;
		else y = pos.originY == "top" ? originRect.top : originRect.bottom;
		if (containerRect.top < 0) y -= containerRect.top;
		return {
			x,
			y
		};
	}
	_getOverlayPoint(originPoint, overlayRect, pos) {
		let overlayStartX;
		if (pos.overlayX == "center") overlayStartX = -overlayRect.width / 2;
		else if (pos.overlayX === "start") overlayStartX = this._isRtl() ? -overlayRect.width : 0;
		else overlayStartX = this._isRtl() ? 0 : -overlayRect.width;
		let overlayStartY;
		if (pos.overlayY == "center") overlayStartY = -overlayRect.height / 2;
		else overlayStartY = pos.overlayY == "top" ? 0 : -overlayRect.height;
		return {
			x: originPoint.x + overlayStartX,
			y: originPoint.y + overlayStartY
		};
	}
	_getOverlayFit(point, rawOverlayRect, viewport, position) {
		const overlay = getRoundedBoundingClientRect(rawOverlayRect);
		let { x, y } = point;
		let offsetX = this._getOffset(position, "x");
		let offsetY = this._getOffset(position, "y");
		if (offsetX) x += offsetX;
		if (offsetY) y += offsetY;
		let leftOverflow = 0 - x;
		let rightOverflow = x + overlay.width - viewport.width;
		let topOverflow = 0 - y;
		let bottomOverflow = y + overlay.height - viewport.height;
		let visibleWidth = this._subtractOverflows(overlay.width, leftOverflow, rightOverflow);
		let visibleHeight = this._subtractOverflows(overlay.height, topOverflow, bottomOverflow);
		let visibleArea = visibleWidth * visibleHeight;
		return {
			visibleArea,
			isCompletelyWithinViewport: overlay.width * overlay.height === visibleArea,
			fitsInViewportVertically: visibleHeight === overlay.height,
			fitsInViewportHorizontally: visibleWidth == overlay.width
		};
	}
	_canFitWithFlexibleDimensions(fit, point, viewport) {
		if (this._hasFlexibleDimensions) {
			const availableHeight = viewport.bottom - point.y;
			const availableWidth = viewport.right - point.x;
			const minHeight = getPixelValue(this._overlayRef.getConfig().minHeight);
			const minWidth = getPixelValue(this._overlayRef.getConfig().minWidth);
			const verticalFit = fit.fitsInViewportVertically || minHeight != null && minHeight <= availableHeight;
			const horizontalFit = fit.fitsInViewportHorizontally || minWidth != null && minWidth <= availableWidth;
			return verticalFit && horizontalFit;
		}
		return false;
	}
	_pushOverlayOnScreen(start, rawOverlayRect, scrollPosition) {
		if (this._previousPushAmount && this._positionLocked) return {
			x: start.x + this._previousPushAmount.x,
			y: start.y + this._previousPushAmount.y
		};
		const overlay = getRoundedBoundingClientRect(rawOverlayRect);
		const viewport = this._viewportRect;
		const overflowRight = Math.max(start.x + overlay.width - viewport.width, 0);
		const overflowBottom = Math.max(start.y + overlay.height - viewport.height, 0);
		const overflowTop = Math.max(viewport.top - scrollPosition.top - start.y, 0);
		const overflowLeft = Math.max(viewport.left - scrollPosition.left - start.x, 0);
		let pushX = 0;
		let pushY = 0;
		if (overlay.width <= viewport.width) pushX = overflowLeft || -overflowRight;
		else pushX = start.x < this._getViewportMarginStart() ? viewport.left - scrollPosition.left - start.x : 0;
		if (overlay.height <= viewport.height) pushY = overflowTop || -overflowBottom;
		else pushY = start.y < this._getViewportMarginTop() ? viewport.top - scrollPosition.top - start.y : 0;
		this._previousPushAmount = {
			x: pushX,
			y: pushY
		};
		return {
			x: start.x + pushX,
			y: start.y + pushY
		};
	}
	_applyPosition(position, originPoint) {
		this._setTransformOrigin(position);
		this._setOverlayElementStyles(originPoint, position);
		this._setBoundingBoxStyles(originPoint, position);
		if (position.panelClass) this._addPanelClasses(position.panelClass);
		if (this._positionChanges.observers.length) {
			const scrollVisibility = this._getScrollVisibility();
			if (position !== this._lastPosition || !this._lastScrollVisibility || !compareScrollVisibility(this._lastScrollVisibility, scrollVisibility)) {
				const changeEvent = new ConnectedOverlayPositionChange(position, scrollVisibility);
				this._positionChanges.next(changeEvent);
			}
			this._lastScrollVisibility = scrollVisibility;
		}
		this._lastPosition = position;
		this._isInitialRender = false;
	}
	_setTransformOrigin(position) {
		if (!this._transformOriginSelector) return;
		const elements = this._boundingBox.querySelectorAll(this._transformOriginSelector);
		let xOrigin;
		let yOrigin = position.overlayY;
		if (position.overlayX === "center") xOrigin = "center";
		else if (this._isRtl()) xOrigin = position.overlayX === "start" ? "right" : "left";
		else xOrigin = position.overlayX === "start" ? "left" : "right";
		for (let i = 0; i < elements.length; i++) elements[i].style.transformOrigin = `${xOrigin} ${yOrigin}`;
	}
	_calculateBoundingBoxRect(origin, position) {
		const viewport = this._viewportRect;
		const isRtl = this._isRtl();
		let height, top, bottom;
		if (position.overlayY === "top") {
			top = origin.y;
			height = viewport.height - top + this._getViewportMarginBottom();
		} else if (position.overlayY === "bottom") {
			bottom = viewport.height - origin.y + this._getViewportMarginTop() + this._getViewportMarginBottom();
			height = viewport.height - bottom + this._getViewportMarginTop();
		} else {
			const smallestDistanceToViewportEdge = Math.min(viewport.bottom - origin.y + viewport.top, origin.y);
			const previousHeight = this._lastBoundingBoxSize.height;
			height = smallestDistanceToViewportEdge * 2;
			top = origin.y - smallestDistanceToViewportEdge;
			if (height > previousHeight && !this._isInitialRender && !this._growAfterOpen) top = origin.y - previousHeight / 2;
		}
		const isBoundedByRightViewportEdge = position.overlayX === "start" && !isRtl || position.overlayX === "end" && isRtl;
		const isBoundedByLeftViewportEdge = position.overlayX === "end" && !isRtl || position.overlayX === "start" && isRtl;
		let width, left, right;
		if (isBoundedByLeftViewportEdge) {
			right = viewport.width - origin.x + this._getViewportMarginStart() + this._getViewportMarginEnd();
			width = origin.x - this._getViewportMarginStart();
		} else if (isBoundedByRightViewportEdge) {
			left = origin.x;
			width = viewport.right - origin.x - this._getViewportMarginEnd();
		} else {
			const smallestDistanceToViewportEdge = Math.min(viewport.right - origin.x + viewport.left, origin.x);
			const previousWidth = this._lastBoundingBoxSize.width;
			width = smallestDistanceToViewportEdge * 2;
			left = origin.x - smallestDistanceToViewportEdge;
			if (width > previousWidth && !this._isInitialRender && !this._growAfterOpen) left = origin.x - previousWidth / 2;
		}
		return {
			top,
			left,
			bottom,
			right,
			width,
			height
		};
	}
	_setBoundingBoxStyles(origin, position) {
		const boundingBoxRect = this._calculateBoundingBoxRect(origin, position);
		if (!this._isInitialRender && !this._growAfterOpen) {
			boundingBoxRect.height = Math.min(boundingBoxRect.height, this._lastBoundingBoxSize.height);
			boundingBoxRect.width = Math.min(boundingBoxRect.width, this._lastBoundingBoxSize.width);
		}
		const styles = {};
		if (this._hasExactPosition()) {
			styles.top = styles.left = "0";
			styles.bottom = styles.right = "auto";
			styles.maxHeight = styles.maxWidth = "";
			styles.width = styles.height = "100%";
		} else {
			const maxHeight = this._overlayRef.getConfig().maxHeight;
			const maxWidth = this._overlayRef.getConfig().maxWidth;
			styles.width = coerceCssPixelValue(boundingBoxRect.width);
			styles.height = coerceCssPixelValue(boundingBoxRect.height);
			styles.top = coerceCssPixelValue(boundingBoxRect.top) || "auto";
			styles.bottom = coerceCssPixelValue(boundingBoxRect.bottom) || "auto";
			styles.left = coerceCssPixelValue(boundingBoxRect.left) || "auto";
			styles.right = coerceCssPixelValue(boundingBoxRect.right) || "auto";
			if (position.overlayX === "center") styles.alignItems = "center";
			else styles.alignItems = position.overlayX === "end" ? "flex-end" : "flex-start";
			if (position.overlayY === "center") styles.justifyContent = "center";
			else styles.justifyContent = position.overlayY === "bottom" ? "flex-end" : "flex-start";
			if (maxHeight) styles.maxHeight = coerceCssPixelValue(maxHeight);
			if (maxWidth) styles.maxWidth = coerceCssPixelValue(maxWidth);
		}
		this._lastBoundingBoxSize = boundingBoxRect;
		extendStyles$1(this._boundingBox.style, styles);
	}
	_resetBoundingBoxStyles() {
		extendStyles$1(this._boundingBox.style, {
			top: "0",
			left: "0",
			right: "0",
			bottom: "0",
			height: "",
			width: "",
			alignItems: "",
			justifyContent: ""
		});
	}
	_resetOverlayElementStyles() {
		extendStyles$1(this._pane.style, {
			top: "",
			left: "",
			bottom: "",
			right: "",
			position: "",
			transform: ""
		});
	}
	_setOverlayElementStyles(originPoint, position) {
		const styles = {};
		const hasExactPosition = this._hasExactPosition();
		const hasFlexibleDimensions = this._hasFlexibleDimensions;
		const config = this._overlayRef.getConfig();
		if (hasExactPosition) {
			const scrollPosition = this._viewportRuler.getViewportScrollPosition();
			extendStyles$1(styles, this._getExactOverlayY(position, originPoint, scrollPosition));
			extendStyles$1(styles, this._getExactOverlayX(position, originPoint, scrollPosition));
		} else styles.position = "static";
		let transformString = "";
		let offsetX = this._getOffset(position, "x");
		let offsetY = this._getOffset(position, "y");
		if (offsetX) transformString += `translateX(${offsetX}px) `;
		if (offsetY) transformString += `translateY(${offsetY}px)`;
		styles.transform = transformString.trim();
		if (config.maxHeight) {
			if (hasExactPosition) styles.maxHeight = coerceCssPixelValue(config.maxHeight);
			else if (hasFlexibleDimensions) styles.maxHeight = "";
		}
		if (config.maxWidth) {
			if (hasExactPosition) styles.maxWidth = coerceCssPixelValue(config.maxWidth);
			else if (hasFlexibleDimensions) styles.maxWidth = "";
		}
		extendStyles$1(this._pane.style, styles);
	}
	_getExactOverlayY(position, originPoint, scrollPosition) {
		let styles = {
			top: "",
			bottom: ""
		};
		let overlayPoint = this._getOverlayPoint(originPoint, this._overlayRect, position);
		if (this._isPushed) overlayPoint = this._pushOverlayOnScreen(overlayPoint, this._overlayRect, scrollPosition);
		if (position.overlayY === "bottom") styles.bottom = `${this._document.documentElement.clientHeight - (overlayPoint.y + this._overlayRect.height)}px`;
		else styles.top = coerceCssPixelValue(overlayPoint.y);
		return styles;
	}
	_getExactOverlayX(position, originPoint, scrollPosition) {
		let styles = {
			left: "",
			right: ""
		};
		let overlayPoint = this._getOverlayPoint(originPoint, this._overlayRect, position);
		if (this._isPushed) overlayPoint = this._pushOverlayOnScreen(overlayPoint, this._overlayRect, scrollPosition);
		let horizontalStyleProperty;
		if (this._isRtl()) horizontalStyleProperty = position.overlayX === "end" ? "left" : "right";
		else horizontalStyleProperty = position.overlayX === "end" ? "right" : "left";
		if (horizontalStyleProperty === "right") styles.right = `${this._document.documentElement.clientWidth - (overlayPoint.x + this._overlayRect.width)}px`;
		else styles.left = coerceCssPixelValue(overlayPoint.x);
		return styles;
	}
	_getScrollVisibility() {
		const originBounds = this._getOriginRect();
		const overlayBounds = this._pane.getBoundingClientRect();
		const scrollContainerBounds = this._scrollables.map((scrollable) => {
			return scrollable.getElementRef().nativeElement.getBoundingClientRect();
		});
		return {
			isOriginClipped: isElementClippedByScrolling(originBounds, scrollContainerBounds),
			isOriginOutsideView: isElementScrolledOutsideView(originBounds, scrollContainerBounds),
			isOverlayClipped: isElementClippedByScrolling(overlayBounds, scrollContainerBounds),
			isOverlayOutsideView: isElementScrolledOutsideView(overlayBounds, scrollContainerBounds)
		};
	}
	_subtractOverflows(length, ...overflows) {
		return overflows.reduce((currentValue, currentOverflow) => {
			return currentValue - Math.max(currentOverflow, 0);
		}, length);
	}
	_getNarrowedViewportRect() {
		const width = this._document.documentElement.clientWidth;
		const height = this._document.documentElement.clientHeight;
		const scrollPosition = this._viewportRuler.getViewportScrollPosition();
		return {
			top: scrollPosition.top + this._getViewportMarginTop(),
			left: scrollPosition.left + this._getViewportMarginStart(),
			right: scrollPosition.left + width - this._getViewportMarginEnd(),
			bottom: scrollPosition.top + height - this._getViewportMarginBottom(),
			width: width - this._getViewportMarginStart() - this._getViewportMarginEnd(),
			height: height - this._getViewportMarginTop() - this._getViewportMarginBottom()
		};
	}
	_isRtl() {
		return this._overlayRef.getDirection() === "rtl";
	}
	_hasExactPosition() {
		return !this._hasFlexibleDimensions || this._isPushed;
	}
	_getOffset(position, axis) {
		if (axis === "x") return position.offsetX == null ? this._offsetX : position.offsetX;
		return position.offsetY == null ? this._offsetY : position.offsetY;
	}
	_validatePositions() {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			if (!this._preferredPositions.length) throw Error("FlexibleConnectedPositionStrategy: At least one position is required.");
			this._preferredPositions.forEach((pair) => {
				validateHorizontalPosition("originX", pair.originX);
				validateVerticalPosition("originY", pair.originY);
				validateHorizontalPosition("overlayX", pair.overlayX);
				validateVerticalPosition("overlayY", pair.overlayY);
			});
		}
	}
	_addPanelClasses(cssClasses) {
		if (this._pane) coerceArray(cssClasses).forEach((cssClass) => {
			if (cssClass !== "" && this._appliedPanelClasses.indexOf(cssClass) === -1) {
				this._appliedPanelClasses.push(cssClass);
				this._pane.classList.add(cssClass);
			}
		});
	}
	_clearPanelClasses() {
		if (this._pane) {
			this._appliedPanelClasses.forEach((cssClass) => {
				this._pane.classList.remove(cssClass);
			});
			this._appliedPanelClasses = [];
		}
	}
	_getViewportMarginStart() {
		var _this$_viewportMargin, _this$_viewportMargin2;
		if (typeof this._viewportMargin === "number") return this._viewportMargin;
		return (_this$_viewportMargin = (_this$_viewportMargin2 = this._viewportMargin) === null || _this$_viewportMargin2 === void 0 ? void 0 : _this$_viewportMargin2.start) !== null && _this$_viewportMargin !== void 0 ? _this$_viewportMargin : 0;
	}
	_getViewportMarginEnd() {
		var _this$_viewportMargin3, _this$_viewportMargin4;
		if (typeof this._viewportMargin === "number") return this._viewportMargin;
		return (_this$_viewportMargin3 = (_this$_viewportMargin4 = this._viewportMargin) === null || _this$_viewportMargin4 === void 0 ? void 0 : _this$_viewportMargin4.end) !== null && _this$_viewportMargin3 !== void 0 ? _this$_viewportMargin3 : 0;
	}
	_getViewportMarginTop() {
		var _this$_viewportMargin5, _this$_viewportMargin6;
		if (typeof this._viewportMargin === "number") return this._viewportMargin;
		return (_this$_viewportMargin5 = (_this$_viewportMargin6 = this._viewportMargin) === null || _this$_viewportMargin6 === void 0 ? void 0 : _this$_viewportMargin6.top) !== null && _this$_viewportMargin5 !== void 0 ? _this$_viewportMargin5 : 0;
	}
	_getViewportMarginBottom() {
		var _this$_viewportMargin7, _this$_viewportMargin8;
		if (typeof this._viewportMargin === "number") return this._viewportMargin;
		return (_this$_viewportMargin7 = (_this$_viewportMargin8 = this._viewportMargin) === null || _this$_viewportMargin8 === void 0 ? void 0 : _this$_viewportMargin8.bottom) !== null && _this$_viewportMargin7 !== void 0 ? _this$_viewportMargin7 : 0;
	}
	_getOriginRect() {
		const origin = this._origin;
		if (origin instanceof ElementRef) return origin.nativeElement.getBoundingClientRect();
		if (origin instanceof Element) return origin.getBoundingClientRect();
		const width = origin.width || 0;
		const height = origin.height || 0;
		return {
			top: origin.y,
			bottom: origin.y + height,
			left: origin.x,
			right: origin.x + width,
			height,
			width
		};
	}
	_getContainerRect() {
		const isInlinePopover = this._overlayRef.getConfig().usePopover && this._popoverLocation !== "global";
		const element = this._overlayContainer.getContainerElement();
		if (isInlinePopover) element.style.display = "block";
		const dimensions = element.getBoundingClientRect();
		if (isInlinePopover) element.style.display = "";
		return dimensions;
	}
};
function extendStyles$1(destination, source) {
	for (let key in source) if (Object.hasOwn(source, key)) destination[key] = source[key];
	return destination;
}
function getPixelValue(input) {
	if (typeof input !== "number" && input != null) {
		const [value, units] = input.split(cssUnitPattern);
		return !units || units === "px" ? parseFloat(value) : null;
	}
	return input || null;
}
function getRoundedBoundingClientRect(clientRect) {
	return {
		top: Math.floor(clientRect.top),
		right: Math.floor(clientRect.right),
		bottom: Math.floor(clientRect.bottom),
		left: Math.floor(clientRect.left),
		width: Math.floor(clientRect.width),
		height: Math.floor(clientRect.height)
	};
}
function compareScrollVisibility(a, b) {
	if (a === b) return true;
	return a.isOriginClipped === b.isOriginClipped && a.isOriginOutsideView === b.isOriginOutsideView && a.isOverlayClipped === b.isOverlayClipped && a.isOverlayOutsideView === b.isOverlayOutsideView;
}
var wrapperClass = "cdk-global-overlay-wrapper";
function createGlobalPositionStrategy(_injector) {
	return new GlobalPositionStrategy();
}
var GlobalPositionStrategy = class {
	constructor() {
		_defineProperty(this, "_overlayRef", void 0);
		_defineProperty(this, "_cssPosition", "static");
		_defineProperty(this, "_topOffset", "");
		_defineProperty(this, "_bottomOffset", "");
		_defineProperty(this, "_alignItems", "");
		_defineProperty(this, "_xPosition", "");
		_defineProperty(this, "_xOffset", "");
		_defineProperty(this, "_width", "");
		_defineProperty(this, "_height", "");
		_defineProperty(this, "_isDisposed", false);
	}
	attach(overlayRef) {
		const config = overlayRef.getConfig();
		this._overlayRef = overlayRef;
		if (this._width && !config.width) overlayRef.updateSize({ width: this._width });
		if (this._height && !config.height) overlayRef.updateSize({ height: this._height });
		overlayRef.hostElement.classList.add(wrapperClass);
		this._isDisposed = false;
	}
	top(value = "") {
		this._bottomOffset = "";
		this._topOffset = value;
		this._alignItems = "flex-start";
		return this;
	}
	left(value = "") {
		this._xOffset = value;
		this._xPosition = "left";
		return this;
	}
	bottom(value = "") {
		this._topOffset = "";
		this._bottomOffset = value;
		this._alignItems = "flex-end";
		return this;
	}
	right(value = "") {
		this._xOffset = value;
		this._xPosition = "right";
		return this;
	}
	start(value = "") {
		this._xOffset = value;
		this._xPosition = "start";
		return this;
	}
	end(value = "") {
		this._xOffset = value;
		this._xPosition = "end";
		return this;
	}
	width(value = "") {
		if (this._overlayRef) this._overlayRef.updateSize({ width: value });
		else this._width = value;
		return this;
	}
	height(value = "") {
		if (this._overlayRef) this._overlayRef.updateSize({ height: value });
		else this._height = value;
		return this;
	}
	centerHorizontally(offset = "") {
		this.left(offset);
		this._xPosition = "center";
		return this;
	}
	centerVertically(offset = "") {
		this.top(offset);
		this._alignItems = "center";
		return this;
	}
	apply() {
		if (!this._overlayRef || !this._overlayRef.hasAttached()) return;
		const styles = this._overlayRef.overlayElement.style;
		const parentStyles = this._overlayRef.hostElement.style;
		const { width, height, maxWidth, maxHeight } = this._overlayRef.getConfig();
		const shouldBeFlushHorizontally = (width === "100%" || width === "100vw") && (!maxWidth || maxWidth === "100%" || maxWidth === "100vw");
		const shouldBeFlushVertically = (height === "100%" || height === "100vh") && (!maxHeight || maxHeight === "100%" || maxHeight === "100vh");
		const xPosition = this._xPosition;
		const xOffset = this._xOffset;
		const isRtl = this._overlayRef.getConfig().direction === "rtl";
		let marginLeft = "";
		let marginRight = "";
		let justifyContent = "";
		if (shouldBeFlushHorizontally) justifyContent = "flex-start";
		else if (xPosition === "center") {
			justifyContent = "center";
			if (isRtl) marginRight = xOffset;
			else marginLeft = xOffset;
		} else if (isRtl) {
			if (xPosition === "left" || xPosition === "end") {
				justifyContent = "flex-end";
				marginLeft = xOffset;
			} else if (xPosition === "right" || xPosition === "start") {
				justifyContent = "flex-start";
				marginRight = xOffset;
			}
		} else if (xPosition === "left" || xPosition === "start") {
			justifyContent = "flex-start";
			marginLeft = xOffset;
		} else if (xPosition === "right" || xPosition === "end") {
			justifyContent = "flex-end";
			marginRight = xOffset;
		}
		styles.position = this._cssPosition;
		styles.marginLeft = shouldBeFlushHorizontally ? "0" : marginLeft;
		styles.marginTop = shouldBeFlushVertically ? "0" : this._topOffset;
		styles.marginBottom = this._bottomOffset;
		styles.marginRight = shouldBeFlushHorizontally ? "0" : marginRight;
		parentStyles.justifyContent = justifyContent;
		parentStyles.alignItems = shouldBeFlushVertically ? "flex-start" : this._alignItems;
	}
	dispose() {
		if (this._isDisposed || !this._overlayRef) return;
		const styles = this._overlayRef.overlayElement.style;
		const parent = this._overlayRef.hostElement;
		const parentStyles = parent.style;
		parent.classList.remove(wrapperClass);
		parentStyles.justifyContent = parentStyles.alignItems = styles.marginTop = styles.marginBottom = styles.marginLeft = styles.marginRight = styles.position = "";
		this._overlayRef = null;
		this._isDisposed = true;
	}
};
var OverlayPositionBuilder = class {
	constructor() {
		_defineProperty(this, "_injector", inject(Injector));
	}
	global() {
		return createGlobalPositionStrategy();
	}
	flexibleConnectedTo(origin) {
		return createFlexibleConnectedPositionStrategy(this._injector, origin);
	}
};
_OverlayPositionBuilder = OverlayPositionBuilder;
_defineProperty(OverlayPositionBuilder, "ɵfac", function OverlayPositionBuilder_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _OverlayPositionBuilder)();
});
_defineProperty(OverlayPositionBuilder, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _OverlayPositionBuilder,
	factory: _OverlayPositionBuilder.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(OverlayPositionBuilder, [{ type: Service }], null, null);
})();
var OVERLAY_DEFAULT_CONFIG = new InjectionToken("OVERLAY_DEFAULT_CONFIG");
function createOverlayRef(injector, config) {
	var _injector$get$usePopo, _injector$get, _overlayConfig$positi, _overlayConfig$positi2, _config$disableAnimat;
	injector.get(_CdkPrivateStyleLoader).load(_CdkOverlayStyleLoader);
	const overlayContainer = injector.get(OverlayContainer);
	const doc = injector.get(DOCUMENT);
	const idGenerator = injector.get(_IdGenerator);
	const appRef = injector.get(ApplicationRef);
	const directionality = injector.get(Directionality);
	const renderer = injector.get(Renderer2, null, { optional: true }) || injector.get(RendererFactory2).createRenderer(null, null);
	const overlayConfig = new OverlayConfig(config);
	const defaultUsePopover = (_injector$get$usePopo = (_injector$get = injector.get(OVERLAY_DEFAULT_CONFIG, null, { optional: true })) === null || _injector$get === void 0 ? void 0 : _injector$get.usePopover) !== null && _injector$get$usePopo !== void 0 ? _injector$get$usePopo : true;
	overlayConfig.direction = overlayConfig.direction || directionality.value;
	if (!doc.body || !("showPopover" in doc.body)) overlayConfig.usePopover = false;
	else {
		var _config$usePopover;
		overlayConfig.usePopover = (_config$usePopover = config === null || config === void 0 ? void 0 : config.usePopover) !== null && _config$usePopover !== void 0 ? _config$usePopover : defaultUsePopover;
	}
	const pane = doc.createElement("div");
	const host = doc.createElement("div");
	pane.id = idGenerator.getId("cdk-overlay-");
	pane.classList.add("cdk-overlay-pane");
	host.appendChild(pane);
	if (overlayConfig.usePopover) {
		host.setAttribute("popover", "manual");
		host.classList.add("cdk-overlay-popover");
	}
	const customInsertionPoint = overlayConfig.usePopover ? (_overlayConfig$positi = overlayConfig.positionStrategy) === null || _overlayConfig$positi === void 0 || (_overlayConfig$positi2 = _overlayConfig$positi.getPopoverInsertionPoint) === null || _overlayConfig$positi2 === void 0 ? void 0 : _overlayConfig$positi2.call(_overlayConfig$positi) : null;
	if (isElement(customInsertionPoint)) customInsertionPoint.after(host);
	else if ((customInsertionPoint === null || customInsertionPoint === void 0 ? void 0 : customInsertionPoint.type) === "parent") customInsertionPoint.element.appendChild(host);
	else overlayContainer.getContainerElement().appendChild(host);
	return new OverlayRef(new DomPortalOutlet(pane, appRef, injector), host, pane, overlayConfig, injector.get(NgZone), injector.get(OverlayKeyboardDispatcher), doc, injector.get(Location), injector.get(OverlayOutsideClickDispatcher), (_config$disableAnimat = config === null || config === void 0 ? void 0 : config.disableAnimations) !== null && _config$disableAnimat !== void 0 ? _config$disableAnimat : injector.get(ANIMATION_MODULE_TYPE, null, { optional: true }) === "NoopAnimations", injector.get(EnvironmentInjector), renderer);
}
var Overlay = class {
	constructor() {
		_defineProperty(this, "scrollStrategies", inject(ScrollStrategyOptions));
		_defineProperty(this, "_positionBuilder", inject(OverlayPositionBuilder));
		_defineProperty(this, "_injector", inject(Injector));
	}
	create(config) {
		return createOverlayRef(this._injector, config);
	}
	position() {
		return this._positionBuilder;
	}
};
_Overlay = Overlay;
_defineProperty(Overlay, "ɵfac", function Overlay_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _Overlay)();
});
_defineProperty(Overlay, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _Overlay,
	factory: _Overlay.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(Overlay, [{ type: Service }], null, null);
})();
var defaultPositionList = [
	{
		originX: "start",
		originY: "bottom",
		overlayX: "start",
		overlayY: "top"
	},
	{
		originX: "start",
		originY: "top",
		overlayX: "start",
		overlayY: "bottom"
	},
	{
		originX: "end",
		originY: "top",
		overlayX: "end",
		overlayY: "bottom"
	},
	{
		originX: "end",
		originY: "bottom",
		overlayX: "end",
		overlayY: "top"
	}
];
var CDK_CONNECTED_OVERLAY_SCROLL_STRATEGY = new InjectionToken("cdk-connected-overlay-scroll-strategy", {
	providedIn: "root",
	factory: () => {
		const injector = inject(Injector);
		return () => createRepositionScrollStrategy(injector);
	}
});
var CdkOverlayOrigin = class {
	constructor() {
		_defineProperty(this, "elementRef", inject(ElementRef));
	}
};
_CdkOverlayOrigin = CdkOverlayOrigin;
_defineProperty(CdkOverlayOrigin, "ɵfac", function CdkOverlayOrigin_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkOverlayOrigin)();
});
_defineProperty(CdkOverlayOrigin, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkOverlayOrigin,
	selectors: [
		[
			"",
			"cdk-overlay-origin",
			""
		],
		[
			"",
			"overlay-origin",
			""
		],
		[
			"",
			"cdkOverlayOrigin",
			""
		]
	],
	exportAs: ["cdkOverlayOrigin"]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkOverlayOrigin, [{
		type: Directive,
		args: [{
			selector: "[cdk-overlay-origin], [overlay-origin], [cdkOverlayOrigin]",
			exportAs: "cdkOverlayOrigin"
		}]
	}], null, null);
})();
var CDK_CONNECTED_OVERLAY_DEFAULT_CONFIG = new InjectionToken("cdk-connected-overlay-default-config");
var CdkConnectedOverlay = class {
	get offsetX() {
		return this._offsetX;
	}
	set offsetX(offsetX) {
		this._offsetX = offsetX;
		if (this._position) this._updatePositionStrategy(this._position);
	}
	get offsetY() {
		return this._offsetY;
	}
	set offsetY(offsetY) {
		this._offsetY = offsetY;
		if (this._position) this._updatePositionStrategy(this._position);
	}
	set _config(value) {
		if (typeof value !== "string") this._assignConfig(value);
	}
	constructor() {
		_defineProperty(this, "_dir", inject(Directionality, { optional: true }));
		_defineProperty(this, "_injector", inject(Injector));
		_defineProperty(this, "_overlayRef", void 0);
		_defineProperty(this, "_templatePortal", void 0);
		_defineProperty(this, "_backdropSubscription", Subscription.EMPTY);
		_defineProperty(this, "_attachSubscription", Subscription.EMPTY);
		_defineProperty(this, "_detachSubscription", Subscription.EMPTY);
		_defineProperty(this, "_positionSubscription", Subscription.EMPTY);
		_defineProperty(this, "_offsetX", void 0);
		_defineProperty(this, "_offsetY", void 0);
		_defineProperty(this, "_position", void 0);
		_defineProperty(this, "_scrollStrategyFactory", inject(CDK_CONNECTED_OVERLAY_SCROLL_STRATEGY));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "origin", void 0);
		_defineProperty(this, "positions", void 0);
		_defineProperty(this, "positionStrategy", void 0);
		_defineProperty(this, "width", void 0);
		_defineProperty(this, "height", void 0);
		_defineProperty(this, "minWidth", void 0);
		_defineProperty(this, "minHeight", void 0);
		_defineProperty(this, "backdropClass", void 0);
		_defineProperty(this, "panelClass", void 0);
		_defineProperty(this, "viewportMargin", 0);
		_defineProperty(this, "scrollStrategy", void 0);
		_defineProperty(this, "open", false);
		_defineProperty(this, "disableClose", false);
		_defineProperty(this, "transformOriginSelector", void 0);
		_defineProperty(this, "hasBackdrop", false);
		_defineProperty(this, "lockPosition", false);
		_defineProperty(this, "flexibleDimensions", false);
		_defineProperty(this, "growAfterOpen", false);
		_defineProperty(this, "push", false);
		_defineProperty(this, "disposeOnNavigation", false);
		_defineProperty(this, "usePopover", void 0);
		_defineProperty(this, "matchWidth", false);
		_defineProperty(this, "backdropClick", new EventEmitter());
		_defineProperty(this, "positionChange", new EventEmitter());
		_defineProperty(this, "attach", new EventEmitter());
		_defineProperty(this, "detach", new EventEmitter());
		_defineProperty(this, "overlayKeydown", new EventEmitter());
		_defineProperty(this, "overlayOutsideClick", new EventEmitter());
		const templateRef = inject(TemplateRef);
		const viewContainerRef = inject(ViewContainerRef);
		const defaultConfig = inject(CDK_CONNECTED_OVERLAY_DEFAULT_CONFIG, { optional: true });
		const globalConfig = inject(OVERLAY_DEFAULT_CONFIG, { optional: true });
		this.usePopover = (globalConfig === null || globalConfig === void 0 ? void 0 : globalConfig.usePopover) === false ? null : "global";
		this._templatePortal = new TemplatePortal(templateRef, viewContainerRef);
		this.scrollStrategy = this._scrollStrategyFactory();
		if (defaultConfig) this._assignConfig(defaultConfig);
	}
	get overlayRef() {
		return this._overlayRef;
	}
	get dir() {
		return this._dir ? this._dir.value : "ltr";
	}
	ngOnDestroy() {
		var _this$_overlayRef;
		this._attachSubscription.unsubscribe();
		this._detachSubscription.unsubscribe();
		this._backdropSubscription.unsubscribe();
		this._positionSubscription.unsubscribe();
		(_this$_overlayRef = this._overlayRef) === null || _this$_overlayRef === void 0 || _this$_overlayRef.dispose();
	}
	ngOnChanges(changes) {
		if (this._position) {
			var _this$_overlayRef2;
			this._updatePositionStrategy(this._position);
			(_this$_overlayRef2 = this._overlayRef) === null || _this$_overlayRef2 === void 0 || _this$_overlayRef2.updateSize({
				width: this._getWidth(),
				minWidth: this.minWidth,
				height: this.height,
				minHeight: this.minHeight
			});
			if (changes["origin"] && this.open) this._position.apply();
		}
		if (changes["open"]) this.open ? this.attachOverlay() : this.detachOverlay();
	}
	_createOverlay() {
		if (!this.positions || !this.positions.length) this.positions = defaultPositionList;
		const overlayRef = this._overlayRef = createOverlayRef(this._injector, this._buildConfig());
		this._attachSubscription = overlayRef.attachments().subscribe(() => this.attach.emit());
		this._detachSubscription = overlayRef.detachments().subscribe(() => this.detach.emit());
		overlayRef.keydownEvents().subscribe((event) => {
			this.overlayKeydown.next(event);
			if (event.keyCode === 27 && !this.disableClose && !hasModifierKey(event)) {
				event.preventDefault();
				this.detachOverlay();
			}
		});
		this._overlayRef.outsidePointerEvents().subscribe((event) => {
			const origin = this._getOriginElement();
			const target = _getEventTarget(event);
			if (!origin || origin !== target && !origin.contains(target)) this.overlayOutsideClick.next(event);
		});
	}
	_buildConfig() {
		const positionStrategy = this._position = this.positionStrategy || this._createPositionStrategy();
		const overlayConfig = new OverlayConfig({
			direction: this._dir || "ltr",
			positionStrategy,
			scrollStrategy: this.scrollStrategy,
			hasBackdrop: this.hasBackdrop,
			disposeOnNavigation: this.disposeOnNavigation,
			usePopover: !!this.usePopover
		});
		if (this.height || this.height === 0) overlayConfig.height = this.height;
		if (this.minWidth || this.minWidth === 0) overlayConfig.minWidth = this.minWidth;
		if (this.minHeight || this.minHeight === 0) overlayConfig.minHeight = this.minHeight;
		if (this.backdropClass) overlayConfig.backdropClass = this.backdropClass;
		if (this.panelClass) overlayConfig.panelClass = this.panelClass;
		return overlayConfig;
	}
	_updatePositionStrategy(positionStrategy) {
		const positions = this.positions.map((currentPosition) => ({
			originX: currentPosition.originX,
			originY: currentPosition.originY,
			overlayX: currentPosition.overlayX,
			overlayY: currentPosition.overlayY,
			offsetX: currentPosition.offsetX || this.offsetX,
			offsetY: currentPosition.offsetY || this.offsetY,
			panelClass: currentPosition.panelClass || void 0
		}));
		return positionStrategy.setOrigin(this._getOrigin()).withPositions(positions).withFlexibleDimensions(this.flexibleDimensions).withPush(this.push).withGrowAfterOpen(this.growAfterOpen).withViewportMargin(this.viewportMargin).withLockedPosition(this.lockPosition).withTransformOriginOn(this.transformOriginSelector).withPopoverLocation(this.usePopover === null ? "global" : this.usePopover);
	}
	_createPositionStrategy() {
		const strategy = createFlexibleConnectedPositionStrategy(this._injector, this._getOrigin());
		this._updatePositionStrategy(strategy);
		return strategy;
	}
	_getOrigin() {
		if (this.origin instanceof CdkOverlayOrigin) return this.origin.elementRef;
		else return this.origin;
	}
	_getOriginElement() {
		if (this.origin instanceof CdkOverlayOrigin) return this.origin.elementRef.nativeElement;
		if (this.origin instanceof ElementRef) return this.origin.nativeElement;
		if (typeof Element !== "undefined" && this.origin instanceof Element) return this.origin;
		return null;
	}
	_getWidth() {
		var _this$_getOriginEleme, _this$_getOriginEleme2;
		if (this.width) return this.width;
		return this.matchWidth ? (_this$_getOriginEleme = this._getOriginElement()) === null || _this$_getOriginEleme === void 0 || (_this$_getOriginEleme2 = _this$_getOriginEleme.getBoundingClientRect) === null || _this$_getOriginEleme2 === void 0 ? void 0 : _this$_getOriginEleme2.call(_this$_getOriginEleme).width : void 0;
	}
	attachOverlay() {
		if (!this._overlayRef) this._createOverlay();
		const ref = this._overlayRef;
		ref.getConfig().hasBackdrop = this.hasBackdrop;
		ref.updateSize({ width: this._getWidth() });
		if (!ref.hasAttached()) ref.attach(this._templatePortal);
		if (this.hasBackdrop) this._backdropSubscription = ref.backdropClick().subscribe((event) => this.backdropClick.emit(event));
		else this._backdropSubscription.unsubscribe();
		this._positionSubscription.unsubscribe();
		if (this.positionChange.observers.length > 0) this._positionSubscription = this._position.positionChanges.pipe(takeWhile(() => this.positionChange.observers.length > 0)).subscribe((position) => {
			this._ngZone.run(() => this.positionChange.emit(position));
			if (this.positionChange.observers.length === 0) this._positionSubscription.unsubscribe();
		});
		this.open = true;
	}
	detachOverlay() {
		var _this$_overlayRef3;
		(_this$_overlayRef3 = this._overlayRef) === null || _this$_overlayRef3 === void 0 || _this$_overlayRef3.detach();
		this._backdropSubscription.unsubscribe();
		this._positionSubscription.unsubscribe();
		this.open = false;
	}
	_assignConfig(config) {
		var _config$origin, _config$positions, _config$positionStrat, _config$offsetX, _config$offsetY, _config$width, _config$height, _config$minWidth, _config$minHeight, _config$backdropClass, _config$panelClass, _config$viewportMargi, _config$scrollStrateg, _config$disableClose, _config$transformOrig, _config$hasBackdrop, _config$lockPosition, _config$flexibleDimen, _config$growAfterOpen, _config$push, _config$disposeOnNavi, _config$usePopover2, _config$matchWidth;
		this.origin = (_config$origin = config.origin) !== null && _config$origin !== void 0 ? _config$origin : this.origin;
		this.positions = (_config$positions = config.positions) !== null && _config$positions !== void 0 ? _config$positions : this.positions;
		this.positionStrategy = (_config$positionStrat = config.positionStrategy) !== null && _config$positionStrat !== void 0 ? _config$positionStrat : this.positionStrategy;
		this.offsetX = (_config$offsetX = config.offsetX) !== null && _config$offsetX !== void 0 ? _config$offsetX : this.offsetX;
		this.offsetY = (_config$offsetY = config.offsetY) !== null && _config$offsetY !== void 0 ? _config$offsetY : this.offsetY;
		this.width = (_config$width = config.width) !== null && _config$width !== void 0 ? _config$width : this.width;
		this.height = (_config$height = config.height) !== null && _config$height !== void 0 ? _config$height : this.height;
		this.minWidth = (_config$minWidth = config.minWidth) !== null && _config$minWidth !== void 0 ? _config$minWidth : this.minWidth;
		this.minHeight = (_config$minHeight = config.minHeight) !== null && _config$minHeight !== void 0 ? _config$minHeight : this.minHeight;
		this.backdropClass = (_config$backdropClass = config.backdropClass) !== null && _config$backdropClass !== void 0 ? _config$backdropClass : this.backdropClass;
		this.panelClass = (_config$panelClass = config.panelClass) !== null && _config$panelClass !== void 0 ? _config$panelClass : this.panelClass;
		this.viewportMargin = (_config$viewportMargi = config.viewportMargin) !== null && _config$viewportMargi !== void 0 ? _config$viewportMargi : this.viewportMargin;
		this.scrollStrategy = (_config$scrollStrateg = config.scrollStrategy) !== null && _config$scrollStrateg !== void 0 ? _config$scrollStrateg : this.scrollStrategy;
		this.disableClose = (_config$disableClose = config.disableClose) !== null && _config$disableClose !== void 0 ? _config$disableClose : this.disableClose;
		this.transformOriginSelector = (_config$transformOrig = config.transformOriginSelector) !== null && _config$transformOrig !== void 0 ? _config$transformOrig : this.transformOriginSelector;
		this.hasBackdrop = (_config$hasBackdrop = config.hasBackdrop) !== null && _config$hasBackdrop !== void 0 ? _config$hasBackdrop : this.hasBackdrop;
		this.lockPosition = (_config$lockPosition = config.lockPosition) !== null && _config$lockPosition !== void 0 ? _config$lockPosition : this.lockPosition;
		this.flexibleDimensions = (_config$flexibleDimen = config.flexibleDimensions) !== null && _config$flexibleDimen !== void 0 ? _config$flexibleDimen : this.flexibleDimensions;
		this.growAfterOpen = (_config$growAfterOpen = config.growAfterOpen) !== null && _config$growAfterOpen !== void 0 ? _config$growAfterOpen : this.growAfterOpen;
		this.push = (_config$push = config.push) !== null && _config$push !== void 0 ? _config$push : this.push;
		this.disposeOnNavigation = (_config$disposeOnNavi = config.disposeOnNavigation) !== null && _config$disposeOnNavi !== void 0 ? _config$disposeOnNavi : this.disposeOnNavigation;
		this.usePopover = (_config$usePopover2 = config.usePopover) !== null && _config$usePopover2 !== void 0 ? _config$usePopover2 : this.usePopover;
		this.matchWidth = (_config$matchWidth = config.matchWidth) !== null && _config$matchWidth !== void 0 ? _config$matchWidth : this.matchWidth;
	}
};
_CdkConnectedOverlay = CdkConnectedOverlay;
_defineProperty(CdkConnectedOverlay, "ɵfac", function CdkConnectedOverlay_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkConnectedOverlay)();
});
_defineProperty(CdkConnectedOverlay, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkConnectedOverlay,
	selectors: [
		[
			"",
			"cdk-connected-overlay",
			""
		],
		[
			"",
			"connected-overlay",
			""
		],
		[
			"",
			"cdkConnectedOverlay",
			""
		]
	],
	inputs: {
		origin: [
			0,
			"cdkConnectedOverlayOrigin",
			"origin"
		],
		positions: [
			0,
			"cdkConnectedOverlayPositions",
			"positions"
		],
		positionStrategy: [
			0,
			"cdkConnectedOverlayPositionStrategy",
			"positionStrategy"
		],
		offsetX: [
			0,
			"cdkConnectedOverlayOffsetX",
			"offsetX"
		],
		offsetY: [
			0,
			"cdkConnectedOverlayOffsetY",
			"offsetY"
		],
		width: [
			0,
			"cdkConnectedOverlayWidth",
			"width"
		],
		height: [
			0,
			"cdkConnectedOverlayHeight",
			"height"
		],
		minWidth: [
			0,
			"cdkConnectedOverlayMinWidth",
			"minWidth"
		],
		minHeight: [
			0,
			"cdkConnectedOverlayMinHeight",
			"minHeight"
		],
		backdropClass: [
			0,
			"cdkConnectedOverlayBackdropClass",
			"backdropClass"
		],
		panelClass: [
			0,
			"cdkConnectedOverlayPanelClass",
			"panelClass"
		],
		viewportMargin: [
			0,
			"cdkConnectedOverlayViewportMargin",
			"viewportMargin"
		],
		scrollStrategy: [
			0,
			"cdkConnectedOverlayScrollStrategy",
			"scrollStrategy"
		],
		open: [
			0,
			"cdkConnectedOverlayOpen",
			"open"
		],
		disableClose: [
			0,
			"cdkConnectedOverlayDisableClose",
			"disableClose"
		],
		transformOriginSelector: [
			0,
			"cdkConnectedOverlayTransformOriginOn",
			"transformOriginSelector"
		],
		hasBackdrop: [
			2,
			"cdkConnectedOverlayHasBackdrop",
			"hasBackdrop",
			booleanAttribute
		],
		lockPosition: [
			2,
			"cdkConnectedOverlayLockPosition",
			"lockPosition",
			booleanAttribute
		],
		flexibleDimensions: [
			2,
			"cdkConnectedOverlayFlexibleDimensions",
			"flexibleDimensions",
			booleanAttribute
		],
		growAfterOpen: [
			2,
			"cdkConnectedOverlayGrowAfterOpen",
			"growAfterOpen",
			booleanAttribute
		],
		push: [
			2,
			"cdkConnectedOverlayPush",
			"push",
			booleanAttribute
		],
		disposeOnNavigation: [
			2,
			"cdkConnectedOverlayDisposeOnNavigation",
			"disposeOnNavigation",
			(value) => {
				return value === "url-change" || value === "pop-state" ? value : booleanAttribute(value);
			}
		],
		usePopover: [
			0,
			"cdkConnectedOverlayUsePopover",
			"usePopover"
		],
		matchWidth: [
			2,
			"cdkConnectedOverlayMatchWidth",
			"matchWidth",
			booleanAttribute
		],
		_config: [
			0,
			"cdkConnectedOverlay",
			"_config"
		]
	},
	outputs: {
		backdropClick: "backdropClick",
		positionChange: "positionChange",
		attach: "attach",
		detach: "detach",
		overlayKeydown: "overlayKeydown",
		overlayOutsideClick: "overlayOutsideClick"
	},
	exportAs: ["cdkConnectedOverlay"],
	features: [ɵɵNgOnChangesFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkConnectedOverlay, [{
		type: Directive,
		args: [{
			selector: "[cdk-connected-overlay], [connected-overlay], [cdkConnectedOverlay]",
			exportAs: "cdkConnectedOverlay"
		}]
	}], () => [], {
		origin: [{
			type: Input,
			args: ["cdkConnectedOverlayOrigin"]
		}],
		positions: [{
			type: Input,
			args: ["cdkConnectedOverlayPositions"]
		}],
		positionStrategy: [{
			type: Input,
			args: ["cdkConnectedOverlayPositionStrategy"]
		}],
		offsetX: [{
			type: Input,
			args: ["cdkConnectedOverlayOffsetX"]
		}],
		offsetY: [{
			type: Input,
			args: ["cdkConnectedOverlayOffsetY"]
		}],
		width: [{
			type: Input,
			args: ["cdkConnectedOverlayWidth"]
		}],
		height: [{
			type: Input,
			args: ["cdkConnectedOverlayHeight"]
		}],
		minWidth: [{
			type: Input,
			args: ["cdkConnectedOverlayMinWidth"]
		}],
		minHeight: [{
			type: Input,
			args: ["cdkConnectedOverlayMinHeight"]
		}],
		backdropClass: [{
			type: Input,
			args: ["cdkConnectedOverlayBackdropClass"]
		}],
		panelClass: [{
			type: Input,
			args: ["cdkConnectedOverlayPanelClass"]
		}],
		viewportMargin: [{
			type: Input,
			args: ["cdkConnectedOverlayViewportMargin"]
		}],
		scrollStrategy: [{
			type: Input,
			args: ["cdkConnectedOverlayScrollStrategy"]
		}],
		open: [{
			type: Input,
			args: ["cdkConnectedOverlayOpen"]
		}],
		disableClose: [{
			type: Input,
			args: ["cdkConnectedOverlayDisableClose"]
		}],
		transformOriginSelector: [{
			type: Input,
			args: ["cdkConnectedOverlayTransformOriginOn"]
		}],
		hasBackdrop: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayHasBackdrop",
				transform: booleanAttribute
			}]
		}],
		lockPosition: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayLockPosition",
				transform: booleanAttribute
			}]
		}],
		flexibleDimensions: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayFlexibleDimensions",
				transform: booleanAttribute
			}]
		}],
		growAfterOpen: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayGrowAfterOpen",
				transform: booleanAttribute
			}]
		}],
		push: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayPush",
				transform: booleanAttribute
			}]
		}],
		disposeOnNavigation: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayDisposeOnNavigation",
				transform: (value) => value === "url-change" || value === "pop-state" ? value : booleanAttribute(value)
			}]
		}],
		usePopover: [{
			type: Input,
			args: [{ alias: "cdkConnectedOverlayUsePopover" }]
		}],
		matchWidth: [{
			type: Input,
			args: [{
				alias: "cdkConnectedOverlayMatchWidth",
				transform: booleanAttribute
			}]
		}],
		_config: [{
			type: Input,
			args: ["cdkConnectedOverlay"]
		}],
		backdropClick: [{ type: Output }],
		positionChange: [{ type: Output }],
		attach: [{ type: Output }],
		detach: [{ type: Output }],
		overlayKeydown: [{ type: Output }],
		overlayOutsideClick: [{ type: Output }]
	});
})();
var OverlayModule = class {};
_OverlayModule = OverlayModule;
_defineProperty(OverlayModule, "ɵfac", function OverlayModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _OverlayModule)();
});
_defineProperty(OverlayModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _OverlayModule,
	imports: [
		ScrollingModule,
		CdkConnectedOverlay,
		CdkOverlayOrigin
	],
	exports: [
		CdkConnectedOverlay,
		CdkOverlayOrigin,
		ScrollingModule
	]
}));
_defineProperty(OverlayModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({
	providers: [Overlay],
	imports: [ScrollingModule, ScrollingModule]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(OverlayModule, [{
		type: NgModule,
		args: [{
			imports: [
				ScrollingModule,
				CdkConnectedOverlay,
				CdkOverlayOrigin
			],
			exports: [
				CdkConnectedOverlay,
				CdkOverlayOrigin,
				ScrollingModule
			],
			providers: [Overlay]
		}]
	}], null, null);
})();
// node_modules/@angular/cdk/fesm2022/overlay.mjs
var _FullscreenOverlayContainer;
var FullscreenOverlayContainer = class extends OverlayContainer {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "_renderer", inject(RendererFactory2).createRenderer(null, null));
		_defineProperty(this, "_fullScreenEventName", void 0);
		_defineProperty(this, "_cleanupFullScreenListener", void 0);
	}
	ngOnDestroy() {
		var _this$_cleanupFullScr;
		super.ngOnDestroy();
		(_this$_cleanupFullScr = this._cleanupFullScreenListener) === null || _this$_cleanupFullScr === void 0 || _this$_cleanupFullScr.call(this);
	}
	_createContainer() {
		const eventName = this._getEventName();
		super._createContainer();
		this._adjustParentForFullscreenChange();
		if (eventName) {
			var _this$_cleanupFullScr2;
			(_this$_cleanupFullScr2 = this._cleanupFullScreenListener) === null || _this$_cleanupFullScr2 === void 0 || _this$_cleanupFullScr2.call(this);
			this._cleanupFullScreenListener = this._renderer.listen("document", eventName, () => {
				this._adjustParentForFullscreenChange();
			});
		}
	}
	_adjustParentForFullscreenChange() {
		if (this._containerElement) (this.getFullscreenElement() || this._document.body).appendChild(this._containerElement);
	}
	_getEventName() {
		if (!this._fullScreenEventName) {
			const _document = this._document;
			if (_document.fullscreenEnabled) this._fullScreenEventName = "fullscreenchange";
			else if (_document.webkitFullscreenEnabled) this._fullScreenEventName = "webkitfullscreenchange";
		}
		return this._fullScreenEventName;
	}
	getFullscreenElement() {
		const _document = this._document;
		return _document.fullscreenElement || _document.webkitFullscreenElement || null;
	}
};
_FullscreenOverlayContainer = FullscreenOverlayContainer;
_defineProperty(FullscreenOverlayContainer, "ɵfac", function FullscreenOverlayContainer_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _FullscreenOverlayContainer)();
});
_defineProperty(FullscreenOverlayContainer, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _FullscreenOverlayContainer,
	factory: _FullscreenOverlayContainer.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FullscreenOverlayContainer, [{ type: Service }], null, null);
})();
// node_modules/@angular/cdk/fesm2022/portal.mjs
var _CdkPortal;
var _CdkPortalOutlet;
var _PortalModule;
var CdkPortal = class extends TemplatePortal {
	constructor() {
		const templateRef = inject(TemplateRef);
		const viewContainerRef = inject(ViewContainerRef);
		super(templateRef, viewContainerRef);
	}
};
_CdkPortal = CdkPortal;
_defineProperty(CdkPortal, "ɵfac", function CdkPortal_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkPortal)();
});
_defineProperty(CdkPortal, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkPortal,
	selectors: [[
		"",
		"cdkPortal",
		""
	]],
	exportAs: ["cdkPortal"],
	features: [ɵɵInheritDefinitionFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkPortal, [{
		type: Directive,
		args: [{
			selector: "[cdkPortal]",
			exportAs: "cdkPortal"
		}]
	}], () => [], null);
})();
var CdkPortalOutlet = class extends BasePortalOutlet {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "_moduleRef", inject(NgModuleRef$1, { optional: true }));
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_viewContainerRef", inject(ViewContainerRef));
		_defineProperty(this, "_isInitialized", false);
		_defineProperty(this, "_attachedRef", null);
		_defineProperty(this, "attached", new EventEmitter());
		_defineProperty(this, "attachDomPortal", (portal) => {
			const element = portal.element;
			if (!element.parentNode && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error("DOM portal content must be attached to a parent node.");
			const anchorNode = this._document.createComment("dom-portal");
			portal.setAttachedHost(this);
			element.parentNode.insertBefore(anchorNode, element);
			this._insertContent(element);
			this._attachedPortal = portal;
			super.setDisposeFn(() => {
				var _anchorNode$parentNod;
				return (_anchorNode$parentNod = anchorNode.parentNode) === null || _anchorNode$parentNod === void 0 ? void 0 : _anchorNode$parentNod.replaceChild(element, anchorNode);
			});
		});
	}
	get portal() {
		return this._attachedPortal;
	}
	set portal(portal) {
		if (this.hasAttached() && !portal && !this._isInitialized) return;
		if (this.hasAttached()) super.detach();
		if (portal) super.attach(portal);
		this._attachedPortal = portal || null;
	}
	get attachedRef() {
		return this._attachedRef;
	}
	ngOnInit() {
		this._isInitialized = true;
	}
	ngOnDestroy() {
		super.dispose();
		this._attachedRef = this._attachedPortal = null;
	}
	attachComponentPortal(portal) {
		portal.setAttachedHost(this);
		const viewContainerRef = portal.viewContainerRef != null ? portal.viewContainerRef : this._viewContainerRef;
		const ref = viewContainerRef.createComponent(portal.component, {
			index: viewContainerRef.length,
			injector: portal.injector || viewContainerRef.injector,
			projectableNodes: portal.projectableNodes || void 0,
			ngModuleRef: this._moduleRef || void 0,
			bindings: portal.bindings || void 0,
			directives: portal.directives || void 0
		});
		if (viewContainerRef !== this._viewContainerRef) this._insertContent(ref.hostView.rootNodes[0]);
		super.setDisposeFn(() => ref.destroy());
		this._attachedPortal = portal;
		this._attachedRef = ref;
		this.attached.emit(ref);
		return ref;
	}
	attachTemplatePortal(portal) {
		portal.setAttachedHost(this);
		const viewRef = this._viewContainerRef.createEmbeddedView(portal.templateRef, portal.context, { injector: portal.injector });
		super.setDisposeFn(() => this._viewContainerRef.clear());
		this._attachedPortal = portal;
		this._attachedRef = viewRef;
		this.attached.emit(viewRef);
		return viewRef;
	}
	_insertContent(content) {
		const nativeElement = this._viewContainerRef.element.nativeElement;
		if (nativeElement.nodeType === nativeElement.ELEMENT_NODE) nativeElement.appendChild(content);
		else {
			var _nativeElement$parent;
			(_nativeElement$parent = nativeElement.parentNode) === null || _nativeElement$parent === void 0 || _nativeElement$parent.insertBefore(content, nativeElement);
		}
	}
};
_CdkPortalOutlet = CdkPortalOutlet;
_defineProperty(CdkPortalOutlet, "ɵfac", /*@__PURE__*/ (() => {
	let ɵCdkPortalOutlet_BaseFactory = void 0;
	return function CdkPortalOutlet_Factory(__ngFactoryType__) {
		return (ɵCdkPortalOutlet_BaseFactory || (ɵCdkPortalOutlet_BaseFactory = ɵɵgetInheritedFactory(_CdkPortalOutlet)))(__ngFactoryType__ || _CdkPortalOutlet);
	};
})());
_defineProperty(CdkPortalOutlet, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkPortalOutlet,
	selectors: [[
		"",
		"cdkPortalOutlet",
		""
	]],
	inputs: { portal: [
		0,
		"cdkPortalOutlet",
		"portal"
	] },
	outputs: { attached: "attached" },
	exportAs: ["cdkPortalOutlet"],
	features: [ɵɵInheritDefinitionFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkPortalOutlet, [{
		type: Directive,
		args: [{
			selector: "[cdkPortalOutlet]",
			exportAs: "cdkPortalOutlet"
		}]
	}], null, {
		portal: [{
			type: Input,
			args: ["cdkPortalOutlet"]
		}],
		attached: [{ type: Output }]
	});
})();
var PortalModule = class {};
_PortalModule = PortalModule;
_defineProperty(PortalModule, "ɵfac", function PortalModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _PortalModule)();
});
_defineProperty(PortalModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _PortalModule,
	imports: [CdkPortal, CdkPortalOutlet],
	exports: [CdkPortal, CdkPortalOutlet]
}));
_defineProperty(PortalModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(PortalModule, [{
		type: NgModule,
		args: [{
			imports: [CdkPortal, CdkPortalOutlet],
			exports: [CdkPortal, CdkPortalOutlet]
		}]
	}], null, null);
})();
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-overlay.mjs
var _NzConnectedOverlayDirective;
var _NzOverlayModule;
var POSITION_MAP = {
	top: new ConnectionPositionPair({
		originX: "center",
		originY: "top"
	}, {
		overlayX: "center",
		overlayY: "bottom"
	}),
	topCenter: new ConnectionPositionPair({
		originX: "center",
		originY: "top"
	}, {
		overlayX: "center",
		overlayY: "bottom"
	}),
	topLeft: new ConnectionPositionPair({
		originX: "start",
		originY: "top"
	}, {
		overlayX: "start",
		overlayY: "bottom"
	}),
	topRight: new ConnectionPositionPair({
		originX: "end",
		originY: "top"
	}, {
		overlayX: "end",
		overlayY: "bottom"
	}),
	right: new ConnectionPositionPair({
		originX: "end",
		originY: "center"
	}, {
		overlayX: "start",
		overlayY: "center"
	}),
	rightTop: new ConnectionPositionPair({
		originX: "end",
		originY: "top"
	}, {
		overlayX: "start",
		overlayY: "top"
	}),
	rightBottom: new ConnectionPositionPair({
		originX: "end",
		originY: "bottom"
	}, {
		overlayX: "start",
		overlayY: "bottom"
	}),
	bottom: new ConnectionPositionPair({
		originX: "center",
		originY: "bottom"
	}, {
		overlayX: "center",
		overlayY: "top"
	}),
	bottomCenter: new ConnectionPositionPair({
		originX: "center",
		originY: "bottom"
	}, {
		overlayX: "center",
		overlayY: "top"
	}),
	bottomLeft: new ConnectionPositionPair({
		originX: "start",
		originY: "bottom"
	}, {
		overlayX: "start",
		overlayY: "top"
	}),
	bottomRight: new ConnectionPositionPair({
		originX: "end",
		originY: "bottom"
	}, {
		overlayX: "end",
		overlayY: "top"
	}),
	left: new ConnectionPositionPair({
		originX: "start",
		originY: "center"
	}, {
		overlayX: "end",
		overlayY: "center"
	}),
	leftTop: new ConnectionPositionPair({
		originX: "start",
		originY: "top"
	}, {
		overlayX: "end",
		overlayY: "top"
	}),
	leftBottom: new ConnectionPositionPair({
		originX: "start",
		originY: "bottom"
	}, {
		overlayX: "end",
		overlayY: "bottom"
	})
};
var positionOffsetMapFactory = (offset = 12) => ({
	top: [0, -offset],
	topCenter: [0, -offset],
	topLeft: [0, -offset],
	topRight: [0, -offset],
	right: [offset, 0],
	rightTop: [offset, 0],
	rightBottom: [offset, 0],
	bottom: [0, offset],
	bottomCenter: [0, offset],
	bottomLeft: [0, offset],
	bottomRight: [0, offset],
	left: [-offset, 0],
	leftTop: [-offset, 0],
	leftBottom: [-offset, 0]
});
var TOOLTIP_OFFSET_MAP = positionOffsetMapFactory();
setConnectedPositionOffset(POSITION_MAP.top, TOOLTIP_OFFSET_MAP.top), setConnectedPositionOffset(POSITION_MAP.right, TOOLTIP_OFFSET_MAP.right), setConnectedPositionOffset(POSITION_MAP.bottom, TOOLTIP_OFFSET_MAP.bottom), setConnectedPositionOffset(POSITION_MAP.left, TOOLTIP_OFFSET_MAP.left);
POSITION_MAP.bottomLeft, POSITION_MAP.bottomRight, POSITION_MAP.topLeft, POSITION_MAP.topRight;
new ConnectionPositionPair({
	originX: "start",
	originY: "bottom"
}, {
	overlayX: "start",
	overlayY: "bottom"
}), new ConnectionPositionPair({
	originX: "start",
	originY: "bottom"
}, {
	overlayX: "end",
	overlayY: "bottom"
});
POSITION_MAP.bottomLeft, new ConnectionPositionPair({
	originX: "start",
	originY: "bottom"
}, {
	overlayX: "end",
	overlayY: "top"
});
function getPlacementName(position) {
	for (const placement in POSITION_MAP) if (position.connectionPair.originX === POSITION_MAP[placement].originX && position.connectionPair.originY === POSITION_MAP[placement].originY && position.connectionPair.overlayX === POSITION_MAP[placement].overlayX && position.connectionPair.overlayY === POSITION_MAP[placement].overlayY) return placement;
}
var DATE_PICKER_POSITION_MAP = {
	bottomLeft: new ConnectionPositionPair({
		originX: "start",
		originY: "bottom"
	}, {
		overlayX: "start",
		overlayY: "top"
	}, void 0, 2),
	topLeft: new ConnectionPositionPair({
		originX: "start",
		originY: "top"
	}, {
		overlayX: "start",
		overlayY: "bottom"
	}, void 0, -2),
	bottomRight: new ConnectionPositionPair({
		originX: "end",
		originY: "bottom"
	}, {
		overlayX: "end",
		overlayY: "top"
	}, void 0, 2),
	topRight: new ConnectionPositionPair({
		originX: "end",
		originY: "top"
	}, {
		overlayX: "end",
		overlayY: "bottom"
	}, void 0, -2)
};
DATE_PICKER_POSITION_MAP.bottomLeft, DATE_PICKER_POSITION_MAP.topLeft, DATE_PICKER_POSITION_MAP.bottomRight, DATE_PICKER_POSITION_MAP.topRight;
function normalizeConnectedPositionOffset(offset) {
	return Array.isArray(offset) ? offset : [offset, offset];
}
function setConnectedPositionOffset(position, offset) {
	const [offsetX, offsetY] = normalizeConnectedPositionOffset(offset);
	return _objectSpread2(_objectSpread2({}, position), {}, {
		offsetX,
		offsetY
	});
}
var NzConnectedOverlayDirective = (_NzConnectedOverlayDirective = class NzConnectedOverlayDirective {
	constructor() {
		_defineProperty(this, "cdkConnectedOverlay", inject(CdkConnectedOverlay));
		_defineProperty(this, "nzArrowPointAtCenter", false);
		this.cdkConnectedOverlay.backdropClass = "nz-overlay-transparent-backdrop";
		this.cdkConnectedOverlay.positionChange.pipe(takeUntilDestroyed()).subscribe((position) => {
			if (this.nzArrowPointAtCenter) this.updateArrowPosition(position);
		});
	}
	updateArrowPosition(position) {
		const originRect = this.getOriginRect();
		const placement = getPlacementName(position);
		let offsetX = 0;
		let offsetY = 0;
		if (placement === "topLeft" || placement === "bottomLeft") offsetX = originRect.width / 2 - 14;
		else if (placement === "topRight" || placement === "bottomRight") offsetX = -(originRect.width / 2 - 14);
		else if (placement === "leftTop" || placement === "rightTop") offsetY = originRect.height / 2 - 10;
		else if (placement === "leftBottom" || placement === "rightBottom") offsetY = -(originRect.height / 2 - 10);
		if (this.cdkConnectedOverlay.offsetX !== offsetX || this.cdkConnectedOverlay.offsetY !== offsetY) {
			this.cdkConnectedOverlay.offsetY = offsetY;
			this.cdkConnectedOverlay.offsetX = offsetX;
			this.cdkConnectedOverlay.overlayRef.updatePosition();
		}
	}
	getFlexibleConnectedPositionStrategyOrigin() {
		if (this.cdkConnectedOverlay.origin instanceof CdkOverlayOrigin) return this.cdkConnectedOverlay.origin.elementRef;
		else return this.cdkConnectedOverlay.origin;
	}
	getOriginRect() {
		const origin = this.getFlexibleConnectedPositionStrategyOrigin();
		if (origin instanceof ElementRef) return origin.nativeElement.getBoundingClientRect();
		if (origin instanceof Element) return origin.getBoundingClientRect();
		const width = origin.width || 0;
		const height = origin.height || 0;
		return {
			top: origin.y,
			bottom: origin.y + height,
			left: origin.x,
			right: origin.x + width,
			height,
			width
		};
	}
}, _defineProperty(_NzConnectedOverlayDirective, "ɵfac", function NzConnectedOverlayDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzConnectedOverlayDirective)();
}), _defineProperty(_NzConnectedOverlayDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzConnectedOverlayDirective,
	selectors: [[
		"",
		"cdkConnectedOverlay",
		"",
		"nzConnectedOverlay",
		""
	]],
	inputs: { nzArrowPointAtCenter: [
		2,
		"nzArrowPointAtCenter",
		"nzArrowPointAtCenter",
		booleanAttribute
	] },
	exportAs: ["nzConnectedOverlay"]
})), _NzConnectedOverlayDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzConnectedOverlayDirective, [{
		type: Directive,
		args: [{
			selector: "[cdkConnectedOverlay][nzConnectedOverlay]",
			exportAs: "nzConnectedOverlay"
		}]
	}], () => [], { nzArrowPointAtCenter: [{
		type: Input,
		args: [{ transform: booleanAttribute }]
	}] });
})();
var NzOverlayModule = (_NzOverlayModule = class NzOverlayModule {}, _defineProperty(_NzOverlayModule, "ɵfac", function NzOverlayModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzOverlayModule)();
}), _defineProperty(_NzOverlayModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzOverlayModule,
	imports: [NzConnectedOverlayDirective],
	exports: [NzConnectedOverlayDirective]
})), _defineProperty(_NzOverlayModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzOverlayModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzOverlayModule, [{
		type: NgModule,
		args: [{
			imports: [NzConnectedOverlayDirective],
			exports: [NzConnectedOverlayDirective]
		}]
	}], null, null);
})();
function overlayZIndexSetter(overlayRef, zIndex) {
	overlayRef["_host"].style.zIndex = zIndex === void 0 ? "" : `${zIndex}`;
}
-(Math.pow(10, 8) * 24 * 60 * 60 * 1e3);
/**
* @constant
* @name millisecondsInWeek
* @summary Milliseconds in 1 week.
*/
var millisecondsInWeek = 6048e5;
/**
* @constant
* @name millisecondsInDay
* @summary Milliseconds in 1 day.
*/
var millisecondsInDay = 864e5;
/**
* @constant
* @name millisecondsInMinute
* @summary Milliseconds in 1 minute
*/
var millisecondsInMinute = 6e4;
/**
* @constant
* @name millisecondsInHour
* @summary Milliseconds in 1 hour
*/
var millisecondsInHour = 36e5;
/**
* @constant
* @name millisecondsInSecond
* @summary Milliseconds in 1 second
*/
var millisecondsInSecond = 1e3;
/**
* @constant
* @name constructFromSymbol
* @summary Symbol enabling Date extensions to inherit properties from the reference date.
*
* The symbol is used to enable the `constructFrom` function to construct a date
* using a reference date and a value. It allows to transfer extra properties
* from the reference date to the new date. It's useful for extensions like
* [`TZDate`](https://github.com/date-fns/tz) that accept a time zone as
* a constructor argument.
*/
var constructFromSymbol = Symbol.for("constructDateFrom");
// node_modules/date-fns/constructFrom.js
/**
* @name constructFrom
* @category Generic Helpers
* @summary Constructs a date using the reference date and the value
*
* @description
* The function constructs a new date using the constructor from the reference
* date and the given value. It helps to build generic functions that accept
* date extensions.
*
* It defaults to `Date` if the passed reference date is a number or a string.
*
* Starting from v3.7.0, it allows to construct a date using `[Symbol.for("constructDateFrom")]`
* enabling to transfer extra properties from the reference date to the new date.
* It's useful for extensions like [`TZDate`](https://github.com/date-fns/tz)
* that accept a time zone as a constructor argument.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
*
* @param date - The reference date to take constructor from
* @param value - The value to create the date
*
* @returns Date initialized using the given date and value
*
* @example
* import { constructFrom } from "./constructFrom/date-fns";
*
* // A function that clones a date preserving the original type
* function cloneDate<DateType extends Date>(date: DateType): DateType {
*   return constructFrom(
*     date, // Use constructor from the given date
*     date.getTime() // Use the date value to create a new date
*   );
* }
*/
function constructFrom(date, value) {
	if (typeof date === "function") return date(value);
	if (date && typeof date === "object" && constructFromSymbol in date) return date[constructFromSymbol](value);
	if (date instanceof Date) return new date.constructor(value);
	return new Date(value);
}
// node_modules/date-fns/toDate.js
/**
* @name toDate
* @category Common Helpers
* @summary Convert the given argument to an instance of Date.
*
* @description
* Convert the given argument to an instance of Date.
*
* If the argument is an instance of Date, the function returns its clone.
*
* If the argument is a number, it is treated as a timestamp.
*
* If the argument is none of the above, the function returns Invalid Date.
*
* Starting from v3.7.0, it clones a date using `[Symbol.for("constructDateFrom")]`
* enabling to transfer extra properties from the reference date to the new date.
* It's useful for extensions like [`TZDate`](https://github.com/date-fns/tz)
* that accept a time zone as a constructor argument.
*
* **Note**: *all* Date arguments passed to any *date-fns* function is processed by `toDate`.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param argument - The value to convert
*
* @returns The parsed date in the local time zone
*
* @example
* // Clone the date:
* const result = toDate(new Date(2014, 1, 11, 11, 30, 30))
* //=> Tue Feb 11 2014 11:30:30
*
* @example
* // Convert the timestamp to date:
* const result = toDate(1392098430000)
* //=> Tue Feb 11 2014 11:30:30
*/
function toDate(argument, context) {
	return constructFrom(context || argument, argument);
}
// node_modules/date-fns/addDays.js
/**
* The {@link addDays} function options.
*/
/**
* @name addDays
* @category Day Helpers
* @summary Add the specified number of days to the given date.
*
* @description
* Add the specified number of days to the given date.
*
* **You don't need date-fns\***:
*
* Temporal has a built-in `add` method on all its classes:
*
* - [`Temporal.Instant.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/add)
* - [`Temporal.PlainDate.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/add)
* - [`Temporal.PlainDateTime.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/add)
* - [`Temporal.PlainTime.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/add)
* - [`Temporal.PlainYearMonth.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/add)
* - [`Temporal.ZonedDateTime.prototype.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/add)
*
* \* **Not really**, see: https://date-fns.org/you-dont-need-date-fns
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param amount - The amount of days to be added.
* @param options - An object with options
*
* @returns The new date with the days added
*
* @example
* // Add 10 days to 1 September 2014:
* const result = addDays(new Date(2014, 8, 1), 10)
* //=> Thu Sep 11 2014 00:00:00
*
* @example
* // Using Temporal:
* // Add 10 days to 1 September 2014:
* Temporal.PlainDate.from("2014-09-01").add({ days: 10 }).toString();
* //=> "2014-09-11"
*/
function addDays(date, amount, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	if (isNaN(amount)) return constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, NaN);
	if (!amount) return _date;
	_date.setDate(_date.getDate() + amount);
	return _date;
}
// node_modules/date-fns/addMonths.js
/**
* The {@link addMonths} function options.
*/
/**
* @name addMonths
* @category Month Helpers
* @summary Add the specified number of months to the given date.
*
* @description
* Add the specified number of months to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param amount - The amount of months to be added.
* @param options - The options object
*
* @returns The new date with the months added
*
* @example
* // Add 5 months to 1 September 2014:
* const result = addMonths(new Date(2014, 8, 1), 5)
* //=> Sun Feb 01 2015 00:00:00
*
* // Add one month to 30 January 2023:
* const result = addMonths(new Date(2023, 0, 30), 1)
* //=> Tue Feb 28 2023 00:00:00
*/
function addMonths(date, amount, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	if (isNaN(amount)) return constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, NaN);
	if (!amount) return _date;
	const dayOfMonth = _date.getDate();
	const endOfDesiredMonth = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, _date.getTime());
	endOfDesiredMonth.setMonth(_date.getMonth() + amount + 1, 0);
	if (dayOfMonth >= endOfDesiredMonth.getDate()) return endOfDesiredMonth;
	else {
		_date.setFullYear(endOfDesiredMonth.getFullYear(), endOfDesiredMonth.getMonth(), dayOfMonth);
		return _date;
	}
}
// node_modules/date-fns/addMilliseconds.js
/**
* The {@link addMilliseconds} function options.
*/
/**
* @name addMilliseconds
* @category Millisecond Helpers
* @summary Add the specified number of milliseconds to the given date.
*
* @description
* Add the specified number of milliseconds to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param amount - The amount of milliseconds to be added.
* @param options - The options object
*
* @returns The new date with the milliseconds added
*
* @example
* // Add 750 milliseconds to 10 July 2014 12:45:30.000:
* const result = addMilliseconds(new Date(2014, 6, 10, 12, 45, 30, 0), 750)
* //=> Thu Jul 10 2014 12:45:30.750
*/
function addMilliseconds(date, amount, options) {
	return constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, +toDate(date) + amount);
}
// node_modules/date-fns/_lib/defaultOptions.js
var defaultOptions = {};
function getDefaultOptions$1() {
	return defaultOptions;
}
// node_modules/date-fns/startOfWeek.js
/**
* The {@link startOfWeek} function options.
*/
/**
* @name startOfWeek
* @category Week Helpers
* @summary Return the start of a week for the given date.
*
* @description
* Return the start of a week for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of a week
*
* @example
* // The start of a week for 2 September 2014 11:55:00:
* const result = startOfWeek(new Date(2014, 8, 2, 11, 55, 0))
* //=> Sun Aug 31 2014 00:00:00
*
* @example
* // If the week starts on Monday, the start of the week for 2 September 2014 11:55:00:
* const result = startOfWeek(new Date(2014, 8, 2, 11, 55, 0), { weekStartsOn: 1 })
* //=> Mon Sep 01 2014 00:00:00
*/
function startOfWeek(date, options) {
	var _ref, _ref2, _ref3, _options$weekStartsOn, _options$locale, _defaultOptions$local;
	const defaultOptions = getDefaultOptions$1();
	const weekStartsOn = (_ref = (_ref2 = (_ref3 = (_options$weekStartsOn = options === null || options === void 0 ? void 0 : options.weekStartsOn) !== null && _options$weekStartsOn !== void 0 ? _options$weekStartsOn : options === null || options === void 0 || (_options$locale = options.locale) === null || _options$locale === void 0 || (_options$locale = _options$locale.options) === null || _options$locale === void 0 ? void 0 : _options$locale.weekStartsOn) !== null && _ref3 !== void 0 ? _ref3 : defaultOptions.weekStartsOn) !== null && _ref2 !== void 0 ? _ref2 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.weekStartsOn) !== null && _ref !== void 0 ? _ref : 0;
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const day = _date.getDay();
	const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
	_date.setDate(_date.getDate() - diff);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/date-fns/startOfISOWeek.js
/**
* The {@link startOfISOWeek} function options.
*/
/**
* @name startOfISOWeek
* @category ISO Week Helpers
* @summary Return the start of an ISO week for the given date.
*
* @description
* Return the start of an ISO week for the given date.
* The result will be in the local timezone.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of an ISO week
*
* @example
* // The start of an ISO week for 2 September 2014 11:55:00:
* const result = startOfISOWeek(new Date(2014, 8, 2, 11, 55, 0))
* //=> Mon Sep 01 2014 00:00:00
*/
function startOfISOWeek(date, options) {
	return startOfWeek(date, _objectSpread2(_objectSpread2({}, options), {}, { weekStartsOn: 1 }));
}
// node_modules/date-fns/getISOWeekYear.js
/**
* The {@link getISOWeekYear} function options.
*/
/**
* @name getISOWeekYear
* @category ISO Week-Numbering Year Helpers
* @summary Get the ISO week-numbering year of the given date.
*
* @description
* Get the ISO week-numbering year of the given date,
* which always starts 3 days before the year's first Thursday.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @param date - The given date
*
* @returns The ISO week-numbering year
*
* @example
* // Which ISO-week numbering year is 2 January 2005?
* const result = getISOWeekYear(new Date(2005, 0, 2))
* //=> 2004
*/
function getISOWeekYear(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const year = _date.getFullYear();
	const fourthOfJanuaryOfNextYear = constructFrom(_date, 0);
	fourthOfJanuaryOfNextYear.setFullYear(year + 1, 0, 4);
	fourthOfJanuaryOfNextYear.setHours(0, 0, 0, 0);
	const startOfNextYear = startOfISOWeek(fourthOfJanuaryOfNextYear);
	const fourthOfJanuaryOfThisYear = constructFrom(_date, 0);
	fourthOfJanuaryOfThisYear.setFullYear(year, 0, 4);
	fourthOfJanuaryOfThisYear.setHours(0, 0, 0, 0);
	const startOfThisYear = startOfISOWeek(fourthOfJanuaryOfThisYear);
	if (_date.getTime() >= startOfNextYear.getTime()) return year + 1;
	else if (_date.getTime() >= startOfThisYear.getTime()) return year;
	else return year - 1;
}
// node_modules/date-fns/_lib/getTimezoneOffsetInMilliseconds.js
/**
* Google Chrome as of 67.0.3396.87 introduced timezones with offset that includes seconds.
* They usually appear for dates that denote time before the timezones were introduced
* (e.g. for 'Europe/Prague' timezone the offset is GMT+00:57:44 before 1 October 1891
* and GMT+01:00:00 after that date)
*
* Date#getTimezoneOffset returns the offset in minutes and would return 57 for the example above,
* which would lead to incorrect calculations.
*
* This function returns the timezone offset in milliseconds that takes seconds in account.
*/
function getTimezoneOffsetInMilliseconds(date) {
	const _date = toDate(date);
	const utcDate = new Date(Date.UTC(_date.getFullYear(), _date.getMonth(), _date.getDate(), _date.getHours(), _date.getMinutes(), _date.getSeconds(), _date.getMilliseconds()));
	utcDate.setUTCFullYear(_date.getFullYear());
	return +date - +utcDate;
}
// node_modules/date-fns/_lib/normalizeDates.js
function normalizeDates(context, ...dates) {
	const normalize = constructFrom.bind(null, context || dates.find((date) => typeof date === "object"));
	return dates.map(normalize);
}
// node_modules/date-fns/startOfDay.js
/**
* The {@link startOfDay} function options.
*/
/**
* @name startOfDay
* @category Day Helpers
* @summary Return the start of a day for the given date.
*
* @description
* Return the start of a day for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - The options
*
* @returns The start of a day
*
* @example
* // The start of a day for 2 September 2014 11:55:00:
* const result = startOfDay(new Date(2014, 8, 2, 11, 55, 0))
* //=> Tue Sep 02 2014 00:00:00
*/
function startOfDay(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/date-fns/differenceInCalendarDays.js
/**
* The {@link differenceInCalendarDays} function options.
*/
/**
* @name differenceInCalendarDays
* @category Day Helpers
* @summary Get the number of calendar days between the given dates.
*
* @description
* Get the number of calendar days between the given dates. This means that the times are removed
* from the dates and then the difference in days is calculated.
*
* @param laterDate - The later date
* @param earlierDate - The earlier date
* @param options - The options object
*
* @returns The number of calendar days
*
* @example
* // How many calendar days are between
* // 2 July 2011 23:00:00 and 2 July 2012 00:00:00?
* const result = differenceInCalendarDays(
*   new Date(2012, 6, 2, 0, 0),
*   new Date(2011, 6, 2, 23, 0)
* )
* //=> 366
* // How many calendar days are between
* // 2 July 2011 23:59:00 and 3 July 2011 00:01:00?
* const result = differenceInCalendarDays(
*   new Date(2011, 6, 3, 0, 1),
*   new Date(2011, 6, 2, 23, 59)
* )
* //=> 1
*/
function differenceInCalendarDays(laterDate, earlierDate, options) {
	const [laterDate_, earlierDate_] = normalizeDates(options === null || options === void 0 ? void 0 : options.in, laterDate, earlierDate);
	const laterStartOfDay = startOfDay(laterDate_);
	const earlierStartOfDay = startOfDay(earlierDate_);
	const laterTimestamp = +laterStartOfDay - getTimezoneOffsetInMilliseconds(laterStartOfDay);
	const earlierTimestamp = +earlierStartOfDay - getTimezoneOffsetInMilliseconds(earlierStartOfDay);
	return Math.round((laterTimestamp - earlierTimestamp) / millisecondsInDay);
}
// node_modules/date-fns/startOfISOWeekYear.js
/**
* The {@link startOfISOWeekYear} function options.
*/
/**
* @name startOfISOWeekYear
* @category ISO Week-Numbering Year Helpers
* @summary Return the start of an ISO week-numbering year for the given date.
*
* @description
* Return the start of an ISO week-numbering year,
* which always starts 3 days before the year's first Thursday.
* The result will be in the local timezone.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of an ISO week-numbering year
*
* @example
* // The start of an ISO week-numbering year for 2 July 2005:
* const result = startOfISOWeekYear(new Date(2005, 6, 2))
* //=> Mon Jan 03 2005 00:00:00
*/
function startOfISOWeekYear(date, options) {
	const year = getISOWeekYear(date, options);
	const fourthOfJanuary = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, 0);
	fourthOfJanuary.setFullYear(year, 0, 4);
	fourthOfJanuary.setHours(0, 0, 0, 0);
	return startOfISOWeek(fourthOfJanuary);
}
// node_modules/date-fns/addSeconds.js
/**
* The {@link addSeconds} function options.
*/
/**
* @name addSeconds
* @category Second Helpers
* @summary Add the specified number of seconds to the given date.
*
* @description
* Add the specified number of seconds to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param amount - The amount of seconds to be added.
* @param options - An object with options
*
* @returns The new date with the seconds added
*
* @example
* // Add 30 seconds to 10 July 2014 12:45:00:
* const result = addSeconds(new Date(2014, 6, 10, 12, 45, 0), 30)
* //=> Thu Jul 10 2014 12:45:30
*/
function addSeconds(date, amount, options) {
	return addMilliseconds(date, amount * 1e3, options);
}
// node_modules/date-fns/addYears.js
/**
* The {@link addYears} function options.
*/
/**
* @name addYears
* @category Year Helpers
* @summary Add the specified number of years to the given date.
*
* @description
* Add the specified number of years to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type.
*
* @param date - The date to be changed
* @param amount - The amount of years to be added.
* @param options - The options
*
* @returns The new date with the years added
*
* @example
* // Add 5 years to 1 September 2014:
* const result = addYears(new Date(2014, 8, 1), 5)
* //=> Sun Sep 01 2019 00:00:00
*/
function addYears(date, amount, options) {
	return addMonths(date, amount * 12, options);
}
// node_modules/date-fns/constructNow.js
/**
* @name constructNow
* @category Generic Helpers
* @summary Constructs a new current date using the passed value constructor.
* @pure false
*
* @description
* The function constructs a new current date using the constructor from
* the reference date. It helps to build generic functions that accept date
* extensions and use the current date.
*
* It defaults to `Date` if the passed reference date is a number or a string.
*
* @param date - The reference date to take constructor from
*
* @returns Current date initialized using the given date constructor
*
* @example
* import { constructNow, isSameDay } from 'date-fns'
*
* function isToday<DateType extends Date>(
*   date: DateArg<DateType>,
* ): boolean {
*   // If we were to use `new Date()` directly, the function would  behave
*   // differently in different timezones and return false for the same date.
*   return isSameDay(date, constructNow(date));
* }
*/
function constructNow(date) {
	return constructFrom(date, Date.now());
}
// node_modules/date-fns/isSameDay.js
/**
* The {@link isSameDay} function options.
*/
/**
* @name isSameDay
* @category Day Helpers
* @summary Are the given dates in the same day (and year and month)?
*
* @description
* Are the given dates in the same day (and year and month)?
*
* @param laterDate - The first date to check
* @param earlierDate - The second date to check
* @param options - An object with options
*
* @returns The dates are in the same day (and year and month)
*
* @example
* // Are 4 September 06:00:00 and 4 September 18:00:00 in the same day?
* const result = isSameDay(new Date(2014, 8, 4, 6, 0), new Date(2014, 8, 4, 18, 0))
* //=> true
*
* @example
* // Are 4 September and 4 October in the same day?
* const result = isSameDay(new Date(2014, 8, 4), new Date(2014, 9, 4))
* //=> false
*
* @example
* // Are 4 September, 2014 and 4 September, 2015 in the same day?
* const result = isSameDay(new Date(2014, 8, 4), new Date(2015, 8, 4))
* //=> false
*/
function isSameDay(laterDate, earlierDate, options) {
	const [dateLeft_, dateRight_] = normalizeDates(options === null || options === void 0 ? void 0 : options.in, laterDate, earlierDate);
	return +startOfDay(dateLeft_) === +startOfDay(dateRight_);
}
// node_modules/date-fns/isDate.js
/**
* @name isDate
* @category Common Helpers
* @summary Is the given value a date?
*
* @description
* Returns true if the given value is an instance of Date. The function works for dates transferred across iframes.
*
* @param value - The value to check
*
* @returns True if the given value is a date
*
* @example
* // For a valid date:
* const result = isDate(new Date())
* //=> true
*
* @example
* // For an invalid date:
* const result = isDate(new Date(NaN))
* //=> true
*
* @example
* // For some value:
* const result = isDate('2014-02-31')
* //=> false
*
* @example
* // For an object:
* const result = isDate({})
* //=> false
*/
function isDate(value) {
	return value instanceof Date || typeof value === "object" && Object.prototype.toString.call(value) === "[object Date]";
}
// node_modules/date-fns/isValid.js
/**
* @name isValid
* @category Common Helpers
* @summary Is the given date valid?
*
* @description
* Returns false if argument is Invalid Date and true otherwise.
* Argument is converted to Date using `toDate`. See [toDate](https://date-fns.org/docs/toDate)
* Invalid Date is a Date, whose time value is NaN.
*
* Time value of Date: http://es5.github.io/#x15.9.1.1
*
* @param date - The date to check
*
* @returns The date is valid
*
* @example
* // For the valid date:
* const result = isValid(new Date(2014, 1, 31))
* //=> true
*
* @example
* // For the value, convertible into a date:
* const result = isValid(1393804800000)
* //=> true
*
* @example
* // For the invalid date:
* const result = isValid(new Date(''))
* //=> false
*/
function isValid(date) {
	return !(!isDate(date) && typeof date !== "number" || isNaN(+toDate(date)));
}
// node_modules/date-fns/getQuarter.js
/**
* The {@link getQuarter} function options.
*/
/**
* @name getQuarter
* @category Quarter Helpers
* @summary Get the year quarter of the given date.
*
* @description
* Get the year quarter of the given date.
*
* @param date - The given date
* @param options - An object with options
*
* @returns The quarter
*
* @example
* // Which quarter is 2 July 2014?
* const result = getQuarter(new Date(2014, 6, 2));
* //=> 3
*/
function getQuarter(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	return Math.trunc(_date.getMonth() / 3) + 1;
}
// node_modules/date-fns/endOfDay.js
/**
* The {@link endOfDay} function options.
*/
/**
* @name endOfDay
* @category Day Helpers
* @summary Return the end of a day for the given date.
*
* @description
* Return the end of a day for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The end of a day
*
* @example
* // The end of a day for 2 September 2014 11:55:00:
* const result = endOfDay(new Date(2014, 8, 2, 11, 55, 0))
* //=> Tue Sep 02 2014 23:59:59.999
*/
function endOfDay(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	_date.setHours(23, 59, 59, 999);
	return _date;
}
// node_modules/date-fns/endOfMonth.js
/**
* The {@link endOfMonth} function options.
*/
/**
* @name endOfMonth
* @category Month Helpers
* @summary Return the end of a month for the given date.
*
* @description
* Return the end of a month for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The end of a month
*
* @example
* // The end of a month for 2 September 2014 11:55:00:
* const result = endOfMonth(new Date(2014, 8, 2, 11, 55, 0))
* //=> Tue Sep 30 2014 23:59:59.999
*/
function endOfMonth(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const month = _date.getMonth();
	_date.setFullYear(_date.getFullYear(), month + 1, 0);
	_date.setHours(23, 59, 59, 999);
	return _date;
}
// node_modules/date-fns/isLastDayOfMonth.js
/**
* @name isLastDayOfMonth
* @category Month Helpers
* @summary Is the given date the last day of a month?
*
* @description
* Is the given date the last day of a month?
*
* @param date - The date to check
* @param options - An object with options
*
* @returns The date is the last day of a month
*
* @example
* // Is 28 February 2014 the last day of a month?
* const result = isLastDayOfMonth(new Date(2014, 1, 28))
* //=> true
*/
function isLastDayOfMonth(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	return +endOfDay(_date, options) === +endOfMonth(_date, options);
}
// node_modules/date-fns/startOfQuarter.js
/**
* The {@link startOfQuarter} function options.
*/
/**
* @name startOfQuarter
* @category Quarter Helpers
* @summary Return the start of a year quarter for the given date.
*
* @description
* Return the start of a year quarter for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - The options
*
* @returns The start of a quarter
*
* @example
* // The start of a quarter for 2 September 2014 11:55:00:
* const result = startOfQuarter(new Date(2014, 8, 2, 11, 55, 0))
* //=> Tue Jul 01 2014 00:00:00
*/
function startOfQuarter(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const currentMonth = _date.getMonth();
	const month = currentMonth - currentMonth % 3;
	_date.setMonth(month, 1);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/date-fns/startOfMonth.js
/**
* The {@link startOfMonth} function options.
*/
/**
* @name startOfMonth
* @category Month Helpers
* @summary Return the start of a month for the given date.
*
* @description
* Return the start of a month for the given date. The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments.
* Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed,
* or inferred from the arguments.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of a month
*
* @example
* // The start of a month for 2 September 2014 11:55:00:
* const result = startOfMonth(new Date(2014, 8, 2, 11, 55, 0))
* //=> Mon Sep 01 2014 00:00:00
*/
function startOfMonth(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	_date.setDate(1);
	_date.setHours(0, 0, 0, 0);
	return _date;
}
// node_modules/date-fns/startOfYear.js
/**
* The {@link startOfYear} function options.
*/
/**
* @name startOfYear
* @category Year Helpers
* @summary Return the start of a year for the given date.
*
* @description
* Return the start of a year for the given date.
* The result will be in the local timezone.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The original date
* @param options - The options
*
* @returns The start of a year
*
* @example
* // The start of a year for 2 September 2014 11:55:00:
* const result = startOfYear(new Date(2014, 8, 2, 11, 55, 00))
* //=> Wed Jan 01 2014 00:00:00
*/
function startOfYear(date, options) {
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	date_.setFullYear(date_.getFullYear(), 0, 1);
	date_.setHours(0, 0, 0, 0);
	return date_;
}
// node_modules/date-fns/locale/en-US/_lib/formatDistance.js
var formatDistanceLocale = {
	lessThanXSeconds: {
		one: "less than a second",
		other: "less than {{count}} seconds"
	},
	xSeconds: {
		one: "1 second",
		other: "{{count}} seconds"
	},
	halfAMinute: "half a minute",
	lessThanXMinutes: {
		one: "less than a minute",
		other: "less than {{count}} minutes"
	},
	xMinutes: {
		one: "1 minute",
		other: "{{count}} minutes"
	},
	aboutXHours: {
		one: "about 1 hour",
		other: "about {{count}} hours"
	},
	xHours: {
		one: "1 hour",
		other: "{{count}} hours"
	},
	xDays: {
		one: "1 day",
		other: "{{count}} days"
	},
	aboutXWeeks: {
		one: "about 1 week",
		other: "about {{count}} weeks"
	},
	xWeeks: {
		one: "1 week",
		other: "{{count}} weeks"
	},
	aboutXMonths: {
		one: "about 1 month",
		other: "about {{count}} months"
	},
	xMonths: {
		one: "1 month",
		other: "{{count}} months"
	},
	aboutXYears: {
		one: "about 1 year",
		other: "about {{count}} years"
	},
	xYears: {
		one: "1 year",
		other: "{{count}} years"
	},
	overXYears: {
		one: "over 1 year",
		other: "over {{count}} years"
	},
	almostXYears: {
		one: "almost 1 year",
		other: "almost {{count}} years"
	}
};
var formatDistance = (token, count, options) => {
	let result;
	const tokenValue = formatDistanceLocale[token];
	if (typeof tokenValue === "string") result = tokenValue;
	else if (count === 1) result = tokenValue.one;
	else result = tokenValue.other.replace("{{count}}", count.toString());
	if (options === null || options === void 0 ? void 0 : options.addSuffix) {
		if (options.comparison && options.comparison > 0) return "in " + result;
		else return result + " ago";
	}
	return result;
};
// node_modules/date-fns/locale/_lib/buildFormatLongFn.js
function buildFormatLongFn(args) {
	return (options = {}) => {
		const width = options.width ? String(options.width) : args.defaultWidth;
		return args.formats[width] || args.formats[args.defaultWidth];
	};
}
var formatLong = {
	date: buildFormatLongFn({
		formats: {
			full: "EEEE, MMMM do, y",
			long: "MMMM do, y",
			medium: "MMM d, y",
			short: "MM/dd/yyyy"
		},
		defaultWidth: "full"
	}),
	time: buildFormatLongFn({
		formats: {
			full: "h:mm:ss a zzzz",
			long: "h:mm:ss a z",
			medium: "h:mm:ss a",
			short: "h:mm a"
		},
		defaultWidth: "full"
	}),
	dateTime: buildFormatLongFn({
		formats: {
			full: "{{date}} 'at' {{time}}",
			long: "{{date}} 'at' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
};
// node_modules/date-fns/locale/en-US/_lib/formatRelative.js
var formatRelativeLocale = {
	lastWeek: "'last' eeee 'at' p",
	yesterday: "'yesterday at' p",
	today: "'today at' p",
	tomorrow: "'tomorrow at' p",
	nextWeek: "eeee 'at' p",
	other: "P"
};
var formatRelative = (token, _date, _baseDate, _options) => formatRelativeLocale[token];
// node_modules/date-fns/locale/_lib/buildLocalizeFn.js
/**
* The localize function argument callback which allows to convert raw value to
* the actual type.
*
* @param value - The value to convert
*
* @returns The converted value
*/
/**
* The map of localized values for each width.
*/
/**
* The index type of the locale unit value. It types conversion of units of
* values that don't start at 0 (i.e. quarters).
*/
/**
* Converts the unit value to the tuple of values.
*/
/**
* The tuple of localized era values. The first element represents BC,
* the second element represents AD.
*/
/**
* The tuple of localized quarter values. The first element represents Q1.
*/
/**
* The tuple of localized day values. The first element represents Sunday.
*/
/**
* The tuple of localized month values. The first element represents January.
*/
function buildLocalizeFn(args) {
	return (value, options) => {
		const context = (options === null || options === void 0 ? void 0 : options.context) ? String(options.context) : "standalone";
		let valuesArray;
		if (context === "formatting" && args.formattingValues) {
			const defaultWidth = args.defaultFormattingWidth || args.defaultWidth;
			const width = (options === null || options === void 0 ? void 0 : options.width) ? String(options.width) : defaultWidth;
			valuesArray = args.formattingValues[width] || args.formattingValues[defaultWidth];
		} else {
			const defaultWidth = args.defaultWidth;
			const width = (options === null || options === void 0 ? void 0 : options.width) ? String(options.width) : args.defaultWidth;
			valuesArray = args.values[width] || args.values[defaultWidth];
		}
		const index = args.argumentCallback ? args.argumentCallback(value) : value;
		return valuesArray[index];
	};
}
// node_modules/date-fns/locale/en-US/_lib/localize.js
var eraValues = {
	narrow: ["B", "A"],
	abbreviated: ["BC", "AD"],
	wide: ["Before Christ", "Anno Domini"]
};
var quarterValues = {
	narrow: [
		"1",
		"2",
		"3",
		"4"
	],
	abbreviated: [
		"Q1",
		"Q2",
		"Q3",
		"Q4"
	],
	wide: [
		"1st quarter",
		"2nd quarter",
		"3rd quarter",
		"4th quarter"
	]
};
var monthValues = {
	narrow: [
		"J",
		"F",
		"M",
		"A",
		"M",
		"J",
		"J",
		"A",
		"S",
		"O",
		"N",
		"D"
	],
	abbreviated: [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	],
	wide: [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	]
};
var dayValues = {
	narrow: [
		"S",
		"M",
		"T",
		"W",
		"T",
		"F",
		"S"
	],
	short: [
		"Su",
		"Mo",
		"Tu",
		"We",
		"Th",
		"Fr",
		"Sa"
	],
	abbreviated: [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	],
	wide: [
		"Sunday",
		"Monday",
		"Tuesday",
		"Wednesday",
		"Thursday",
		"Friday",
		"Saturday"
	]
};
var dayPeriodValues = {
	narrow: {
		am: "a",
		pm: "p",
		midnight: "mi",
		noon: "n",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	},
	abbreviated: {
		am: "AM",
		pm: "PM",
		midnight: "midnight",
		noon: "noon",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	},
	wide: {
		am: "a.m.",
		pm: "p.m.",
		midnight: "midnight",
		noon: "noon",
		morning: "morning",
		afternoon: "afternoon",
		evening: "evening",
		night: "night"
	}
};
var formattingDayPeriodValues = {
	narrow: {
		am: "a",
		pm: "p",
		midnight: "mi",
		noon: "n",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	},
	abbreviated: {
		am: "AM",
		pm: "PM",
		midnight: "midnight",
		noon: "noon",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	},
	wide: {
		am: "a.m.",
		pm: "p.m.",
		midnight: "midnight",
		noon: "noon",
		morning: "in the morning",
		afternoon: "in the afternoon",
		evening: "in the evening",
		night: "at night"
	}
};
var ordinalNumber = (dirtyNumber, _options) => {
	const number = Number(dirtyNumber);
	const rem100 = number % 100;
	if (rem100 > 20 || rem100 < 10) switch (rem100 % 10) {
		case 1: return number + "st";
		case 2: return number + "nd";
		case 3: return number + "rd";
	}
	return number + "th";
};
var localize = {
	ordinalNumber,
	era: buildLocalizeFn({
		values: eraValues,
		defaultWidth: "wide"
	}),
	quarter: buildLocalizeFn({
		values: quarterValues,
		defaultWidth: "wide",
		argumentCallback: (quarter) => quarter - 1
	}),
	month: buildLocalizeFn({
		values: monthValues,
		defaultWidth: "wide"
	}),
	day: buildLocalizeFn({
		values: dayValues,
		defaultWidth: "wide"
	}),
	dayPeriod: buildLocalizeFn({
		values: dayPeriodValues,
		defaultWidth: "wide",
		formattingValues: formattingDayPeriodValues,
		defaultFormattingWidth: "wide"
	})
};
// node_modules/date-fns/locale/_lib/buildMatchFn.js
function buildMatchFn(args) {
	return (string, options = {}) => {
		const width = options.width;
		const matchPattern = width && args.matchPatterns[width] || args.matchPatterns[args.defaultMatchWidth];
		const matchResult = string.match(matchPattern);
		if (!matchResult) return null;
		const matchedString = matchResult[0];
		const parsePatterns = width && args.parsePatterns[width] || args.parsePatterns[args.defaultParseWidth];
		const key = Array.isArray(parsePatterns) ? findIndex(parsePatterns, (pattern) => pattern.test(matchedString)) : findKey(parsePatterns, (pattern) => pattern.test(matchedString));
		let value;
		value = args.valueCallback ? args.valueCallback(key) : key;
		value = options.valueCallback ? options.valueCallback(value) : value;
		const rest = string.slice(matchedString.length);
		return {
			value,
			rest
		};
	};
}
function findKey(object, predicate) {
	for (const key in object) if (Object.prototype.hasOwnProperty.call(object, key) && predicate(object[key])) return key;
}
function findIndex(array, predicate) {
	for (let key = 0; key < array.length; key++) if (predicate(array[key])) return key;
}
// node_modules/date-fns/locale/_lib/buildMatchPatternFn.js
function buildMatchPatternFn(args) {
	return (string, options = {}) => {
		const matchResult = string.match(args.matchPattern);
		if (!matchResult) return null;
		const matchedString = matchResult[0];
		const parseResult = string.match(args.parsePattern);
		if (!parseResult) return null;
		let value = args.valueCallback ? args.valueCallback(parseResult[0]) : parseResult[0];
		value = options.valueCallback ? options.valueCallback(value) : value;
		const rest = string.slice(matchedString.length);
		return {
			value,
			rest
		};
	};
}
// node_modules/date-fns/locale/en-US.js
/**
* @category Locales
* @summary English locale (United States).
* @language English
* @iso-639-2 eng
* @author Sasha Koss [@kossnocorp](https://github.com/kossnocorp)
* @author Lesha Koss [@leshakoss](https://github.com/leshakoss)
*/
var enUS = {
	code: "en-US",
	formatDistance,
	formatLong,
	formatRelative,
	localize,
	match: {
		ordinalNumber: buildMatchPatternFn({
			matchPattern: /^(\d+)(th|st|nd|rd)?/i,
			parsePattern: /\d+/i,
			valueCallback: (value) => parseInt(value, 10)
		}),
		era: buildMatchFn({
			matchPatterns: {
				narrow: /^(b|a)/i,
				abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
				wide: /^(before christ|before common era|anno domini|common era)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^b/i, /^(a|c)/i] },
			defaultParseWidth: "any"
		}),
		quarter: buildMatchFn({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^q[1234]/i,
				wide: /^[1234](th|st|nd|rd)? quarter/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1/i,
				/2/i,
				/3/i,
				/4/i
			] },
			defaultParseWidth: "any",
			valueCallback: (index) => index + 1
		}),
		month: buildMatchFn({
			matchPatterns: {
				narrow: /^[jfmasond]/i,
				abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
				wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^j/i,
					/^f/i,
					/^m/i,
					/^a/i,
					/^m/i,
					/^j/i,
					/^j/i,
					/^a/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				],
				any: [
					/^ja/i,
					/^f/i,
					/^mar/i,
					/^ap/i,
					/^may/i,
					/^jun/i,
					/^jul/i,
					/^au/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: buildMatchFn({
			matchPatterns: {
				narrow: /^[smtwf]/i,
				short: /^(su|mo|tu|we|th|fr|sa)/i,
				abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
				wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^s/i,
					/^m/i,
					/^t/i,
					/^w/i,
					/^t/i,
					/^f/i,
					/^s/i
				],
				any: [
					/^su/i,
					/^m/i,
					/^tu/i,
					/^w/i,
					/^th/i,
					/^f/i,
					/^sa/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: buildMatchFn({
			matchPatterns: {
				narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
				any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^a/i,
				pm: /^p/i,
				midnight: /^mi/i,
				noon: /^no/i,
				morning: /morning/i,
				afternoon: /afternoon/i,
				evening: /evening/i,
				night: /night/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
// node_modules/date-fns/getDayOfYear.js
/**
* The {@link getDayOfYear} function options.
*/
/**
* @name getDayOfYear
* @category Day Helpers
* @summary Get the day of the year of the given date.
*
* @description
* Get the day of the year of the given date.
*
* @param date - The given date
* @param options - The options
*
* @returns The day of year
*
* @example
* // Which day of the year is 2 July 2014?
* const result = getDayOfYear(new Date(2014, 6, 2))
* //=> 183
*/
function getDayOfYear(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	return differenceInCalendarDays(_date, startOfYear(_date)) + 1;
}
// node_modules/date-fns/getISOWeek.js
/**
* The {@link getISOWeek} function options.
*/
/**
* @name getISOWeek
* @category ISO Week Helpers
* @summary Get the ISO week of the given date.
*
* @description
* Get the ISO week of the given date.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @param date - The given date
* @param options - The options
*
* @returns The ISO week
*
* @example
* // Which week of the ISO-week numbering year is 2 January 2005?
* const result = getISOWeek(new Date(2005, 0, 2))
* //=> 53
*/
function getISOWeek(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const diff = +startOfISOWeek(_date) - +startOfISOWeekYear(_date);
	return Math.round(diff / millisecondsInWeek) + 1;
}
// node_modules/date-fns/getWeekYear.js
/**
* The {@link getWeekYear} function options.
*/
/**
* @name getWeekYear
* @category Week-Numbering Year Helpers
* @summary Get the local week-numbering year of the given date.
*
* @description
* Get the local week-numbering year of the given date.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @param date - The given date
* @param options - An object with options.
*
* @returns The local week-numbering year
*
* @example
* // Which week numbering year is 26 December 2004 with the default settings?
* const result = getWeekYear(new Date(2004, 11, 26))
* //=> 2005
*
* @example
* // Which week numbering year is 26 December 2004 if week starts on Saturday?
* const result = getWeekYear(new Date(2004, 11, 26), { weekStartsOn: 6 })
* //=> 2004
*
* @example
* // Which week numbering year is 26 December 2004 if the first week contains 4 January?
* const result = getWeekYear(new Date(2004, 11, 26), { firstWeekContainsDate: 4 })
* //=> 2004
*/
function getWeekYear(date, options) {
	var _ref, _ref2, _ref3, _options$firstWeekCon, _options$locale, _defaultOptions$local;
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const year = _date.getFullYear();
	const defaultOptions = getDefaultOptions$1();
	const firstWeekContainsDate = (_ref = (_ref2 = (_ref3 = (_options$firstWeekCon = options === null || options === void 0 ? void 0 : options.firstWeekContainsDate) !== null && _options$firstWeekCon !== void 0 ? _options$firstWeekCon : options === null || options === void 0 || (_options$locale = options.locale) === null || _options$locale === void 0 || (_options$locale = _options$locale.options) === null || _options$locale === void 0 ? void 0 : _options$locale.firstWeekContainsDate) !== null && _ref3 !== void 0 ? _ref3 : defaultOptions.firstWeekContainsDate) !== null && _ref2 !== void 0 ? _ref2 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.firstWeekContainsDate) !== null && _ref !== void 0 ? _ref : 1;
	const firstWeekOfNextYear = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, 0);
	firstWeekOfNextYear.setFullYear(year + 1, 0, firstWeekContainsDate);
	firstWeekOfNextYear.setHours(0, 0, 0, 0);
	const startOfNextYear = startOfWeek(firstWeekOfNextYear, options);
	const firstWeekOfThisYear = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, 0);
	firstWeekOfThisYear.setFullYear(year, 0, firstWeekContainsDate);
	firstWeekOfThisYear.setHours(0, 0, 0, 0);
	const startOfThisYear = startOfWeek(firstWeekOfThisYear, options);
	if (+_date >= +startOfNextYear) return year + 1;
	else if (+_date >= +startOfThisYear) return year;
	else return year - 1;
}
// node_modules/date-fns/startOfWeekYear.js
/**
* The {@link startOfWeekYear} function options.
*/
/**
* @name startOfWeekYear
* @category Week-Numbering Year Helpers
* @summary Return the start of a local week-numbering year for the given date.
*
* @description
* Return the start of a local week-numbering year.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type.
*
* @param date - The original date
* @param options - An object with options
*
* @returns The start of a week-numbering year
*
* @example
* // The start of an a week-numbering year for 2 July 2005 with default settings:
* const result = startOfWeekYear(new Date(2005, 6, 2))
* //=> Sun Dec 26 2004 00:00:00
*
* @example
* // The start of a week-numbering year for 2 July 2005
* // if Monday is the first day of week
* // and 4 January is always in the first week of the year:
* const result = startOfWeekYear(new Date(2005, 6, 2), {
*   weekStartsOn: 1,
*   firstWeekContainsDate: 4
* })
* //=> Mon Jan 03 2005 00:00:00
*/
function startOfWeekYear(date, options) {
	var _ref, _ref2, _ref3, _options$firstWeekCon, _options$locale, _defaultOptions$local;
	const defaultOptions = getDefaultOptions$1();
	const firstWeekContainsDate = (_ref = (_ref2 = (_ref3 = (_options$firstWeekCon = options === null || options === void 0 ? void 0 : options.firstWeekContainsDate) !== null && _options$firstWeekCon !== void 0 ? _options$firstWeekCon : options === null || options === void 0 || (_options$locale = options.locale) === null || _options$locale === void 0 || (_options$locale = _options$locale.options) === null || _options$locale === void 0 ? void 0 : _options$locale.firstWeekContainsDate) !== null && _ref3 !== void 0 ? _ref3 : defaultOptions.firstWeekContainsDate) !== null && _ref2 !== void 0 ? _ref2 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.firstWeekContainsDate) !== null && _ref !== void 0 ? _ref : 1;
	const year = getWeekYear(date, options);
	const firstWeek = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, 0);
	firstWeek.setFullYear(year, 0, firstWeekContainsDate);
	firstWeek.setHours(0, 0, 0, 0);
	return startOfWeek(firstWeek, options);
}
// node_modules/date-fns/getWeek.js
/**
* The {@link getWeek} function options.
*/
/**
* @name getWeek
* @category Week Helpers
* @summary Get the local week index of the given date.
*
* @description
* Get the local week index of the given date.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @param date - The given date
* @param options - An object with options
*
* @returns The week
*
* @example
* // Which week of the local week numbering year is 2 January 2005 with default options?
* const result = getWeek(new Date(2005, 0, 2))
* //=> 2
*
* @example
* // Which week of the local week numbering year is 2 January 2005,
* // if Monday is the first day of the week,
* // and the first week of the year always contains 4 January?
* const result = getWeek(new Date(2005, 0, 2), {
*   weekStartsOn: 1,
*   firstWeekContainsDate: 4
* })
* //=> 53
*/
function getWeek(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const diff = +startOfWeek(_date, options) - +startOfWeekYear(_date, options);
	return Math.round(diff / millisecondsInWeek) + 1;
}
// node_modules/date-fns/_lib/addLeadingZeros.js
function addLeadingZeros(number, targetLength) {
	return (number < 0 ? "-" : "") + Math.abs(number).toString().padStart(targetLength, "0");
}
// node_modules/date-fns/_lib/format/lightFormatters.js
var lightFormatters = {
	y(date, token) {
		const signedYear = date.getFullYear();
		const year = signedYear > 0 ? signedYear : 1 - signedYear;
		return addLeadingZeros(token === "yy" ? year % 100 : year, token.length);
	},
	M(date, token) {
		const month = date.getMonth();
		return token === "M" ? String(month + 1) : addLeadingZeros(month + 1, 2);
	},
	d(date, token) {
		return addLeadingZeros(date.getDate(), token.length);
	},
	a(date, token) {
		const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "a":
			case "aa": return dayPeriodEnumValue.toUpperCase();
			case "aaa": return dayPeriodEnumValue;
			case "aaaaa": return dayPeriodEnumValue[0];
			default: return dayPeriodEnumValue === "am" ? "a.m." : "p.m.";
		}
	},
	h(date, token) {
		return addLeadingZeros(date.getHours() % 12 || 12, token.length);
	},
	H(date, token) {
		return addLeadingZeros(date.getHours(), token.length);
	},
	m(date, token) {
		return addLeadingZeros(date.getMinutes(), token.length);
	},
	s(date, token) {
		return addLeadingZeros(date.getSeconds(), token.length);
	},
	S(date, token) {
		const numberOfDigits = token.length;
		const milliseconds = date.getMilliseconds();
		return addLeadingZeros(Math.trunc(milliseconds * Math.pow(10, numberOfDigits - 3)), token.length);
	}
};
// node_modules/date-fns/_lib/format/formatters.js
var dayPeriodEnum = {
	am: "am",
	pm: "pm",
	midnight: "midnight",
	noon: "noon",
	morning: "morning",
	afternoon: "afternoon",
	evening: "evening",
	night: "night"
};
var formatters = {
	G: function(date, token, localize) {
		const era = date.getFullYear() > 0 ? 1 : 0;
		switch (token) {
			case "G":
			case "GG":
			case "GGG": return localize.era(era, { width: "abbreviated" });
			case "GGGGG": return localize.era(era, { width: "narrow" });
			default: return localize.era(era, { width: "wide" });
		}
	},
	y: function(date, token, localize) {
		if (token === "yo") {
			const signedYear = date.getFullYear();
			const year = signedYear > 0 ? signedYear : 1 - signedYear;
			return localize.ordinalNumber(year, { unit: "year" });
		}
		return lightFormatters.y(date, token);
	},
	Y: function(date, token, localize, options) {
		const signedWeekYear = getWeekYear(date, options);
		const weekYear = signedWeekYear > 0 ? signedWeekYear : 1 - signedWeekYear;
		if (token === "YY") return addLeadingZeros(weekYear % 100, 2);
		if (token === "Yo") return localize.ordinalNumber(weekYear, { unit: "year" });
		return addLeadingZeros(weekYear, token.length);
	},
	R: function(date, token) {
		return addLeadingZeros(getISOWeekYear(date), token.length);
	},
	u: function(date, token) {
		return addLeadingZeros(date.getFullYear(), token.length);
	},
	Q: function(date, token, localize) {
		const quarter = Math.ceil((date.getMonth() + 1) / 3);
		switch (token) {
			case "Q": return String(quarter);
			case "QQ": return addLeadingZeros(quarter, 2);
			case "Qo": return localize.ordinalNumber(quarter, { unit: "quarter" });
			case "QQQ": return localize.quarter(quarter, {
				width: "abbreviated",
				context: "formatting"
			});
			case "QQQQQ": return localize.quarter(quarter, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.quarter(quarter, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	q: function(date, token, localize) {
		const quarter = Math.ceil((date.getMonth() + 1) / 3);
		switch (token) {
			case "q": return String(quarter);
			case "qq": return addLeadingZeros(quarter, 2);
			case "qo": return localize.ordinalNumber(quarter, { unit: "quarter" });
			case "qqq": return localize.quarter(quarter, {
				width: "abbreviated",
				context: "standalone"
			});
			case "qqqqq": return localize.quarter(quarter, {
				width: "narrow",
				context: "standalone"
			});
			default: return localize.quarter(quarter, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	M: function(date, token, localize) {
		const month = date.getMonth();
		switch (token) {
			case "M":
			case "MM": return lightFormatters.M(date, token);
			case "Mo": return localize.ordinalNumber(month + 1, { unit: "month" });
			case "MMM": return localize.month(month, {
				width: "abbreviated",
				context: "formatting"
			});
			case "MMMMM": return localize.month(month, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.month(month, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	L: function(date, token, localize) {
		const month = date.getMonth();
		switch (token) {
			case "L": return String(month + 1);
			case "LL": return addLeadingZeros(month + 1, 2);
			case "Lo": return localize.ordinalNumber(month + 1, { unit: "month" });
			case "LLL": return localize.month(month, {
				width: "abbreviated",
				context: "standalone"
			});
			case "LLLLL": return localize.month(month, {
				width: "narrow",
				context: "standalone"
			});
			default: return localize.month(month, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	w: function(date, token, localize, options) {
		const week = getWeek(date, options);
		if (token === "wo") return localize.ordinalNumber(week, { unit: "week" });
		return addLeadingZeros(week, token.length);
	},
	I: function(date, token, localize) {
		const isoWeek = getISOWeek(date);
		if (token === "Io") return localize.ordinalNumber(isoWeek, { unit: "week" });
		return addLeadingZeros(isoWeek, token.length);
	},
	d: function(date, token, localize) {
		if (token === "do") return localize.ordinalNumber(date.getDate(), { unit: "date" });
		return lightFormatters.d(date, token);
	},
	D: function(date, token, localize) {
		const dayOfYear = getDayOfYear(date);
		if (token === "Do") return localize.ordinalNumber(dayOfYear, { unit: "dayOfYear" });
		return addLeadingZeros(dayOfYear, token.length);
	},
	E: function(date, token, localize) {
		const dayOfWeek = date.getDay();
		switch (token) {
			case "E":
			case "EE":
			case "EEE": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "EEEEE": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "EEEEEE": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	e: function(date, token, localize, options) {
		const dayOfWeek = date.getDay();
		const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
		switch (token) {
			case "e": return String(localDayOfWeek);
			case "ee": return addLeadingZeros(localDayOfWeek, 2);
			case "eo": return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
			case "eee": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "eeeee": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "eeeeee": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	c: function(date, token, localize, options) {
		const dayOfWeek = date.getDay();
		const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
		switch (token) {
			case "c": return String(localDayOfWeek);
			case "cc": return addLeadingZeros(localDayOfWeek, token.length);
			case "co": return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
			case "ccc": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "standalone"
			});
			case "ccccc": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "standalone"
			});
			case "cccccc": return localize.day(dayOfWeek, {
				width: "short",
				context: "standalone"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "standalone"
			});
		}
	},
	i: function(date, token, localize) {
		const dayOfWeek = date.getDay();
		const isoDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
		switch (token) {
			case "i": return String(isoDayOfWeek);
			case "ii": return addLeadingZeros(isoDayOfWeek, token.length);
			case "io": return localize.ordinalNumber(isoDayOfWeek, { unit: "day" });
			case "iii": return localize.day(dayOfWeek, {
				width: "abbreviated",
				context: "formatting"
			});
			case "iiiii": return localize.day(dayOfWeek, {
				width: "narrow",
				context: "formatting"
			});
			case "iiiiii": return localize.day(dayOfWeek, {
				width: "short",
				context: "formatting"
			});
			default: return localize.day(dayOfWeek, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	a: function(date, token, localize) {
		const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "a":
			case "aa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "aaa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			}).toLowerCase();
			case "aaaaa": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	b: function(date, token, localize) {
		const hours = date.getHours();
		let dayPeriodEnumValue;
		if (hours === 12) dayPeriodEnumValue = dayPeriodEnum.noon;
		else if (hours === 0) dayPeriodEnumValue = dayPeriodEnum.midnight;
		else dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
		switch (token) {
			case "b":
			case "bb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "bbb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			}).toLowerCase();
			case "bbbbb": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	B: function(date, token, localize) {
		const hours = date.getHours();
		let dayPeriodEnumValue;
		if (hours >= 17) dayPeriodEnumValue = dayPeriodEnum.evening;
		else if (hours >= 12) dayPeriodEnumValue = dayPeriodEnum.afternoon;
		else if (hours >= 4) dayPeriodEnumValue = dayPeriodEnum.morning;
		else dayPeriodEnumValue = dayPeriodEnum.night;
		switch (token) {
			case "B":
			case "BB":
			case "BBB": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "abbreviated",
				context: "formatting"
			});
			case "BBBBB": return localize.dayPeriod(dayPeriodEnumValue, {
				width: "narrow",
				context: "formatting"
			});
			default: return localize.dayPeriod(dayPeriodEnumValue, {
				width: "wide",
				context: "formatting"
			});
		}
	},
	h: function(date, token, localize) {
		if (token === "ho") {
			let hours = date.getHours() % 12;
			if (hours === 0) hours = 12;
			return localize.ordinalNumber(hours, { unit: "hour" });
		}
		return lightFormatters.h(date, token);
	},
	H: function(date, token, localize) {
		if (token === "Ho") return localize.ordinalNumber(date.getHours(), { unit: "hour" });
		return lightFormatters.H(date, token);
	},
	K: function(date, token, localize) {
		const hours = date.getHours() % 12;
		if (token === "Ko") return localize.ordinalNumber(hours, { unit: "hour" });
		return addLeadingZeros(hours, token.length);
	},
	k: function(date, token, localize) {
		let hours = date.getHours();
		if (hours === 0) hours = 24;
		if (token === "ko") return localize.ordinalNumber(hours, { unit: "hour" });
		return addLeadingZeros(hours, token.length);
	},
	m: function(date, token, localize) {
		if (token === "mo") return localize.ordinalNumber(date.getMinutes(), { unit: "minute" });
		return lightFormatters.m(date, token);
	},
	s: function(date, token, localize) {
		if (token === "so") return localize.ordinalNumber(date.getSeconds(), { unit: "second" });
		return lightFormatters.s(date, token);
	},
	S: function(date, token) {
		return lightFormatters.S(date, token);
	},
	X: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		if (timezoneOffset === 0) return "Z";
		switch (token) {
			case "X": return formatTimezoneWithOptionalMinutes(timezoneOffset);
			case "XXXX":
			case "XX": return formatTimezone(timezoneOffset);
			default: return formatTimezone(timezoneOffset, ":");
		}
	},
	x: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "x": return formatTimezoneWithOptionalMinutes(timezoneOffset);
			case "xxxx":
			case "xx": return formatTimezone(timezoneOffset);
			default: return formatTimezone(timezoneOffset, ":");
		}
	},
	O: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "O":
			case "OO":
			case "OOO": return "GMT" + formatTimezoneShort(timezoneOffset, ":");
			default: return "GMT" + formatTimezone(timezoneOffset, ":");
		}
	},
	z: function(date, token, _localize) {
		const timezoneOffset = date.getTimezoneOffset();
		switch (token) {
			case "z":
			case "zz":
			case "zzz": return "GMT" + formatTimezoneShort(timezoneOffset, ":");
			default: return "GMT" + formatTimezone(timezoneOffset, ":");
		}
	},
	t: function(date, token, _localize) {
		return addLeadingZeros(Math.trunc(+date / 1e3), token.length);
	},
	T: function(date, token, _localize) {
		return addLeadingZeros(+date, token.length);
	}
};
function formatTimezoneShort(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = Math.trunc(absOffset / 60);
	const minutes = absOffset % 60;
	if (minutes === 0) return sign + String(hours);
	return sign + String(hours) + delimiter + addLeadingZeros(minutes, 2);
}
function formatTimezoneWithOptionalMinutes(offset, delimiter) {
	if (offset % 60 === 0) return (offset > 0 ? "-" : "+") + addLeadingZeros(Math.abs(offset) / 60, 2);
	return formatTimezone(offset, delimiter);
}
function formatTimezone(offset, delimiter = "") {
	const sign = offset > 0 ? "-" : "+";
	const absOffset = Math.abs(offset);
	const hours = addLeadingZeros(Math.trunc(absOffset / 60), 2);
	const minutes = addLeadingZeros(absOffset % 60, 2);
	return sign + hours + delimiter + minutes;
}
// node_modules/date-fns/_lib/format/longFormatters.js
var dateLongFormatter = (pattern, formatLong) => {
	switch (pattern) {
		case "P": return formatLong.date({ width: "short" });
		case "PP": return formatLong.date({ width: "medium" });
		case "PPP": return formatLong.date({ width: "long" });
		default: return formatLong.date({ width: "full" });
	}
};
var timeLongFormatter = (pattern, formatLong) => {
	switch (pattern) {
		case "p": return formatLong.time({ width: "short" });
		case "pp": return formatLong.time({ width: "medium" });
		case "ppp": return formatLong.time({ width: "long" });
		default: return formatLong.time({ width: "full" });
	}
};
var dateTimeLongFormatter = (pattern, formatLong) => {
	const matchResult = pattern.match(/(P+)(p+)?/) || [];
	const datePattern = matchResult[1];
	const timePattern = matchResult[2];
	if (!timePattern) return dateLongFormatter(pattern, formatLong);
	let dateTimeFormat;
	switch (datePattern) {
		case "P":
			dateTimeFormat = formatLong.dateTime({ width: "short" });
			break;
		case "PP":
			dateTimeFormat = formatLong.dateTime({ width: "medium" });
			break;
		case "PPP":
			dateTimeFormat = formatLong.dateTime({ width: "long" });
			break;
		default: dateTimeFormat = formatLong.dateTime({ width: "full" });
	}
	return dateTimeFormat.replace("{{date}}", dateLongFormatter(datePattern, formatLong)).replace("{{time}}", timeLongFormatter(timePattern, formatLong));
};
var longFormatters = {
	p: timeLongFormatter,
	P: dateTimeLongFormatter
};
// node_modules/date-fns/_lib/protectedTokens.js
var dayOfYearTokenRE = /^D+$/;
var weekYearTokenRE = /^Y+$/;
var throwTokens = [
	"D",
	"DD",
	"YY",
	"YYYY"
];
function isProtectedDayOfYearToken(token) {
	return dayOfYearTokenRE.test(token);
}
function isProtectedWeekYearToken(token) {
	return weekYearTokenRE.test(token);
}
function warnOrThrowProtectedError(token, format, input) {
	const _message = message(token, format, input);
	console.warn(_message);
	if (throwTokens.includes(token)) throw new RangeError(_message);
}
function message(token, format, input) {
	const subject = token[0] === "Y" ? "years" : "days of the month";
	return `Use \`${token.toLowerCase()}\` instead of \`${token}\` (in \`${format}\`) for formatting ${subject} to the input \`${input}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}
// node_modules/date-fns/format.js
var formattingTokensRegExp$1 = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
var longFormattingTokensRegExp$1 = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
var escapedStringRegExp$1 = /^'([^]*?)'?$/;
var doubleQuoteRegExp$1 = /''/g;
var unescapedLatinCharacterRegExp$1 = /[a-zA-Z]/;
/**
* The {@link format} function options.
*/
/**
* @name format
* @alias formatDate
* @category Common Helpers
* @summary Format the date.
*
* @description
* Return the formatted date string in the given format. The result may vary by locale.
*
* > ⚠️ Please note that the `format` tokens differ from Moment.js and other libraries.
* > See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* The characters wrapped between two single quotes characters (') are escaped.
* Two single quotes in a row, whether inside or outside a quoted sequence, represent a 'real' single quote.
* (see the last example)
*
* Format of the string is based on Unicode Technical Standard #35:
* https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table
* with a few additions (see note 7 below the table).
*
* Accepted patterns:
* | Unit                            | Pattern | Result examples                   | Notes |
* |---------------------------------|---------|-----------------------------------|-------|
* | Era                             | G..GGG  | AD, BC                            |       |
* |                                 | GGGG    | Anno Domini, Before Christ        | 2     |
* |                                 | GGGGG   | A, B                              |       |
* | Calendar year                   | y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | yo      | 44th, 1st, 0th, 17th              | 5,7   |
* |                                 | yy      | 44, 01, 00, 17                    | 5     |
* |                                 | yyy     | 044, 001, 1900, 2017              | 5     |
* |                                 | yyyy    | 0044, 0001, 1900, 2017            | 5     |
* |                                 | yyyyy   | ...                               | 3,5   |
* | Local week-numbering year       | Y       | 44, 1, 1900, 2017                 | 5     |
* |                                 | Yo      | 44th, 1st, 1900th, 2017th         | 5,7   |
* |                                 | YY      | 44, 01, 00, 17                    | 5,8   |
* |                                 | YYY     | 044, 001, 1900, 2017              | 5     |
* |                                 | YYYY    | 0044, 0001, 1900, 2017            | 5,8   |
* |                                 | YYYYY   | ...                               | 3,5   |
* | ISO week-numbering year         | R       | -43, 0, 1, 1900, 2017             | 5,7   |
* |                                 | RR      | -43, 00, 01, 1900, 2017           | 5,7   |
* |                                 | RRR     | -043, 000, 001, 1900, 2017        | 5,7   |
* |                                 | RRRR    | -0043, 0000, 0001, 1900, 2017     | 5,7   |
* |                                 | RRRRR   | ...                               | 3,5,7 |
* | Extended year                   | u       | -43, 0, 1, 1900, 2017             | 5     |
* |                                 | uu      | -43, 01, 1900, 2017               | 5     |
* |                                 | uuu     | -043, 001, 1900, 2017             | 5     |
* |                                 | uuuu    | -0043, 0001, 1900, 2017           | 5     |
* |                                 | uuuuu   | ...                               | 3,5   |
* | Quarter (formatting)            | Q       | 1, 2, 3, 4                        |       |
* |                                 | Qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | QQ      | 01, 02, 03, 04                    |       |
* |                                 | QQQ     | Q1, Q2, Q3, Q4                    |       |
* |                                 | QQQQ    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | QQQQQ   | 1, 2, 3, 4                        | 4     |
* | Quarter (stand-alone)           | q       | 1, 2, 3, 4                        |       |
* |                                 | qo      | 1st, 2nd, 3rd, 4th                | 7     |
* |                                 | qq      | 01, 02, 03, 04                    |       |
* |                                 | qqq     | Q1, Q2, Q3, Q4                    |       |
* |                                 | qqqq    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 | qqqqq   | 1, 2, 3, 4                        | 4     |
* | Month (formatting)              | M       | 1, 2, ..., 12                     |       |
* |                                 | Mo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | MM      | 01, 02, ..., 12                   |       |
* |                                 | MMM     | Jan, Feb, ..., Dec                |       |
* |                                 | MMMM    | January, February, ..., December  | 2     |
* |                                 | MMMMM   | J, F, ..., D                      |       |
* | Month (stand-alone)             | L       | 1, 2, ..., 12                     |       |
* |                                 | Lo      | 1st, 2nd, ..., 12th               | 7     |
* |                                 | LL      | 01, 02, ..., 12                   |       |
* |                                 | LLL     | Jan, Feb, ..., Dec                |       |
* |                                 | LLLL    | January, February, ..., December  | 2     |
* |                                 | LLLLL   | J, F, ..., D                      |       |
* | Local week of year              | w       | 1, 2, ..., 53                     |       |
* |                                 | wo      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | ww      | 01, 02, ..., 53                   |       |
* | ISO week of year                | I       | 1, 2, ..., 53                     | 7     |
* |                                 | Io      | 1st, 2nd, ..., 53th               | 7     |
* |                                 | II      | 01, 02, ..., 53                   | 7     |
* | Day of month                    | d       | 1, 2, ..., 31                     |       |
* |                                 | do      | 1st, 2nd, ..., 31st               | 7     |
* |                                 | dd      | 01, 02, ..., 31                   |       |
* | Day of year                     | D       | 1, 2, ..., 365, 366               | 9     |
* |                                 | Do      | 1st, 2nd, ..., 365th, 366th       | 7     |
* |                                 | DD      | 01, 02, ..., 365, 366             | 9     |
* |                                 | DDD     | 001, 002, ..., 365, 366           |       |
* |                                 | DDDD    | ...                               | 3     |
* | Day of week (formatting)        | E..EEE  | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | EEEE    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | EEEEE   | M, T, W, T, F, S, S               |       |
* |                                 | EEEEEE  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | ISO day of week (formatting)    | i       | 1, 2, 3, ..., 7                   | 7     |
* |                                 | io      | 1st, 2nd, ..., 7th                | 7     |
* |                                 | ii      | 01, 02, ..., 07                   | 7     |
* |                                 | iii     | Mon, Tue, Wed, ..., Sun           | 7     |
* |                                 | iiii    | Monday, Tuesday, ..., Sunday      | 2,7   |
* |                                 | iiiii   | M, T, W, T, F, S, S               | 7     |
* |                                 | iiiiii  | Mo, Tu, We, Th, Fr, Sa, Su        | 7     |
* | Local day of week (formatting)  | e       | 2, 3, 4, ..., 1                   |       |
* |                                 | eo      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | ee      | 02, 03, ..., 01                   |       |
* |                                 | eee     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | eeee    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | eeeee   | M, T, W, T, F, S, S               |       |
* |                                 | eeeeee  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | Local day of week (stand-alone) | c       | 2, 3, 4, ..., 1                   |       |
* |                                 | co      | 2nd, 3rd, ..., 1st                | 7     |
* |                                 | cc      | 02, 03, ..., 01                   |       |
* |                                 | ccc     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 | cccc    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 | ccccc   | M, T, W, T, F, S, S               |       |
* |                                 | cccccc  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | AM, PM                          | a..aa   | AM, PM                            |       |
* |                                 | aaa     | am, pm                            |       |
* |                                 | aaaa    | a.m., p.m.                        | 2     |
* |                                 | aaaaa   | a, p                              |       |
* | AM, PM, noon, midnight          | b..bb   | AM, PM, noon, midnight            |       |
* |                                 | bbb     | am, pm, noon, midnight            |       |
* |                                 | bbbb    | a.m., p.m., noon, midnight        | 2     |
* |                                 | bbbbb   | a, p, n, mi                       |       |
* | Flexible day period             | B..BBB  | at night, in the morning, ...     |       |
* |                                 | BBBB    | at night, in the morning, ...     | 2     |
* |                                 | BBBBB   | at night, in the morning, ...     |       |
* | Hour [1-12]                     | h       | 1, 2, ..., 11, 12                 |       |
* |                                 | ho      | 1st, 2nd, ..., 11th, 12th         | 7     |
* |                                 | hh      | 01, 02, ..., 11, 12               |       |
* | Hour [0-23]                     | H       | 0, 1, 2, ..., 23                  |       |
* |                                 | Ho      | 0th, 1st, 2nd, ..., 23rd          | 7     |
* |                                 | HH      | 00, 01, 02, ..., 23               |       |
* | Hour [0-11]                     | K       | 1, 2, ..., 11, 0                  |       |
* |                                 | Ko      | 1st, 2nd, ..., 11th, 0th          | 7     |
* |                                 | KK      | 01, 02, ..., 11, 00               |       |
* | Hour [1-24]                     | k       | 24, 1, 2, ..., 23                 |       |
* |                                 | ko      | 24th, 1st, 2nd, ..., 23rd         | 7     |
* |                                 | kk      | 24, 01, 02, ..., 23               |       |
* | Minute                          | m       | 0, 1, ..., 59                     |       |
* |                                 | mo      | 0th, 1st, ..., 59th               | 7     |
* |                                 | mm      | 00, 01, ..., 59                   |       |
* | Second                          | s       | 0, 1, ..., 59                     |       |
* |                                 | so      | 0th, 1st, ..., 59th               | 7     |
* |                                 | ss      | 00, 01, ..., 59                   |       |
* | Fraction of second              | S       | 0, 1, ..., 9                      |       |
* |                                 | SS      | 00, 01, ..., 99                   |       |
* |                                 | SSS     | 000, 001, ..., 999                |       |
* |                                 | SSSS    | ...                               | 3     |
* | Timezone (ISO-8601 w/ Z)        | X       | -08, +0530, Z                     |       |
* |                                 | XX      | -0800, +0530, Z                   |       |
* |                                 | XXX     | -08:00, +05:30, Z                 |       |
* |                                 | XXXX    | -0800, +0530, Z, +123456          | 2     |
* |                                 | XXXXX   | -08:00, +05:30, Z, +12:34:56      |       |
* | Timezone (ISO-8601 w/o Z)       | x       | -08, +0530, +00                   |       |
* |                                 | xx      | -0800, +0530, +0000               |       |
* |                                 | xxx     | -08:00, +05:30, +00:00            | 2     |
* |                                 | xxxx    | -0800, +0530, +0000, +123456      |       |
* |                                 | xxxxx   | -08:00, +05:30, +00:00, +12:34:56 |       |
* | Timezone (GMT)                  | O...OOO | GMT-8, GMT+5:30, GMT+0            |       |
* |                                 | OOOO    | GMT-08:00, GMT+05:30, GMT+00:00   | 2     |
* | Timezone (specific non-locat.)  | z...zzz | GMT-8, GMT+5:30, GMT+0            | 6     |
* |                                 | zzzz    | GMT-08:00, GMT+05:30, GMT+00:00   | 2,6   |
* | Seconds timestamp               | t       | 512969520                         | 7     |
* |                                 | tt      | ...                               | 3,7   |
* | Milliseconds timestamp          | T       | 512969520900                      | 7     |
* |                                 | TT      | ...                               | 3,7   |
* | Long localized date             | P       | 04/29/1453                        | 7     |
* |                                 | PP      | Apr 29, 1453                      | 7     |
* |                                 | PPP     | April 29th, 1453                  | 7     |
* |                                 | PPPP    | Friday, April 29th, 1453          | 2,7   |
* | Long localized time             | p       | 12:00 AM                          | 7     |
* |                                 | pp      | 12:00:00 AM                       | 7     |
* |                                 | ppp     | 12:00:00 AM GMT+2                 | 7     |
* |                                 | pppp    | 12:00:00 AM GMT+02:00             | 2,7   |
* | Combination of date and time    | Pp      | 04/29/1453, 12:00 AM              | 7     |
* |                                 | PPpp    | Apr 29, 1453, 12:00:00 AM         | 7     |
* |                                 | PPPppp  | April 29th, 1453 at ...           | 7     |
* |                                 | PPPPpppp| Friday, April 29th, 1453 at ...   | 2,7   |
* Notes:
* 1. "Formatting" units (e.g. formatting quarter) in the default en-US locale
*    are the same as "stand-alone" units, but are different in some languages.
*    "Formatting" units are declined according to the rules of the language
*    in the context of a date. "Stand-alone" units are always nominative singular:
*
*    `format(new Date(2017, 10, 6), 'do LLLL', {locale: cs}) //=> '6. listopad'`
*
*    `format(new Date(2017, 10, 6), 'do MMMM', {locale: cs}) //=> '6. listopadu'`
*
* 2. Any sequence of the identical letters is a pattern, unless it is escaped by
*    the single quote characters (see below).
*    If the sequence is longer than listed in table (e.g. `EEEEEEEEEEE`)
*    the output will be the same as default pattern for this unit, usually
*    the longest one (in case of ISO weekdays, `EEEE`). Default patterns for units
*    are marked with "2" in the last column of the table.
*
*    `format(new Date(2017, 10, 6), 'MMM') //=> 'Nov'`
*
*    `format(new Date(2017, 10, 6), 'MMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMM') //=> 'N'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMM') //=> 'November'`
*
*    `format(new Date(2017, 10, 6), 'MMMMMMM') //=> 'November'`
*
* 3. Some patterns could be unlimited length (such as `yyyyyyyy`).
*    The output will be padded with zeros to match the length of the pattern.
*
*    `format(new Date(2017, 10, 6), 'yyyyyyyy') //=> '00002017'`
*
* 4. `QQQQQ` and `qqqqq` could be not strictly numerical in some locales.
*    These tokens represent the shortest form of the quarter.
*
* 5. The main difference between `y` and `u` patterns are B.C. years:
*
*    | Year | `y` | `u` |
*    |------|-----|-----|
*    | AC 1 |   1 |   1 |
*    | BC 1 |   1 |   0 |
*    | BC 2 |   2 |  -1 |
*
*    Also `yy` always returns the last two digits of a year,
*    while `uu` pads single digit years to 2 characters and returns other years unchanged:
*
*    | Year | `yy` | `uu` |
*    |------|------|------|
*    | 1    |   01 |   01 |
*    | 14   |   14 |   14 |
*    | 376  |   76 |  376 |
*    | 1453 |   53 | 1453 |
*
*    The same difference is true for local and ISO week-numbering years (`Y` and `R`),
*    except local week-numbering years are dependent on `options.weekStartsOn`
*    and `options.firstWeekContainsDate` (compare [getISOWeekYear](https://date-fns.org/docs/getISOWeekYear)
*    and [getWeekYear](https://date-fns.org/docs/getWeekYear)).
*
* 6. Specific non-location timezones are currently unavailable in `date-fns`,
*    so right now these tokens fall back to GMT timezones.
*
* 7. These patterns are not in the Unicode Technical Standard #35:
*    - `i`: ISO day of week
*    - `I`: ISO week of year
*    - `R`: ISO week-numbering year
*    - `t`: seconds timestamp
*    - `T`: milliseconds timestamp
*    - `o`: ordinal number modifier
*    - `P`: long localized date
*    - `p`: long localized time
*
* 8. `YY` and `YYYY` tokens represent week-numbering years but they are often confused with years.
*    You should enable `options.useAdditionalWeekYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* 9. `D` and `DD` tokens represent days of the year but they are often confused with days of the month.
*    You should enable `options.useAdditionalDayOfYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* @param date - The original date
* @param format - The string of tokens
* @param options - An object with options
*
* @returns The formatted date string
*
* @throws `date` must not be Invalid Date
* @throws `options.locale` must contain `localize` property
* @throws `options.locale` must contain `formatLong` property
* @throws use `yyyy` instead of `YYYY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `yy` instead of `YY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `d` instead of `D` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `dd` instead of `DD` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws format string contains an unescaped latin alphabet character
*
* @example
* // Represent 11 February 2014 in middle-endian format:
* const result = format(new Date(2014, 1, 11), 'MM/dd/yyyy')
* //=> '02/11/2014'
*
* @example
* // Represent 2 July 2014 in Esperanto:
* import { eoLocale } from 'date-fns/locale/eo'
* const result = format(new Date(2014, 6, 2), "do 'de' MMMM yyyy", {
*   locale: eoLocale
* })
* //=> '2-a de julio 2014'
*
* @example
* // Escape string by single quote characters:
* const result = format(new Date(2014, 6, 2, 15), "h 'o''clock'")
* //=> "3 o'clock"
*/
function format(date, formatStr, options) {
	var _ref, _options$locale, _ref2, _ref3, _ref4, _options$firstWeekCon, _options$locale2, _defaultOptions$local, _ref5, _ref6, _ref7, _options$weekStartsOn, _options$locale3, _defaultOptions$local2;
	const defaultOptions = getDefaultOptions$1();
	const locale = (_ref = (_options$locale = options === null || options === void 0 ? void 0 : options.locale) !== null && _options$locale !== void 0 ? _options$locale : defaultOptions.locale) !== null && _ref !== void 0 ? _ref : enUS;
	const firstWeekContainsDate = (_ref2 = (_ref3 = (_ref4 = (_options$firstWeekCon = options === null || options === void 0 ? void 0 : options.firstWeekContainsDate) !== null && _options$firstWeekCon !== void 0 ? _options$firstWeekCon : options === null || options === void 0 || (_options$locale2 = options.locale) === null || _options$locale2 === void 0 || (_options$locale2 = _options$locale2.options) === null || _options$locale2 === void 0 ? void 0 : _options$locale2.firstWeekContainsDate) !== null && _ref4 !== void 0 ? _ref4 : defaultOptions.firstWeekContainsDate) !== null && _ref3 !== void 0 ? _ref3 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.firstWeekContainsDate) !== null && _ref2 !== void 0 ? _ref2 : 1;
	const weekStartsOn = (_ref5 = (_ref6 = (_ref7 = (_options$weekStartsOn = options === null || options === void 0 ? void 0 : options.weekStartsOn) !== null && _options$weekStartsOn !== void 0 ? _options$weekStartsOn : options === null || options === void 0 || (_options$locale3 = options.locale) === null || _options$locale3 === void 0 || (_options$locale3 = _options$locale3.options) === null || _options$locale3 === void 0 ? void 0 : _options$locale3.weekStartsOn) !== null && _ref7 !== void 0 ? _ref7 : defaultOptions.weekStartsOn) !== null && _ref6 !== void 0 ? _ref6 : (_defaultOptions$local2 = defaultOptions.locale) === null || _defaultOptions$local2 === void 0 || (_defaultOptions$local2 = _defaultOptions$local2.options) === null || _defaultOptions$local2 === void 0 ? void 0 : _defaultOptions$local2.weekStartsOn) !== null && _ref5 !== void 0 ? _ref5 : 0;
	const originalDate = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	if (!isValid(originalDate)) throw new RangeError("Invalid time value");
	let parts = formatStr.match(longFormattingTokensRegExp$1).map((substring) => {
		const firstCharacter = substring[0];
		if (firstCharacter === "p" || firstCharacter === "P") {
			const longFormatter = longFormatters[firstCharacter];
			return longFormatter(substring, locale.formatLong);
		}
		return substring;
	}).join("").match(formattingTokensRegExp$1).map((substring) => {
		if (substring === "''") return {
			isToken: false,
			value: "'"
		};
		const firstCharacter = substring[0];
		if (firstCharacter === "'") return {
			isToken: false,
			value: cleanEscapedString$1(substring)
		};
		if (formatters[firstCharacter]) return {
			isToken: true,
			value: substring
		};
		if (firstCharacter.match(unescapedLatinCharacterRegExp$1)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + firstCharacter + "`");
		return {
			isToken: false,
			value: substring
		};
	});
	if (locale.localize.preprocessor) parts = locale.localize.preprocessor(originalDate, parts);
	const formatterOptions = {
		firstWeekContainsDate,
		weekStartsOn,
		locale
	};
	return parts.map((part) => {
		if (!part.isToken) return part.value;
		const token = part.value;
		if (!(options === null || options === void 0 ? void 0 : options.useAdditionalWeekYearTokens) && isProtectedWeekYearToken(token) || !(options === null || options === void 0 ? void 0 : options.useAdditionalDayOfYearTokens) && isProtectedDayOfYearToken(token)) warnOrThrowProtectedError(token, formatStr, String(date));
		const formatter = formatters[token[0]];
		return formatter(originalDate, token, locale.localize, formatterOptions);
	}).join("");
}
function cleanEscapedString$1(input) {
	const matched = input.match(escapedStringRegExp$1);
	if (!matched) return input;
	return matched[1].replace(doubleQuoteRegExp$1, "'");
}
// node_modules/date-fns/getDaysInMonth.js
/**
* The {@link getDaysInMonth} function options.
*/
/**
* @name getDaysInMonth
* @category Month Helpers
* @summary Get the number of days in a month of the given date.
*
* @description
* Get the number of days in a month of the given date, considering the context if provided.
*
* @param date - The given date
* @param options - An object with options
*
* @returns The number of days in a month
*
* @example
* // How many days are in February 2000?
* const result = getDaysInMonth(new Date(2000, 1))
* //=> 29
*/
function getDaysInMonth(date, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const year = _date.getFullYear();
	const monthIndex = _date.getMonth();
	const lastDayOfMonth = constructFrom(_date, 0);
	lastDayOfMonth.setFullYear(year, monthIndex + 1, 0);
	lastDayOfMonth.setHours(0, 0, 0, 0);
	return lastDayOfMonth.getDate();
}
// node_modules/date-fns/getDefaultOptions.js
/**
* @name getDefaultOptions
* @category Common Helpers
* @summary Get default options.
* @pure false
*
* @description
* Returns an object that contains defaults for
* `options.locale`, `options.weekStartsOn` and `options.firstWeekContainsDate`
* arguments for all functions.
*
* You can change these with [setDefaultOptions](https://date-fns.org/docs/setDefaultOptions).
*
* @returns The default options
*
* @example
* const result = getDefaultOptions()
* //=> {}
*
* @example
* setDefaultOptions({ weekStarsOn: 1, firstWeekContainsDate: 4 })
* const result = getDefaultOptions()
* //=> { weekStarsOn: 1, firstWeekContainsDate: 4 }
*/
function getDefaultOptions() {
	return Object.assign({}, getDefaultOptions$1());
}
// node_modules/date-fns/getISODay.js
/**
* The {@link getISODay} function options.
*/
/**
* @name getISODay
* @category Weekday Helpers
* @summary Get the day of the ISO week of the given date.
*
* @description
* Get the day of the ISO week of the given date,
* which is 7 for Sunday, 1 for Monday etc.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @param date - The given date
* @param options - An object with options
*
* @returns The day of ISO week
*
* @example
* // Which day of the ISO week is 26 February 2012?
* const result = getISODay(new Date(2012, 1, 26))
* //=> 7
*/
function getISODay(date, options) {
	const day = toDate(date, options === null || options === void 0 ? void 0 : options.in).getDay();
	return day === 0 ? 7 : day;
}
// node_modules/date-fns/isFirstDayOfMonth.js
/**
* The {@link isFirstDayOfMonth} function options.
*/
/**
* @name isFirstDayOfMonth
* @category Month Helpers
* @summary Is the given date the first day of a month?
*
* @description
* Is the given date the first day of a month?
*
* @param date - The date to check
* @param options - An object with options
*
* @returns The date is the first day of a month
*
* @example
* // Is 1 September 2014 the first day of a month?
* const result = isFirstDayOfMonth(new Date(2014, 8, 1))
* //=> true
*/
function isFirstDayOfMonth(date, options) {
	return toDate(date, options === null || options === void 0 ? void 0 : options.in).getDate() === 1;
}
// node_modules/date-fns/transpose.js
/**
* @name transpose
* @category Generic Helpers
* @summary Transpose the date to the given constructor.
*
* @description
* The function transposes the date to the given constructor. It helps you
* to transpose the date in the system time zone to say `UTCDate` or any other
* date extension.
*
* @typeParam InputDate - The input `Date` type derived from the passed argument.
* @typeParam ResultDate - The result `Date` type derived from the passed constructor.
*
* @param date - The date to use values from
* @param constructor - The date constructor to use
*
* @returns Date transposed to the given constructor
*
* @example
* // Create July 10, 2022 00:00 in locale time zone
* const date = new Date(2022, 6, 10)
* //=> 'Sun Jul 10 2022 00:00:00 GMT+0800 (Singapore Standard Time)'
*
* @example
* // Transpose the date to July 10, 2022 00:00 in UTC
* transpose(date, UTCDate)
* //=> 'Sun Jul 10 2022 00:00:00 GMT+0000 (Coordinated Universal Time)'
*/
function transpose(date, constructor) {
	const date_ = isConstructor(constructor) ? new constructor(0) : constructFrom(constructor, 0);
	date_.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
	date_.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
	return date_;
}
function isConstructor(constructor) {
	var _constructor$prototyp;
	return typeof constructor === "function" && ((_constructor$prototyp = constructor.prototype) === null || _constructor$prototyp === void 0 ? void 0 : _constructor$prototyp.constructor) === constructor;
}
// node_modules/date-fns/parse/_lib/Setter.js
var TIMEZONE_UNIT_PRIORITY = 10;
var Setter = class {
	constructor() {
		_defineProperty(this, "subPriority", 0);
	}
	validate(_utcDate, _options) {
		return true;
	}
};
var ValueSetter = class extends Setter {
	constructor(value, validateValue, setValue, priority, subPriority) {
		super();
		this.value = value;
		this.validateValue = validateValue;
		this.setValue = setValue;
		this.priority = priority;
		if (subPriority) this.subPriority = subPriority;
	}
	validate(date, options) {
		return this.validateValue(date, this.value, options);
	}
	set(date, flags, options) {
		return this.setValue(date, flags, this.value, options);
	}
};
var DateTimezoneSetter = class extends Setter {
	constructor(context, reference) {
		super();
		_defineProperty(this, "priority", TIMEZONE_UNIT_PRIORITY);
		_defineProperty(this, "subPriority", -1);
		this.context = context || ((date) => constructFrom(reference, date));
	}
	set(date, flags) {
		if (flags.timestampIsSet) return date;
		return constructFrom(date, transpose(date, this.context));
	}
};
// node_modules/date-fns/parse/_lib/Parser.js
var Parser = class {
	run(dateString, token, match, options) {
		const result = this.parse(dateString, token, match, options);
		if (!result) return null;
		return {
			setter: new ValueSetter(result.value, this.validate, this.set, this.priority, this.subPriority),
			rest: result.rest
		};
	}
	validate(_utcDate, _value, _options) {
		return true;
	}
};
// node_modules/date-fns/parse/_lib/parsers/EraParser.js
var EraParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 140);
		_defineProperty(this, "incompatibleTokens", [
			"R",
			"u",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "G":
			case "GG":
			case "GGG": return match.era(dateString, { width: "abbreviated" }) || match.era(dateString, { width: "narrow" });
			case "GGGGG": return match.era(dateString, { width: "narrow" });
			default: return match.era(dateString, { width: "wide" }) || match.era(dateString, { width: "abbreviated" }) || match.era(dateString, { width: "narrow" });
		}
	}
	set(date, flags, value) {
		flags.era = value;
		date.setFullYear(value, 0, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/constants.js
var numericPatterns = {
	month: /^(1[0-2]|0?\d)/,
	date: /^(3[0-1]|[0-2]?\d)/,
	dayOfYear: /^(36[0-6]|3[0-5]\d|[0-2]?\d?\d)/,
	week: /^(5[0-3]|[0-4]?\d)/,
	hour23h: /^(2[0-3]|[0-1]?\d)/,
	hour24h: /^(2[0-4]|[0-1]?\d)/,
	hour11h: /^(1[0-1]|0?\d)/,
	hour12h: /^(1[0-2]|0?\d)/,
	minute: /^[0-5]?\d/,
	second: /^[0-5]?\d/,
	singleDigit: /^\d/,
	twoDigits: /^\d{1,2}/,
	threeDigits: /^\d{1,3}/,
	fourDigits: /^\d{1,4}/,
	anyDigitsSigned: /^-?\d+/,
	singleDigitSigned: /^-?\d/,
	twoDigitsSigned: /^-?\d{1,2}/,
	threeDigitsSigned: /^-?\d{1,3}/,
	fourDigitsSigned: /^-?\d{1,4}/
};
var timezonePatterns = {
	basicOptionalMinutes: /^([+-])(\d{2})(\d{2})?|Z/,
	basic: /^([+-])(\d{2})(\d{2})|Z/,
	basicOptionalSeconds: /^([+-])(\d{2})(\d{2})((\d{2}))?|Z/,
	extended: /^([+-])(\d{2}):(\d{2})|Z/,
	extendedOptionalSeconds: /^([+-])(\d{2}):(\d{2})(:(\d{2}))?|Z/
};
// node_modules/date-fns/parse/_lib/utils.js
function mapValue(parseFnResult, mapFn) {
	if (!parseFnResult) return parseFnResult;
	return {
		value: mapFn(parseFnResult.value),
		rest: parseFnResult.rest
	};
}
function parseNumericPattern(pattern, dateString) {
	const matchResult = dateString.match(pattern);
	if (!matchResult) return null;
	return {
		value: parseInt(matchResult[0], 10),
		rest: dateString.slice(matchResult[0].length)
	};
}
function parseTimezonePattern(pattern, dateString) {
	const matchResult = dateString.match(pattern);
	if (!matchResult) return null;
	if (matchResult[0] === "Z") return {
		value: 0,
		rest: dateString.slice(1)
	};
	const sign = matchResult[1] === "+" ? 1 : -1;
	const hours = matchResult[2] ? parseInt(matchResult[2], 10) : 0;
	const minutes = matchResult[3] ? parseInt(matchResult[3], 10) : 0;
	const seconds = matchResult[5] ? parseInt(matchResult[5], 10) : 0;
	return {
		value: sign * (hours * millisecondsInHour + minutes * millisecondsInMinute + seconds * millisecondsInSecond),
		rest: dateString.slice(matchResult[0].length)
	};
}
function parseAnyDigitsSigned(dateString) {
	return parseNumericPattern(numericPatterns.anyDigitsSigned, dateString);
}
function parseNDigits(n, dateString) {
	switch (n) {
		case 1: return parseNumericPattern(numericPatterns.singleDigit, dateString);
		case 2: return parseNumericPattern(numericPatterns.twoDigits, dateString);
		case 3: return parseNumericPattern(numericPatterns.threeDigits, dateString);
		case 4: return parseNumericPattern(numericPatterns.fourDigits, dateString);
		default: return parseNumericPattern(new RegExp("^\\d{1," + n + "}"), dateString);
	}
}
function parseNDigitsSigned(n, dateString) {
	switch (n) {
		case 1: return parseNumericPattern(numericPatterns.singleDigitSigned, dateString);
		case 2: return parseNumericPattern(numericPatterns.twoDigitsSigned, dateString);
		case 3: return parseNumericPattern(numericPatterns.threeDigitsSigned, dateString);
		case 4: return parseNumericPattern(numericPatterns.fourDigitsSigned, dateString);
		default: return parseNumericPattern(new RegExp("^-?\\d{1," + n + "}"), dateString);
	}
}
function dayPeriodEnumToHours(dayPeriod) {
	switch (dayPeriod) {
		case "morning": return 4;
		case "evening": return 17;
		case "pm":
		case "noon":
		case "afternoon": return 12;
		default: return 0;
	}
}
function normalizeTwoDigitYear(twoDigitYear, currentYear) {
	const isCommonEra = currentYear > 0;
	const absCurrentYear = isCommonEra ? currentYear : 1 - currentYear;
	let result;
	if (absCurrentYear <= 50) result = twoDigitYear || 100;
	else {
		const rangeEnd = absCurrentYear + 50;
		const rangeEndCentury = Math.trunc(rangeEnd / 100) * 100;
		const isPreviousCentury = twoDigitYear >= rangeEnd % 100;
		result = twoDigitYear + rangeEndCentury - (isPreviousCentury ? 100 : 0);
	}
	return isCommonEra ? result : 1 - result;
}
function isLeapYearIndex(year) {
	return year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
}
// node_modules/date-fns/parse/_lib/parsers/YearParser.js
var YearParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 130);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"u",
			"w",
			"I",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		const valueCallback = (year) => ({
			year,
			isTwoDigitYear: token === "yy"
		});
		switch (token) {
			case "y": return mapValue(parseNDigits(4, dateString), valueCallback);
			case "yo": return mapValue(match.ordinalNumber(dateString, { unit: "year" }), valueCallback);
			default: return mapValue(parseNDigits(token.length, dateString), valueCallback);
		}
	}
	validate(_date, value) {
		return value.isTwoDigitYear || value.year > 0;
	}
	set(date, flags, value) {
		const currentYear = date.getFullYear();
		if (value.isTwoDigitYear) {
			const normalizedTwoDigitYear = normalizeTwoDigitYear(value.year, currentYear);
			date.setFullYear(normalizedTwoDigitYear, 0, 1);
			date.setHours(0, 0, 0, 0);
			return date;
		}
		const year = !("era" in flags) || flags.era === 1 ? value.year : 1 - value.year;
		date.setFullYear(year, 0, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/LocalWeekYearParser.js
var LocalWeekYearParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 130);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"R",
			"u",
			"Q",
			"q",
			"M",
			"L",
			"I",
			"d",
			"D",
			"i",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		const valueCallback = (year) => ({
			year,
			isTwoDigitYear: token === "YY"
		});
		switch (token) {
			case "Y": return mapValue(parseNDigits(4, dateString), valueCallback);
			case "Yo": return mapValue(match.ordinalNumber(dateString, { unit: "year" }), valueCallback);
			default: return mapValue(parseNDigits(token.length, dateString), valueCallback);
		}
	}
	validate(_date, value) {
		return value.isTwoDigitYear || value.year > 0;
	}
	set(date, flags, value, options) {
		const currentYear = getWeekYear(date, options);
		if (value.isTwoDigitYear) {
			const normalizedTwoDigitYear = normalizeTwoDigitYear(value.year, currentYear);
			date.setFullYear(normalizedTwoDigitYear, 0, options.firstWeekContainsDate);
			date.setHours(0, 0, 0, 0);
			return startOfWeek(date, options);
		}
		const year = !("era" in flags) || flags.era === 1 ? value.year : 1 - value.year;
		date.setFullYear(year, 0, options.firstWeekContainsDate);
		date.setHours(0, 0, 0, 0);
		return startOfWeek(date, options);
	}
};
// node_modules/date-fns/parse/_lib/parsers/ISOWeekYearParser.js
var ISOWeekYearParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 130);
		_defineProperty(this, "incompatibleTokens", [
			"G",
			"y",
			"Y",
			"u",
			"Q",
			"q",
			"M",
			"L",
			"w",
			"d",
			"D",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token) {
		if (token === "R") return parseNDigitsSigned(4, dateString);
		return parseNDigitsSigned(token.length, dateString);
	}
	set(date, _flags, value) {
		const firstWeekOfYear = constructFrom(date, 0);
		firstWeekOfYear.setFullYear(value, 0, 4);
		firstWeekOfYear.setHours(0, 0, 0, 0);
		return startOfISOWeek(firstWeekOfYear);
	}
};
// node_modules/date-fns/parse/_lib/parsers/ExtendedYearParser.js
var ExtendedYearParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 130);
		_defineProperty(this, "incompatibleTokens", [
			"G",
			"y",
			"Y",
			"R",
			"w",
			"I",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token) {
		if (token === "u") return parseNDigitsSigned(4, dateString);
		return parseNDigitsSigned(token.length, dateString);
	}
	set(date, _flags, value) {
		date.setFullYear(value, 0, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/QuarterParser.js
var QuarterParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 120);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"q",
			"M",
			"L",
			"w",
			"I",
			"d",
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "Q":
			case "QQ": return parseNDigits(token.length, dateString);
			case "Qo": return match.ordinalNumber(dateString, { unit: "quarter" });
			case "QQQ": return match.quarter(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.quarter(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "QQQQQ": return match.quarter(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.quarter(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.quarter(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.quarter(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 4;
	}
	set(date, _flags, value) {
		date.setMonth((value - 1) * 3, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/StandAloneQuarterParser.js
var StandAloneQuarterParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 120);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"Q",
			"M",
			"L",
			"w",
			"I",
			"d",
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "q":
			case "qq": return parseNDigits(token.length, dateString);
			case "qo": return match.ordinalNumber(dateString, { unit: "quarter" });
			case "qqq": return match.quarter(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.quarter(dateString, {
				width: "narrow",
				context: "standalone"
			});
			case "qqqqq": return match.quarter(dateString, {
				width: "narrow",
				context: "standalone"
			});
			default: return match.quarter(dateString, {
				width: "wide",
				context: "standalone"
			}) || match.quarter(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.quarter(dateString, {
				width: "narrow",
				context: "standalone"
			});
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 4;
	}
	set(date, _flags, value) {
		date.setMonth((value - 1) * 3, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/MonthParser.js
var MonthParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"q",
			"Q",
			"L",
			"w",
			"I",
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
		_defineProperty(this, "priority", 110);
	}
	parse(dateString, token, match) {
		const valueCallback = (value) => value - 1;
		switch (token) {
			case "M": return mapValue(parseNumericPattern(numericPatterns.month, dateString), valueCallback);
			case "MM": return mapValue(parseNDigits(2, dateString), valueCallback);
			case "Mo": return mapValue(match.ordinalNumber(dateString, { unit: "month" }), valueCallback);
			case "MMM": return match.month(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.month(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "MMMMM": return match.month(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.month(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.month(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.month(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 11;
	}
	set(date, _flags, value) {
		date.setMonth(value, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/StandAloneMonthParser.js
var StandAloneMonthParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 110);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"q",
			"Q",
			"M",
			"w",
			"I",
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		const valueCallback = (value) => value - 1;
		switch (token) {
			case "L": return mapValue(parseNumericPattern(numericPatterns.month, dateString), valueCallback);
			case "LL": return mapValue(parseNDigits(2, dateString), valueCallback);
			case "Lo": return mapValue(match.ordinalNumber(dateString, { unit: "month" }), valueCallback);
			case "LLL": return match.month(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.month(dateString, {
				width: "narrow",
				context: "standalone"
			});
			case "LLLLL": return match.month(dateString, {
				width: "narrow",
				context: "standalone"
			});
			default: return match.month(dateString, {
				width: "wide",
				context: "standalone"
			}) || match.month(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.month(dateString, {
				width: "narrow",
				context: "standalone"
			});
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 11;
	}
	set(date, _flags, value) {
		date.setMonth(value, 1);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/setWeek.js
/**
* The {@link setWeek} function options.
*/
/**
* @name setWeek
* @category Week Helpers
* @summary Set the local week to the given date.
*
* @description
* Set the local week to the given date, saving the weekday number.
* The exact calculation depends on the values of
* `options.weekStartsOn` (which is the index of the first day of the week)
* and `options.firstWeekContainsDate` (which is the day of January, which is always in
* the first week of the week-numbering year)
*
* Week numbering: https://en.wikipedia.org/wiki/Week#The_ISO_week_date_system
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param week - The week of the new date
* @param options - An object with options
*
* @returns The new date with the local week set
*
* @example
* // Set the 1st week to 2 January 2005 with default options:
* const result = setWeek(new Date(2005, 0, 2), 1)
* //=> Sun Dec 26 2004 00:00:00
*
* @example
* // Set the 1st week to 2 January 2005,
* // if Monday is the first day of the week,
* // and the first week of the year always contains 4 January:
* const result = setWeek(new Date(2005, 0, 2), 1, {
*   weekStartsOn: 1,
*   firstWeekContainsDate: 4
* })
* //=> Sun Jan 4 2004 00:00:00
*/
function setWeek(date, week, options) {
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const diff = getWeek(date_, options) - week;
	date_.setDate(date_.getDate() - diff * 7);
	return toDate(date_, options === null || options === void 0 ? void 0 : options.in);
}
// node_modules/date-fns/parse/_lib/parsers/LocalWeekParser.js
var LocalWeekParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 100);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"R",
			"u",
			"q",
			"Q",
			"M",
			"L",
			"I",
			"d",
			"D",
			"i",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "w": return parseNumericPattern(numericPatterns.week, dateString);
			case "wo": return match.ordinalNumber(dateString, { unit: "week" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 53;
	}
	set(date, _flags, value, options) {
		return startOfWeek(setWeek(date, value, options), options);
	}
};
// node_modules/date-fns/setISOWeek.js
/**
* The {@link setISOWeek} function options.
*/
/**
* @name setISOWeek
* @category ISO Week Helpers
* @summary Set the ISO week to the given date.
*
* @description
* Set the ISO week to the given date, saving the weekday number.
*
* ISO week-numbering year: http://en.wikipedia.org/wiki/ISO_week_date
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The `Date` type of the context function.
*
* @param date - The date to be changed
* @param week - The ISO week of the new date
* @param options - An object with options
*
* @returns The new date with the ISO week set
*
* @example
* // Set the 53rd ISO week to 7 August 2004:
* const result = setISOWeek(new Date(2004, 7, 7), 53)
* //=> Sat Jan 01 2005 00:00:00
*/
function setISOWeek(date, week, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const diff = getISOWeek(_date, options) - week;
	_date.setDate(_date.getDate() - diff * 7);
	return _date;
}
// node_modules/date-fns/parse/_lib/parsers/ISOWeekParser.js
var ISOWeekParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 100);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"Y",
			"u",
			"q",
			"Q",
			"M",
			"L",
			"w",
			"d",
			"D",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "I": return parseNumericPattern(numericPatterns.week, dateString);
			case "Io": return match.ordinalNumber(dateString, { unit: "week" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 53;
	}
	set(date, _flags, value) {
		return startOfISOWeek(setISOWeek(date, value));
	}
};
// node_modules/date-fns/parse/_lib/parsers/DateParser.js
var DAYS_IN_MONTH = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
var DAYS_IN_MONTH_LEAP_YEAR = [
	31,
	29,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
var DateParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "subPriority", 1);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"q",
			"Q",
			"w",
			"I",
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "d": return parseNumericPattern(numericPatterns.date, dateString);
			case "do": return match.ordinalNumber(dateString, { unit: "date" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(date, value) {
		const isLeapYear = isLeapYearIndex(date.getFullYear());
		const month = date.getMonth();
		if (isLeapYear) return value >= 1 && value <= DAYS_IN_MONTH_LEAP_YEAR[month];
		else return value >= 1 && value <= DAYS_IN_MONTH[month];
	}
	set(date, _flags, value) {
		date.setDate(value);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/DayOfYearParser.js
var DayOfYearParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "subpriority", 1);
		_defineProperty(this, "incompatibleTokens", [
			"Y",
			"R",
			"q",
			"Q",
			"M",
			"L",
			"w",
			"I",
			"d",
			"E",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "D":
			case "DD": return parseNumericPattern(numericPatterns.dayOfYear, dateString);
			case "Do": return match.ordinalNumber(dateString, { unit: "date" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(date, value) {
		if (isLeapYearIndex(date.getFullYear())) return value >= 1 && value <= 366;
		else return value >= 1 && value <= 365;
	}
	set(date, _flags, value) {
		date.setMonth(0, value);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/setDay.js
/**
* The {@link setDay} function options.
*/
/**
* @name setDay
* @category Weekday Helpers
* @summary Set the day of the week to the given date.
*
* @description
* Set the day of the week to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param day - The day of the week of the new date
* @param options - An object with options.
*
* @returns The new date with the day of the week set
*
* @example
* // Set week day to Sunday, with the default weekStartsOn of Sunday:
* const result = setDay(new Date(2014, 8, 1), 0)
* //=> Sun Aug 31 2014 00:00:00
*
* @example
* // Set week day to Sunday, with a weekStartsOn of Monday:
* const result = setDay(new Date(2014, 8, 1), 0, { weekStartsOn: 1 })
* //=> Sun Sep 07 2014 00:00:00
*/
function setDay(date, day, options) {
	var _ref, _ref2, _ref3, _options$weekStartsOn, _options$locale, _defaultOptions$local;
	const defaultOptions = getDefaultOptions$1();
	const weekStartsOn = (_ref = (_ref2 = (_ref3 = (_options$weekStartsOn = options === null || options === void 0 ? void 0 : options.weekStartsOn) !== null && _options$weekStartsOn !== void 0 ? _options$weekStartsOn : options === null || options === void 0 || (_options$locale = options.locale) === null || _options$locale === void 0 || (_options$locale = _options$locale.options) === null || _options$locale === void 0 ? void 0 : _options$locale.weekStartsOn) !== null && _ref3 !== void 0 ? _ref3 : defaultOptions.weekStartsOn) !== null && _ref2 !== void 0 ? _ref2 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.weekStartsOn) !== null && _ref !== void 0 ? _ref : 0;
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const currentDay = date_.getDay();
	const dayIndex = (day % 7 + 7) % 7;
	const delta = 7 - weekStartsOn;
	return addDays(date_, day < 0 || day > 6 ? day - (currentDay + delta) % 7 : (dayIndex + delta) % 7 - (currentDay + delta) % 7, options);
}
// node_modules/date-fns/parse/_lib/parsers/DayParser.js
var DayParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "incompatibleTokens", [
			"D",
			"i",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "E":
			case "EE":
			case "EEE": return match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "EEEEE": return match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "EEEEEE": return match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.day(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 6;
	}
	set(date, _flags, value, options) {
		date = setDay(date, value, options);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/LocalDayParser.js
var LocalDayParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"R",
			"u",
			"q",
			"Q",
			"M",
			"L",
			"I",
			"d",
			"D",
			"E",
			"i",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match, options) {
		const valueCallback = (value) => {
			const wholeWeekDays = Math.floor((value - 1) / 7) * 7;
			return (value + options.weekStartsOn + 6) % 7 + wholeWeekDays;
		};
		switch (token) {
			case "e":
			case "ee": return mapValue(parseNDigits(token.length, dateString), valueCallback);
			case "eo": return mapValue(match.ordinalNumber(dateString, { unit: "day" }), valueCallback);
			case "eee": return match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "eeeee": return match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "eeeeee": return match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.day(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 6;
	}
	set(date, _flags, value, options) {
		date = setDay(date, value, options);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/StandAloneLocalDayParser.js
var StandAloneLocalDayParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"R",
			"u",
			"q",
			"Q",
			"M",
			"L",
			"I",
			"d",
			"D",
			"E",
			"i",
			"e",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match, options) {
		const valueCallback = (value) => {
			const wholeWeekDays = Math.floor((value - 1) / 7) * 7;
			return (value + options.weekStartsOn + 6) % 7 + wholeWeekDays;
		};
		switch (token) {
			case "c":
			case "cc": return mapValue(parseNDigits(token.length, dateString), valueCallback);
			case "co": return mapValue(match.ordinalNumber(dateString, { unit: "day" }), valueCallback);
			case "ccc": return match.day(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.day(dateString, {
				width: "short",
				context: "standalone"
			}) || match.day(dateString, {
				width: "narrow",
				context: "standalone"
			});
			case "ccccc": return match.day(dateString, {
				width: "narrow",
				context: "standalone"
			});
			case "cccccc": return match.day(dateString, {
				width: "short",
				context: "standalone"
			}) || match.day(dateString, {
				width: "narrow",
				context: "standalone"
			});
			default: return match.day(dateString, {
				width: "wide",
				context: "standalone"
			}) || match.day(dateString, {
				width: "abbreviated",
				context: "standalone"
			}) || match.day(dateString, {
				width: "short",
				context: "standalone"
			}) || match.day(dateString, {
				width: "narrow",
				context: "standalone"
			});
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 6;
	}
	set(date, _flags, value, options) {
		date = setDay(date, value, options);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/setISODay.js
/**
* The {@link setISODay} function options.
*/
/**
* @name setISODay
* @category Weekday Helpers
* @summary Set the day of the ISO week to the given date.
*
* @description
* Set the day of the ISO week to the given date.
* ISO week starts with Monday.
* 7 is the index of Sunday, 1 is the index of Monday, etc.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param day - The day of the ISO week of the new date
* @param options - An object with options
*
* @returns The new date with the day of the ISO week set
*
* @example
* // Set Sunday to 1 September 2014:
* const result = setISODay(new Date(2014, 8, 1), 7)
* //=> Sun Sep 07 2014 00:00:00
*/
function setISODay(date, day, options) {
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	return addDays(date_, day - getISODay(date_, options), options);
}
// node_modules/date-fns/parse/_lib/parsers/ISODayParser.js
var ISODayParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 90);
		_defineProperty(this, "incompatibleTokens", [
			"y",
			"Y",
			"u",
			"q",
			"Q",
			"M",
			"L",
			"w",
			"d",
			"D",
			"E",
			"e",
			"c",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		const valueCallback = (value) => {
			if (value === 0) return 7;
			return value;
		};
		switch (token) {
			case "i":
			case "ii": return parseNDigits(token.length, dateString);
			case "io": return match.ordinalNumber(dateString, { unit: "day" });
			case "iii": return mapValue(match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			}), valueCallback);
			case "iiiii": return mapValue(match.day(dateString, {
				width: "narrow",
				context: "formatting"
			}), valueCallback);
			case "iiiiii": return mapValue(match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			}), valueCallback);
			default: return mapValue(match.day(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.day(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.day(dateString, {
				width: "short",
				context: "formatting"
			}) || match.day(dateString, {
				width: "narrow",
				context: "formatting"
			}), valueCallback);
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 7;
	}
	set(date, _flags, value) {
		date = setISODay(date, value);
		date.setHours(0, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/AMPMParser.js
var AMPMParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 80);
		_defineProperty(this, "incompatibleTokens", [
			"b",
			"B",
			"H",
			"k",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "a":
			case "aa":
			case "aaa": return match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "aaaaa": return match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.dayPeriod(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	set(date, _flags, value) {
		date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/AMPMMidnightParser.js
var AMPMMidnightParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 80);
		_defineProperty(this, "incompatibleTokens", [
			"a",
			"B",
			"H",
			"k",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "b":
			case "bb":
			case "bbb": return match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "bbbbb": return match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.dayPeriod(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	set(date, _flags, value) {
		date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/DayPeriodParser.js
var DayPeriodParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 80);
		_defineProperty(this, "incompatibleTokens", [
			"a",
			"b",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "B":
			case "BB":
			case "BBB": return match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			case "BBBBB": return match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
			default: return match.dayPeriod(dateString, {
				width: "wide",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "abbreviated",
				context: "formatting"
			}) || match.dayPeriod(dateString, {
				width: "narrow",
				context: "formatting"
			});
		}
	}
	set(date, _flags, value) {
		date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/Hour1to12Parser.js
var Hour1to12Parser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 70);
		_defineProperty(this, "incompatibleTokens", [
			"H",
			"K",
			"k",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "h": return parseNumericPattern(numericPatterns.hour12h, dateString);
			case "ho": return match.ordinalNumber(dateString, { unit: "hour" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 12;
	}
	set(date, _flags, value) {
		const isPM = date.getHours() >= 12;
		if (isPM && value < 12) date.setHours(value + 12, 0, 0, 0);
		else if (!isPM && value === 12) date.setHours(0, 0, 0, 0);
		else date.setHours(value, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/Hour0to23Parser.js
var Hour0to23Parser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 70);
		_defineProperty(this, "incompatibleTokens", [
			"a",
			"b",
			"h",
			"K",
			"k",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "H": return parseNumericPattern(numericPatterns.hour23h, dateString);
			case "Ho": return match.ordinalNumber(dateString, { unit: "hour" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 23;
	}
	set(date, _flags, value) {
		date.setHours(value, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/Hour0To11Parser.js
var Hour0To11Parser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 70);
		_defineProperty(this, "incompatibleTokens", [
			"h",
			"H",
			"k",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "K": return parseNumericPattern(numericPatterns.hour11h, dateString);
			case "Ko": return match.ordinalNumber(dateString, { unit: "hour" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 11;
	}
	set(date, _flags, value) {
		if (date.getHours() >= 12 && value < 12) date.setHours(value + 12, 0, 0, 0);
		else date.setHours(value, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/Hour1To24Parser.js
var Hour1To24Parser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 70);
		_defineProperty(this, "incompatibleTokens", [
			"a",
			"b",
			"h",
			"H",
			"K",
			"t",
			"T"
		]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "k": return parseNumericPattern(numericPatterns.hour24h, dateString);
			case "ko": return match.ordinalNumber(dateString, { unit: "hour" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 1 && value <= 24;
	}
	set(date, _flags, value) {
		const hours = value <= 24 ? value % 24 : value;
		date.setHours(hours, 0, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/MinuteParser.js
var MinuteParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 60);
		_defineProperty(this, "incompatibleTokens", ["t", "T"]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "m": return parseNumericPattern(numericPatterns.minute, dateString);
			case "mo": return match.ordinalNumber(dateString, { unit: "minute" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 59;
	}
	set(date, _flags, value) {
		date.setMinutes(value, 0, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/SecondParser.js
var SecondParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 50);
		_defineProperty(this, "incompatibleTokens", ["t", "T"]);
	}
	parse(dateString, token, match) {
		switch (token) {
			case "s": return parseNumericPattern(numericPatterns.second, dateString);
			case "so": return match.ordinalNumber(dateString, { unit: "second" });
			default: return parseNDigits(token.length, dateString);
		}
	}
	validate(_date, value) {
		return value >= 0 && value <= 59;
	}
	set(date, _flags, value) {
		date.setSeconds(value, 0);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/FractionOfSecondParser.js
var FractionOfSecondParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 30);
		_defineProperty(this, "incompatibleTokens", ["t", "T"]);
	}
	parse(dateString, token) {
		const valueCallback = (value) => Math.trunc(value * Math.pow(10, -token.length + 3));
		return mapValue(parseNDigits(token.length, dateString), valueCallback);
	}
	set(date, _flags, value) {
		date.setMilliseconds(value);
		return date;
	}
};
// node_modules/date-fns/parse/_lib/parsers/ISOTimezoneWithZParser.js
var ISOTimezoneWithZParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 10);
		_defineProperty(this, "incompatibleTokens", [
			"t",
			"T",
			"x"
		]);
	}
	parse(dateString, token) {
		switch (token) {
			case "X": return parseTimezonePattern(timezonePatterns.basicOptionalMinutes, dateString);
			case "XX": return parseTimezonePattern(timezonePatterns.basic, dateString);
			case "XXXX": return parseTimezonePattern(timezonePatterns.basicOptionalSeconds, dateString);
			case "XXXXX": return parseTimezonePattern(timezonePatterns.extendedOptionalSeconds, dateString);
			default: return parseTimezonePattern(timezonePatterns.extended, dateString);
		}
	}
	set(date, flags, value) {
		if (flags.timestampIsSet) return date;
		return constructFrom(date, date.getTime() - getTimezoneOffsetInMilliseconds(date) - value);
	}
};
// node_modules/date-fns/parse/_lib/parsers/ISOTimezoneParser.js
var ISOTimezoneParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 10);
		_defineProperty(this, "incompatibleTokens", [
			"t",
			"T",
			"X"
		]);
	}
	parse(dateString, token) {
		switch (token) {
			case "x": return parseTimezonePattern(timezonePatterns.basicOptionalMinutes, dateString);
			case "xx": return parseTimezonePattern(timezonePatterns.basic, dateString);
			case "xxxx": return parseTimezonePattern(timezonePatterns.basicOptionalSeconds, dateString);
			case "xxxxx": return parseTimezonePattern(timezonePatterns.extendedOptionalSeconds, dateString);
			default: return parseTimezonePattern(timezonePatterns.extended, dateString);
		}
	}
	set(date, flags, value) {
		if (flags.timestampIsSet) return date;
		return constructFrom(date, date.getTime() - getTimezoneOffsetInMilliseconds(date) - value);
	}
};
// node_modules/date-fns/parse/_lib/parsers/TimestampSecondsParser.js
var TimestampSecondsParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 40);
		_defineProperty(this, "incompatibleTokens", "*");
	}
	parse(dateString) {
		return parseAnyDigitsSigned(dateString);
	}
	set(date, _flags, value) {
		return [constructFrom(date, value * 1e3), { timestampIsSet: true }];
	}
};
// node_modules/date-fns/parse/_lib/parsers/TimestampMillisecondsParser.js
var TimestampMillisecondsParser = class extends Parser {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "priority", 20);
		_defineProperty(this, "incompatibleTokens", "*");
	}
	parse(dateString) {
		return parseAnyDigitsSigned(dateString);
	}
	set(date, _flags, value) {
		return [constructFrom(date, value), { timestampIsSet: true }];
	}
};
// node_modules/date-fns/parse/_lib/parsers.js
var parsers = {
	G: new EraParser(),
	y: new YearParser(),
	Y: new LocalWeekYearParser(),
	R: new ISOWeekYearParser(),
	u: new ExtendedYearParser(),
	Q: new QuarterParser(),
	q: new StandAloneQuarterParser(),
	M: new MonthParser(),
	L: new StandAloneMonthParser(),
	w: new LocalWeekParser(),
	I: new ISOWeekParser(),
	d: new DateParser(),
	D: new DayOfYearParser(),
	E: new DayParser(),
	e: new LocalDayParser(),
	c: new StandAloneLocalDayParser(),
	i: new ISODayParser(),
	a: new AMPMParser(),
	b: new AMPMMidnightParser(),
	B: new DayPeriodParser(),
	h: new Hour1to12Parser(),
	H: new Hour0to23Parser(),
	K: new Hour0To11Parser(),
	k: new Hour1To24Parser(),
	m: new MinuteParser(),
	s: new SecondParser(),
	S: new FractionOfSecondParser(),
	X: new ISOTimezoneWithZParser(),
	x: new ISOTimezoneParser(),
	t: new TimestampSecondsParser(),
	T: new TimestampMillisecondsParser()
};
// node_modules/date-fns/parse.js
/**
* The {@link parse} function options.
*/
var formattingTokensRegExp = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
var longFormattingTokensRegExp = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
var escapedStringRegExp = /^'([^]*?)'?$/;
var doubleQuoteRegExp = /''/g;
var notWhitespaceRegExp = /\S/;
var unescapedLatinCharacterRegExp = /[a-zA-Z]/;
/**
* @name parse
* @category Common Helpers
* @summary Parse the date.
*
* @description
* Return the date parsed from string using the given format string.
*
* > ⚠️ Please note that the `format` tokens differ from Moment.js and other libraries.
* > See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* The characters in the format string wrapped between two single quotes characters (') are escaped.
* Two single quotes in a row, whether inside or outside a quoted sequence, represent a 'real' single quote.
*
* Format of the format string is based on Unicode Technical Standard #35:
* https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table
* with a few additions (see note 5 below the table).
*
* Not all tokens are compatible. Combinations that don't make sense or could lead to bugs are prohibited
* and will throw `RangeError`. For example usage of 24-hour format token with AM/PM token will throw an exception:
*
* ```javascript
* parse('23 AM', 'HH a', new Date())
* //=> RangeError: The format string mustn't contain `HH` and `a` at the same time
* ```
*
* See the compatibility table: https://docs.google.com/spreadsheets/d/e/2PACX-1vQOPU3xUhplll6dyoMmVUXHKl_8CRDs6_ueLmex3SoqwhuolkuN3O05l4rqx5h1dKX8eb46Ul-CCSrq/pubhtml?gid=0&single=true
*
* Accepted format string patterns:
* | Unit                            |Prior| Pattern | Result examples                   | Notes |
* |---------------------------------|-----|---------|-----------------------------------|-------|
* | Era                             | 140 | G..GGG  | AD, BC                            |       |
* |                                 |     | GGGG    | Anno Domini, Before Christ        | 2     |
* |                                 |     | GGGGG   | A, B                              |       |
* | Calendar year                   | 130 | y       | 44, 1, 1900, 2017, 9999           | 4     |
* |                                 |     | yo      | 44th, 1st, 1900th, 9999999th      | 4,5   |
* |                                 |     | yy      | 44, 01, 00, 17                    | 4     |
* |                                 |     | yyy     | 044, 001, 123, 999                | 4     |
* |                                 |     | yyyy    | 0044, 0001, 1900, 2017            | 4     |
* |                                 |     | yyyyy   | ...                               | 2,4   |
* | Local week-numbering year       | 130 | Y       | 44, 1, 1900, 2017, 9000           | 4     |
* |                                 |     | Yo      | 44th, 1st, 1900th, 9999999th      | 4,5   |
* |                                 |     | YY      | 44, 01, 00, 17                    | 4,6   |
* |                                 |     | YYY     | 044, 001, 123, 999                | 4     |
* |                                 |     | YYYY    | 0044, 0001, 1900, 2017            | 4,6   |
* |                                 |     | YYYYY   | ...                               | 2,4   |
* | ISO week-numbering year         | 130 | R       | -43, 1, 1900, 2017, 9999, -9999   | 4,5   |
* |                                 |     | RR      | -43, 01, 00, 17                   | 4,5   |
* |                                 |     | RRR     | -043, 001, 123, 999, -999         | 4,5   |
* |                                 |     | RRRR    | -0043, 0001, 2017, 9999, -9999    | 4,5   |
* |                                 |     | RRRRR   | ...                               | 2,4,5 |
* | Extended year                   | 130 | u       | -43, 1, 1900, 2017, 9999, -999    | 4     |
* |                                 |     | uu      | -43, 01, 99, -99                  | 4     |
* |                                 |     | uuu     | -043, 001, 123, 999, -999         | 4     |
* |                                 |     | uuuu    | -0043, 0001, 2017, 9999, -9999    | 4     |
* |                                 |     | uuuuu   | ...                               | 2,4   |
* | Quarter (formatting)            | 120 | Q       | 1, 2, 3, 4                        |       |
* |                                 |     | Qo      | 1st, 2nd, 3rd, 4th                | 5     |
* |                                 |     | QQ      | 01, 02, 03, 04                    |       |
* |                                 |     | QQQ     | Q1, Q2, Q3, Q4                    |       |
* |                                 |     | QQQQ    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 |     | QQQQQ   | 1, 2, 3, 4                        | 4     |
* | Quarter (stand-alone)           | 120 | q       | 1, 2, 3, 4                        |       |
* |                                 |     | qo      | 1st, 2nd, 3rd, 4th                | 5     |
* |                                 |     | qq      | 01, 02, 03, 04                    |       |
* |                                 |     | qqq     | Q1, Q2, Q3, Q4                    |       |
* |                                 |     | qqqq    | 1st quarter, 2nd quarter, ...     | 2     |
* |                                 |     | qqqqq   | 1, 2, 3, 4                        | 3     |
* | Month (formatting)              | 110 | M       | 1, 2, ..., 12                     |       |
* |                                 |     | Mo      | 1st, 2nd, ..., 12th               | 5     |
* |                                 |     | MM      | 01, 02, ..., 12                   |       |
* |                                 |     | MMM     | Jan, Feb, ..., Dec                |       |
* |                                 |     | MMMM    | January, February, ..., December  | 2     |
* |                                 |     | MMMMM   | J, F, ..., D                      |       |
* | Month (stand-alone)             | 110 | L       | 1, 2, ..., 12                     |       |
* |                                 |     | Lo      | 1st, 2nd, ..., 12th               | 5     |
* |                                 |     | LL      | 01, 02, ..., 12                   |       |
* |                                 |     | LLL     | Jan, Feb, ..., Dec                |       |
* |                                 |     | LLLL    | January, February, ..., December  | 2     |
* |                                 |     | LLLLL   | J, F, ..., D                      |       |
* | Local week of year              | 100 | w       | 1, 2, ..., 53                     |       |
* |                                 |     | wo      | 1st, 2nd, ..., 53th               | 5     |
* |                                 |     | ww      | 01, 02, ..., 53                   |       |
* | ISO week of year                | 100 | I       | 1, 2, ..., 53                     | 5     |
* |                                 |     | Io      | 1st, 2nd, ..., 53th               | 5     |
* |                                 |     | II      | 01, 02, ..., 53                   | 5     |
* | Day of month                    |  90 | d       | 1, 2, ..., 31                     |       |
* |                                 |     | do      | 1st, 2nd, ..., 31st               | 5     |
* |                                 |     | dd      | 01, 02, ..., 31                   |       |
* | Day of year                     |  90 | D       | 1, 2, ..., 365, 366               | 7     |
* |                                 |     | Do      | 1st, 2nd, ..., 365th, 366th       | 5     |
* |                                 |     | DD      | 01, 02, ..., 365, 366             | 7     |
* |                                 |     | DDD     | 001, 002, ..., 365, 366           |       |
* |                                 |     | DDDD    | ...                               | 2     |
* | Day of week (formatting)        |  90 | E..EEE  | Mon, Tue, Wed, ..., Sun           |       |
* |                                 |     | EEEE    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 |     | EEEEE   | M, T, W, T, F, S, S               |       |
* |                                 |     | EEEEEE  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | ISO day of week (formatting)    |  90 | i       | 1, 2, 3, ..., 7                   | 5     |
* |                                 |     | io      | 1st, 2nd, ..., 7th                | 5     |
* |                                 |     | ii      | 01, 02, ..., 07                   | 5     |
* |                                 |     | iii     | Mon, Tue, Wed, ..., Sun           | 5     |
* |                                 |     | iiii    | Monday, Tuesday, ..., Sunday      | 2,5   |
* |                                 |     | iiiii   | M, T, W, T, F, S, S               | 5     |
* |                                 |     | iiiiii  | Mo, Tu, We, Th, Fr, Sa, Su        | 5     |
* | Local day of week (formatting)  |  90 | e       | 2, 3, 4, ..., 1                   |       |
* |                                 |     | eo      | 2nd, 3rd, ..., 1st                | 5     |
* |                                 |     | ee      | 02, 03, ..., 01                   |       |
* |                                 |     | eee     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 |     | eeee    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 |     | eeeee   | M, T, W, T, F, S, S               |       |
* |                                 |     | eeeeee  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | Local day of week (stand-alone) |  90 | c       | 2, 3, 4, ..., 1                   |       |
* |                                 |     | co      | 2nd, 3rd, ..., 1st                | 5     |
* |                                 |     | cc      | 02, 03, ..., 01                   |       |
* |                                 |     | ccc     | Mon, Tue, Wed, ..., Sun           |       |
* |                                 |     | cccc    | Monday, Tuesday, ..., Sunday      | 2     |
* |                                 |     | ccccc   | M, T, W, T, F, S, S               |       |
* |                                 |     | cccccc  | Mo, Tu, We, Th, Fr, Sa, Su        |       |
* | AM, PM                          |  80 | a..aaa  | AM, PM                            |       |
* |                                 |     | aaaa    | a.m., p.m.                        | 2     |
* |                                 |     | aaaaa   | a, p                              |       |
* | AM, PM, noon, midnight          |  80 | b..bbb  | AM, PM, noon, midnight            |       |
* |                                 |     | bbbb    | a.m., p.m., noon, midnight        | 2     |
* |                                 |     | bbbbb   | a, p, n, mi                       |       |
* | Flexible day period             |  80 | B..BBB  | at night, in the morning, ...     |       |
* |                                 |     | BBBB    | at night, in the morning, ...     | 2     |
* |                                 |     | BBBBB   | at night, in the morning, ...     |       |
* | Hour [1-12]                     |  70 | h       | 1, 2, ..., 11, 12                 |       |
* |                                 |     | ho      | 1st, 2nd, ..., 11th, 12th         | 5     |
* |                                 |     | hh      | 01, 02, ..., 11, 12               |       |
* | Hour [0-23]                     |  70 | H       | 0, 1, 2, ..., 23                  |       |
* |                                 |     | Ho      | 0th, 1st, 2nd, ..., 23rd          | 5     |
* |                                 |     | HH      | 00, 01, 02, ..., 23               |       |
* | Hour [0-11]                     |  70 | K       | 1, 2, ..., 11, 0                  |       |
* |                                 |     | Ko      | 1st, 2nd, ..., 11th, 0th          | 5     |
* |                                 |     | KK      | 01, 02, ..., 11, 00               |       |
* | Hour [1-24]                     |  70 | k       | 24, 1, 2, ..., 23                 |       |
* |                                 |     | ko      | 24th, 1st, 2nd, ..., 23rd         | 5     |
* |                                 |     | kk      | 24, 01, 02, ..., 23               |       |
* | Minute                          |  60 | m       | 0, 1, ..., 59                     |       |
* |                                 |     | mo      | 0th, 1st, ..., 59th               | 5     |
* |                                 |     | mm      | 00, 01, ..., 59                   |       |
* | Second                          |  50 | s       | 0, 1, ..., 59                     |       |
* |                                 |     | so      | 0th, 1st, ..., 59th               | 5     |
* |                                 |     | ss      | 00, 01, ..., 59                   |       |
* | Seconds timestamp               |  40 | t       | 512969520                         |       |
* |                                 |     | tt      | ...                               | 2     |
* | Fraction of second              |  30 | S       | 0, 1, ..., 9                      |       |
* |                                 |     | SS      | 00, 01, ..., 99                   |       |
* |                                 |     | SSS     | 000, 001, ..., 999                |       |
* |                                 |     | SSSS    | ...                               | 2     |
* | Milliseconds timestamp          |  20 | T       | 512969520900                      |       |
* |                                 |     | TT      | ...                               | 2     |
* | Timezone (ISO-8601 w/ Z)        |  10 | X       | -08, +0530, Z                     |       |
* |                                 |     | XX      | -0800, +0530, Z                   |       |
* |                                 |     | XXX     | -08:00, +05:30, Z                 |       |
* |                                 |     | XXXX    | -0800, +0530, Z, +123456          | 2     |
* |                                 |     | XXXXX   | -08:00, +05:30, Z, +12:34:56      |       |
* | Timezone (ISO-8601 w/o Z)       |  10 | x       | -08, +0530, +00                   |       |
* |                                 |     | xx      | -0800, +0530, +0000               |       |
* |                                 |     | xxx     | -08:00, +05:30, +00:00            | 2     |
* |                                 |     | xxxx    | -0800, +0530, +0000, +123456      |       |
* |                                 |     | xxxxx   | -08:00, +05:30, +00:00, +12:34:56 |       |
* | Long localized date             |  NA | P       | 05/29/1453                        | 5,8   |
* |                                 |     | PP      | May 29, 1453                      |       |
* |                                 |     | PPP     | May 29th, 1453                    |       |
* |                                 |     | PPPP    | Sunday, May 29th, 1453            | 2,5,8 |
* | Long localized time             |  NA | p       | 12:00 AM                          | 5,8   |
* |                                 |     | pp      | 12:00:00 AM                       |       |
* | Combination of date and time    |  NA | Pp      | 05/29/1453, 12:00 AM              |       |
* |                                 |     | PPpp    | May 29, 1453, 12:00:00 AM         |       |
* |                                 |     | PPPpp   | May 29th, 1453 at ...             |       |
* |                                 |     | PPPPpp  | Sunday, May 29th, 1453 at ...     | 2,5,8 |
* Notes:
* 1. "Formatting" units (e.g. formatting quarter) in the default en-US locale
*    are the same as "stand-alone" units, but are different in some languages.
*    "Formatting" units are declined according to the rules of the language
*    in the context of a date. "Stand-alone" units are always nominative singular.
*    In `format` function, they will produce different result:
*
*    `format(new Date(2017, 10, 6), 'do LLLL', {locale: cs}) //=> '6. listopad'`
*
*    `format(new Date(2017, 10, 6), 'do MMMM', {locale: cs}) //=> '6. listopadu'`
*
*    `parse` will try to match both formatting and stand-alone units interchangeably.
*
* 2. Any sequence of the identical letters is a pattern, unless it is escaped by
*    the single quote characters (see below).
*    If the sequence is longer than listed in table:
*    - for numerical units (`yyyyyyyy`) `parse` will try to match a number
*      as wide as the sequence
*    - for text units (`MMMMMMMM`) `parse` will try to match the widest variation of the unit.
*      These variations are marked with "2" in the last column of the table.
*
* 3. `QQQQQ` and `qqqqq` could be not strictly numerical in some locales.
*    These tokens represent the shortest form of the quarter.
*
* 4. The main difference between `y` and `u` patterns are B.C. years:
*
*    | Year | `y` | `u` |
*    |------|-----|-----|
*    | AC 1 |   1 |   1 |
*    | BC 1 |   1 |   0 |
*    | BC 2 |   2 |  -1 |
*
*    Also `yy` will try to guess the century of two digit year by proximity with `referenceDate`:
*
*    `parse('50', 'yy', new Date(2018, 0, 1)) //=> Sat Jan 01 2050 00:00:00`
*
*    `parse('75', 'yy', new Date(2018, 0, 1)) //=> Wed Jan 01 1975 00:00:00`
*
*    while `uu` will just assign the year as is:
*
*    `parse('50', 'uu', new Date(2018, 0, 1)) //=> Sat Jan 01 0050 00:00:00`
*
*    `parse('75', 'uu', new Date(2018, 0, 1)) //=> Tue Jan 01 0075 00:00:00`
*
*    The same difference is true for local and ISO week-numbering years (`Y` and `R`),
*    except local week-numbering years are dependent on `options.weekStartsOn`
*    and `options.firstWeekContainsDate` (compare [setISOWeekYear](https://date-fns.org/docs/setISOWeekYear)
*    and [setWeekYear](https://date-fns.org/docs/setWeekYear)).
*
* 5. These patterns are not in the Unicode Technical Standard #35:
*    - `i`: ISO day of week
*    - `I`: ISO week of year
*    - `R`: ISO week-numbering year
*    - `o`: ordinal number modifier
*    - `P`: long localized date
*    - `p`: long localized time
*
* 6. `YY` and `YYYY` tokens represent week-numbering years but they are often confused with years.
*    You should enable `options.useAdditionalWeekYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* 7. `D` and `DD` tokens represent days of the year but they are often confused with days of the month.
*    You should enable `options.useAdditionalDayOfYearTokens` to use them. See: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* 8. `P+` tokens do not have a defined priority since they are merely aliases to other tokens based
*    on the given locale.
*
*    using `en-US` locale: `P` => `MM/dd/yyyy`
*    using `en-US` locale: `p` => `hh:mm a`
*    using `pt-BR` locale: `P` => `dd/MM/yyyy`
*    using `pt-BR` locale: `p` => `HH:mm`
*
* Values will be assigned to the date in the descending order of its unit's priority.
* Units of an equal priority overwrite each other in the order of appearance.
*
* If no values of higher priority are parsed (e.g. when parsing string 'January 1st' without a year),
* the values will be taken from 3rd argument `referenceDate` which works as a context of parsing.
*
* `referenceDate` must be passed for correct work of the function.
* If you're not sure which `referenceDate` to supply, create a new instance of Date:
* `parse('02/11/2014', 'MM/dd/yyyy', new Date())`
* In this case parsing will be done in the context of the current date.
* If `referenceDate` is `Invalid Date` or a value not convertible to valid `Date`,
* then `Invalid Date` will be returned.
*
* The result may vary by locale.
*
* If `formatString` matches with `dateString` but does not provides tokens, `referenceDate` will be returned.
*
* If parsing failed, `Invalid Date` will be returned.
* Invalid Date is a Date, whose time value is NaN.
* Time value of Date: http://es5.github.io/#x15.9.1.1
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param dateStr - The string to parse
* @param formatStr - The string of tokens
* @param referenceDate - defines values missing from the parsed dateString
* @param options - An object with options.
*   see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*   see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
*
* @returns The parsed date
*
* @throws `options.locale` must contain `match` property
* @throws use `yyyy` instead of `YYYY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `yy` instead of `YY` for formatting years using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `d` instead of `D` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws use `dd` instead of `DD` for formatting days of the month using [format provided] to the input [input provided]; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md
* @throws format string contains an unescaped latin alphabet character
*
* @example
* // Parse 11 February 2014 from middle-endian format:
* var result = parse('02/11/2014', 'MM/dd/yyyy', new Date())
* //=> Tue Feb 11 2014 00:00:00
*
* @example
* // Parse 28th of February in Esperanto locale in the context of 2010 year:
* import eo from 'date-fns/locale/eo'
* var result = parse('28-a de februaro', "do 'de' MMMM", new Date(2010, 0, 1), {
*   locale: eo
* })
* //=> Sun Feb 28 2010 00:00:00
*/
function parse(dateStr, formatStr, referenceDate, options) {
	var _ref, _options$locale, _ref2, _ref3, _ref4, _options$firstWeekCon, _options$locale2, _defaultOptions$local, _ref5, _ref6, _ref7, _options$weekStartsOn, _options$locale3, _defaultOptions$local2;
	const invalidDate = () => constructFrom((options === null || options === void 0 ? void 0 : options.in) || referenceDate, NaN);
	const defaultOptions = getDefaultOptions();
	const locale = (_ref = (_options$locale = options === null || options === void 0 ? void 0 : options.locale) !== null && _options$locale !== void 0 ? _options$locale : defaultOptions.locale) !== null && _ref !== void 0 ? _ref : enUS;
	const firstWeekContainsDate = (_ref2 = (_ref3 = (_ref4 = (_options$firstWeekCon = options === null || options === void 0 ? void 0 : options.firstWeekContainsDate) !== null && _options$firstWeekCon !== void 0 ? _options$firstWeekCon : options === null || options === void 0 || (_options$locale2 = options.locale) === null || _options$locale2 === void 0 || (_options$locale2 = _options$locale2.options) === null || _options$locale2 === void 0 ? void 0 : _options$locale2.firstWeekContainsDate) !== null && _ref4 !== void 0 ? _ref4 : defaultOptions.firstWeekContainsDate) !== null && _ref3 !== void 0 ? _ref3 : (_defaultOptions$local = defaultOptions.locale) === null || _defaultOptions$local === void 0 || (_defaultOptions$local = _defaultOptions$local.options) === null || _defaultOptions$local === void 0 ? void 0 : _defaultOptions$local.firstWeekContainsDate) !== null && _ref2 !== void 0 ? _ref2 : 1;
	const weekStartsOn = (_ref5 = (_ref6 = (_ref7 = (_options$weekStartsOn = options === null || options === void 0 ? void 0 : options.weekStartsOn) !== null && _options$weekStartsOn !== void 0 ? _options$weekStartsOn : options === null || options === void 0 || (_options$locale3 = options.locale) === null || _options$locale3 === void 0 || (_options$locale3 = _options$locale3.options) === null || _options$locale3 === void 0 ? void 0 : _options$locale3.weekStartsOn) !== null && _ref7 !== void 0 ? _ref7 : defaultOptions.weekStartsOn) !== null && _ref6 !== void 0 ? _ref6 : (_defaultOptions$local2 = defaultOptions.locale) === null || _defaultOptions$local2 === void 0 || (_defaultOptions$local2 = _defaultOptions$local2.options) === null || _defaultOptions$local2 === void 0 ? void 0 : _defaultOptions$local2.weekStartsOn) !== null && _ref5 !== void 0 ? _ref5 : 0;
	if (!formatStr) return dateStr ? invalidDate() : toDate(referenceDate, options === null || options === void 0 ? void 0 : options.in);
	const subFnOptions = {
		firstWeekContainsDate,
		weekStartsOn,
		locale
	};
	const setters = [new DateTimezoneSetter(options === null || options === void 0 ? void 0 : options.in, referenceDate)];
	const tokens = formatStr.match(longFormattingTokensRegExp).map((substring) => {
		const firstCharacter = substring[0];
		if (firstCharacter in longFormatters) {
			const longFormatter = longFormatters[firstCharacter];
			return longFormatter(substring, locale.formatLong);
		}
		return substring;
	}).join("").match(formattingTokensRegExp);
	const usedTokens = [];
	for (let token of tokens) {
		if (!(options === null || options === void 0 ? void 0 : options.useAdditionalWeekYearTokens) && isProtectedWeekYearToken(token)) warnOrThrowProtectedError(token, formatStr, dateStr);
		if (!(options === null || options === void 0 ? void 0 : options.useAdditionalDayOfYearTokens) && isProtectedDayOfYearToken(token)) warnOrThrowProtectedError(token, formatStr, dateStr);
		const firstCharacter = token[0];
		const parser = parsers[firstCharacter];
		if (parser) {
			const { incompatibleTokens } = parser;
			if (Array.isArray(incompatibleTokens)) {
				const incompatibleToken = usedTokens.find((usedToken) => incompatibleTokens.includes(usedToken.token) || usedToken.token === firstCharacter);
				if (incompatibleToken) throw new RangeError(`The format string mustn't contain \`${incompatibleToken.fullToken}\` and \`${token}\` at the same time`);
			} else if (parser.incompatibleTokens === "*" && usedTokens.length > 0) throw new RangeError(`The format string mustn't contain \`${token}\` and any other token at the same time`);
			usedTokens.push({
				token: firstCharacter,
				fullToken: token
			});
			const parseResult = parser.run(dateStr, token, locale.match, subFnOptions);
			if (!parseResult) return invalidDate();
			setters.push(parseResult.setter);
			dateStr = parseResult.rest;
		} else {
			if (firstCharacter.match(unescapedLatinCharacterRegExp)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + firstCharacter + "`");
			if (token === "''") token = "'";
			else if (firstCharacter === "'") token = cleanEscapedString(token);
			if (dateStr.indexOf(token) === 0) dateStr = dateStr.slice(token.length);
			else return invalidDate();
		}
	}
	if (dateStr.length > 0 && notWhitespaceRegExp.test(dateStr)) return invalidDate();
	const uniquePrioritySetters = setters.map((setter) => setter.priority).sort((a, b) => b - a).filter((priority, index, array) => array.indexOf(priority) === index).map((priority) => setters.filter((setter) => setter.priority === priority).sort((a, b) => b.subPriority - a.subPriority)).map((setterArray) => setterArray[0]);
	let date = toDate(referenceDate, options === null || options === void 0 ? void 0 : options.in);
	if (isNaN(+date)) return invalidDate();
	const flags = {};
	for (const setter of uniquePrioritySetters) {
		if (!setter.validate(date, subFnOptions)) return invalidDate();
		const result = setter.set(date, flags, subFnOptions);
		if (Array.isArray(result)) {
			date = result[0];
			Object.assign(flags, result[1]);
		} else date = result;
	}
	return date;
}
function cleanEscapedString(input) {
	return input.match(escapedStringRegExp)[1].replace(doubleQuoteRegExp, "'");
}
// node_modules/date-fns/isToday.js
/**
* The {@link isToday} function options.
*/
/**
* @name isToday
* @category Day Helpers
* @summary Is the given date today?
* @pure false
*
* @description
* Is the given date today?
*
* @param date - The date to check
* @param options - An object with options
*
* @returns The date is today
*
* @example
* // If today is 6 October 2014, is 6 October 14:00:00 today?
* const result = isToday(new Date(2014, 9, 6, 14, 0))
* //=> true
*/
function isToday(date, options) {
	return isSameDay(constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, date), constructNow((options === null || options === void 0 ? void 0 : options.in) || date));
}
// node_modules/date-fns/setMonth.js
/**
* The {@link setMonth} function options.
*/
/**
* @name setMonth
* @category Month Helpers
* @summary Set the month to the given date.
*
* @description
* Set the month to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param month - The month index to set (0-11)
* @param options - The options
*
* @returns The new date with the month set
*
* @example
* // Set February to 1 September 2014:
* const result = setMonth(new Date(2014, 8, 1), 1)
* //=> Sat Feb 01 2014 00:00:00
*/
function setMonth(date, month, options) {
	const _date = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const year = _date.getFullYear();
	const day = _date.getDate();
	const midMonth = constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, 0);
	midMonth.setFullYear(year, month, 15);
	midMonth.setHours(0, 0, 0, 0);
	const daysInMonth = getDaysInMonth(midMonth);
	_date.setMonth(month, Math.min(day, daysInMonth));
	return _date;
}
// node_modules/date-fns/setQuarter.js
/**
* The {@link setQuarter} function options.
*/
/**
* @name setQuarter
* @category Quarter Helpers
* @summary Set the year quarter to the given date.
*
* @description
* Set the year quarter to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param quarter - The quarter of the new date
* @param options - The options
*
* @returns The new date with the quarter set
*
* @example
* // Set the 2nd quarter to 2 July 2014:
* const result = setQuarter(new Date(2014, 6, 2), 2)
* //=> Wed Apr 02 2014 00:00:00
*/
function setQuarter(date, quarter, options) {
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	const diff = quarter - (Math.trunc(date_.getMonth() / 3) + 1);
	return setMonth(date_, date_.getMonth() + diff * 3);
}
// node_modules/date-fns/setYear.js
/**
* The {@link setYear} function options.
*/
/**
* @name setYear
* @category Year Helpers
* @summary Set the year to the given date.
*
* @description
* Set the year to the given date.
*
* @typeParam DateType - The `Date` type, the function operates on. Gets inferred from passed arguments. Allows to use extensions like [`UTCDate`](https://github.com/date-fns/utc).
* @typeParam ResultDate - The result `Date` type, it is the type returned from the context function if it is passed, or inferred from the arguments.
*
* @param date - The date to be changed
* @param year - The year of the new date
* @param options - An object with options.
*
* @returns The new date with the year set
*
* @example
* // Set year 2013 to 1 September 2014:
* const result = setYear(new Date(2014, 8, 1), 2013)
* //=> Sun Sep 01 2013 00:00:00
*/
function setYear(date, year, options) {
	const date_ = toDate(date, options === null || options === void 0 ? void 0 : options.in);
	if (isNaN(+date_)) return constructFrom((options === null || options === void 0 ? void 0 : options.in) || date, NaN);
	date_.setFullYear(year);
	return date_;
}
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-time.mjs
var _DateFnsDateAdapter;
var _NativeDateAdapter;
var NZ_DATE_CONFIG = new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-date-config" : "");
var NZ_DATE_LOCALE = new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-date-locale" : "");
var NZ_DATE_CONFIG_DEFAULT = { firstDayOfWeek: void 0 };
function mergeDateConfig(config) {
	return _objectSpread2(_objectSpread2({}, NZ_DATE_CONFIG_DEFAULT), config);
}
var NOT_IMPLEMENTED = "NzDateAdapter: method not implemented. Override this method in your adapter to opt in.";
new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-date-adapter-type" : "");
new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-date-adapter-config" : "");
var NzDateAdapter = class {
	constructor() {
		_defineProperty(this, "locale", void 0);
		_defineProperty(this, "_localeChanges", new Subject());
		_defineProperty(this, "localeChanges", this._localeChanges);
	}
	setLocale(locale) {
		this.locale = locale;
		this._localeChanges.next();
	}
	deserialize(value) {
		if (value == null || this.isDateInstance(value)) return value;
		return this.invalid();
	}
	getValidDateOrNull(obj) {
		if (this.isDateInstance(obj)) {
			const date = obj;
			return this.isValid(date) ? date : null;
		}
		return null;
	}
	compareDate(first, second) {
		return this.getYear(first) - this.getYear(second) || this.getMonth(first) - this.getMonth(second) || this.getDate(first) - this.getDate(second);
	}
	sameDate(first, second) {
		if (first && second) {
			const firstValid = this.isValid(first);
			const secondValid = this.isValid(second);
			if (firstValid && secondValid) return this.compareDate(first, second) === 0;
			return firstValid === secondValid;
		}
		return first === second;
	}
	clampDate(date, min, max) {
		if (min && this.compareDate(min, date) > 0) return this.clone(min);
		if (max && this.compareDate(date, max) > 0) return this.clone(max);
		return date;
	}
	calendarStartOfMonth(date) {
		return this.createDate(this.getYear(date), this.getMonth(date), 1);
	}
	calendarStartOfWeek(date) {
		const diff = (this.getDayOfWeek(date) - this.getFirstDayOfWeek() + 7) % 7;
		return this.addCalendarDays(date, -diff);
	}
	isFirstDayOfMonth(date) {
		return this.getDate(date) === 1;
	}
	isLastDayOfMonth(date) {
		return this.getDate(date) === this.getNumDaysInMonth(date);
	}
	isToday(date) {
		return this.sameDate(date, this.today());
	}
	setTime(_date, _hours, _minutes, _seconds) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getHours(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getMinutes(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getSeconds(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	parseTime(_value, _parseFormat) {
		throw new Error(NOT_IMPLEMENTED);
	}
	addSeconds(_date, _amount) {
		throw new Error(NOT_IMPLEMENTED);
	}
	compareTime(first, second) {
		return this.getHours(first) - this.getHours(second) || this.getMinutes(first) - this.getMinutes(second) || this.getSeconds(first) - this.getSeconds(second);
	}
	sameTime(first, second) {
		if (first && second) return !this.isValid(first) && !this.isValid(second) || this.compareTime(first, second) === 0;
		return first === second;
	}
	getMilliseconds(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getTime(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getCalendarId(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	getTimezoneOffset(_date) {
		throw new Error(NOT_IMPLEMENTED);
	}
	addYears(date, amount) {
		return this.addCalendarYears(date, amount);
	}
	addMonths(date, amount) {
		return this.addCalendarMonths(date, amount);
	}
	addDays(date, amount) {
		return this.addCalendarDays(date, amount);
	}
	getDaysInMonth(date) {
		return this.getNumDaysInMonth(date);
	}
	getDay(date) {
		return this.getDayOfWeek(date);
	}
};
var DateFnsDateAdapter = (_DateFnsDateAdapter = class DateFnsDateAdapter extends NzDateAdapter {
	constructor() {
		super();
		_defineProperty(this, "dateLocale", inject(NZ_DATE_LOCALE, { optional: true }));
		_defineProperty(this, "dateConfig", inject(NZ_DATE_CONFIG, { optional: true }));
		if (this.dateLocale) super.setLocale(this.dateLocale);
	}
	today() {
		return /* @__PURE__ */ new Date();
	}
	createDate(year, month, date) {
		return new Date(year, month, date);
	}
	clone(date) {
		return new Date(date);
	}
	getYear(date) {
		return date.getFullYear();
	}
	getMonth(date) {
		return date.getMonth();
	}
	getDate(date) {
		return date.getDate();
	}
	getDayOfWeek(date) {
		return date.getDay();
	}
	getNumDaysInMonth(date) {
		return getDaysInMonth(date);
	}
	getYearName(date) {
		return format(date, "yyyy", { locale: this.locale });
	}
	getMonthNames(style) {
		const format$1 = style === "narrow" ? "MMMMM" : style === "short" ? "MMM" : "MMMM";
		return Array.from({ length: 12 }, (_, i) => format(new Date(2024, i, 1), format$1, { locale: this.locale }));
	}
	getDateNames() {
		return Array.from({ length: 31 }, (_, i) => String(i + 1));
	}
	getDayOfWeekNames(style) {
		const format$2 = style === "narrow" ? "EEEEEE" : style === "short" ? "EEE" : "EEEE";
		return Array.from({ length: 7 }, (_, i) => format(new Date(2024, 0, i + 1), format$2, { locale: this.locale }));
	}
	getFirstDayOfWeek() {
		var _this$dateConfig, _this$locale$options$, _this$locale;
		if (((_this$dateConfig = this.dateConfig) === null || _this$dateConfig === void 0 ? void 0 : _this$dateConfig.firstDayOfWeek) != null) return this.dateConfig.firstDayOfWeek;
		else return (_this$locale$options$ = (_this$locale = this.locale) === null || _this$locale === void 0 || (_this$locale = _this$locale.options) === null || _this$locale === void 0 ? void 0 : _this$locale.weekStartsOn) !== null && _this$locale$options$ !== void 0 ? _this$locale$options$ : 1;
	}
	addCalendarYears(date, years) {
		return addYears(date, years);
	}
	addCalendarMonths(date, months) {
		return addMonths(date, months);
	}
	addCalendarDays(date, days) {
		return addDays(date, days);
	}
	format(date, displayFormat) {
		if (!date) return "";
		if (!this.isValid(date)) throw new Error("DateFnsDateAdapter: Cannot format invalid date.");
		return format(date, displayFormat.replace(/\[(.*?)\]/g, "'$1'"), {
			locale: this.locale,
			useAdditionalWeekYearTokens: true,
			useAdditionalDayOfYearTokens: true
		});
	}
	parse(value, parseFormat) {
		if (typeof value === "string" && value.length > 0) {
			const formats = Array.isArray(parseFormat) ? parseFormat : [parseFormat];
			if (!formats.length) throw new Error("Formats array must not be empty.");
			for (const currentFormat of formats) {
				const fromFormat = parse(value, currentFormat.replace(/\[(.*?)\]/g, "'$1'"), /* @__PURE__ */ new Date(), {
					locale: this.locale,
					weekStartsOn: this.getFirstDayOfWeek(),
					useAdditionalWeekYearTokens: true,
					useAdditionalDayOfYearTokens: true
				});
				if (this.isValid(fromFormat)) return fromFormat;
			}
			return this.invalid();
		} else if (typeof value === "number") return new Date(value);
		else if (value instanceof Date) return this.clone(value);
		return null;
	}
	isDateInstance(obj) {
		return obj instanceof Date;
	}
	isValid(date) {
		return isValid(date);
	}
	invalid() {
		return /* @__PURE__ */ new Date(NaN);
	}
	getQuarter(date) {
		return getQuarter(date);
	}
	setQuarter(date, quarter) {
		return setQuarter(date, quarter);
	}
	startOfQuarter(date) {
		return startOfQuarter(date);
	}
	getISOWeek(date) {
		return getISOWeek(date);
	}
	setYear(date, year) {
		return setYear(date, year);
	}
	setMonth(date, month) {
		return setMonth(date, month);
	}
	setDate(date, day) {
		const result = new Date(date);
		result.setDate(day);
		return result;
	}
	setTime(date, hours, minutes, seconds) {
		const result = new Date(date);
		result.setHours(hours, minutes, seconds, 0);
		return result;
	}
	getHours(date) {
		return date.getHours();
	}
	getMinutes(date) {
		return date.getMinutes();
	}
	getSeconds(date) {
		return date.getSeconds();
	}
	parseTime(value, parseFormat) {
		return this.parse(value, parseFormat);
	}
	addSeconds(date, amount) {
		return addSeconds(date, amount);
	}
	getMilliseconds(date) {
		return date.getMilliseconds();
	}
	getTime(date) {
		return date.getTime();
	}
	isFirstDayOfMonth(date) {
		return isFirstDayOfMonth(date);
	}
	isLastDayOfMonth(date) {
		return isLastDayOfMonth(date);
	}
	isToday(date) {
		return isToday(date);
	}
	calendarStartOfMonth(date) {
		return startOfMonth(date);
	}
	calendarStartOfWeek(date) {
		return startOfWeek(date, { weekStartsOn: this.getFirstDayOfWeek() });
	}
}, _defineProperty(_DateFnsDateAdapter, "ɵfac", function DateFnsDateAdapter_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _DateFnsDateAdapter)();
}), _defineProperty(_DateFnsDateAdapter, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _DateFnsDateAdapter,
	factory: _DateFnsDateAdapter.ɵfac,
	providedIn: "root"
})), _DateFnsDateAdapter);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateFnsDateAdapter, [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}], () => [], null);
})();
var ISO_8601_REGEX = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|(?:(?:\+|-)\d{2}:\d{2}))?)?$/;
var TIME_REGEX = /^(\d?\d)[:.](\d?\d)(?:[:.](\d?\d))?\s*(AM|PM)?$/i;
function range(length, valueFunction) {
	const valuesArray = Array(length);
	for (let i = 0; i < length; i++) valuesArray[i] = valueFunction(i);
	return valuesArray;
}
function inRange(value, min, max) {
	return !isNaN(value) && value >= min && value <= max;
}
var NativeDateAdapter = (_NativeDateAdapter = class NativeDateAdapter extends NzDateAdapter {
	constructor() {
		super();
		_defineProperty(this, "dateLocale", inject(NZ_DATE_LOCALE, { optional: true }));
		_defineProperty(this, "dateConfig", inject(NZ_DATE_CONFIG, { optional: true }));
		if (this.dateLocale !== void 0 && typeof this.dateLocale === "string") this.setLocale(this.dateLocale);
		else this.setLocale("en-US");
	}
	getYear(date) {
		return date.getFullYear();
	}
	getMonth(date) {
		return date.getMonth();
	}
	getDate(date) {
		return date.getDate();
	}
	getDayOfWeek(date) {
		return date.getDay();
	}
	getMonthNames(style) {
		const dtf = new Intl.DateTimeFormat(this.locale, {
			month: style,
			timeZone: "utc"
		});
		return range(12, (i) => this._format(dtf, new Date(2017, i, 1)));
	}
	getDateNames() {
		const dtf = new Intl.DateTimeFormat(this.locale, {
			day: "numeric",
			timeZone: "utc"
		});
		return range(31, (i) => this._format(dtf, new Date(2017, 0, i + 1)));
	}
	getDayOfWeekNames(style) {
		const dtf = new Intl.DateTimeFormat(this.locale, {
			weekday: style,
			timeZone: "utc"
		});
		return range(7, (i) => this._format(dtf, new Date(2017, 0, i + 1)));
	}
	getYearName(date) {
		const dtf = new Intl.DateTimeFormat(this.locale, {
			year: "numeric",
			timeZone: "utc"
		});
		return this._format(dtf, date);
	}
	getFirstDayOfWeek() {
		var _this$dateConfig2;
		if (((_this$dateConfig2 = this.dateConfig) === null || _this$dateConfig2 === void 0 ? void 0 : _this$dateConfig2.firstDayOfWeek) != null) return this.dateConfig.firstDayOfWeek;
		if (typeof Intl !== "undefined" && Intl.Locale) {
			var _firstDay, _ref, _locale$getWeekInfo;
			const locale = new Intl.Locale(this.locale);
			const firstDay = (_firstDay = (_ref = ((_locale$getWeekInfo = locale.getWeekInfo) === null || _locale$getWeekInfo === void 0 ? void 0 : _locale$getWeekInfo.call(locale)) || locale.weekInfo) === null || _ref === void 0 ? void 0 : _ref.firstDay) !== null && _firstDay !== void 0 ? _firstDay : 0;
			return firstDay === 7 ? 0 : firstDay;
		}
		return 0;
	}
	getNumDaysInMonth(date) {
		return this.getDate(this._createDateWithOverflow(this.getYear(date), this.getMonth(date) + 1, 0));
	}
	clone(date) {
		return new Date(date.getTime());
	}
	createDate(year, month, date) {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			if (month < 0 || month > 11) throw Error(`Invalid month index "${month}". Month index has to be between 0 and 11.`);
			if (date < 1) throw Error(`Invalid date "${date}". Date has to be greater than 0.`);
		}
		const result = this._createDateWithOverflow(year, month, date);
		if (result.getMonth() !== month && (typeof ngDevMode === "undefined" || ngDevMode)) throw Error(`Invalid date "${date}" for month with index "${month}".`);
		return result;
	}
	today() {
		return /* @__PURE__ */ new Date();
	}
	parse(value, parseFormat) {
		if (typeof value === "number") return new Date(value);
		if (value instanceof Date) return this.clone(value);
		if (typeof value !== "string") return null;
		const text = value.trim();
		if (!text) return null;
		if (typeof parseFormat === "string") {
			const parsedByFormat = this.parseByToken(text, parseFormat);
			if (parsedByFormat) return parsedByFormat;
		}
		const dateOnly = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
		if (dateOnly) return this.createDateOrInvalid(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
		const timestamp = Date.parse(text);
		return isNaN(timestamp) ? this.invalid() : new Date(timestamp);
	}
	format(date, displayFormat) {
		if (!date) return "";
		if (!this.isValid(date)) throw Error("NativeDateAdapter: Cannot format invalid date.");
		if (typeof displayFormat === "object" && displayFormat !== null) {
			const dtf = new Intl.DateTimeFormat(this.locale, _objectSpread2(_objectSpread2({}, displayFormat), {}, { timeZone: "utc" }));
			return this._format(dtf, date);
		}
		return this.formatByToken(date, displayFormat);
	}
	addCalendarYears(date, years) {
		return this.addCalendarMonths(date, years * 12);
	}
	addCalendarMonths(date, months) {
		const newDate = this._createDateWithOverflow(this.getYear(date), this.getMonth(date) + months, this.getDate(date));
		if (this.getMonth(newDate) !== ((this.getMonth(date) + months) % 12 + 12) % 12) newDate.setDate(0);
		return newDate;
	}
	addCalendarDays(date, days) {
		return this._createDateWithOverflow(this.getYear(date), this.getMonth(date), this.getDate(date) + days);
	}
	deserialize(value) {
		if (typeof value === "string") {
			if (!value) return null;
			if (ISO_8601_REGEX.test(value)) {
				const date = new Date(value);
				if (this.isValid(date)) return date;
			}
		}
		return super.deserialize(value);
	}
	isDateInstance(obj) {
		return obj instanceof Date;
	}
	isValid(date) {
		return !isNaN(date.getTime());
	}
	invalid() {
		return /* @__PURE__ */ new Date(NaN);
	}
	getQuarter(date) {
		return Math.floor(date.getMonth() / 3) + 1;
	}
	setQuarter(date, quarter) {
		const monthOffset = (quarter - this.getQuarter(date)) * 3;
		return this.addCalendarMonths(date, monthOffset);
	}
	startOfQuarter(date) {
		const month = (this.getQuarter(date) - 1) * 3;
		return this.createDate(this.getYear(date), month, 1);
	}
	getISOWeek(date) {
		const target = new Date(date.valueOf());
		const dayNr = (date.getDay() + 6) % 7;
		target.setDate(target.getDate() - dayNr + 3);
		const firstThursday = target.valueOf();
		target.setMonth(0, 1);
		if (target.getDay() !== 4) target.setMonth(0, 1 + (4 - target.getDay() + 7) % 7);
		return 1 + Math.ceil((firstThursday - target.valueOf()) / 6048e5);
	}
	setYear(date, year) {
		const result = this.clone(date);
		result.setFullYear(year);
		return result;
	}
	setMonth(date, month) {
		const result = this.clone(date);
		result.setMonth(month);
		return result;
	}
	setDate(date, day) {
		const result = this.clone(date);
		result.setDate(day);
		return result;
	}
	setTime(target, hours, minutes, seconds) {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			if (!inRange(hours, 0, 23)) throw Error(`Invalid hours "${hours}". Hours value must be between 0 and 23.`);
			if (!inRange(minutes, 0, 59)) throw Error(`Invalid minutes "${minutes}". Minutes value must be between 0 and 59.`);
			if (!inRange(seconds, 0, 59)) throw Error(`Invalid seconds "${seconds}". Seconds value must be between 0 and 59.`);
		}
		const clone = this.clone(target);
		clone.setHours(hours, minutes, seconds, 0);
		return clone;
	}
	getHours(date) {
		return date.getHours();
	}
	getMinutes(date) {
		return date.getMinutes();
	}
	getSeconds(date) {
		return date.getSeconds();
	}
	parseTime(userValue, parseFormat) {
		if (typeof userValue !== "string") return userValue instanceof Date ? new Date(userValue.getTime()) : null;
		const value = userValue.trim();
		if (value.length === 0) return null;
		let result = this._parseTimeString(value);
		if (result === null) {
			const withoutExtras = value.replace(/[^0-9:(AM|PM)]/gi, "").trim();
			if (withoutExtras.length > 0) result = this._parseTimeString(withoutExtras);
		}
		return result || this.invalid();
	}
	addSeconds(date, amount) {
		return new Date(date.getTime() + amount * 1e3);
	}
	getMilliseconds(date) {
		return date.getMilliseconds();
	}
	getTime(date) {
		return date.getTime();
	}
	getCalendarId(_date) {
		return "gregory";
	}
	isFirstDayOfMonth(date) {
		return this.getDate(date) === 1;
	}
	isLastDayOfMonth(date) {
		return this.getDate(date) === this.getNumDaysInMonth(date);
	}
	isToday(date) {
		return this.sameDate(date, this.today());
	}
	calendarStartOfMonth(date) {
		return this.createDate(this.getYear(date), this.getMonth(date), 1);
	}
	calendarStartOfWeek(date) {
		const diff = (this.getDayOfWeek(date) - this.getFirstDayOfWeek() + 7) % 7;
		const result = this.addCalendarDays(date, -diff);
		result.setHours(0, 0, 0, 0);
		return result;
	}
	_createDateWithOverflow(year, month, date) {
		const result = /* @__PURE__ */ new Date();
		result.setFullYear(year, month, date);
		result.setHours(0, 0, 0, 0);
		return result;
	}
	_2digit(n) {
		return `00${n}`.slice(-2);
	}
	_format(dtf, date) {
		const d = /* @__PURE__ */ new Date();
		d.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
		d.setUTCHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
		return dtf.format(d);
	}
	_parseTimeString(value) {
		const parsed = value.toUpperCase().match(TIME_REGEX);
		if (parsed) {
			let hours = parseInt(parsed[1]);
			const minutes = parseInt(parsed[2]);
			const seconds = parsed[3] == null ? void 0 : parseInt(parsed[3]);
			const amPm = parsed[4];
			if (hours === 12) hours = amPm === "AM" ? 0 : hours;
			else if (amPm === "PM") hours += 12;
			if (inRange(hours, 0, 23) && inRange(minutes, 0, 59) && (seconds == null || inRange(seconds, 0, 59))) return this.setTime(this.today(), hours, minutes, seconds || 0);
		}
		return null;
	}
	parseByToken(value, formatStr) {
		const tokenPatterns = {
			yyyy: "(?<year>\\d{4})",
			yy: "(?<year2>\\d{2})",
			MM: "(?<month>\\d{2})",
			M: "(?<month>\\d{1,2})",
			dd: "(?<day>\\d{2})",
			d: "(?<day>\\d{1,2})",
			HH: "(?<hour>\\d{2})",
			H: "(?<hour>\\d{1,2})",
			mm: "(?<minute>\\d{2})",
			m: "(?<minute>\\d{1,2})",
			ss: "(?<second>\\d{2})",
			s: "(?<second>\\d{1,2})"
		};
		const tokens = Object.keys(tokenPatterns).sort((a, b) => b.length - a.length);
		let source = "";
		for (let i = 0; i < formatStr.length;) {
			if (formatStr[i] === "[") {
				const end = formatStr.indexOf("]", i + 1);
				const literal = end === -1 ? formatStr.slice(i + 1) : formatStr.slice(i + 1, end);
				source += this.escapeRegex(literal);
				i = end === -1 ? formatStr.length : end + 1;
				continue;
			}
			const token = tokens.find((item) => formatStr.startsWith(item, i));
			if (token) {
				source += tokenPatterns[token];
				i += token.length;
			} else {
				source += this.escapeRegex(formatStr[i]);
				i++;
			}
		}
		let match;
		try {
			match = value.match(new RegExp(`^${source}$`));
		} catch (_unused) {
			return null;
		}
		if (!(match === null || match === void 0 ? void 0 : match.groups)) return null;
		const year = match.groups["year"] ? Number(match.groups["year"]) : match.groups["year2"] ? 2e3 + Number(match.groups["year2"]) : this.today().getFullYear();
		const month = match.groups["month"] ? Number(match.groups["month"]) - 1 : 0;
		const day = match.groups["day"] ? Number(match.groups["day"]) : 1;
		const hour = match.groups["hour"] ? Number(match.groups["hour"]) : 0;
		const minute = match.groups["minute"] ? Number(match.groups["minute"]) : 0;
		const second = match.groups["second"] ? Number(match.groups["second"]) : 0;
		if (!inRange(month, 0, 11) || !inRange(day, 1, 31) || !inRange(hour, 0, 23) || !inRange(minute, 0, 59) || !inRange(second, 0, 59)) return this.invalid();
		const result = this.createDateOrInvalid(year, month, day);
		if (!this.isValid(result)) return result;
		return this.setTime(result, hour, minute, second);
	}
	createDateOrInvalid(year, month, date) {
		try {
			const result = this.createDate(year, month, date);
			return this.getYear(result) === year && this.getMonth(result) === month && this.getDate(result) === date ? result : this.invalid();
		} catch (_unused2) {
			return this.invalid();
		}
	}
	escapeRegex(value) {
		return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}
	formatByToken(date, formatStr) {
		if (!formatStr) return "";
		const locale = this.locale;
		const dtfMonthShort = new Intl.DateTimeFormat(locale, {
			month: "short",
			timeZone: "utc"
		});
		const dtfMonthLong = new Intl.DateTimeFormat(locale, {
			month: "long",
			timeZone: "utc"
		});
		const dtfWeekdayNarrow = new Intl.DateTimeFormat(locale, {
			weekday: "narrow",
			timeZone: "utc"
		});
		const dtfWeekdayShort = new Intl.DateTimeFormat(locale, {
			weekday: "short",
			timeZone: "utc"
		});
		const dtfWeekdayLong = new Intl.DateTimeFormat(locale, {
			weekday: "long",
			timeZone: "utc"
		});
		const quarter = this.getQuarter(date);
		const hour12 = date.getHours() % 12 || 12;
		const tokenValues = {
			yyyy: date.getFullYear().toString().padStart(4, "0"),
			yy: this._2digit(date.getFullYear() % 100),
			MMMM: this._format(dtfMonthLong, date),
			MMM: this._format(dtfMonthShort, date),
			MM: this._2digit(date.getMonth() + 1),
			M: (date.getMonth() + 1).toString(),
			dd: this._2digit(date.getDate()),
			d: date.getDate().toString(),
			EEEEEE: this._format(dtfWeekdayNarrow, date),
			EEEEE: this._format(dtfWeekdayNarrow, date),
			EEEE: this._format(dtfWeekdayLong, date),
			EEE: this._format(dtfWeekdayShort, date),
			EE: this._format(dtfWeekdayShort, date),
			E: this._format(dtfWeekdayShort, date),
			HH: this._2digit(date.getHours()),
			H: date.getHours().toString(),
			hh: this._2digit(hour12),
			h: hour12.toString(),
			mm: this._2digit(date.getMinutes()),
			m: date.getMinutes().toString(),
			ss: this._2digit(date.getSeconds()),
			s: date.getSeconds().toString(),
			ww: this._2digit(this.getISOWeek(date)),
			w: this.getISOWeek(date).toString(),
			QQQ: `Q${quarter}`,
			QQ: this._2digit(quarter),
			Q: quarter.toString(),
			a: date.getHours() < 12 ? "AM" : "PM"
		};
		const tokens = Object.keys(tokenValues).sort((a, b) => b.length - a.length);
		let result = "";
		for (let i = 0; i < formatStr.length;) {
			if (formatStr[i] === "[") {
				const end = formatStr.indexOf("]", i + 1);
				result += end === -1 ? formatStr.slice(i + 1) : formatStr.slice(i + 1, end);
				i = end === -1 ? formatStr.length : end + 1;
				continue;
			}
			if (formatStr[i] === "Q") {
				let end = i + 1;
				while (formatStr[end] === "Q") end++;
				const length = end - i;
				result += length >= 4 ? quarter.toString() : tokenValues["Q".repeat(length)];
				i = end;
				continue;
			}
			const token = tokens.find((item) => formatStr.startsWith(item, i));
			if (token) {
				result += tokenValues[token];
				i += token.length;
			} else {
				result += formatStr[i];
				i++;
			}
		}
		return result;
	}
}, _defineProperty(_NativeDateAdapter, "ɵfac", function NativeDateAdapter_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NativeDateAdapter)();
}), _defineProperty(_NativeDateAdapter, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _NativeDateAdapter,
	factory: _NativeDateAdapter.ɵfac
})), _NativeDateAdapter);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NativeDateAdapter, [{ type: Injectable }], () => [], null);
})();
var NgTimeParser = class {
	constructor(format, localeId) {
		_defineProperty(this, "format", void 0);
		_defineProperty(this, "localeId", void 0);
		_defineProperty(this, "regex", null);
		_defineProperty(this, "matchMap", {
			hour: null,
			minute: null,
			second: null,
			periodNarrow: null,
			periodWide: null,
			periodAbbreviated: null
		});
		this.format = format;
		this.localeId = localeId;
		this.genRegexp();
	}
	toDate(str) {
		const result = this.getTimeResult(str);
		const time = /* @__PURE__ */ new Date();
		if (isNotNil(result === null || result === void 0 ? void 0 : result.hour)) time.setHours(result.hour);
		if (isNotNil(result === null || result === void 0 ? void 0 : result.minute)) time.setMinutes(result.minute);
		if (isNotNil(result === null || result === void 0 ? void 0 : result.second)) time.setSeconds(result.second);
		if ((result === null || result === void 0 ? void 0 : result.period) === 1 && time.getHours() < 12) time.setHours(time.getHours() + 12);
		return time;
	}
	getTimeResult(str) {
		const match = this.regex.exec(str);
		let period = null;
		if (match) {
			if (isNotNil(this.matchMap.periodNarrow)) period = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Narrow).indexOf(match[this.matchMap.periodNarrow + 1]);
			if (isNotNil(this.matchMap.periodWide)) period = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Wide).indexOf(match[this.matchMap.periodWide + 1]);
			if (isNotNil(this.matchMap.periodAbbreviated)) period = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Abbreviated).indexOf(match[this.matchMap.periodAbbreviated + 1]);
			return {
				hour: isNotNil(this.matchMap.hour) ? Number.parseInt(match[this.matchMap.hour + 1], 10) : null,
				minute: isNotNil(this.matchMap.minute) ? Number.parseInt(match[this.matchMap.minute + 1], 10) : null,
				second: isNotNil(this.matchMap.second) ? Number.parseInt(match[this.matchMap.second + 1], 10) : null,
				period
			};
		} else return null;
	}
	genRegexp() {
		let regexStr = this.format.replace(/([.*+?^=!:${}()|[\]/\\])/g, "\\$&");
		const hourRegex = /h{1,2}/i;
		const minuteRegex = /m{1,2}/;
		const secondRegex = /s{1,2}/;
		const periodNarrow = /aaaaa/;
		const periodWide = /aaaa/;
		const periodAbbreviated = /a{1,3}/;
		const hourMatch = hourRegex.exec(this.format);
		const minuteMatch = minuteRegex.exec(this.format);
		const secondMatch = secondRegex.exec(this.format);
		const periodNarrowMatch = periodNarrow.exec(this.format);
		let periodWideMatch = null;
		let periodAbbreviatedMatch = null;
		if (!periodNarrowMatch) periodWideMatch = periodWide.exec(this.format);
		if (!periodWideMatch && !periodNarrowMatch) periodAbbreviatedMatch = periodAbbreviated.exec(this.format);
		[
			hourMatch,
			minuteMatch,
			secondMatch,
			periodNarrowMatch,
			periodWideMatch,
			periodAbbreviatedMatch
		].filter((m) => !!m).sort((a, b) => a.index - b.index).forEach((match, index) => {
			switch (match) {
				case hourMatch:
					this.matchMap.hour = index;
					regexStr = regexStr.replace(hourRegex, "(\\d{1,2})");
					break;
				case minuteMatch:
					this.matchMap.minute = index;
					regexStr = regexStr.replace(minuteRegex, "(\\d{1,2})");
					break;
				case secondMatch:
					this.matchMap.second = index;
					regexStr = regexStr.replace(secondRegex, "(\\d{1,2})");
					break;
				case periodNarrowMatch: {
					this.matchMap.periodNarrow = index;
					const periodsNarrow = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Narrow).join("|");
					regexStr = regexStr.replace(periodNarrow, `(${periodsNarrow})`);
					break;
				}
				case periodWideMatch: {
					this.matchMap.periodWide = index;
					const periodsWide = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Wide).join("|");
					regexStr = regexStr.replace(periodWide, `(${periodsWide})`);
					break;
				}
				case periodAbbreviatedMatch: {
					this.matchMap.periodAbbreviated = index;
					const periodsAbbreviated = getLocaleDayPeriods(this.localeId, FormStyle.Format, TranslationWidth.Abbreviated).join("|");
					regexStr = regexStr.replace(periodAbbreviated, `(${periodsAbbreviated})`);
					break;
				}
			}
		});
		this.regex = new RegExp(regexStr);
	}
};
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-i18n.mjs
var _NzI18nService;
var _NzI18nPipe;
var _NzI18nModule;
var _DateHelperService;
var en_US_default = {
	locale: "en",
	Pagination: {
		items_per_page: "/ page",
		jump_to: "Go to",
		jump_to_confirm: "confirm",
		page: "Page",
		prev_page: "Previous Page",
		next_page: "Next Page",
		prev_5: "Previous 5 Pages",
		next_5: "Next 5 Pages",
		prev_3: "Previous 3 Pages",
		next_3: "Next 3 Pages",
		page_size: "Page Size"
	},
	DatePicker: {
		lang: {
			placeholder: "Select date",
			yearPlaceholder: "Select year",
			quarterPlaceholder: "Select quarter",
			monthPlaceholder: "Select month",
			weekPlaceholder: "Select week",
			rangePlaceholder: ["Start date", "End date"],
			rangeYearPlaceholder: ["Start year", "End year"],
			rangeQuarterPlaceholder: ["Start quarter", "End quarter"],
			rangeMonthPlaceholder: ["Start month", "End month"],
			rangeWeekPlaceholder: ["Start week", "End week"],
			locale: "en_US",
			today: "Today",
			now: "Now",
			backToToday: "Back to today",
			ok: "Ok",
			clear: "Clear",
			month: "Month",
			year: "Year",
			timeSelect: "select time",
			dateSelect: "select date",
			weekSelect: "Choose a week",
			monthSelect: "Choose a month",
			yearSelect: "Choose a year",
			decadeSelect: "Choose a decade",
			yearFormat: "YYYY",
			dateFormat: "M/D/YYYY",
			dayFormat: "D",
			dateTimeFormat: "M/D/YYYY HH:mm:ss",
			monthBeforeYear: true,
			previousMonth: "Previous month (PageUp)",
			nextMonth: "Next month (PageDown)",
			previousYear: "Last year (Control + left)",
			nextYear: "Next year (Control + right)",
			previousDecade: "Last decade",
			nextDecade: "Next decade",
			previousCentury: "Last century",
			nextCentury: "Next century"
		},
		timePickerLocale: {
			placeholder: "Select time",
			rangePlaceholder: ["Start time", "End time"]
		}
	},
	TimePicker: {
		placeholder: "Select time",
		rangePlaceholder: ["Start time", "End time"]
	},
	Calendar: {
		lang: {
			placeholder: "Select date",
			yearPlaceholder: "Select year",
			quarterPlaceholder: "Select quarter",
			monthPlaceholder: "Select month",
			weekPlaceholder: "Select week",
			rangePlaceholder: ["Start date", "End date"],
			rangeYearPlaceholder: ["Start year", "End year"],
			rangeMonthPlaceholder: ["Start month", "End month"],
			rangeWeekPlaceholder: ["Start week", "End week"],
			locale: "en_US",
			today: "Today",
			now: "Now",
			backToToday: "Back to today",
			ok: "Ok",
			clear: "Clear",
			month: "Month",
			year: "Year",
			timeSelect: "select time",
			dateSelect: "select date",
			weekSelect: "Choose a week",
			monthSelect: "Choose a month",
			yearSelect: "Choose a year",
			decadeSelect: "Choose a decade",
			yearFormat: "YYYY",
			dateFormat: "M/D/YYYY",
			dayFormat: "D",
			dateTimeFormat: "M/D/YYYY HH:mm:ss",
			monthBeforeYear: true,
			previousMonth: "Previous month (PageUp)",
			nextMonth: "Next month (PageDown)",
			previousYear: "Last year (Control + left)",
			nextYear: "Next year (Control + right)",
			previousDecade: "Last decade",
			nextDecade: "Next decade",
			previousCentury: "Last century",
			nextCentury: "Next century"
		},
		timePickerLocale: {
			placeholder: "Select time",
			rangePlaceholder: ["Start time", "End time"]
		}
	},
	global: { placeholder: "Please select" },
	Table: {
		filterTitle: "Filter menu",
		filterConfirm: "OK",
		filterReset: "Reset",
		filterEmptyText: "No filters",
		emptyText: "No data",
		selectAll: "Select current page",
		selectInvert: "Invert current page",
		selectionAll: "Select all data",
		sortTitle: "Sort",
		expand: "Expand row",
		collapse: "Collapse row",
		triggerDesc: "Click to sort descending",
		triggerAsc: "Click to sort ascending",
		cancelSort: "Click to cancel sorting",
		filterCheckall: "Select all items",
		filterSearchPlaceholder: "Search in filters",
		selectNone: "Clear all data"
	},
	Modal: {
		okText: "OK",
		cancelText: "Cancel",
		justOkText: "OK"
	},
	Popconfirm: {
		okText: "OK",
		cancelText: "Cancel"
	},
	Transfer: {
		titles: ["", ""],
		searchPlaceholder: "Search here",
		itemUnit: "item",
		itemsUnit: "items",
		remove: "Remove",
		selectCurrent: "Select current page",
		removeCurrent: "Remove current page",
		selectAll: "Select all data",
		removeAll: "Remove all data",
		selectInvert: "Invert current page"
	},
	Upload: {
		uploading: "Uploading...",
		removeFile: "Remove file",
		uploadError: "Upload error",
		previewFile: "Preview file",
		downloadFile: "Download file"
	},
	Empty: { description: "No Data" },
	Form: { optional: "(optional)" },
	Icon: { icon: "icon" },
	Text: {
		edit: "Edit",
		copy: "Copy",
		copied: "Copied",
		expand: "Expand"
	},
	PageHeader: { back: "Back" },
	Image: { preview: "Preview" },
	CronExpression: {
		cronError: "Invalid cron expression",
		second: "second",
		minute: "minute",
		hour: "hour",
		day: "day",
		month: "month",
		week: "week"
	},
	QRCode: {
		expired: "QR code expired",
		refresh: "Refresh",
		scanned: "Scanned"
	},
	CheckList: {
		checkList: "Check List",
		checkListFinish: "You have successfully completed the list!",
		checkListClose: "Close",
		checkListFooter: "Check list is no longer required",
		checkListCheck: "Do you want to close the list?",
		ok: "OK",
		cancel: "Cancel",
		checkListCheckOther: "No longer required to show"
	}
};
var zh_CN_default = {
	locale: "zh-cn",
	Pagination: {
		items_per_page: "条/页",
		jump_to: "跳至",
		jump_to_confirm: "确定",
		page: "页",
		prev_page: "上一页",
		next_page: "下一页",
		prev_5: "向前 5 页",
		next_5: "向后 5 页",
		prev_3: "向前 3 页",
		next_3: "向后 3 页",
		page_size: "页码"
	},
	DatePicker: {
		lang: {
			placeholder: "请选择日期",
			yearPlaceholder: "请选择年份",
			quarterPlaceholder: "请选择季度",
			monthPlaceholder: "请选择月份",
			weekPlaceholder: "请选择周",
			rangePlaceholder: ["开始日期", "结束日期"],
			rangeYearPlaceholder: ["开始年份", "结束年份"],
			rangeQuarterPlaceholder: ["开始季度", "结束季度"],
			rangeMonthPlaceholder: ["开始月份", "结束月份"],
			rangeWeekPlaceholder: ["开始周", "结束周"],
			locale: "zh_CN",
			today: "今天",
			now: "此刻",
			backToToday: "返回今天",
			ok: "确定",
			timeSelect: "选择时间",
			dateSelect: "选择日期",
			weekSelect: "选择周",
			clear: "清除",
			month: "月",
			year: "年",
			previousMonth: "上个月 (翻页上键)",
			nextMonth: "下个月 (翻页下键)",
			monthSelect: "选择月份",
			yearSelect: "选择年份",
			decadeSelect: "选择年代",
			yearFormat: "YYYY年",
			dayFormat: "D日",
			dateFormat: "YYYY年M月D日",
			dateTimeFormat: "YYYY年M月D日 HH时mm分ss秒",
			previousYear: "上一年 (Control键加左方向键)",
			nextYear: "下一年 (Control键加右方向键)",
			previousDecade: "上一年代",
			nextDecade: "下一年代",
			previousCentury: "上一世纪",
			nextCentury: "下一世纪"
		},
		timePickerLocale: {
			placeholder: "请选择时间",
			rangePlaceholder: ["开始时间", "结束时间"]
		}
	},
	TimePicker: {
		placeholder: "请选择时间",
		rangePlaceholder: ["开始时间", "结束时间"]
	},
	Calendar: {
		lang: {
			placeholder: "请选择日期",
			yearPlaceholder: "请选择年份",
			quarterPlaceholder: "请选择季度",
			monthPlaceholder: "请选择月份",
			weekPlaceholder: "请选择周",
			rangePlaceholder: ["开始日期", "结束日期"],
			rangeYearPlaceholder: ["开始年份", "结束年份"],
			rangeMonthPlaceholder: ["开始月份", "结束月份"],
			rangeWeekPlaceholder: ["开始周", "结束周"],
			locale: "zh_CN",
			today: "今天",
			now: "此刻",
			backToToday: "返回今天",
			ok: "确定",
			timeSelect: "选择时间",
			dateSelect: "选择日期",
			weekSelect: "选择周",
			clear: "清除",
			month: "月",
			year: "年",
			previousMonth: "上个月 (翻页上键)",
			nextMonth: "下个月 (翻页下键)",
			monthSelect: "选择月份",
			yearSelect: "选择年份",
			decadeSelect: "选择年代",
			yearFormat: "YYYY年",
			dayFormat: "D日",
			dateFormat: "YYYY年M月D日",
			dateTimeFormat: "YYYY年M月D日 HH时mm分ss秒",
			previousYear: "上一年 (Control键加左方向键)",
			nextYear: "下一年 (Control键加右方向键)",
			previousDecade: "上一年代",
			nextDecade: "下一年代",
			previousCentury: "上一世纪",
			nextCentury: "下一世纪"
		},
		timePickerLocale: {
			placeholder: "请选择时间",
			rangePlaceholder: ["开始时间", "结束时间"]
		}
	},
	global: { placeholder: "请选择" },
	Table: {
		filterTitle: "筛选",
		filterConfirm: "确定",
		filterReset: "重置",
		filterEmptyText: "无筛选项",
		selectAll: "全选当页",
		selectInvert: "反选当页",
		selectionAll: "全选所有",
		sortTitle: "排序",
		expand: "展开行",
		collapse: "关闭行",
		triggerDesc: "点击降序",
		triggerAsc: "点击升序",
		cancelSort: "取消排序",
		filterCheckall: "全选",
		filterSearchPlaceholder: "在筛选项中搜索",
		selectNone: "清空所有"
	},
	Modal: {
		okText: "确定",
		cancelText: "取消",
		justOkText: "知道了"
	},
	Popconfirm: {
		cancelText: "取消",
		okText: "确定"
	},
	Transfer: {
		searchPlaceholder: "请输入搜索内容",
		itemUnit: "项",
		itemsUnit: "项",
		remove: "删除",
		selectCurrent: "全选当页",
		removeCurrent: "删除当页",
		selectAll: "全选所有",
		removeAll: "删除全部",
		selectInvert: "反选当页"
	},
	Upload: {
		uploading: "文件上传中",
		removeFile: "删除文件",
		uploadError: "上传错误",
		previewFile: "预览文件",
		downloadFile: "下载文件"
	},
	Empty: { description: "暂无数据" },
	Form: { optional: "(可选)" },
	Icon: { icon: "图标" },
	Text: {
		edit: "编辑",
		copy: "复制",
		copied: "复制成功",
		expand: "展开"
	},
	PageHeader: { back: "返回" },
	Image: { preview: "预览" },
	CronExpression: {
		cronError: "cron 表达式不合法",
		second: "秒",
		minute: "分钟",
		hour: "小时",
		day: "日",
		month: "月",
		week: "周"
	},
	QRCode: {
		expired: "二维码过期",
		refresh: "点击刷新",
		scanned: "已扫描"
	},
	CheckList: {
		checkList: "任务清单",
		checkListFinish: "你已成功完成任务清单！",
		checkListClose: "关闭",
		checkListFooter: "不需要操作指引",
		checkListCheck: "你要关闭操作清单吗",
		ok: "确定",
		cancel: "取消",
		checkListCheckOther: "以后不再需要操作清单"
	}
};
var NZ_I18N = new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-i18n" : "");
var NzI18nService = (_NzI18nService = class NzI18nService {
	get localeChange() {
		return this._change.asObservable();
	}
	constructor() {
		_defineProperty(this, "_locale", void 0);
		_defineProperty(this, "_change", new BehaviorSubject(this._locale));
		_defineProperty(this, "dateLocale", void 0);
		this.setLocale(inject(NZ_I18N, { optional: true }) || zh_CN_default);
		this.setDateLocale(inject(NZ_DATE_LOCALE, { optional: true }));
	}
	translate(path, data) {
		let content = this._getObjectPath(this._locale, path);
		if (typeof content === "string") {
			if (data) Object.keys(data).forEach((key) => content = content.replace(new RegExp(`%${key}%`, "g"), data[key]));
			return content;
		}
		return path;
	}
	setLocale(locale) {
		if (this._locale && this._locale.locale === locale.locale) return;
		this._locale = locale;
		this._change.next(locale);
	}
	getLocale() {
		return this._locale;
	}
	getLocaleId() {
		return this._locale ? this._locale.locale : "";
	}
	setDateLocale(dateLocale) {
		this.dateLocale = dateLocale;
	}
	getDateLocale() {
		return this.dateLocale;
	}
	getLocaleData(path, defaultValue) {
		const result = path ? this._getObjectPath(this._locale, path) : this._locale;
		if (!result && !defaultValue) warn(`Missing translations for "${path}" in language "${this._locale.locale}".
You can use "NzI18nService.setLocale" as a temporary fix.
Welcome to submit a pull request to help us optimize the translations!
https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/CONTRIBUTING.md`);
		return result || defaultValue || this._getObjectPath(en_US_default, path) || {};
	}
	_getObjectPath(obj, path) {
		let res = obj;
		const paths = path.split(".");
		const depth = paths.length;
		let index = 0;
		while (res && index < depth) res = res[paths[index++]];
		return index === depth ? res : null;
	}
}, _defineProperty(_NzI18nService, "ɵfac", function NzI18nService_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzI18nService)();
}), _defineProperty(_NzI18nService, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _NzI18nService,
	factory: _NzI18nService.ɵfac,
	providedIn: "root"
})), _NzI18nService);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzI18nService, [{
		type: Injectable,
		args: [{ providedIn: "root" }]
	}], () => [], null);
})();
var NzI18nPipe = (_NzI18nPipe = class NzI18nPipe {
	constructor() {
		_defineProperty(this, "_locale", inject(NzI18nService));
	}
	transform(path, keyValue) {
		return this._locale.translate(path, keyValue);
	}
}, _defineProperty(_NzI18nPipe, "ɵfac", function NzI18nPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzI18nPipe)();
}), _defineProperty(_NzI18nPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzI18n",
	type: _NzI18nPipe,
	pure: true
})), _NzI18nPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzI18nPipe, [{
		type: Pipe,
		args: [{ name: "nzI18n" }]
	}], null, null);
})();
var NzI18nModule = (_NzI18nModule = class NzI18nModule {}, _defineProperty(_NzI18nModule, "ɵfac", function NzI18nModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzI18nModule)();
}), _defineProperty(_NzI18nModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzI18nModule,
	imports: [NzI18nPipe],
	exports: [NzI18nPipe]
})), _defineProperty(_NzI18nModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzI18nModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzI18nModule, [{
		type: NgModule,
		args: [{
			imports: [NzI18nPipe],
			exports: [NzI18nPipe]
		}]
	}], null, null);
})();
function DATE_HELPER_SERVICE_FACTORY() {
	const i18n = inject(NzI18nService);
	return i18n.getDateLocale() ? new DateHelperByDateFns(i18n) : new DateHelperByDatePipe(i18n);
}
var DateHelperService = (_DateHelperService = class DateHelperService {
	constructor(i18n) {
		_defineProperty(this, "i18n", void 0);
		_defineProperty(this, "config", mergeDateConfig(inject(NZ_DATE_CONFIG, { optional: true })));
		this.i18n = i18n;
	}
}, _defineProperty(_DateHelperService, "ɵfac", function DateHelperService_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _DateHelperService)(ɵɵinject(NzI18nService));
}), _defineProperty(_DateHelperService, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _DateHelperService,
	factory: () => {
		return DATE_HELPER_SERVICE_FACTORY();
	},
	providedIn: "root"
})), _DateHelperService);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateHelperService, [{
		type: Injectable,
		args: [{
			providedIn: "root",
			useFactory: DATE_HELPER_SERVICE_FACTORY
		}]
	}], () => [{ type: NzI18nService }], null);
})();
var DateHelperByDateFns = class extends DateHelperService {
	getISOWeek(date) {
		return getISOWeek(date);
	}
	getFirstDayOfWeek() {
		let defaultWeekStartsOn;
		try {
			defaultWeekStartsOn = this.i18n.getDateLocale().options.weekStartsOn;
		} catch (_unused) {
			defaultWeekStartsOn = 1;
		}
		return this.config.firstDayOfWeek == null ? defaultWeekStartsOn : this.config.firstDayOfWeek;
	}
	format(date, formatStr) {
		return date ? format(date, formatStr, { locale: this.i18n.getDateLocale() }) : "";
	}
	parseDate(text, formatStr) {
		return parse(text, formatStr, /* @__PURE__ */ new Date(), {
			locale: this.i18n.getDateLocale(),
			weekStartsOn: this.getFirstDayOfWeek()
		});
	}
	parseTime(text, formatStr) {
		return this.parseDate(text, formatStr);
	}
};
var DateHelperByDatePipe = class extends DateHelperService {
	getISOWeek(date) {
		return +this.format(date, "w");
	}
	getFirstDayOfWeek() {
		if (this.config.firstDayOfWeek === void 0) {
			const locale = this.i18n.getLocaleId();
			return locale && ["zh-cn", "zh-tw"].indexOf(locale.toLowerCase()) > -1 ? 1 : 0;
		}
		return this.config.firstDayOfWeek;
	}
	format(date, formatStr) {
		return date ? this.replaceQuarter(formatDate(date, formatStr, this.i18n.getLocaleId()), date) : "";
	}
	parseDate(text) {
		return new Date(text);
	}
	parseTime(text, formatStr) {
		return new NgTimeParser(formatStr, this.i18n.getLocaleId()).toDate(text);
	}
	replaceQuarter(dateStr, date) {
		const quarter = getQuarter(date).toString();
		const record = {
			Q: quarter,
			QQ: `0${quarter}`,
			QQQ: `Q${quarter}`
		};
		return dateStr.replace(/Q+(?![^[]*])/g, (match) => {
			var _record$match;
			return (_record$match = record[match]) !== null && _record$match !== void 0 ? _record$match : quarter;
		}).replace(/\[(Q+)]/g, "$1");
	}
};
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-pipes.mjs
var _NzAggregatePipe = class NzAggregatePipe {
	transform(value, method) {
		if (!Array.isArray(value)) return value;
		if (value.length === 0) return;
		switch (method) {
			case "sum": return sum(value);
			case "avg": return sum(value) / value.length;
			case "max": return Math.max(...value);
			case "min": return Math.min(...value);
			default: throw Error(`Invalid Pipe Arguments: Aggregate pipe doesn't support this type`);
		}
	}
};
var _NzBytesPipe;
var _NzToCssUnitPipe;
var _NzEllipsisPipe;
var _NzSanitizerPipe;
var _NzTrimPipe;
var _NzPipesModule;
var NzAggregatePipe = (_defineProperty(_NzAggregatePipe, "ɵfac", function NzAggregatePipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzAggregatePipe)();
}), _defineProperty(_NzAggregatePipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzAggregate",
	type: _NzAggregatePipe,
	pure: true
})), _NzAggregatePipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzAggregatePipe, [{
		type: Pipe,
		args: [{ name: "nzAggregate" }]
	}], null, null);
})();
var NzBytesPipe = (_NzBytesPipe = class NzBytesPipe {
	transform(input, decimal = 0, from = "B", to) {
		if (!(isNumberFinite(input) && isNumberFinite(decimal) && decimal % 1 === 0 && decimal >= 0)) return input;
		let bytes = input;
		let unit = from;
		while (unit !== "B") {
			bytes *= 1024;
			unit = NzBytesPipe.formats[unit].prev;
		}
		if (to) {
			const format = NzBytesPipe.formats[to];
			const result = toDecimal(NzBytesPipe.calculateResult(format, bytes), decimal);
			return NzBytesPipe.formatResult(result, to);
		}
		for (const key in NzBytesPipe.formats) if (NzBytesPipe.formats.hasOwnProperty(key)) {
			const format = NzBytesPipe.formats[key];
			if (bytes < format.max) {
				const result = toDecimal(NzBytesPipe.calculateResult(format, bytes), decimal);
				return NzBytesPipe.formatResult(result, key);
			}
		}
	}
	static formatResult(result, unit) {
		return `${result} ${unit}`;
	}
	static calculateResult(format, bytes) {
		const prev = format.prev ? NzBytesPipe.formats[format.prev] : void 0;
		return prev ? bytes / prev.max : bytes;
	}
}, _defineProperty(_NzBytesPipe, "formats", {
	B: { max: 1024 },
	kB: {
		max: Math.pow(1024, 2),
		prev: "B"
	},
	KB: {
		max: Math.pow(1024, 2),
		prev: "B"
	},
	MB: {
		max: Math.pow(1024, 3),
		prev: "kB"
	},
	GB: {
		max: Math.pow(1024, 4),
		prev: "MB"
	},
	TB: {
		max: Number.MAX_SAFE_INTEGER,
		prev: "GB"
	}
}), _defineProperty(_NzBytesPipe, "ɵfac", function NzBytesPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzBytesPipe)();
}), _defineProperty(_NzBytesPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzBytes",
	type: _NzBytesPipe,
	pure: true
})), _NzBytesPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzBytesPipe, [{
		type: Pipe,
		args: [{ name: "nzBytes" }]
	}], null, null);
})();
var NzToCssUnitPipe = (_NzToCssUnitPipe = class NzToCssUnitPipe {
	transform(value, defaultUnit = "px") {
		return typeof value === "number" ? `${value}${defaultUnit}` : value;
	}
}, _defineProperty(_NzToCssUnitPipe, "ɵfac", function NzToCssUnitPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzToCssUnitPipe)();
}), _defineProperty(_NzToCssUnitPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzToCssUnit",
	type: _NzToCssUnitPipe,
	pure: true
})), _NzToCssUnitPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzToCssUnitPipe, [{
		type: Pipe,
		args: [{ name: "nzToCssUnit" }]
	}], null, null);
})();
var NzEllipsisPipe = (_NzEllipsisPipe = class NzEllipsisPipe {
	transform(value, length, suffix = "") {
		if (typeof value !== "string") return value;
		const len = typeof length === "undefined" ? value.length : length;
		if (value.length <= len) return value;
		return value.substring(0, len) + suffix;
	}
}, _defineProperty(_NzEllipsisPipe, "ɵfac", function NzEllipsisPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzEllipsisPipe)();
}), _defineProperty(_NzEllipsisPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzEllipsis",
	type: _NzEllipsisPipe,
	pure: true
})), _NzEllipsisPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzEllipsisPipe, [{
		type: Pipe,
		args: [{ name: "nzEllipsis" }]
	}], null, null);
})();
var NzSanitizerPipe = (_NzSanitizerPipe = class NzSanitizerPipe {
	constructor() {
		_defineProperty(this, "sanitizer", inject(DomSanitizer));
	}
	transform(value, type = "html") {
		switch (type) {
			case "html": return this.sanitizer.bypassSecurityTrustHtml(value);
			case "style": return this.sanitizer.bypassSecurityTrustStyle(value);
			case "url": return this.sanitizer.bypassSecurityTrustUrl(value);
			case "resourceUrl": return this.sanitizer.bypassSecurityTrustResourceUrl(value);
			default: throw new Error(`Invalid safe type specified`);
		}
	}
}, _defineProperty(_NzSanitizerPipe, "ɵfac", function NzSanitizerPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzSanitizerPipe)();
}), _defineProperty(_NzSanitizerPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzSanitizer",
	type: _NzSanitizerPipe,
	pure: true
})), _NzSanitizerPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzSanitizerPipe, [{
		type: Pipe,
		args: [{ name: "nzSanitizer" }]
	}], null, null);
})();
var NzTrimPipe = (_NzTrimPipe = class NzTrimPipe {
	transform(text) {
		return text.trim();
	}
}, _defineProperty(_NzTrimPipe, "ɵfac", function NzTrimPipe_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzTrimPipe)();
}), _defineProperty(_NzTrimPipe, "ɵpipe", /*@__PURE__*/ ɵɵdefinePipe({
	name: "nzTrim",
	type: _NzTrimPipe,
	pure: true
})), _NzTrimPipe);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzTrimPipe, [{
		type: Pipe,
		args: [{ name: "nzTrim" }]
	}], null, null);
})();
var pipes = [
	NzToCssUnitPipe,
	NzSanitizerPipe,
	NzTrimPipe,
	NzBytesPipe,
	NzAggregatePipe,
	NzEllipsisPipe
];
var NzPipesModule = (_NzPipesModule = class NzPipesModule {}, _defineProperty(_NzPipesModule, "ɵfac", function NzPipesModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzPipesModule)();
}), _defineProperty(_NzPipesModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzPipesModule,
	imports: [
		NzToCssUnitPipe,
		NzSanitizerPipe,
		NzTrimPipe,
		NzBytesPipe,
		NzAggregatePipe,
		NzEllipsisPipe
	],
	exports: [
		NzToCssUnitPipe,
		NzSanitizerPipe,
		NzTrimPipe,
		NzBytesPipe,
		NzAggregatePipe,
		NzEllipsisPipe
	]
})), _defineProperty(_NzPipesModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzPipesModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzPipesModule, [{
		type: NgModule,
		args: [{
			imports: [pipes],
			exports: [pipes]
		}]
	}], null, null);
})();
// node_modules/@angular/cdk/fesm2022/_fake-event-detection-chunk.mjs
function isFakeMousedownFromScreenReader(event) {
	return event.buttons === 0 || event.detail === 0;
}
function isFakeTouchstartFromScreenReader(event) {
	const touch = event.touches && event.touches[0] || event.changedTouches && event.changedTouches[0];
	return !!touch && touch.identifier === -1 && (touch.radiusX == null || touch.radiusX === 1) && (touch.radiusY == null || touch.radiusY === 1);
}
// node_modules/@angular/cdk/fesm2022/_focus-monitor-chunk.mjs
var _InputModalityDetector;
var _FocusMonitor;
var _CdkMonitorFocus;
var INPUT_MODALITY_DETECTOR_OPTIONS = new InjectionToken("cdk-input-modality-detector-options");
var INPUT_MODALITY_DETECTOR_DEFAULT_OPTIONS = { ignoreKeys: [
	18,
	17,
	224,
	91,
	16
] };
var TOUCH_BUFFER_MS = 650;
var modalityEventListenerOptions = {
	passive: true,
	capture: true
};
var InputModalityDetector = class {
	get mostRecentModality() {
		return this._modality.value;
	}
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_listenerCleanups", void 0);
		_defineProperty(this, "modalityDetected", void 0);
		_defineProperty(this, "modalityChanged", void 0);
		_defineProperty(this, "_mostRecentTarget", null);
		_defineProperty(this, "_modality", new BehaviorSubject(null));
		_defineProperty(this, "_options", void 0);
		_defineProperty(this, "_lastTouchMs", 0);
		_defineProperty(this, "_onKeydown", (event) => {
			var _this$_options;
			if ((_this$_options = this._options) === null || _this$_options === void 0 || (_this$_options = _this$_options.ignoreKeys) === null || _this$_options === void 0 ? void 0 : _this$_options.some((keyCode) => keyCode === event.keyCode)) return;
			this._modality.next("keyboard");
			this._mostRecentTarget = _getEventTarget(event);
		});
		_defineProperty(this, "_onMousedown", (event) => {
			if (Date.now() - this._lastTouchMs < TOUCH_BUFFER_MS) return;
			this._modality.next(isFakeMousedownFromScreenReader(event) ? "keyboard" : "mouse");
			this._mostRecentTarget = _getEventTarget(event);
		});
		_defineProperty(this, "_onTouchstart", (event) => {
			if (isFakeTouchstartFromScreenReader(event)) {
				this._modality.next("keyboard");
				return;
			}
			this._lastTouchMs = Date.now();
			this._modality.next("touch");
			this._mostRecentTarget = _getEventTarget(event);
		});
		const ngZone = inject(NgZone);
		const document = inject(DOCUMENT);
		const options = inject(INPUT_MODALITY_DETECTOR_OPTIONS, { optional: true });
		this._options = _objectSpread2(_objectSpread2({}, INPUT_MODALITY_DETECTOR_DEFAULT_OPTIONS), options);
		this.modalityDetected = this._modality.pipe(skip(1));
		this.modalityChanged = this.modalityDetected.pipe(distinctUntilChanged());
		if (this._platform.isBrowser) {
			const renderer = inject(RendererFactory2).createRenderer(null, null);
			this._listenerCleanups = ngZone.runOutsideAngular(() => {
				return [
					renderer.listen(document, "keydown", this._onKeydown, modalityEventListenerOptions),
					renderer.listen(document, "mousedown", this._onMousedown, modalityEventListenerOptions),
					renderer.listen(document, "touchstart", this._onTouchstart, modalityEventListenerOptions)
				];
			});
		}
	}
	ngOnDestroy() {
		var _this$_listenerCleanu;
		this._modality.complete();
		(_this$_listenerCleanu = this._listenerCleanups) === null || _this$_listenerCleanu === void 0 || _this$_listenerCleanu.forEach((cleanup) => cleanup());
	}
};
_InputModalityDetector = InputModalityDetector;
_defineProperty(InputModalityDetector, "ɵfac", function InputModalityDetector_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _InputModalityDetector)();
});
_defineProperty(InputModalityDetector, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _InputModalityDetector,
	factory: _InputModalityDetector.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(InputModalityDetector, [{ type: Service }], () => [], null);
})();
var FocusMonitorDetectionMode;
(function(FocusMonitorDetectionMode) {
	FocusMonitorDetectionMode[FocusMonitorDetectionMode["IMMEDIATE"] = 0] = "IMMEDIATE";
	FocusMonitorDetectionMode[FocusMonitorDetectionMode["EVENTUAL"] = 1] = "EVENTUAL";
})(FocusMonitorDetectionMode || (FocusMonitorDetectionMode = {}));
var FOCUS_MONITOR_DEFAULT_OPTIONS = new InjectionToken("cdk-focus-monitor-default-options");
var captureEventListenerOptions = normalizePassiveListenerOptions({
	passive: true,
	capture: true
});
var FocusMonitor = class {
	constructor() {
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_inputModalityDetector", inject(InputModalityDetector));
		_defineProperty(this, "_origin", null);
		_defineProperty(this, "_lastFocusOrigin", null);
		_defineProperty(this, "_windowFocused", false);
		_defineProperty(this, "_windowFocusTimeoutId", void 0);
		_defineProperty(this, "_originTimeoutId", void 0);
		_defineProperty(this, "_originFromTouchInteraction", false);
		_defineProperty(this, "_elementInfo", /* @__PURE__ */ new Map());
		_defineProperty(this, "_monitoredElementCount", 0);
		_defineProperty(this, "_rootNodeFocusListenerCount", /* @__PURE__ */ new Map());
		_defineProperty(this, "_detectionMode", void 0);
		_defineProperty(this, "_windowFocusListener", () => {
			this._windowFocused = true;
			this._windowFocusTimeoutId = setTimeout(() => this._windowFocused = false);
		});
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_stopInputModalityDetector", new Subject());
		_defineProperty(this, "_rootNodeFocusAndBlurListener", (event) => {
			const target = _getEventTarget(event);
			for (let element = target; element; element = element.parentElement) if (event.type === "focus") this._onFocus(event, element);
			else this._onBlur(event, element);
		});
		const options = inject(FOCUS_MONITOR_DEFAULT_OPTIONS, { optional: true });
		this._detectionMode = (options === null || options === void 0 ? void 0 : options.detectionMode) || FocusMonitorDetectionMode.IMMEDIATE;
	}
	monitor(element, checkChildren = false) {
		const nativeElement = coerceElement(element);
		if (!this._platform.isBrowser || nativeElement.nodeType !== 1) return of();
		const rootNode = _getShadowRoot(nativeElement) || this._document;
		const cachedInfo = this._elementInfo.get(nativeElement);
		if (cachedInfo) {
			if (checkChildren) cachedInfo.checkChildren = true;
			return cachedInfo.subject;
		}
		const info = {
			checkChildren,
			subject: new Subject(),
			rootNode
		};
		this._elementInfo.set(nativeElement, info);
		this._registerGlobalListeners(info);
		return info.subject;
	}
	stopMonitoring(element) {
		const nativeElement = coerceElement(element);
		const elementInfo = this._elementInfo.get(nativeElement);
		if (elementInfo) {
			elementInfo.subject.complete();
			this._setClasses(nativeElement);
			this._elementInfo.delete(nativeElement);
			this._removeGlobalListeners(elementInfo);
		}
	}
	focusVia(element, origin, options) {
		const nativeElement = coerceElement(element);
		if (nativeElement === this._document.activeElement) this._getClosestElementsInfo(nativeElement).forEach(([currentElement, info]) => this._originChanged(currentElement, origin, info));
		else {
			this._setOrigin(origin);
			if (typeof nativeElement.focus === "function") nativeElement.focus(options);
		}
	}
	ngOnDestroy() {
		this._elementInfo.forEach((_info, element) => this.stopMonitoring(element));
	}
	_getWindow() {
		return this._document.defaultView || window;
	}
	_getFocusOrigin(focusEventTarget) {
		if (this._origin) {
			if (this._originFromTouchInteraction) return this._shouldBeAttributedToTouch(focusEventTarget) ? "touch" : "program";
			else return this._origin;
		}
		if (this._windowFocused && this._lastFocusOrigin) return this._lastFocusOrigin;
		if (focusEventTarget && this._isLastInteractionFromInputLabel(focusEventTarget)) return "mouse";
		return "program";
	}
	_shouldBeAttributedToTouch(focusEventTarget) {
		return this._detectionMode === FocusMonitorDetectionMode.EVENTUAL || !!(focusEventTarget === null || focusEventTarget === void 0 ? void 0 : focusEventTarget.contains(this._inputModalityDetector._mostRecentTarget));
	}
	_setClasses(element, origin) {
		element.classList.toggle("cdk-focused", !!origin);
		element.classList.toggle("cdk-touch-focused", origin === "touch");
		element.classList.toggle("cdk-keyboard-focused", origin === "keyboard");
		element.classList.toggle("cdk-mouse-focused", origin === "mouse");
		element.classList.toggle("cdk-program-focused", origin === "program");
	}
	_setOrigin(origin, isFromInteraction = false) {
		this._ngZone.runOutsideAngular(() => {
			this._origin = origin;
			this._originFromTouchInteraction = origin === "touch" && isFromInteraction;
			if (this._detectionMode === FocusMonitorDetectionMode.IMMEDIATE) {
				clearTimeout(this._originTimeoutId);
				const ms = this._originFromTouchInteraction ? TOUCH_BUFFER_MS : 1;
				this._originTimeoutId = setTimeout(() => this._origin = null, ms);
			}
		});
	}
	_onFocus(event, element) {
		const elementInfo = this._elementInfo.get(element);
		const focusEventTarget = _getEventTarget(event);
		if (!elementInfo || !elementInfo.checkChildren && element !== focusEventTarget) return;
		this._originChanged(element, this._getFocusOrigin(focusEventTarget), elementInfo);
	}
	_onBlur(event, element) {
		const elementInfo = this._elementInfo.get(element);
		if (!elementInfo || elementInfo.checkChildren && event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;
		this._setClasses(element);
		this._emitOrigin(elementInfo, null);
	}
	_emitOrigin(info, origin) {
		if (info.subject.observers.length) this._ngZone.run(() => info.subject.next(origin));
	}
	_registerGlobalListeners(elementInfo) {
		if (!this._platform.isBrowser) return;
		const rootNode = elementInfo.rootNode;
		const rootNodeFocusListeners = this._rootNodeFocusListenerCount.get(rootNode) || 0;
		if (!rootNodeFocusListeners) this._ngZone.runOutsideAngular(() => {
			rootNode.addEventListener("focus", this._rootNodeFocusAndBlurListener, captureEventListenerOptions);
			rootNode.addEventListener("blur", this._rootNodeFocusAndBlurListener, captureEventListenerOptions);
		});
		this._rootNodeFocusListenerCount.set(rootNode, rootNodeFocusListeners + 1);
		if (++this._monitoredElementCount === 1) {
			this._ngZone.runOutsideAngular(() => {
				this._getWindow().addEventListener("focus", this._windowFocusListener);
			});
			this._inputModalityDetector.modalityDetected.pipe(takeUntil(this._stopInputModalityDetector)).subscribe((modality) => {
				this._setOrigin(modality, true);
			});
		}
	}
	_removeGlobalListeners(elementInfo) {
		const rootNode = elementInfo.rootNode;
		if (this._rootNodeFocusListenerCount.has(rootNode)) {
			const rootNodeFocusListeners = this._rootNodeFocusListenerCount.get(rootNode);
			if (rootNodeFocusListeners > 1) this._rootNodeFocusListenerCount.set(rootNode, rootNodeFocusListeners - 1);
			else {
				rootNode.removeEventListener("focus", this._rootNodeFocusAndBlurListener, captureEventListenerOptions);
				rootNode.removeEventListener("blur", this._rootNodeFocusAndBlurListener, captureEventListenerOptions);
				this._rootNodeFocusListenerCount.delete(rootNode);
			}
		}
		if (!--this._monitoredElementCount) {
			this._getWindow().removeEventListener("focus", this._windowFocusListener);
			this._stopInputModalityDetector.next();
			clearTimeout(this._windowFocusTimeoutId);
			clearTimeout(this._originTimeoutId);
		}
	}
	_originChanged(element, origin, elementInfo) {
		this._setClasses(element, origin);
		this._emitOrigin(elementInfo, origin);
		this._lastFocusOrigin = origin;
	}
	_getClosestElementsInfo(element) {
		const results = [];
		this._elementInfo.forEach((info, currentElement) => {
			if (currentElement === element || info.checkChildren && currentElement.contains(element)) results.push([currentElement, info]);
		});
		return results;
	}
	_isLastInteractionFromInputLabel(focusEventTarget) {
		const { _mostRecentTarget: mostRecentTarget, mostRecentModality } = this._inputModalityDetector;
		if (mostRecentModality !== "mouse" || !mostRecentTarget || mostRecentTarget === focusEventTarget || focusEventTarget.nodeName !== "INPUT" && focusEventTarget.nodeName !== "TEXTAREA" || focusEventTarget.disabled) return false;
		const labels = focusEventTarget.labels;
		if (labels) {
			for (let i = 0; i < labels.length; i++) if (labels[i].contains(mostRecentTarget)) return true;
		}
		return false;
	}
};
_FocusMonitor = FocusMonitor;
_defineProperty(FocusMonitor, "ɵfac", function FocusMonitor_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _FocusMonitor)();
});
_defineProperty(FocusMonitor, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _FocusMonitor,
	factory: _FocusMonitor.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FocusMonitor, [{ type: Service }], () => [], null);
})();
var CdkMonitorFocus = class {
	constructor() {
		_defineProperty(this, "_elementRef", inject(ElementRef));
		_defineProperty(this, "_focusMonitor", inject(FocusMonitor));
		_defineProperty(this, "_monitorSubscription", void 0);
		_defineProperty(this, "_focusOrigin", null);
		_defineProperty(this, "cdkFocusChange", new EventEmitter());
	}
	get focusOrigin() {
		return this._focusOrigin;
	}
	ngAfterViewInit() {
		const element = this._elementRef.nativeElement;
		this._monitorSubscription = this._focusMonitor.monitor(element, element.nodeType === 1 && element.hasAttribute("cdkMonitorSubtreeFocus")).subscribe((origin) => {
			this._focusOrigin = origin;
			this.cdkFocusChange.emit(origin);
		});
	}
	ngOnDestroy() {
		var _this$_monitorSubscri;
		this._focusMonitor.stopMonitoring(this._elementRef);
		(_this$_monitorSubscri = this._monitorSubscription) === null || _this$_monitorSubscri === void 0 || _this$_monitorSubscri.unsubscribe();
	}
};
_CdkMonitorFocus = CdkMonitorFocus;
_defineProperty(CdkMonitorFocus, "ɵfac", function CdkMonitorFocus_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkMonitorFocus)();
});
_defineProperty(CdkMonitorFocus, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkMonitorFocus,
	selectors: [[
		"",
		"cdkMonitorElementFocus",
		""
	], [
		"",
		"cdkMonitorSubtreeFocus",
		""
	]],
	outputs: { cdkFocusChange: "cdkFocusChange" },
	exportAs: ["cdkMonitorFocus"]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkMonitorFocus, [{
		type: Directive,
		args: [{
			selector: "[cdkMonitorElementFocus], [cdkMonitorSubtreeFocus]",
			exportAs: "cdkMonitorFocus"
		}]
	}], null, { cdkFocusChange: [{ type: Output }] });
})();
// node_modules/@angular/cdk/fesm2022/_visually-hidden-chunk.mjs
var _VisuallyHiddenLoader2;
var _VisuallyHiddenLoader = class {};
_VisuallyHiddenLoader2 = _VisuallyHiddenLoader;
_defineProperty(_VisuallyHiddenLoader, "ɵfac", function _VisuallyHiddenLoader_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _VisuallyHiddenLoader2)();
});
_defineProperty(_VisuallyHiddenLoader, "ɵcmp", /*@__PURE__*/ ɵɵdefineComponent({
	type: _VisuallyHiddenLoader2,
	selectors: [["ng-component"]],
	exportAs: ["cdkVisuallyHidden"],
	decls: 0,
	vars: 0,
	template: function _VisuallyHiddenLoader_Template(rf, ctx) {},
	styles: [".cdk-visually-hidden {\n  border: 0;\n  clip: rect(0 0 0 0);\n  height: 1px;\n  margin: -1px;\n  overflow: hidden;\n  padding: 0;\n  position: absolute;\n  width: 1px;\n  white-space: nowrap;\n  outline: 0;\n  -webkit-appearance: none;\n  -moz-appearance: none;\n  left: 0;\n}\n[dir=rtl] .cdk-visually-hidden {\n  left: auto;\n  right: 0;\n}\n"],
	encapsulation: 2
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(_VisuallyHiddenLoader, [{
		type: Component,
		args: [{
			exportAs: "cdkVisuallyHidden",
			encapsulation: ViewEncapsulation.None,
			template: "",
			styles: [".cdk-visually-hidden {\n  border: 0;\n  clip: rect(0 0 0 0);\n  height: 1px;\n  margin: -1px;\n  overflow: hidden;\n  padding: 0;\n  position: absolute;\n  width: 1px;\n  white-space: nowrap;\n  outline: 0;\n  -webkit-appearance: none;\n  -moz-appearance: none;\n  left: 0;\n}\n[dir=rtl] .cdk-visually-hidden {\n  left: auto;\n  right: 0;\n}\n"]
		}]
	}], null, null);
})();
// node_modules/@angular/cdk/fesm2022/_focus-trap-chunk.mjs
var _InteractivityChecker;
var _FocusTrapFactory;
var _CdkTrapFocus;
var InteractivityChecker = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
	}
	isDisabled(element) {
		return element.hasAttribute("disabled");
	}
	isVisible(element) {
		return hasGeometry(element) && getComputedStyle(element).visibility === "visible";
	}
	isTabbable(element) {
		if (!this._platform.isBrowser) return false;
		const frameElement = getFrameElement(getWindow(element));
		if (frameElement) {
			if (getTabIndexValue(frameElement) === -1) return false;
			if (!this.isVisible(frameElement)) return false;
		}
		let nodeName = element.nodeName.toLowerCase();
		let tabIndexValue = getTabIndexValue(element);
		if (element.hasAttribute("contenteditable")) return tabIndexValue !== -1;
		if (nodeName === "iframe" || nodeName === "object") return false;
		if (this._platform.WEBKIT && this._platform.IOS && !isPotentiallyTabbableIOS(element)) return false;
		if (nodeName === "audio") {
			if (!element.hasAttribute("controls")) return false;
			return tabIndexValue !== -1;
		}
		if (nodeName === "video") {
			if (tabIndexValue === -1) return false;
			if (tabIndexValue !== null) return true;
			return this._platform.FIREFOX || element.hasAttribute("controls");
		}
		return element.tabIndex >= 0;
	}
	isFocusable(element, config) {
		var _element$closest;
		return isPotentiallyFocusable(element) && !this.isDisabled(element) && ((config === null || config === void 0 ? void 0 : config.ignoreInert) || !((_element$closest = element.closest) === null || _element$closest === void 0 ? void 0 : _element$closest.call(element, "[inert]"))) && ((config === null || config === void 0 ? void 0 : config.ignoreVisibility) || this.isVisible(element));
	}
};
_InteractivityChecker = InteractivityChecker;
_defineProperty(InteractivityChecker, "ɵfac", function InteractivityChecker_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _InteractivityChecker)();
});
_defineProperty(InteractivityChecker, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _InteractivityChecker,
	factory: _InteractivityChecker.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(InteractivityChecker, [{ type: Service }], null, null);
})();
function getFrameElement(window) {
	try {
		return window.frameElement;
	} catch (_unused) {
		return null;
	}
}
function hasGeometry(element) {
	return !!(element.offsetWidth || element.offsetHeight || typeof element.getClientRects === "function" && element.getClientRects().length);
}
function isNativeFormElement(element) {
	let nodeName = element.nodeName.toLowerCase();
	return nodeName === "input" || nodeName === "select" || nodeName === "button" || nodeName === "textarea";
}
function isHiddenInput(element) {
	return isInputElement(element) && element.type == "hidden";
}
function isAnchorWithHref(element) {
	return isAnchorElement(element) && element.hasAttribute("href");
}
function isInputElement(element) {
	return element.nodeName.toLowerCase() == "input";
}
function isAnchorElement(element) {
	return element.nodeName.toLowerCase() == "a";
}
function hasValidTabIndex(element) {
	if (!element.hasAttribute("tabindex") || element.tabIndex === void 0) return false;
	let tabIndex = element.getAttribute("tabindex");
	return !!(tabIndex && !isNaN(parseInt(tabIndex, 10)));
}
function getTabIndexValue(element) {
	if (!hasValidTabIndex(element)) return null;
	const tabIndex = parseInt(element.getAttribute("tabindex") || "", 10);
	return isNaN(tabIndex) ? -1 : tabIndex;
}
function isPotentiallyTabbableIOS(element) {
	let nodeName = element.nodeName.toLowerCase();
	let inputType = nodeName === "input" && element.type;
	return inputType === "text" || inputType === "password" || nodeName === "select" || nodeName === "textarea";
}
function isPotentiallyFocusable(element) {
	if (isHiddenInput(element)) return false;
	return isNativeFormElement(element) || isAnchorWithHref(element) || element.hasAttribute("contenteditable") || hasValidTabIndex(element);
}
function getWindow(node) {
	return node.ownerDocument && node.ownerDocument.defaultView || window;
}
var FocusTrap = class {
	get enabled() {
		return this._enabled;
	}
	set enabled(value) {
		this._enabled = value;
		if (this._startAnchor && this._endAnchor) {
			this._toggleAnchorTabIndex(value, this._startAnchor);
			this._toggleAnchorTabIndex(value, this._endAnchor);
		}
	}
	constructor(_element, _checker, _ngZone, _document, deferAnchors = false, _injector) {
		_defineProperty(this, "_element", void 0);
		_defineProperty(this, "_checker", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_injector", void 0);
		_defineProperty(this, "_startAnchor", null);
		_defineProperty(this, "_endAnchor", null);
		_defineProperty(this, "_hasAttached", false);
		_defineProperty(this, "startAnchorListener", () => {
			if (!this.focusLastTabbableElement() && this._checker.isFocusable(this._element)) this._element.focus();
		});
		_defineProperty(this, "endAnchorListener", () => {
			if (!this.focusFirstTabbableElement() && this._checker.isFocusable(this._element)) this._element.focus();
		});
		_defineProperty(this, "_enabled", true);
		this._element = _element;
		this._checker = _checker;
		this._ngZone = _ngZone;
		this._document = _document;
		this._injector = _injector;
		if (!deferAnchors) this.attachAnchors();
	}
	destroy() {
		const startAnchor = this._startAnchor;
		const endAnchor = this._endAnchor;
		if (startAnchor) {
			startAnchor.removeEventListener("focus", this.startAnchorListener);
			startAnchor.remove();
		}
		if (endAnchor) {
			endAnchor.removeEventListener("focus", this.endAnchorListener);
			endAnchor.remove();
		}
		this._startAnchor = this._endAnchor = null;
		this._hasAttached = false;
	}
	attachAnchors() {
		if (this._hasAttached) return true;
		this._ngZone.runOutsideAngular(() => {
			if (!this._startAnchor) {
				this._startAnchor = this._createAnchor();
				this._startAnchor.addEventListener("focus", this.startAnchorListener);
			}
			if (!this._endAnchor) {
				this._endAnchor = this._createAnchor();
				this._endAnchor.addEventListener("focus", this.endAnchorListener);
			}
		});
		if (this._element.parentNode) {
			this._element.parentNode.insertBefore(this._startAnchor, this._element);
			this._element.parentNode.insertBefore(this._endAnchor, this._element.nextSibling);
			this._hasAttached = true;
		}
		return this._hasAttached;
	}
	focusInitialElementWhenReady(options) {
		return new Promise((resolve) => {
			this._executeOnStable(() => resolve(this.focusInitialElement(options)));
		});
	}
	focusFirstTabbableElementWhenReady(options) {
		return new Promise((resolve) => {
			this._executeOnStable(() => resolve(this.focusFirstTabbableElement(options)));
		});
	}
	focusLastTabbableElementWhenReady(options) {
		return new Promise((resolve) => {
			this._executeOnStable(() => resolve(this.focusLastTabbableElement(options)));
		});
	}
	_getRegionBoundary(bound) {
		const markers = this._element.querySelectorAll(`[cdk-focus-region-${bound}], [cdkFocusRegion${bound}], [cdk-focus-${bound}]`);
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			for (let i = 0; i < markers.length; i++) if (markers[i].hasAttribute(`cdk-focus-${bound}`)) console.warn(`Found use of deprecated attribute 'cdk-focus-${bound}', use 'cdkFocusRegion${bound}' instead. The deprecated attribute will be removed in 8.0.0.`, markers[i]);
			else if (markers[i].hasAttribute(`cdk-focus-region-${bound}`)) console.warn(`Found use of deprecated attribute 'cdk-focus-region-${bound}', use 'cdkFocusRegion${bound}' instead. The deprecated attribute will be removed in 8.0.0.`, markers[i]);
		}
		if (bound == "start") return markers.length ? markers[0] : this._getFirstTabbableElement(this._element);
		return markers.length ? markers[markers.length - 1] : this._getLastTabbableElement(this._element);
	}
	focusInitialElement(options) {
		const redirectToElement = this._element.querySelector("[cdk-focus-initial], [cdkFocusInitial]");
		if (redirectToElement) {
			if ((typeof ngDevMode === "undefined" || ngDevMode) && redirectToElement.hasAttribute(`cdk-focus-initial`)) console.warn("Found use of deprecated attribute 'cdk-focus-initial', use 'cdkFocusInitial' instead. The deprecated attribute will be removed in 8.0.0", redirectToElement);
			if ((typeof ngDevMode === "undefined" || ngDevMode) && !this._checker.isFocusable(redirectToElement)) console.warn(`Element matching '[cdkFocusInitial]' is not focusable.`, redirectToElement);
			if (!this._checker.isFocusable(redirectToElement)) {
				const focusableChild = this._getFirstTabbableElement(redirectToElement);
				focusableChild === null || focusableChild === void 0 || focusableChild.focus(options);
				return !!focusableChild;
			}
			redirectToElement.focus(options);
			return true;
		}
		return this.focusFirstTabbableElement(options);
	}
	focusFirstTabbableElement(options) {
		const redirectToElement = this._getRegionBoundary("start");
		if (redirectToElement) redirectToElement.focus(options);
		return !!redirectToElement;
	}
	focusLastTabbableElement(options) {
		const redirectToElement = this._getRegionBoundary("end");
		if (redirectToElement) redirectToElement.focus(options);
		return !!redirectToElement;
	}
	hasAttached() {
		return this._hasAttached;
	}
	_getFirstTabbableElement(root) {
		if (this._checker.isFocusable(root) && this._checker.isTabbable(root)) return root;
		const children = root.children;
		for (let i = 0; i < children.length; i++) {
			const tabbableChild = children[i].nodeType === this._document.ELEMENT_NODE ? this._getFirstTabbableElement(children[i]) : null;
			if (tabbableChild) return tabbableChild;
		}
		return null;
	}
	_getLastTabbableElement(root) {
		if (this._checker.isFocusable(root) && this._checker.isTabbable(root)) return root;
		const children = root.children;
		for (let i = children.length - 1; i >= 0; i--) {
			const tabbableChild = children[i].nodeType === this._document.ELEMENT_NODE ? this._getLastTabbableElement(children[i]) : null;
			if (tabbableChild) return tabbableChild;
		}
		return null;
	}
	_createAnchor() {
		const anchor = this._document.createElement("div");
		this._toggleAnchorTabIndex(this._enabled, anchor);
		anchor.classList.add("cdk-visually-hidden");
		anchor.classList.add("cdk-focus-trap-anchor");
		anchor.setAttribute("aria-hidden", "true");
		return anchor;
	}
	_toggleAnchorTabIndex(isEnabled, anchor) {
		isEnabled ? anchor.setAttribute("tabindex", "0") : anchor.removeAttribute("tabindex");
	}
	toggleAnchors(enabled) {
		if (this._startAnchor && this._endAnchor) {
			this._toggleAnchorTabIndex(enabled, this._startAnchor);
			this._toggleAnchorTabIndex(enabled, this._endAnchor);
		}
	}
	_executeOnStable(fn) {
		afterNextRender(fn, { injector: this._injector });
	}
};
var FocusTrapFactory = class {
	constructor() {
		_defineProperty(this, "_checker", inject(InteractivityChecker));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_injector", inject(Injector));
		inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
	}
	create(element, deferCaptureElements = false) {
		return new FocusTrap(element, this._checker, this._ngZone, this._document, deferCaptureElements, this._injector);
	}
};
_FocusTrapFactory = FocusTrapFactory;
_defineProperty(FocusTrapFactory, "ɵfac", function FocusTrapFactory_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _FocusTrapFactory)();
});
_defineProperty(FocusTrapFactory, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _FocusTrapFactory,
	factory: _FocusTrapFactory.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FocusTrapFactory, [{ type: Service }], () => [], null);
})();
var CdkTrapFocus = class {
	get enabled() {
		var _this$focusTrap;
		return ((_this$focusTrap = this.focusTrap) === null || _this$focusTrap === void 0 ? void 0 : _this$focusTrap.enabled) || false;
	}
	set enabled(value) {
		if (this.focusTrap) this.focusTrap.enabled = value;
	}
	constructor() {
		_defineProperty(this, "_elementRef", inject(ElementRef));
		_defineProperty(this, "_focusTrapFactory", inject(FocusTrapFactory));
		_defineProperty(this, "focusTrap", void 0);
		_defineProperty(this, "_previouslyFocusedElement", null);
		_defineProperty(this, "autoCapture", false);
		if (inject(Platform).isBrowser) this.focusTrap = this._focusTrapFactory.create(this._elementRef.nativeElement, true);
	}
	ngOnDestroy() {
		var _this$focusTrap2;
		(_this$focusTrap2 = this.focusTrap) === null || _this$focusTrap2 === void 0 || _this$focusTrap2.destroy();
		if (this._previouslyFocusedElement) {
			this._previouslyFocusedElement.focus();
			this._previouslyFocusedElement = null;
		}
	}
	ngAfterContentInit() {
		var _this$focusTrap3;
		(_this$focusTrap3 = this.focusTrap) === null || _this$focusTrap3 === void 0 || _this$focusTrap3.attachAnchors();
		if (this.autoCapture) this._captureFocus();
	}
	ngDoCheck() {
		if (this.focusTrap && !this.focusTrap.hasAttached()) this.focusTrap.attachAnchors();
	}
	ngOnChanges(changes) {
		var _this$focusTrap4;
		const autoCaptureChange = changes["autoCapture"];
		if (autoCaptureChange && !autoCaptureChange.firstChange && this.autoCapture && ((_this$focusTrap4 = this.focusTrap) === null || _this$focusTrap4 === void 0 ? void 0 : _this$focusTrap4.hasAttached())) this._captureFocus();
	}
	_captureFocus() {
		var _this$focusTrap5;
		this._previouslyFocusedElement = _getFocusedElementPierceShadowDom();
		(_this$focusTrap5 = this.focusTrap) === null || _this$focusTrap5 === void 0 || _this$focusTrap5.focusInitialElementWhenReady();
	}
};
_CdkTrapFocus = CdkTrapFocus;
_defineProperty(CdkTrapFocus, "ɵfac", function CdkTrapFocus_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkTrapFocus)();
});
_defineProperty(CdkTrapFocus, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkTrapFocus,
	selectors: [[
		"",
		"cdkTrapFocus",
		""
	]],
	inputs: {
		enabled: [
			2,
			"cdkTrapFocus",
			"enabled",
			booleanAttribute
		],
		autoCapture: [
			2,
			"cdkTrapFocusAutoCapture",
			"autoCapture",
			booleanAttribute
		]
	},
	exportAs: ["cdkTrapFocus"],
	features: [ɵɵNgOnChangesFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkTrapFocus, [{
		type: Directive,
		args: [{
			selector: "[cdkTrapFocus]",
			exportAs: "cdkTrapFocus"
		}]
	}], () => [], {
		enabled: [{
			type: Input,
			args: [{
				alias: "cdkTrapFocus",
				transform: booleanAttribute
			}]
		}],
		autoCapture: [{
			type: Input,
			args: [{
				alias: "cdkTrapFocusAutoCapture",
				transform: booleanAttribute
			}]
		}]
	});
})();
// node_modules/@angular/cdk/fesm2022/_breakpoints-observer-chunk.mjs
var _MediaMatcher;
var _BreakpointObserver;
var mediaQueriesForWebkitCompatibility = /* @__PURE__ */ new Set();
var mediaQueryStyleNode;
var MediaMatcher = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_nonce", inject(CSP_NONCE, { optional: true }));
		_defineProperty(this, "_matchMedia", void 0);
		this._matchMedia = this._platform.isBrowser && window.matchMedia ? window.matchMedia.bind(window) : noopMatchMedia;
	}
	matchMedia(query) {
		if (this._platform.WEBKIT || this._platform.BLINK) createEmptyStyleRule(query, this._nonce);
		return this._matchMedia(query);
	}
};
_MediaMatcher = MediaMatcher;
_defineProperty(MediaMatcher, "ɵfac", function MediaMatcher_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _MediaMatcher)();
});
_defineProperty(MediaMatcher, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _MediaMatcher,
	factory: _MediaMatcher.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MediaMatcher, [{ type: Service }], () => [], null);
})();
function createEmptyStyleRule(query, nonce) {
	if (mediaQueriesForWebkitCompatibility.has(query)) return;
	try {
		if (!mediaQueryStyleNode) {
			mediaQueryStyleNode = document.createElement("style");
			if (nonce) mediaQueryStyleNode.setAttribute("nonce", nonce);
			mediaQueryStyleNode.setAttribute("type", "text/css");
			document.head.appendChild(mediaQueryStyleNode);
		}
		if (mediaQueryStyleNode.sheet) {
			mediaQueryStyleNode.sheet.insertRule(`@media ${query.replace(/[{}]/g, "")} {body{ }}`, 0);
			mediaQueriesForWebkitCompatibility.add(query);
		}
	} catch (e) {
		console.error(e);
	}
}
function noopMatchMedia(query) {
	return {
		matches: query === "all" || query === "",
		media: query,
		addListener: () => {},
		removeListener: () => {}
	};
}
var BreakpointObserver = class {
	constructor() {
		_defineProperty(this, "_mediaMatcher", inject(MediaMatcher));
		_defineProperty(this, "_zone", inject(NgZone));
		_defineProperty(this, "_queries", /* @__PURE__ */ new Map());
		_defineProperty(this, "_destroySubject", new Subject());
	}
	ngOnDestroy() {
		this._destroySubject.next();
		this._destroySubject.complete();
	}
	isMatched(value) {
		return splitQueries(coerceArray(value)).some((mediaQuery) => this._registerQuery(mediaQuery).mql.matches);
	}
	observe(value) {
		let stateObservable = combineLatest(splitQueries(coerceArray(value)).map((query) => this._registerQuery(query).observable));
		stateObservable = concat(stateObservable.pipe(take(1)), stateObservable.pipe(skip(1), debounceTime(0)));
		return stateObservable.pipe(map((breakpointStates) => {
			const response = {
				matches: false,
				breakpoints: {}
			};
			breakpointStates.forEach(({ matches, query }) => {
				response.matches = response.matches || matches;
				response.breakpoints[query] = matches;
			});
			return response;
		}));
	}
	_registerQuery(query) {
		if (this._queries.has(query)) return this._queries.get(query);
		const mql = this._mediaMatcher.matchMedia(query);
		const output = {
			observable: new Observable((observer) => {
				const handler = (e) => this._zone.run(() => observer.next(e));
				mql.addListener(handler);
				return () => {
					mql.removeListener(handler);
				};
			}).pipe(startWith(mql), map(({ matches }) => ({
				query,
				matches
			})), takeUntil(this._destroySubject)),
			mql
		};
		this._queries.set(query, output);
		return output;
	}
};
_BreakpointObserver = BreakpointObserver;
_defineProperty(BreakpointObserver, "ɵfac", function BreakpointObserver_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _BreakpointObserver)();
});
_defineProperty(BreakpointObserver, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _BreakpointObserver,
	factory: _BreakpointObserver.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BreakpointObserver, [{ type: Service }], null, null);
})();
function splitQueries(queries) {
	return queries.map((query) => query.split(",")).reduce((a1, a2) => a1.concat(a2)).map((query) => query.trim());
}
// node_modules/@angular/cdk/fesm2022/observers.mjs
var _MutationObserverFactory;
var _ContentObserver;
var _CdkObserveContent;
var _ObserversModule;
function shouldIgnoreRecord(record) {
	if (record.type === "characterData" && record.target instanceof Comment) return true;
	if (record.type === "childList") {
		for (let i = 0; i < record.addedNodes.length; i++) if (!(record.addedNodes[i] instanceof Comment)) return false;
		for (let i = 0; i < record.removedNodes.length; i++) if (!(record.removedNodes[i] instanceof Comment)) return false;
		return true;
	}
	return false;
}
var MutationObserverFactory = class {
	create(callback) {
		return typeof MutationObserver === "undefined" ? null : new MutationObserver(callback);
	}
};
_MutationObserverFactory = MutationObserverFactory;
_defineProperty(MutationObserverFactory, "ɵfac", function MutationObserverFactory_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _MutationObserverFactory)();
});
_defineProperty(MutationObserverFactory, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _MutationObserverFactory,
	factory: _MutationObserverFactory.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MutationObserverFactory, [{ type: Service }], null, null);
})();
var ContentObserver = class {
	constructor() {
		_defineProperty(this, "_mutationObserverFactory", inject(MutationObserverFactory));
		_defineProperty(this, "_observedElements", /* @__PURE__ */ new Map());
		_defineProperty(this, "_ngZone", inject(NgZone));
	}
	ngOnDestroy() {
		this._observedElements.forEach((_, element) => this._cleanupObserver(element));
	}
	observe(elementOrRef) {
		const element = coerceElement(elementOrRef);
		return new Observable((observer) => {
			const subscription = this._observeElement(element).pipe(map((records) => records.filter((record) => !shouldIgnoreRecord(record))), filter((records) => !!records.length)).subscribe((records) => {
				this._ngZone.run(() => {
					observer.next(records);
				});
			});
			return () => {
				subscription.unsubscribe();
				this._unobserveElement(element);
			};
		});
	}
	_observeElement(element) {
		return this._ngZone.runOutsideAngular(() => {
			if (!this._observedElements.has(element)) {
				const stream = new Subject();
				const observer = this._mutationObserverFactory.create((mutations) => stream.next(mutations));
				if (observer) observer.observe(element, {
					characterData: true,
					childList: true,
					subtree: true
				});
				this._observedElements.set(element, {
					observer,
					stream,
					count: 1
				});
			} else this._observedElements.get(element).count++;
			return this._observedElements.get(element).stream;
		});
	}
	_unobserveElement(element) {
		if (this._observedElements.has(element)) {
			this._observedElements.get(element).count--;
			if (!this._observedElements.get(element).count) this._cleanupObserver(element);
		}
	}
	_cleanupObserver(element) {
		if (this._observedElements.has(element)) {
			const { observer, stream } = this._observedElements.get(element);
			if (observer) observer.disconnect();
			stream.complete();
			this._observedElements.delete(element);
		}
	}
};
_ContentObserver = ContentObserver;
_defineProperty(ContentObserver, "ɵfac", function ContentObserver_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ContentObserver)();
});
_defineProperty(ContentObserver, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _ContentObserver,
	factory: _ContentObserver.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ContentObserver, [{ type: Service }], null, null);
})();
var CdkObserveContent = class {
	constructor() {
		_defineProperty(this, "_contentObserver", inject(ContentObserver));
		_defineProperty(this, "_elementRef", inject(ElementRef));
		_defineProperty(this, "event", new EventEmitter());
		_defineProperty(this, "_disabled", false);
		_defineProperty(this, "_debounce", void 0);
		_defineProperty(this, "_currentSubscription", null);
	}
	get disabled() {
		return this._disabled;
	}
	set disabled(value) {
		this._disabled = value;
		this._disabled ? this._unsubscribe() : this._subscribe();
	}
	get debounce() {
		return this._debounce;
	}
	set debounce(value) {
		this._debounce = coerceNumberProperty(value);
		this._subscribe();
	}
	ngAfterContentInit() {
		if (!this._currentSubscription && !this.disabled) this._subscribe();
	}
	ngOnDestroy() {
		this._unsubscribe();
	}
	_subscribe() {
		this._unsubscribe();
		const stream = this._contentObserver.observe(this._elementRef);
		this._currentSubscription = (this.debounce ? stream.pipe(debounceTime(this.debounce)) : stream).subscribe(this.event);
	}
	_unsubscribe() {
		var _this$_currentSubscri;
		(_this$_currentSubscri = this._currentSubscription) === null || _this$_currentSubscri === void 0 || _this$_currentSubscri.unsubscribe();
	}
};
_CdkObserveContent = CdkObserveContent;
_defineProperty(CdkObserveContent, "ɵfac", function CdkObserveContent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkObserveContent)();
});
_defineProperty(CdkObserveContent, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkObserveContent,
	selectors: [[
		"",
		"cdkObserveContent",
		""
	]],
	inputs: {
		disabled: [
			2,
			"cdkObserveContentDisabled",
			"disabled",
			booleanAttribute
		],
		debounce: "debounce"
	},
	outputs: { event: "cdkObserveContent" },
	exportAs: ["cdkObserveContent"]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkObserveContent, [{
		type: Directive,
		args: [{
			selector: "[cdkObserveContent]",
			exportAs: "cdkObserveContent"
		}]
	}], null, {
		event: [{
			type: Output,
			args: ["cdkObserveContent"]
		}],
		disabled: [{
			type: Input,
			args: [{
				alias: "cdkObserveContentDisabled",
				transform: booleanAttribute
			}]
		}],
		debounce: [{ type: Input }]
	});
})();
var ObserversModule = class {};
_ObserversModule = ObserversModule;
_defineProperty(ObserversModule, "ɵfac", function ObserversModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ObserversModule)();
});
_defineProperty(ObserversModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _ObserversModule,
	imports: [CdkObserveContent],
	exports: [CdkObserveContent]
}));
_defineProperty(ObserversModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({ providers: [MutationObserverFactory] }));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ObserversModule, [{
		type: NgModule,
		args: [{
			imports: [CdkObserveContent],
			exports: [CdkObserveContent],
			providers: [MutationObserverFactory]
		}]
	}], null, null);
})();
// node_modules/@angular/cdk/fesm2022/private.mjs
var policy;
function getPolicy() {
	if (policy === void 0) {
		policy = null;
		if (typeof window !== "undefined") {
			const ttWindow = window;
			if (ttWindow.trustedTypes !== void 0) try {
				policy = ttWindow.trustedTypes.createPolicy("angular#components", { createHTML: (s) => s });
			} catch (error) {
				console.error(error);
			}
		}
	}
	return policy;
}
function trustedHTMLFromString(html) {
	var _getPolicy;
	return ((_getPolicy = getPolicy()) === null || _getPolicy === void 0 ? void 0 : _getPolicy.createHTML(html)) || html;
}
function _setInnerHtml(element, html, sanitizer) {
	const cleanHtml = sanitizer.sanitize(SecurityContext.HTML, html);
	if (cleanHtml === null && (typeof ngDevMode === "undefined" || ngDevMode)) throw new Error(`Could not sanitize HTML: ${html}`);
	element.innerHTML = trustedHTMLFromString(cleanHtml || "");
}
// node_modules/@angular/cdk/fesm2022/a11y.mjs
var _AriaDescriber;
var _FocusTrapManager;
var _ConfigurableFocusTrapFactory;
var _LiveAnnouncer;
var _CdkAriaLive;
var _HighContrastModeDetector;
var _A11yModule;
var ID_DELIMITER = " ";
function addAriaReferencedId(el, attr, id) {
	const ids = getAriaReferenceIds(el, attr);
	id = id.trim();
	if (ids.some((existingId) => existingId.trim() === id)) return;
	ids.push(id);
	el.setAttribute(attr, ids.join(ID_DELIMITER));
}
function removeAriaReferencedId(el, attr, id) {
	const ids = getAriaReferenceIds(el, attr);
	id = id.trim();
	const filteredIds = ids.filter((val) => val !== id);
	if (filteredIds.length) el.setAttribute(attr, filteredIds.join(ID_DELIMITER));
	else el.removeAttribute(attr);
}
function getAriaReferenceIds(el, attr) {
	var _attrValue$match;
	const attrValue = el.getAttribute(attr);
	return (_attrValue$match = attrValue === null || attrValue === void 0 ? void 0 : attrValue.match(/\S+/g)) !== null && _attrValue$match !== void 0 ? _attrValue$match : [];
}
var CDK_DESCRIBEDBY_ID_PREFIX = "cdk-describedby-message";
var CDK_DESCRIBEDBY_HOST_ATTRIBUTE = "cdk-describedby-host";
var nextId = 0;
var AriaDescriber = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_messageRegistry", /* @__PURE__ */ new Map());
		_defineProperty(this, "_messagesContainer", null);
		_defineProperty(this, "_id", `${nextId++}`);
		inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
		this._id = inject(APP_ID) + "-" + nextId++;
	}
	describe(hostElement, message, role) {
		if (!this._canBeDescribed(hostElement, message)) return;
		const key = getKey(message, role);
		if (typeof message !== "string") {
			setMessageId(message, this._id);
			this._messageRegistry.set(key, {
				messageElement: message,
				referenceCount: 0
			});
		} else if (!this._messageRegistry.has(key)) this._createMessageElement(message, role);
		if (!this._isElementDescribedByMessage(hostElement, key)) this._addMessageReference(hostElement, key);
	}
	removeDescription(hostElement, message, role) {
		var _this$_messagesContai;
		if (!message || !this._isElementNode(hostElement)) return;
		const key = getKey(message, role);
		if (this._isElementDescribedByMessage(hostElement, key)) this._removeMessageReference(hostElement, key);
		if (typeof message === "string") {
			const registeredMessage = this._messageRegistry.get(key);
			if (registeredMessage && registeredMessage.referenceCount === 0) this._deleteMessageElement(key);
		}
		if (((_this$_messagesContai = this._messagesContainer) === null || _this$_messagesContai === void 0 ? void 0 : _this$_messagesContai.childNodes.length) === 0) {
			this._messagesContainer.remove();
			this._messagesContainer = null;
		}
	}
	ngOnDestroy() {
		var _this$_messagesContai2;
		const describedElements = this._document.querySelectorAll(`[${CDK_DESCRIBEDBY_HOST_ATTRIBUTE}="${this._id}"]`);
		for (let i = 0; i < describedElements.length; i++) {
			this._removeCdkDescribedByReferenceIds(describedElements[i]);
			describedElements[i].removeAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE);
		}
		(_this$_messagesContai2 = this._messagesContainer) === null || _this$_messagesContai2 === void 0 || _this$_messagesContai2.remove();
		this._messagesContainer = null;
		this._messageRegistry.clear();
	}
	_createMessageElement(message, role) {
		const messageElement = this._document.createElement("div");
		setMessageId(messageElement, this._id);
		messageElement.textContent = message;
		if (role) messageElement.setAttribute("role", role);
		this._createMessagesContainer();
		this._messagesContainer.appendChild(messageElement);
		this._messageRegistry.set(getKey(message, role), {
			messageElement,
			referenceCount: 0
		});
	}
	_deleteMessageElement(key) {
		var _this$_messageRegistr;
		(_this$_messageRegistr = this._messageRegistry.get(key)) === null || _this$_messageRegistr === void 0 || (_this$_messageRegistr = _this$_messageRegistr.messageElement) === null || _this$_messageRegistr === void 0 || _this$_messageRegistr.remove();
		this._messageRegistry.delete(key);
	}
	_createMessagesContainer() {
		if (this._messagesContainer) return;
		const containerClassName = "cdk-describedby-message-container";
		const serverContainers = this._document.querySelectorAll(`.${containerClassName}[platform="server"]`);
		for (let i = 0; i < serverContainers.length; i++) serverContainers[i].remove();
		const messagesContainer = this._document.createElement("div");
		messagesContainer.style.visibility = "hidden";
		messagesContainer.classList.add(containerClassName);
		messagesContainer.classList.add("cdk-visually-hidden");
		if (!this._platform.isBrowser) messagesContainer.setAttribute("platform", "server");
		this._document.body.appendChild(messagesContainer);
		this._messagesContainer = messagesContainer;
	}
	_removeCdkDescribedByReferenceIds(element) {
		const originalReferenceIds = getAriaReferenceIds(element, "aria-describedby").filter((id) => id.indexOf(CDK_DESCRIBEDBY_ID_PREFIX) != 0);
		element.setAttribute("aria-describedby", originalReferenceIds.join(" "));
	}
	_addMessageReference(element, key) {
		const registeredMessage = this._messageRegistry.get(key);
		addAriaReferencedId(element, "aria-describedby", registeredMessage.messageElement.id);
		element.setAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE, this._id);
		registeredMessage.referenceCount++;
	}
	_removeMessageReference(element, key) {
		const registeredMessage = this._messageRegistry.get(key);
		registeredMessage.referenceCount--;
		removeAriaReferencedId(element, "aria-describedby", registeredMessage.messageElement.id);
		element.removeAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE);
	}
	_isElementDescribedByMessage(element, key) {
		const referenceIds = getAriaReferenceIds(element, "aria-describedby");
		const registeredMessage = this._messageRegistry.get(key);
		const messageId = registeredMessage && registeredMessage.messageElement.id;
		return !!messageId && referenceIds.indexOf(messageId) != -1;
	}
	_canBeDescribed(element, message) {
		if (!this._isElementNode(element)) return false;
		if (message && typeof message === "object") return true;
		const trimmedMessage = message == null ? "" : `${message}`.trim();
		const ariaLabel = element.getAttribute("aria-label");
		return trimmedMessage ? !ariaLabel || ariaLabel.trim() !== trimmedMessage : false;
	}
	_isElementNode(element) {
		return element.nodeType === this._document.ELEMENT_NODE;
	}
};
_AriaDescriber = AriaDescriber;
_defineProperty(AriaDescriber, "ɵfac", function AriaDescriber_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _AriaDescriber)();
});
_defineProperty(AriaDescriber, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _AriaDescriber,
	factory: _AriaDescriber.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(AriaDescriber, [{ type: Service }], () => [], null);
})();
function getKey(message, role) {
	return typeof message === "string" ? `${role || ""}/${message}` : message;
}
function setMessageId(element, serviceId) {
	if (!element.id) element.id = `${CDK_DESCRIBEDBY_ID_PREFIX}-${serviceId}-${nextId++}`;
}
var ConfigurableFocusTrap = class extends FocusTrap {
	get enabled() {
		return this._enabled;
	}
	set enabled(value) {
		this._enabled = value;
		if (this._enabled) this._focusTrapManager.register(this);
		else this._focusTrapManager.deregister(this);
	}
	constructor(_element, _checker, _ngZone, _document, _focusTrapManager, _inertStrategy, config, injector) {
		super(_element, _checker, _ngZone, _document, config.defer, injector);
		_defineProperty(this, "_focusTrapManager", void 0);
		_defineProperty(this, "_inertStrategy", void 0);
		this._focusTrapManager = _focusTrapManager;
		this._inertStrategy = _inertStrategy;
		this._focusTrapManager.register(this);
	}
	destroy() {
		this._enabled = false;
		this._focusTrapManager.deregister(this);
		super.destroy();
	}
	_enable() {
		this._inertStrategy.preventFocus(this);
		this.toggleAnchors(true);
	}
	_disable() {
		this._inertStrategy.allowFocus(this);
		this.toggleAnchors(false);
	}
};
var EventListenerFocusTrapInertStrategy = class {
	constructor() {
		_defineProperty(this, "_listener", null);
	}
	preventFocus(focusTrap) {
		if (this._listener) focusTrap._document.removeEventListener("focus", this._listener, true);
		this._listener = (e) => this._trapFocus(focusTrap, e);
		focusTrap._ngZone.runOutsideAngular(() => {
			focusTrap._document.addEventListener("focus", this._listener, true);
		});
	}
	allowFocus(focusTrap) {
		if (!this._listener) return;
		focusTrap._document.removeEventListener("focus", this._listener, true);
		this._listener = null;
	}
	_trapFocus(focusTrap, event) {
		var _target$closest;
		const target = event.target;
		const focusTrapRoot = focusTrap._element;
		if (target && !focusTrapRoot.contains(target) && !((_target$closest = target.closest) === null || _target$closest === void 0 ? void 0 : _target$closest.call(target, "div.cdk-overlay-pane"))) setTimeout(() => {
			if (focusTrap.enabled && !focusTrapRoot.contains(focusTrap._document.activeElement)) focusTrap.focusFirstTabbableElement();
		});
	}
};
var FOCUS_TRAP_INERT_STRATEGY = new InjectionToken("FOCUS_TRAP_INERT_STRATEGY");
var FocusTrapManager = class {
	constructor() {
		_defineProperty(this, "_focusTrapStack", []);
	}
	register(focusTrap) {
		this._focusTrapStack = this._focusTrapStack.filter((ft) => ft !== focusTrap);
		let stack = this._focusTrapStack;
		if (stack.length) stack[stack.length - 1]._disable();
		stack.push(focusTrap);
		focusTrap._enable();
	}
	deregister(focusTrap) {
		focusTrap._disable();
		const stack = this._focusTrapStack;
		const i = stack.indexOf(focusTrap);
		if (i !== -1) {
			stack.splice(i, 1);
			if (stack.length) stack[stack.length - 1]._enable();
		}
	}
};
_FocusTrapManager = FocusTrapManager;
_defineProperty(FocusTrapManager, "ɵfac", function FocusTrapManager_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _FocusTrapManager)();
});
_defineProperty(FocusTrapManager, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _FocusTrapManager,
	factory: _FocusTrapManager.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FocusTrapManager, [{ type: Service }], null, null);
})();
var ConfigurableFocusTrapFactory = class {
	constructor() {
		_defineProperty(this, "_checker", inject(InteractivityChecker));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_focusTrapManager", inject(FocusTrapManager));
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_inertStrategy", void 0);
		_defineProperty(this, "_injector", inject(Injector));
		const inertStrategy = inject(FOCUS_TRAP_INERT_STRATEGY, { optional: true });
		this._inertStrategy = inertStrategy || new EventListenerFocusTrapInertStrategy();
	}
	create(element, config = { defer: false }) {
		return new ConfigurableFocusTrap(element, this._checker, this._ngZone, this._document, this._focusTrapManager, this._inertStrategy, config, this._injector);
	}
};
_ConfigurableFocusTrapFactory = ConfigurableFocusTrapFactory;
_defineProperty(ConfigurableFocusTrapFactory, "ɵfac", function ConfigurableFocusTrapFactory_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ConfigurableFocusTrapFactory)();
});
_defineProperty(ConfigurableFocusTrapFactory, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _ConfigurableFocusTrapFactory,
	factory: _ConfigurableFocusTrapFactory.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ConfigurableFocusTrapFactory, [{ type: Service }], () => [], null);
})();
var LIVE_ANNOUNCER_ELEMENT_TOKEN = new InjectionToken("liveAnnouncerElement", {
	providedIn: "root",
	factory: () => null
});
var LIVE_ANNOUNCER_DEFAULT_OPTIONS = new InjectionToken("LIVE_ANNOUNCER_DEFAULT_OPTIONS");
var uniqueIds = 0;
var LiveAnnouncer = class {
	constructor() {
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_defaultOptions", inject(LIVE_ANNOUNCER_DEFAULT_OPTIONS, { optional: true }));
		_defineProperty(this, "_liveElement", void 0);
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_sanitizer", inject(DomSanitizer));
		_defineProperty(this, "_previousTimeout", void 0);
		_defineProperty(this, "_currentPromise", void 0);
		_defineProperty(this, "_currentResolve", void 0);
		const elementToken = inject(LIVE_ANNOUNCER_ELEMENT_TOKEN, { optional: true });
		this._liveElement = elementToken || this._createLiveElement();
	}
	announce(message, ...args) {
		const defaultOptions = this._defaultOptions;
		let politeness;
		let duration;
		if (args.length === 1 && typeof args[0] === "number") duration = args[0];
		else [politeness, duration] = args;
		this.clear();
		clearTimeout(this._previousTimeout);
		if (!politeness) politeness = defaultOptions && defaultOptions.politeness ? defaultOptions.politeness : "polite";
		if (duration == null && defaultOptions) duration = defaultOptions.duration;
		this._liveElement.setAttribute("aria-live", politeness);
		if (this._liveElement.id) this._exposeAnnouncerToModals(this._liveElement.id);
		return this._ngZone.runOutsideAngular(() => {
			if (!this._currentPromise) this._currentPromise = new Promise((resolve) => this._currentResolve = resolve);
			clearTimeout(this._previousTimeout);
			this._previousTimeout = setTimeout(() => {
				var _this$_currentResolve;
				if (!message || typeof message === "string") this._liveElement.textContent = message;
				else _setInnerHtml(this._liveElement, message, this._sanitizer);
				if (typeof duration === "number") this._previousTimeout = setTimeout(() => this.clear(), duration);
				(_this$_currentResolve = this._currentResolve) === null || _this$_currentResolve === void 0 || _this$_currentResolve.call(this);
				this._currentPromise = this._currentResolve = void 0;
			}, 100);
			return this._currentPromise;
		});
	}
	clear() {
		if (this._liveElement) this._liveElement.textContent = "";
	}
	ngOnDestroy() {
		var _this$_liveElement, _this$_currentResolve2;
		clearTimeout(this._previousTimeout);
		(_this$_liveElement = this._liveElement) === null || _this$_liveElement === void 0 || _this$_liveElement.remove();
		this._liveElement = null;
		(_this$_currentResolve2 = this._currentResolve) === null || _this$_currentResolve2 === void 0 || _this$_currentResolve2.call(this);
		this._currentPromise = this._currentResolve = void 0;
	}
	_createLiveElement() {
		const elementClass = "cdk-live-announcer-element";
		const previousElements = this._document.getElementsByClassName(elementClass);
		const liveEl = this._document.createElement("div");
		for (let i = 0; i < previousElements.length; i++) previousElements[i].remove();
		liveEl.classList.add(elementClass);
		liveEl.classList.add("cdk-visually-hidden");
		liveEl.setAttribute("aria-atomic", "true");
		liveEl.setAttribute("aria-live", "polite");
		liveEl.id = `cdk-live-announcer-${uniqueIds++}`;
		this._document.body.appendChild(liveEl);
		return liveEl;
	}
	_exposeAnnouncerToModals(id) {
		const modals = this._document.querySelectorAll("body > .cdk-overlay-container [aria-modal=\"true\"]");
		for (let i = 0; i < modals.length; i++) {
			const modal = modals[i];
			const ariaOwns = modal.getAttribute("aria-owns");
			if (!ariaOwns) modal.setAttribute("aria-owns", id);
			else if (ariaOwns.indexOf(id) === -1) modal.setAttribute("aria-owns", ariaOwns + " " + id);
		}
	}
};
_LiveAnnouncer = LiveAnnouncer;
_defineProperty(LiveAnnouncer, "ɵfac", function LiveAnnouncer_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _LiveAnnouncer)();
});
_defineProperty(LiveAnnouncer, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _LiveAnnouncer,
	factory: _LiveAnnouncer.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LiveAnnouncer, [{ type: Service }], () => [], null);
})();
var CdkAriaLive = class {
	get politeness() {
		return this._politeness;
	}
	set politeness(value) {
		this._politeness = value === "off" || value === "assertive" ? value : "polite";
		if (this._politeness === "off") {
			if (this._subscription) {
				this._subscription.unsubscribe();
				this._subscription = void 0;
			}
		} else if (!this._subscription) this._subscription = this._ngZone.runOutsideAngular(() => {
			return this._contentObserver.observe(this._elementRef).subscribe(() => {
				const elementText = this._elementRef.nativeElement.textContent;
				if (elementText !== this._previousAnnouncedText) {
					this._liveAnnouncer.announce(elementText, this._politeness, this.duration);
					this._previousAnnouncedText = elementText;
				}
			});
		});
	}
	constructor() {
		_defineProperty(this, "_elementRef", inject(ElementRef));
		_defineProperty(this, "_liveAnnouncer", inject(LiveAnnouncer));
		_defineProperty(this, "_contentObserver", inject(ContentObserver));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_politeness", "polite");
		_defineProperty(this, "duration", void 0);
		_defineProperty(this, "_previousAnnouncedText", void 0);
		_defineProperty(this, "_subscription", void 0);
		inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
	}
	ngOnDestroy() {
		var _this$_subscription;
		(_this$_subscription = this._subscription) === null || _this$_subscription === void 0 || _this$_subscription.unsubscribe();
	}
};
_CdkAriaLive = CdkAriaLive;
_defineProperty(CdkAriaLive, "ɵfac", function CdkAriaLive_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkAriaLive)();
});
_defineProperty(CdkAriaLive, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkAriaLive,
	selectors: [[
		"",
		"cdkAriaLive",
		""
	]],
	inputs: {
		politeness: [
			0,
			"cdkAriaLive",
			"politeness"
		],
		duration: [
			0,
			"cdkAriaLiveDuration",
			"duration"
		]
	},
	exportAs: ["cdkAriaLive"]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkAriaLive, [{
		type: Directive,
		args: [{
			selector: "[cdkAriaLive]",
			exportAs: "cdkAriaLive"
		}]
	}], () => [], {
		politeness: [{
			type: Input,
			args: ["cdkAriaLive"]
		}],
		duration: [{
			type: Input,
			args: ["cdkAriaLiveDuration"]
		}]
	});
})();
var HighContrastMode;
(function(HighContrastMode) {
	HighContrastMode[HighContrastMode["NONE"] = 0] = "NONE";
	HighContrastMode[HighContrastMode["BLACK_ON_WHITE"] = 1] = "BLACK_ON_WHITE";
	HighContrastMode[HighContrastMode["WHITE_ON_BLACK"] = 2] = "WHITE_ON_BLACK";
})(HighContrastMode || (HighContrastMode = {}));
var BLACK_ON_WHITE_CSS_CLASS = "cdk-high-contrast-black-on-white";
var WHITE_ON_BLACK_CSS_CLASS = "cdk-high-contrast-white-on-black";
var HIGH_CONTRAST_MODE_ACTIVE_CSS_CLASS = "cdk-high-contrast-active";
var HighContrastModeDetector = class {
	constructor() {
		_defineProperty(this, "_platform", inject(Platform));
		_defineProperty(this, "_hasCheckedHighContrastMode", false);
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_breakpointSubscription", void 0);
		this._breakpointSubscription = inject(BreakpointObserver).observe("(forced-colors: active)").subscribe(() => {
			if (this._hasCheckedHighContrastMode) {
				this._hasCheckedHighContrastMode = false;
				this._applyBodyHighContrastModeCssClasses();
			}
		});
	}
	getHighContrastMode() {
		if (!this._platform.isBrowser) return HighContrastMode.NONE;
		const testElement = this._document.createElement("div");
		testElement.style.backgroundColor = "rgb(1,2,3)";
		testElement.style.position = "absolute";
		this._document.body.appendChild(testElement);
		const documentWindow = this._document.defaultView || window;
		const computedStyle = documentWindow && documentWindow.getComputedStyle ? documentWindow.getComputedStyle(testElement) : null;
		const computedColor = (computedStyle && computedStyle.backgroundColor || "").replace(/ /g, "");
		testElement.remove();
		switch (computedColor) {
			case "rgb(0,0,0)":
			case "rgb(45,50,54)":
			case "rgb(32,32,32)": return HighContrastMode.WHITE_ON_BLACK;
			case "rgb(255,255,255)":
			case "rgb(255,250,239)": return HighContrastMode.BLACK_ON_WHITE;
		}
		return HighContrastMode.NONE;
	}
	ngOnDestroy() {
		this._breakpointSubscription.unsubscribe();
	}
	_applyBodyHighContrastModeCssClasses() {
		if (!this._hasCheckedHighContrastMode && this._platform.isBrowser && this._document.body) {
			const bodyClasses = this._document.body.classList;
			bodyClasses.remove(HIGH_CONTRAST_MODE_ACTIVE_CSS_CLASS, BLACK_ON_WHITE_CSS_CLASS, WHITE_ON_BLACK_CSS_CLASS);
			this._hasCheckedHighContrastMode = true;
			const mode = this.getHighContrastMode();
			if (mode === HighContrastMode.BLACK_ON_WHITE) bodyClasses.add(HIGH_CONTRAST_MODE_ACTIVE_CSS_CLASS, BLACK_ON_WHITE_CSS_CLASS);
			else if (mode === HighContrastMode.WHITE_ON_BLACK) bodyClasses.add(HIGH_CONTRAST_MODE_ACTIVE_CSS_CLASS, WHITE_ON_BLACK_CSS_CLASS);
		}
	}
};
_HighContrastModeDetector = HighContrastModeDetector;
_defineProperty(HighContrastModeDetector, "ɵfac", function HighContrastModeDetector_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _HighContrastModeDetector)();
});
_defineProperty(HighContrastModeDetector, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _HighContrastModeDetector,
	factory: _HighContrastModeDetector.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(HighContrastModeDetector, [{ type: Service }], () => [], null);
})();
var A11yModule = class {
	constructor() {
		inject(HighContrastModeDetector)._applyBodyHighContrastModeCssClasses();
	}
};
_A11yModule = A11yModule;
_defineProperty(A11yModule, "ɵfac", function A11yModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _A11yModule)();
});
_defineProperty(A11yModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _A11yModule,
	imports: [
		CdkAriaLive,
		CdkTrapFocus,
		CdkMonitorFocus
	],
	exports: [
		CdkAriaLive,
		CdkTrapFocus,
		CdkMonitorFocus
	]
}));
_defineProperty(A11yModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(A11yModule, [{
		type: NgModule,
		args: [{
			imports: [
				CdkAriaLive,
				CdkTrapFocus,
				CdkMonitorFocus
			],
			exports: [
				CdkAriaLive,
				CdkTrapFocus,
				CdkMonitorFocus
			]
		}]
	}], () => [], null);
})();
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-polyfill.mjs
var requestAnimationFrame$1 = typeof globalThis.requestAnimationFrame === "function" ? globalThis.requestAnimationFrame : globalThis.setTimeout;
typeof globalThis.requestAnimationFrame === "function" ? globalThis.cancelAnimationFrame : globalThis.clearTimeout;
// node_modules/@angular/cdk/fesm2022/drag-drop.mjs
var _ResetsLoader2;
var _DragDropRegistry;
var _DragDrop;
var _CdkDragHandle;
var _CdkDrag;
var _CdkDropListGroup;
var _CdkDropList;
var _CdkDragPreview;
var _CdkDragPlaceholder;
var _DragDropModule;
function deepCloneNode(node) {
	const clone = node.cloneNode(true);
	const descendantsWithId = clone.querySelectorAll("[id]");
	const nodeName = node.nodeName.toLowerCase();
	clone.removeAttribute("id");
	for (let i = 0; i < descendantsWithId.length; i++) descendantsWithId[i].removeAttribute("id");
	if (nodeName === "canvas") transferCanvasData(node, clone);
	else if (nodeName === "input" || nodeName === "select" || nodeName === "textarea") transferInputData(node, clone);
	transferData("canvas", node, clone, transferCanvasData);
	transferData("input, textarea, select", node, clone, transferInputData);
	return clone;
}
function transferData(selector, node, clone, callback) {
	const descendantElements = node.querySelectorAll(selector);
	if (descendantElements.length) {
		const cloneElements = clone.querySelectorAll(selector);
		for (let i = 0; i < descendantElements.length; i++) callback(descendantElements[i], cloneElements[i]);
	}
}
var cloneUniqueId = 0;
function transferInputData(source, clone) {
	if (clone.type !== "file") clone.value = source.value;
	if (clone.type === "radio" && clone.name) clone.name = `mat-clone-${clone.name}-${cloneUniqueId++}`;
}
function transferCanvasData(source, clone) {
	const context = clone.getContext("2d");
	if (context) try {
		context.drawImage(source, 0, 0);
	} catch (_unused) {}
}
function getMutableClientRect(element) {
	const rect = element.getBoundingClientRect();
	return {
		top: rect.top,
		right: rect.right,
		bottom: rect.bottom,
		left: rect.left,
		width: rect.width,
		height: rect.height,
		x: rect.x,
		y: rect.y
	};
}
function isInsideClientRect(clientRect, x, y) {
	const { top, bottom, left, right } = clientRect;
	return y >= top && y <= bottom && x >= left && x <= right;
}
function isOverflowingParent(parentRect, childRect) {
	const isLeftOverflowing = childRect.left < parentRect.left;
	const isRightOverflowing = childRect.left + childRect.width > parentRect.right;
	const isTopOverflowing = childRect.top < parentRect.top;
	const isBottomOverflowing = childRect.top + childRect.height > parentRect.bottom;
	return isLeftOverflowing || isRightOverflowing || isTopOverflowing || isBottomOverflowing;
}
function adjustDomRect(domRect, top, left) {
	domRect.top += top;
	domRect.bottom = domRect.top + domRect.height;
	domRect.left += left;
	domRect.right = domRect.left + domRect.width;
}
function isPointerNearDomRect(rect, threshold, pointerX, pointerY) {
	const { top, right, bottom, left, width, height } = rect;
	const xThreshold = width * threshold;
	const yThreshold = height * threshold;
	return pointerY > top - yThreshold && pointerY < bottom + yThreshold && pointerX > left - xThreshold && pointerX < right + xThreshold;
}
var ParentPositionTracker = class {
	constructor(_document) {
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "positions", /* @__PURE__ */ new Map());
		this._document = _document;
	}
	clear() {
		this.positions.clear();
	}
	cache(elements) {
		this.clear();
		this.positions.set(this._document, { scrollPosition: this.getViewportScrollPosition() });
		elements.forEach((element) => {
			this.positions.set(element, {
				scrollPosition: {
					top: element.scrollTop,
					left: element.scrollLeft
				},
				clientRect: getMutableClientRect(element)
			});
		});
	}
	handleScroll(event) {
		const target = _getEventTarget(event);
		const cachedPosition = this.positions.get(target);
		if (!cachedPosition) return null;
		const scrollPosition = cachedPosition.scrollPosition;
		let newTop;
		let newLeft;
		if (target === this._document) {
			const viewportScrollPosition = this.getViewportScrollPosition();
			newTop = viewportScrollPosition.top;
			newLeft = viewportScrollPosition.left;
		} else {
			newTop = target.scrollTop;
			newLeft = target.scrollLeft;
		}
		const topDifference = scrollPosition.top - newTop;
		const leftDifference = scrollPosition.left - newLeft;
		this.positions.forEach((position, node) => {
			if (position.clientRect && target !== node && target.contains(node)) adjustDomRect(position.clientRect, topDifference, leftDifference);
		});
		scrollPosition.top = newTop;
		scrollPosition.left = newLeft;
		return {
			top: topDifference,
			left: leftDifference
		};
	}
	getViewportScrollPosition() {
		return {
			top: window.scrollY,
			left: window.scrollX
		};
	}
};
function getRootNode(viewRef, _document) {
	const rootNodes = viewRef.rootNodes;
	if (rootNodes.length === 1 && rootNodes[0].nodeType === _document.ELEMENT_NODE) return rootNodes[0];
	const wrapper = _document.createElement("div");
	rootNodes.forEach((node) => wrapper.appendChild(node));
	return wrapper;
}
function extendStyles(dest, source, importantProperties) {
	for (let key in source) if (Object.hasOwn(source, key)) {
		const value = source[key];
		if (value) dest.setProperty(key, value, (importantProperties === null || importantProperties === void 0 ? void 0 : importantProperties.has(key)) ? "important" : "");
		else dest.removeProperty(key);
	}
	return dest;
}
function toggleNativeDragInteractions(element, enable) {
	const userSelect = enable ? "" : "none";
	extendStyles(element.style, {
		"touch-action": enable ? "" : "none",
		"-webkit-user-drag": enable ? "" : "none",
		"-webkit-tap-highlight-color": enable ? "" : "transparent",
		"user-select": userSelect,
		"-ms-user-select": userSelect,
		"-webkit-user-select": userSelect,
		"-moz-user-select": userSelect
	});
}
function toggleVisibility(element, enable, importantProperties) {
	extendStyles(element.style, {
		position: enable ? "" : "fixed",
		top: enable ? "" : "0",
		opacity: enable ? "" : "0",
		left: enable ? "" : "-999em"
	}, importantProperties);
}
function combineTransforms(transform, initialTransform) {
	return initialTransform && initialTransform != "none" ? transform + " " + initialTransform : transform;
}
function matchElementSize(target, sourceRect) {
	target.style.width = `${sourceRect.width}px`;
	target.style.height = `${sourceRect.height}px`;
	target.style.transform = getTransform(sourceRect.left, sourceRect.top);
}
function getTransform(x, y) {
	return `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
}
var capturingEventOptions = { capture: true };
var activeCapturingEventOptions$1 = {
	passive: false,
	capture: true
};
var _ResetsLoader = class {};
_ResetsLoader2 = _ResetsLoader;
_defineProperty(_ResetsLoader, "ɵfac", function _ResetsLoader_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _ResetsLoader2)();
});
_defineProperty(_ResetsLoader, "ɵcmp", /*@__PURE__*/ ɵɵdefineComponent({
	type: _ResetsLoader2,
	selectors: [["ng-component"]],
	hostAttrs: ["cdk-drag-resets-container", ""],
	decls: 0,
	vars: 0,
	template: function _ResetsLoader_Template(rf, ctx) {},
	styles: ["@layer cdk-resets {\n  .cdk-drag-preview {\n    background: none;\n    border: none;\n    padding: 0;\n    color: inherit;\n    overflow: visible;\n    inset: auto;\n  }\n}\n.cdk-drag-placeholder *,\n.cdk-drag-preview * {\n  pointer-events: none !important;\n}\n"],
	encapsulation: 2
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(_ResetsLoader, [{
		type: Component,
		args: [{
			encapsulation: ViewEncapsulation.None,
			template: "",
			host: { "cdk-drag-resets-container": "" },
			styles: ["@layer cdk-resets {\n  .cdk-drag-preview {\n    background: none;\n    border: none;\n    padding: 0;\n    color: inherit;\n    overflow: visible;\n    inset: auto;\n  }\n}\n.cdk-drag-placeholder *,\n.cdk-drag-preview * {\n  pointer-events: none !important;\n}\n"]
		}]
	}], null, null);
})();
var DragDropRegistry = class {
	constructor() {
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_document", inject(DOCUMENT));
		_defineProperty(this, "_styleLoader", inject(_CdkPrivateStyleLoader));
		_defineProperty(this, "_renderer", inject(RendererFactory2).createRenderer(null, null));
		_defineProperty(this, "_cleanupDocumentTouchmove", void 0);
		_defineProperty(this, "_scroll", new Subject());
		_defineProperty(this, "_dropInstances", /* @__PURE__ */ new Set());
		_defineProperty(this, "_dragInstances", /* @__PURE__ */ new Set());
		_defineProperty(this, "_activeDragInstances", signal([], ...ngDevMode ? [{ debugName: "_activeDragInstances" }] : []));
		_defineProperty(this, "_globalListeners", void 0);
		_defineProperty(this, "_draggingPredicate", (item) => item.isDragging());
		_defineProperty(this, "_domNodesToDirectives", null);
		_defineProperty(this, "pointerMove", new Subject());
		_defineProperty(this, "pointerUp", new Subject());
		_defineProperty(this, "_preventDefaultWhileDragging", (event) => {
			if (this._activeDragInstances().length > 0) event.preventDefault();
		});
		_defineProperty(this, "_persistentTouchmoveListener", (event) => {
			if (this._activeDragInstances().length > 0) {
				if (this._activeDragInstances().some(this._draggingPredicate)) event.preventDefault();
				this.pointerMove.next(event);
			}
		});
	}
	registerDropContainer(drop) {
		if (!this._dropInstances.has(drop)) this._dropInstances.add(drop);
	}
	registerDragItem(drag) {
		this._dragInstances.add(drag);
		if (this._dragInstances.size === 1) this._ngZone.runOutsideAngular(() => {
			var _this$_cleanupDocumen;
			(_this$_cleanupDocumen = this._cleanupDocumentTouchmove) === null || _this$_cleanupDocumen === void 0 || _this$_cleanupDocumen.call(this);
			this._cleanupDocumentTouchmove = this._renderer.listen(this._document, "touchmove", this._persistentTouchmoveListener, activeCapturingEventOptions$1);
		});
	}
	removeDropContainer(drop) {
		this._dropInstances.delete(drop);
	}
	removeDragItem(drag) {
		this._dragInstances.delete(drag);
		this.stopDragging(drag);
		if (this._dragInstances.size === 0) {
			var _this$_cleanupDocumen2;
			(_this$_cleanupDocumen2 = this._cleanupDocumentTouchmove) === null || _this$_cleanupDocumen2 === void 0 || _this$_cleanupDocumen2.call(this);
		}
	}
	startDragging(drag, event) {
		if (this._activeDragInstances().indexOf(drag) > -1) return;
		this._styleLoader.load(_ResetsLoader);
		this._activeDragInstances.update((instances) => [...instances, drag]);
		if (this._activeDragInstances().length === 1) {
			const isTouchEvent = event.type.startsWith("touch");
			const endEventHandler = (e) => this.pointerUp.next(e);
			const toBind = [[
				"scroll",
				(e) => this._scroll.next(e),
				capturingEventOptions
			], [
				"selectstart",
				this._preventDefaultWhileDragging,
				activeCapturingEventOptions$1
			]];
			if (isTouchEvent) toBind.push([
				"touchend",
				endEventHandler,
				capturingEventOptions
			], [
				"touchcancel",
				endEventHandler,
				capturingEventOptions
			]);
			else toBind.push([
				"mouseup",
				endEventHandler,
				capturingEventOptions
			]);
			if (!isTouchEvent) toBind.push([
				"mousemove",
				(e) => this.pointerMove.next(e),
				activeCapturingEventOptions$1
			]);
			this._ngZone.runOutsideAngular(() => {
				this._globalListeners = toBind.map(([name, handler, options]) => this._renderer.listen(this._document, name, handler, options));
			});
		}
	}
	stopDragging(drag) {
		this._activeDragInstances.update((instances) => {
			const index = instances.indexOf(drag);
			if (index > -1) {
				instances.splice(index, 1);
				return [...instances];
			}
			return instances;
		});
		if (this._activeDragInstances().length === 0) this._clearGlobalListeners();
	}
	isDragging(drag) {
		return this._activeDragInstances().indexOf(drag) > -1;
	}
	scrolled(shadowRoot) {
		const streams = [this._scroll];
		if (shadowRoot && shadowRoot !== this._document) streams.push(new Observable((observer) => {
			return this._ngZone.runOutsideAngular(() => {
				const cleanup = this._renderer.listen(shadowRoot, "scroll", (event) => {
					if (this._activeDragInstances().length) observer.next(event);
				}, capturingEventOptions);
				return () => {
					cleanup();
				};
			});
		}));
		return merge(...streams);
	}
	registerDirectiveNode(node, dragRef) {
		var _this$_domNodesToDire;
		(_this$_domNodesToDire = this._domNodesToDirectives) !== null && _this$_domNodesToDire !== void 0 || (this._domNodesToDirectives = /* @__PURE__ */ new WeakMap());
		this._domNodesToDirectives.set(node, dragRef);
	}
	removeDirectiveNode(node) {
		var _this$_domNodesToDire2;
		(_this$_domNodesToDire2 = this._domNodesToDirectives) === null || _this$_domNodesToDire2 === void 0 || _this$_domNodesToDire2.delete(node);
	}
	getDragDirectiveForNode(node) {
		var _this$_domNodesToDire3;
		return ((_this$_domNodesToDire3 = this._domNodesToDirectives) === null || _this$_domNodesToDire3 === void 0 ? void 0 : _this$_domNodesToDire3.get(node)) || null;
	}
	ngOnDestroy() {
		this._dragInstances.forEach((instance) => this.removeDragItem(instance));
		this._dropInstances.forEach((instance) => this.removeDropContainer(instance));
		this._domNodesToDirectives = null;
		this._clearGlobalListeners();
		this.pointerMove.complete();
		this.pointerUp.complete();
	}
	_clearGlobalListeners() {
		var _this$_globalListener;
		(_this$_globalListener = this._globalListeners) === null || _this$_globalListener === void 0 || _this$_globalListener.forEach((cleanup) => cleanup());
		this._globalListeners = void 0;
	}
};
_DragDropRegistry = DragDropRegistry;
_defineProperty(DragDropRegistry, "ɵfac", function DragDropRegistry_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _DragDropRegistry)();
});
_defineProperty(DragDropRegistry, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _DragDropRegistry,
	factory: _DragDropRegistry.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DragDropRegistry, [{ type: Service }], null, null);
})();
function parseCssTimeUnitsToMs(value) {
	const multiplier = value.toLowerCase().indexOf("ms") > -1 ? 1 : 1e3;
	return parseFloat(value) * multiplier;
}
function getTransformTransitionDurationInMs(element) {
	const computedStyle = getComputedStyle(element);
	const transitionedProperties = parseCssPropertyValue(computedStyle, "transition-property");
	const property = transitionedProperties.find((prop) => prop === "transform" || prop === "all");
	if (!property) return 0;
	const propertyIndex = transitionedProperties.indexOf(property);
	const rawDurations = parseCssPropertyValue(computedStyle, "transition-duration");
	const rawDelays = parseCssPropertyValue(computedStyle, "transition-delay");
	return parseCssTimeUnitsToMs(rawDurations[propertyIndex]) + parseCssTimeUnitsToMs(rawDelays[propertyIndex]);
}
function parseCssPropertyValue(computedStyle, name) {
	return computedStyle.getPropertyValue(name).split(",").map((part) => part.trim());
}
var importantProperties = /* @__PURE__ */ new Set(["position"]);
var PreviewRef = class {
	get element() {
		return this._preview;
	}
	constructor(_document, _rootElement, _direction, _initialDomRect, _previewTemplate, _previewClass, _pickupPositionOnPage, _initialTransform, _zIndex, _renderer) {
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_rootElement", void 0);
		_defineProperty(this, "_direction", void 0);
		_defineProperty(this, "_initialDomRect", void 0);
		_defineProperty(this, "_previewTemplate", void 0);
		_defineProperty(this, "_previewClass", void 0);
		_defineProperty(this, "_pickupPositionOnPage", void 0);
		_defineProperty(this, "_initialTransform", void 0);
		_defineProperty(this, "_zIndex", void 0);
		_defineProperty(this, "_renderer", void 0);
		_defineProperty(this, "_previewEmbeddedView", null);
		_defineProperty(this, "_preview", void 0);
		this._document = _document;
		this._rootElement = _rootElement;
		this._direction = _direction;
		this._initialDomRect = _initialDomRect;
		this._previewTemplate = _previewTemplate;
		this._previewClass = _previewClass;
		this._pickupPositionOnPage = _pickupPositionOnPage;
		this._initialTransform = _initialTransform;
		this._zIndex = _zIndex;
		this._renderer = _renderer;
	}
	attach(parent) {
		this._preview = this._createPreview();
		parent.appendChild(this._preview);
		if (supportsPopover(this._preview)) this._preview["showPopover"]();
	}
	destroy() {
		var _this$_previewEmbedde;
		this._preview.remove();
		(_this$_previewEmbedde = this._previewEmbeddedView) === null || _this$_previewEmbedde === void 0 || _this$_previewEmbedde.destroy();
		this._preview = this._previewEmbeddedView = null;
	}
	setTransform(value) {
		this._preview.style.transform = value;
	}
	getBoundingClientRect() {
		return this._preview.getBoundingClientRect();
	}
	addClass(className) {
		this._preview.classList.add(className);
	}
	getTransitionDuration() {
		return getTransformTransitionDurationInMs(this._preview);
	}
	addEventListener(name, handler) {
		return this._renderer.listen(this._preview, name, handler);
	}
	_createPreview() {
		const previewConfig = this._previewTemplate;
		const previewClass = this._previewClass;
		const previewTemplate = previewConfig ? previewConfig.template : null;
		let preview;
		if (previewTemplate && previewConfig) {
			const rootRect = previewConfig.matchSize ? this._initialDomRect : null;
			const viewRef = previewConfig.viewContainer.createEmbeddedView(previewTemplate, previewConfig.context);
			viewRef.detectChanges();
			preview = getRootNode(viewRef, this._document);
			this._previewEmbeddedView = viewRef;
			if (previewConfig.matchSize) matchElementSize(preview, rootRect);
			else preview.style.transform = getTransform(this._pickupPositionOnPage.x, this._pickupPositionOnPage.y);
		} else {
			preview = deepCloneNode(this._rootElement);
			matchElementSize(preview, this._initialDomRect);
			if (this._initialTransform) preview.style.transform = this._initialTransform;
		}
		extendStyles(preview.style, {
			"pointer-events": "none",
			"margin": supportsPopover(preview) ? "0 auto 0 0" : "0",
			"position": "fixed",
			"top": "0",
			"left": "0",
			"z-index": this._zIndex + ""
		}, importantProperties);
		toggleNativeDragInteractions(preview, false);
		preview.classList.add("cdk-drag-preview");
		preview.setAttribute("popover", "manual");
		preview.setAttribute("dir", this._direction);
		if (previewClass) {
			if (Array.isArray(previewClass)) previewClass.forEach((className) => preview.classList.add(className));
			else preview.classList.add(previewClass);
		}
		return preview;
	}
};
function supportsPopover(element) {
	return "showPopover" in element;
}
var passiveEventListenerOptions = { passive: true };
var activeEventListenerOptions = { passive: false };
var activeCapturingEventOptions = {
	passive: false,
	capture: true
};
var MOUSE_EVENT_IGNORE_TIME = 800;
var PLACEHOLDER_CLASS = "cdk-drag-placeholder";
var dragImportantProperties = /* @__PURE__ */ new Set(["position"]);
function createDragRef(injector, element, config = {
	dragStartThreshold: 5,
	pointerDirectionChangeThreshold: 5
}) {
	const renderer = injector.get(Renderer2, null, { optional: true }) || injector.get(RendererFactory2).createRenderer(null, null);
	return new DragRef(element, config, injector.get(DOCUMENT), injector.get(NgZone), injector.get(ViewportRuler), injector.get(DragDropRegistry), renderer);
}
var DragRef = class {
	get disabled() {
		return this._disabled || !!(this._dropContainer && this._dropContainer.disabled);
	}
	set disabled(value) {
		if (value !== this._disabled) {
			this._disabled = value;
			this._toggleNativeDragInteractions();
			this._handles.forEach((handle) => toggleNativeDragInteractions(handle, value));
		}
	}
	constructor(element, _config, _document, _ngZone, _viewportRuler, _dragDropRegistry, _renderer) {
		_defineProperty(this, "_config", void 0);
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "_dragDropRegistry", void 0);
		_defineProperty(this, "_renderer", void 0);
		_defineProperty(this, "_rootElementCleanups", void 0);
		_defineProperty(this, "_cleanupShadowRootSelectStart", void 0);
		_defineProperty(this, "_preview", null);
		_defineProperty(this, "_previewContainer", void 0);
		_defineProperty(this, "_placeholderRef", null);
		_defineProperty(this, "_placeholder", void 0);
		_defineProperty(this, "_pickupPositionInElement", void 0);
		_defineProperty(this, "_pickupPositionOnPage", void 0);
		_defineProperty(this, "_marker", void 0);
		_defineProperty(this, "_anchor", null);
		_defineProperty(this, "_passiveTransform", {
			x: 0,
			y: 0
		});
		_defineProperty(this, "_activeTransform", {
			x: 0,
			y: 0
		});
		_defineProperty(this, "_initialTransform", void 0);
		_defineProperty(this, "_hasStartedDragging", signal(false, ...ngDevMode ? [{ debugName: "_hasStartedDragging" }] : []));
		_defineProperty(this, "_hasMoved", false);
		_defineProperty(this, "_initialContainer", void 0);
		_defineProperty(this, "_initialIndex", void 0);
		_defineProperty(this, "_parentPositions", void 0);
		_defineProperty(this, "_moveEvents", new Subject());
		_defineProperty(this, "_pointerDirectionDelta", void 0);
		_defineProperty(this, "_pointerPositionAtLastDirectionChange", void 0);
		_defineProperty(this, "_lastKnownPointerPosition", void 0);
		_defineProperty(this, "_rootElement", void 0);
		_defineProperty(this, "_ownerSVGElement", null);
		_defineProperty(this, "_rootElementTapHighlight", void 0);
		_defineProperty(this, "_pointerMoveSubscription", Subscription.EMPTY);
		_defineProperty(this, "_pointerUpSubscription", Subscription.EMPTY);
		_defineProperty(this, "_scrollSubscription", Subscription.EMPTY);
		_defineProperty(this, "_resizeSubscription", Subscription.EMPTY);
		_defineProperty(this, "_lastTouchEventTime", void 0);
		_defineProperty(this, "_dragStartTime", void 0);
		_defineProperty(this, "_boundaryElement", null);
		_defineProperty(this, "_nativeInteractionsEnabled", true);
		_defineProperty(this, "_initialDomRect", void 0);
		_defineProperty(this, "_previewRect", void 0);
		_defineProperty(this, "_boundaryRect", void 0);
		_defineProperty(this, "_previewTemplate", void 0);
		_defineProperty(this, "_placeholderTemplate", void 0);
		_defineProperty(this, "_handles", []);
		_defineProperty(this, "_disabledHandles", /* @__PURE__ */ new Set());
		_defineProperty(this, "_dropContainer", void 0);
		_defineProperty(this, "_direction", "ltr");
		_defineProperty(this, "_parentDragRef", null);
		_defineProperty(this, "_cachedShadowRoot", void 0);
		_defineProperty(this, "lockAxis", null);
		_defineProperty(this, "dragStartDelay", 0);
		_defineProperty(this, "previewClass", void 0);
		_defineProperty(this, "scale", 1);
		_defineProperty(this, "_disabled", false);
		_defineProperty(this, "beforeStarted", new Subject());
		_defineProperty(this, "started", new Subject());
		_defineProperty(this, "released", new Subject());
		_defineProperty(this, "ended", new Subject());
		_defineProperty(this, "entered", new Subject());
		_defineProperty(this, "exited", new Subject());
		_defineProperty(this, "dropped", new Subject());
		_defineProperty(this, "moved", this._moveEvents);
		_defineProperty(this, "data", void 0);
		_defineProperty(this, "constrainPosition", void 0);
		_defineProperty(this, "_pointerDown", (event) => {
			this.beforeStarted.next();
			if (this._handles.length) {
				const targetHandle = this._getTargetHandle(event);
				if (targetHandle && !this._disabledHandles.has(targetHandle) && !this.disabled) this._initializeDragSequence(targetHandle, event);
			} else if (!this.disabled) this._initializeDragSequence(this._rootElement, event);
		});
		_defineProperty(this, "_pointerMove", (event) => {
			const pointerPosition = this._getPointerPositionOnPage(event);
			if (!this._hasStartedDragging()) {
				if (Math.abs(pointerPosition.x - this._pickupPositionOnPage.x) + Math.abs(pointerPosition.y - this._pickupPositionOnPage.y) >= this._config.dragStartThreshold) {
					const isDelayElapsed = Date.now() >= this._dragStartTime + this._getDragStartDelay(event);
					const container = this._dropContainer;
					if (!isDelayElapsed) {
						this._endDragSequence(event);
						return;
					}
					if (!container || !container.isDragging() && !container.isReceiving()) {
						if (event.cancelable) event.preventDefault();
						this._hasStartedDragging.set(true);
						this._ngZone.run(() => this._startDragSequence(event));
					}
				}
				return;
			}
			if (event.cancelable) event.preventDefault();
			const constrainedPointerPosition = this._getConstrainedPointerPosition(pointerPosition);
			this._hasMoved = true;
			this._lastKnownPointerPosition = pointerPosition;
			this._updatePointerDirectionDelta(constrainedPointerPosition);
			if (this._dropContainer) this._updateActiveDropContainer(constrainedPointerPosition, pointerPosition);
			else {
				const offset = this.constrainPosition ? this._initialDomRect : this._pickupPositionOnPage;
				const activeTransform = this._activeTransform;
				activeTransform.x = constrainedPointerPosition.x - offset.x + this._passiveTransform.x;
				activeTransform.y = constrainedPointerPosition.y - offset.y + this._passiveTransform.y;
				this._applyRootElementTransform(activeTransform.x, activeTransform.y);
			}
			if (this._moveEvents.observers.length) this._ngZone.run(() => {
				this._moveEvents.next({
					source: this,
					pointerPosition: constrainedPointerPosition,
					event,
					distance: this._getDragDistance(constrainedPointerPosition),
					delta: this._pointerDirectionDelta
				});
			});
		});
		_defineProperty(this, "_pointerUp", (event) => {
			this._endDragSequence(event);
		});
		_defineProperty(this, "_nativeDragStart", (event) => {
			if (this._handles.length) {
				const targetHandle = this._getTargetHandle(event);
				if (targetHandle && !this._disabledHandles.has(targetHandle) && !this.disabled) event.preventDefault();
			} else if (!this.disabled) event.preventDefault();
		});
		this._config = _config;
		this._document = _document;
		this._ngZone = _ngZone;
		this._viewportRuler = _viewportRuler;
		this._dragDropRegistry = _dragDropRegistry;
		this._renderer = _renderer;
		this.withRootElement(element).withParent(_config.parentDragRef || null);
		this._parentPositions = new ParentPositionTracker(_document);
		_dragDropRegistry.registerDragItem(this);
	}
	getPlaceholderElement() {
		return this._placeholder;
	}
	getRootElement() {
		return this._rootElement;
	}
	getVisibleElement() {
		return this.isDragging() ? this.getPlaceholderElement() : this.getRootElement();
	}
	withHandles(handles) {
		this._handles = handles.map((handle) => coerceElement(handle));
		this._handles.forEach((handle) => toggleNativeDragInteractions(handle, this.disabled));
		this._toggleNativeDragInteractions();
		const disabledHandles = /* @__PURE__ */ new Set();
		this._disabledHandles.forEach((handle) => {
			if (this._handles.indexOf(handle) > -1) disabledHandles.add(handle);
		});
		this._disabledHandles = disabledHandles;
		return this;
	}
	withPreviewTemplate(template) {
		this._previewTemplate = template;
		return this;
	}
	withPlaceholderTemplate(template) {
		this._placeholderTemplate = template;
		return this;
	}
	withRootElement(rootElement) {
		const element = coerceElement(rootElement);
		if (element !== this._rootElement) {
			this._removeRootElementListeners();
			const renderer = this._renderer;
			this._rootElementCleanups = this._ngZone.runOutsideAngular(() => [
				renderer.listen(element, "mousedown", this._pointerDown, activeEventListenerOptions),
				renderer.listen(element, "touchstart", this._pointerDown, passiveEventListenerOptions),
				renderer.listen(element, "dragstart", this._nativeDragStart, activeEventListenerOptions)
			]);
			this._initialTransform = void 0;
			this._rootElement = element;
		}
		if (typeof SVGElement !== "undefined" && this._rootElement instanceof SVGElement) this._ownerSVGElement = this._rootElement.ownerSVGElement;
		return this;
	}
	withBoundaryElement(boundaryElement) {
		this._boundaryElement = boundaryElement ? coerceElement(boundaryElement) : null;
		this._resizeSubscription.unsubscribe();
		if (boundaryElement) this._resizeSubscription = this._viewportRuler.change(10).subscribe(() => this._containInsideBoundaryOnResize());
		return this;
	}
	withParent(parent) {
		this._parentDragRef = parent;
		return this;
	}
	dispose() {
		var _this$_marker;
		this._removeRootElementListeners();
		if (this.isDragging()) {
			var _this$_rootElement;
			(_this$_rootElement = this._rootElement) === null || _this$_rootElement === void 0 || _this$_rootElement.remove();
		}
		(_this$_marker = this._marker) === null || _this$_marker === void 0 || _this$_marker.remove();
		this._destroyPreview();
		this._destroyPlaceholder();
		this._dragDropRegistry.removeDragItem(this);
		this._removeListeners();
		this.beforeStarted.complete();
		this.started.complete();
		this.released.complete();
		this.ended.complete();
		this.entered.complete();
		this.exited.complete();
		this.dropped.complete();
		this._moveEvents.complete();
		this._handles = [];
		this._disabledHandles.clear();
		this._dropContainer = void 0;
		this._resizeSubscription.unsubscribe();
		this._parentPositions.clear();
		this._boundaryElement = this._rootElement = this._ownerSVGElement = this._placeholderTemplate = this._previewTemplate = this._marker = this._parentDragRef = null;
	}
	isDragging() {
		return this._hasStartedDragging() && this._dragDropRegistry.isDragging(this);
	}
	reset() {
		this._rootElement.style.transform = this._initialTransform || "";
		this._activeTransform = {
			x: 0,
			y: 0
		};
		this._passiveTransform = {
			x: 0,
			y: 0
		};
	}
	resetToBoundary() {
		if (this._boundaryElement && this._rootElement && isOverflowingParent(this._boundaryElement.getBoundingClientRect(), this._rootElement.getBoundingClientRect())) {
			const parentRect = this._boundaryElement.getBoundingClientRect();
			const childRect = this._rootElement.getBoundingClientRect();
			let offsetX = 0;
			let offsetY = 0;
			if (childRect.left < parentRect.left) offsetX = parentRect.left - childRect.left;
			else if (childRect.right > parentRect.right) offsetX = parentRect.right - childRect.right;
			if (childRect.top < parentRect.top) offsetY = parentRect.top - childRect.top;
			else if (childRect.bottom > parentRect.bottom) offsetY = parentRect.bottom - childRect.bottom;
			const currentLeft = this._activeTransform.x;
			const currentTop = this._activeTransform.y;
			let x = currentLeft + offsetX, y = currentTop + offsetY;
			this._rootElement.style.transform = getTransform(x, y);
			this._activeTransform = {
				x,
				y
			};
			this._passiveTransform = {
				x,
				y
			};
		}
	}
	disableHandle(handle) {
		if (!this._disabledHandles.has(handle) && this._handles.indexOf(handle) > -1) {
			this._disabledHandles.add(handle);
			toggleNativeDragInteractions(handle, true);
		}
	}
	enableHandle(handle) {
		if (this._disabledHandles.has(handle)) {
			this._disabledHandles.delete(handle);
			toggleNativeDragInteractions(handle, this.disabled);
		}
	}
	withDirection(direction) {
		this._direction = direction;
		return this;
	}
	_withDropContainer(container) {
		this._dropContainer = container;
	}
	getFreeDragPosition() {
		const position = this.isDragging() ? this._activeTransform : this._passiveTransform;
		return {
			x: position.x,
			y: position.y
		};
	}
	setFreeDragPosition(value) {
		this._activeTransform = {
			x: 0,
			y: 0
		};
		this._passiveTransform.x = value.x;
		this._passiveTransform.y = value.y;
		if (!this._dropContainer) this._applyRootElementTransform(value.x, value.y);
		return this;
	}
	withPreviewContainer(value) {
		this._previewContainer = value;
		return this;
	}
	_sortFromLastPointerPosition() {
		const position = this._lastKnownPointerPosition;
		if (position && this._dropContainer) this._updateActiveDropContainer(this._getConstrainedPointerPosition(position), position);
	}
	_removeListeners() {
		var _this$_cleanupShadowR;
		this._pointerMoveSubscription.unsubscribe();
		this._pointerUpSubscription.unsubscribe();
		this._scrollSubscription.unsubscribe();
		(_this$_cleanupShadowR = this._cleanupShadowRootSelectStart) === null || _this$_cleanupShadowR === void 0 || _this$_cleanupShadowR.call(this);
		this._cleanupShadowRootSelectStart = void 0;
	}
	_destroyPreview() {
		var _this$_preview;
		(_this$_preview = this._preview) === null || _this$_preview === void 0 || _this$_preview.destroy();
		this._preview = null;
	}
	_destroyPlaceholder() {
		var _this$_anchor, _this$_placeholder, _this$_placeholderRef;
		(_this$_anchor = this._anchor) === null || _this$_anchor === void 0 || _this$_anchor.remove();
		(_this$_placeholder = this._placeholder) === null || _this$_placeholder === void 0 || _this$_placeholder.remove();
		(_this$_placeholderRef = this._placeholderRef) === null || _this$_placeholderRef === void 0 || _this$_placeholderRef.destroy();
		this._placeholder = this._anchor = this._placeholderRef = null;
	}
	_endDragSequence(event) {
		if (!this._dragDropRegistry.isDragging(this)) return;
		this._removeListeners();
		this._dragDropRegistry.stopDragging(this);
		this._toggleNativeDragInteractions();
		if (this._handles) this._rootElement.style.webkitTapHighlightColor = this._rootElementTapHighlight;
		if (!this._hasStartedDragging()) return;
		this.released.next({
			source: this,
			event
		});
		if (this._dropContainer) {
			this._dropContainer._stopScrolling();
			this._animatePreviewToPlaceholder().then(() => {
				this._cleanupDragArtifacts(event);
				this._cleanupCachedDimensions();
				this._dragDropRegistry.stopDragging(this);
			});
		} else {
			this._passiveTransform.x = this._activeTransform.x;
			const pointerPosition = this._getPointerPositionOnPage(event);
			this._passiveTransform.y = this._activeTransform.y;
			this._ngZone.run(() => {
				this.ended.next({
					source: this,
					distance: this._getDragDistance(pointerPosition),
					dropPoint: pointerPosition,
					event
				});
			});
			this._cleanupCachedDimensions();
			this._dragDropRegistry.stopDragging(this);
		}
	}
	_startDragSequence(event) {
		if (isTouchEvent(event)) this._lastTouchEventTime = Date.now();
		this._toggleNativeDragInteractions();
		const shadowRoot = this._getShadowRoot();
		const dropContainer = this._dropContainer;
		if (shadowRoot) this._ngZone.runOutsideAngular(() => {
			this._cleanupShadowRootSelectStart = this._renderer.listen(shadowRoot, "selectstart", shadowDomSelectStart, activeCapturingEventOptions);
		});
		if (dropContainer) {
			const element = this._rootElement;
			const parent = element.parentNode;
			const placeholder = this._placeholder = this._createPlaceholderElement();
			const marker = this._marker = this._marker || this._document.createComment(typeof ngDevMode === "undefined" || ngDevMode ? "cdk-drag-marker" : "");
			parent.insertBefore(marker, element);
			this._initialTransform = element.style.transform || "";
			this._preview = new PreviewRef(this._document, this._rootElement, this._direction, this._initialDomRect, this._previewTemplate || null, this.previewClass || null, this._pickupPositionOnPage, this._initialTransform, this._config.zIndex || 1e3, this._renderer);
			this._preview.attach(this._getPreviewInsertionPoint(parent, shadowRoot));
			toggleVisibility(element, false, dragImportantProperties);
			this._document.body.appendChild(parent.replaceChild(placeholder, element));
			this.started.next({
				source: this,
				event
			});
			dropContainer.start();
			this._initialContainer = dropContainer;
			this._initialIndex = dropContainer.getItemIndex(this);
		} else {
			this.started.next({
				source: this,
				event
			});
			this._initialContainer = this._initialIndex = void 0;
		}
		this._parentPositions.cache(dropContainer ? dropContainer.getScrollableParents() : []);
	}
	_initializeDragSequence(referenceElement, event) {
		if (this._parentDragRef) event.stopPropagation();
		const isDragging = this.isDragging();
		const isTouchSequence = isTouchEvent(event);
		const isAuxiliaryMouseButton = !isTouchSequence && event.button !== 0;
		const rootElement = this._rootElement;
		const target = _getEventTarget(event);
		const isSyntheticEvent = !isTouchSequence && this._lastTouchEventTime && this._lastTouchEventTime + MOUSE_EVENT_IGNORE_TIME > Date.now();
		const isFakeEvent = isTouchSequence ? isFakeTouchstartFromScreenReader(event) : isFakeMousedownFromScreenReader(event);
		if (target && target.draggable && event.type === "mousedown") event.preventDefault();
		if (isDragging || isAuxiliaryMouseButton || isSyntheticEvent || isFakeEvent) return;
		if (this._handles.length) {
			const rootStyles = rootElement.style;
			this._rootElementTapHighlight = rootStyles.webkitTapHighlightColor || "";
			rootStyles.webkitTapHighlightColor = "transparent";
		}
		this._hasMoved = false;
		this._hasStartedDragging.set(this._hasMoved);
		this._removeListeners();
		this._initialDomRect = this._rootElement.getBoundingClientRect();
		this._pointerMoveSubscription = this._dragDropRegistry.pointerMove.subscribe(this._pointerMove);
		this._pointerUpSubscription = this._dragDropRegistry.pointerUp.subscribe(this._pointerUp);
		this._scrollSubscription = this._dragDropRegistry.scrolled(this._getShadowRoot()).subscribe((scrollEvent) => this._updateOnScroll(scrollEvent));
		if (this._boundaryElement) this._boundaryRect = getMutableClientRect(this._boundaryElement);
		const previewTemplate = this._previewTemplate;
		this._pickupPositionInElement = previewTemplate && previewTemplate.template && !previewTemplate.matchSize ? {
			x: 0,
			y: 0
		} : this._getPointerPositionInElement(this._initialDomRect, referenceElement, event);
		const pointerPosition = this._pickupPositionOnPage = this._lastKnownPointerPosition = this._getPointerPositionOnPage(event);
		this._pointerDirectionDelta = {
			x: 0,
			y: 0
		};
		this._pointerPositionAtLastDirectionChange = {
			x: pointerPosition.x,
			y: pointerPosition.y
		};
		this._dragStartTime = Date.now();
		this._dragDropRegistry.startDragging(this, event);
	}
	_cleanupDragArtifacts(event) {
		toggleVisibility(this._rootElement, true, dragImportantProperties);
		this._marker.parentNode.replaceChild(this._rootElement, this._marker);
		this._destroyPreview();
		this._destroyPlaceholder();
		this._initialDomRect = this._boundaryRect = this._previewRect = this._initialTransform = void 0;
		this._ngZone.run(() => {
			const container = this._dropContainer;
			const currentIndex = container.getItemIndex(this);
			const pointerPosition = this._getPointerPositionOnPage(event);
			const distance = this._getDragDistance(pointerPosition);
			const isPointerOverContainer = container._isOverContainer(pointerPosition.x, pointerPosition.y);
			this.ended.next({
				source: this,
				distance,
				dropPoint: pointerPosition,
				event
			});
			this.dropped.next({
				item: this,
				currentIndex,
				previousIndex: this._initialIndex,
				container,
				previousContainer: this._initialContainer,
				isPointerOverContainer,
				distance,
				dropPoint: pointerPosition,
				event
			});
			container.drop(this, currentIndex, this._initialIndex, this._initialContainer, isPointerOverContainer, distance, pointerPosition, event);
			this._dropContainer = this._initialContainer;
		});
	}
	_updateActiveDropContainer({ x, y }, { x: rawX, y: rawY }) {
		let newContainer = this._initialContainer._getSiblingContainerFromPosition(this, x, y);
		if (!newContainer && this._dropContainer !== this._initialContainer && this._initialContainer._isOverContainer(x, y)) newContainer = this._initialContainer;
		if (newContainer && newContainer !== this._dropContainer) this._ngZone.run(() => {
			var _this$_dropContainer$;
			const exitIndex = this._dropContainer.getItemIndex(this);
			const nextItemElement = ((_this$_dropContainer$ = this._dropContainer.getItemAtIndex(exitIndex + 1)) === null || _this$_dropContainer$ === void 0 ? void 0 : _this$_dropContainer$.getVisibleElement()) || null;
			this.exited.next({
				item: this,
				container: this._dropContainer
			});
			this._dropContainer.exit(this);
			this._conditionallyInsertAnchor(newContainer, this._dropContainer, nextItemElement);
			this._dropContainer = newContainer;
			this._dropContainer.enter(this, x, y, newContainer === this._initialContainer && newContainer.sortingDisabled ? this._initialIndex : void 0);
			this.entered.next({
				item: this,
				container: newContainer,
				currentIndex: newContainer.getItemIndex(this)
			});
		});
		if (this.isDragging()) {
			this._dropContainer._startScrollingIfNecessary(rawX, rawY);
			this._dropContainer._sortItem(this, x, y, this._pointerDirectionDelta);
			if (this.constrainPosition) this._applyPreviewTransform(x, y);
			else this._applyPreviewTransform(x - this._pickupPositionInElement.x, y - this._pickupPositionInElement.y);
		}
	}
	_animatePreviewToPlaceholder() {
		if (!this._hasMoved) return Promise.resolve();
		const placeholderRect = this._placeholder.getBoundingClientRect();
		this._preview.addClass("cdk-drag-animating");
		this._applyPreviewTransform(placeholderRect.left, placeholderRect.top);
		const duration = this._preview.getTransitionDuration();
		if (duration === 0) return Promise.resolve();
		return this._ngZone.runOutsideAngular(() => {
			return new Promise((resolve) => {
				const handler = (event) => {
					if (!event || this._preview && _getEventTarget(event) === this._preview.element && event.propertyName === "transform") {
						cleanupListener();
						resolve();
						clearTimeout(timeout);
					}
				};
				const timeout = setTimeout(handler, duration * 1.5);
				const cleanupListener = this._preview.addEventListener("transitionend", handler);
			});
		});
	}
	_createPlaceholderElement() {
		const placeholderConfig = this._placeholderTemplate;
		const placeholderTemplate = placeholderConfig ? placeholderConfig.template : null;
		let placeholder;
		if (placeholderTemplate) {
			this._placeholderRef = placeholderConfig.viewContainer.createEmbeddedView(placeholderTemplate, placeholderConfig.context);
			this._placeholderRef.detectChanges();
			placeholder = getRootNode(this._placeholderRef, this._document);
		} else placeholder = deepCloneNode(this._rootElement);
		placeholder.style.pointerEvents = "none";
		placeholder.classList.add(PLACEHOLDER_CLASS);
		return placeholder;
	}
	_getPointerPositionInElement(elementRect, referenceElement, event) {
		const handleElement = referenceElement === this._rootElement ? null : referenceElement;
		const referenceRect = handleElement ? handleElement.getBoundingClientRect() : elementRect;
		const point = isTouchEvent(event) ? event.targetTouches[0] : event;
		const scrollPosition = this._getViewportScrollPosition();
		const x = point.pageX - referenceRect.left - scrollPosition.left;
		const y = point.pageY - referenceRect.top - scrollPosition.top;
		return {
			x: referenceRect.left - elementRect.left + x,
			y: referenceRect.top - elementRect.top + y
		};
	}
	_getPointerPositionOnPage(event) {
		const scrollPosition = this._getViewportScrollPosition();
		const point = isTouchEvent(event) ? event.targetTouches[0] || event.changedTouches[0] || {
			pageX: 0,
			pageY: 0
		} : event;
		const x = point.pageX - scrollPosition.left;
		const y = point.pageY - scrollPosition.top;
		if (this._ownerSVGElement) {
			const svgMatrix = this._ownerSVGElement.getScreenCTM();
			if (svgMatrix) {
				const svgPoint = this._ownerSVGElement.createSVGPoint();
				svgPoint.x = x;
				svgPoint.y = y;
				return svgPoint.matrixTransform(svgMatrix.inverse());
			}
		}
		return {
			x,
			y
		};
	}
	_getConstrainedPointerPosition(point) {
		const dropContainerLock = this._dropContainer ? this._dropContainer.lockAxis : null;
		let { x, y } = this.constrainPosition ? this.constrainPosition(point, this, this._initialDomRect, this._pickupPositionInElement) : point;
		if (this.lockAxis === "x" || dropContainerLock === "x") y = this._pickupPositionOnPage.y - (this.constrainPosition ? this._pickupPositionInElement.y : 0);
		else if (this.lockAxis === "y" || dropContainerLock === "y") x = this._pickupPositionOnPage.x - (this.constrainPosition ? this._pickupPositionInElement.x : 0);
		if (this._boundaryRect) {
			const { x: pickupX, y: pickupY } = !this.constrainPosition ? this._pickupPositionInElement : {
				x: 0,
				y: 0
			};
			const boundaryRect = this._boundaryRect;
			const { width: previewWidth, height: previewHeight } = this._getPreviewRect();
			const minY = boundaryRect.top + pickupY;
			const maxY = boundaryRect.bottom - (previewHeight - pickupY);
			const minX = boundaryRect.left + pickupX;
			const maxX = boundaryRect.right - (previewWidth - pickupX);
			x = clamp$1(x, minX, maxX);
			y = clamp$1(y, minY, maxY);
		}
		return {
			x,
			y
		};
	}
	_updatePointerDirectionDelta(pointerPositionOnPage) {
		const { x, y } = pointerPositionOnPage;
		const delta = this._pointerDirectionDelta;
		const positionSinceLastChange = this._pointerPositionAtLastDirectionChange;
		const changeX = Math.abs(x - positionSinceLastChange.x);
		const changeY = Math.abs(y - positionSinceLastChange.y);
		if (changeX > this._config.pointerDirectionChangeThreshold) {
			delta.x = x > positionSinceLastChange.x ? 1 : -1;
			positionSinceLastChange.x = x;
		}
		if (changeY > this._config.pointerDirectionChangeThreshold) {
			delta.y = y > positionSinceLastChange.y ? 1 : -1;
			positionSinceLastChange.y = y;
		}
		return delta;
	}
	_toggleNativeDragInteractions() {
		if (!this._rootElement || !this._handles) return;
		const shouldEnable = this._handles.length > 0 || !this.isDragging();
		if (shouldEnable !== this._nativeInteractionsEnabled) {
			this._nativeInteractionsEnabled = shouldEnable;
			toggleNativeDragInteractions(this._rootElement, shouldEnable);
		}
	}
	_removeRootElementListeners() {
		var _this$_rootElementCle;
		(_this$_rootElementCle = this._rootElementCleanups) === null || _this$_rootElementCle === void 0 || _this$_rootElementCle.forEach((cleanup) => cleanup());
		this._rootElementCleanups = void 0;
	}
	_applyRootElementTransform(x, y) {
		const scale = 1 / this.scale;
		const transform = getTransform(x * scale, y * scale);
		const styles = this._rootElement.style;
		if (this._initialTransform == null) this._initialTransform = styles.transform && styles.transform != "none" ? styles.transform : "";
		styles.transform = combineTransforms(transform, this._initialTransform);
	}
	_applyPreviewTransform(x, y) {
		var _this$_previewTemplat;
		const initialTransform = ((_this$_previewTemplat = this._previewTemplate) === null || _this$_previewTemplat === void 0 ? void 0 : _this$_previewTemplat.template) ? void 0 : this._initialTransform;
		const transform = getTransform(x, y);
		this._preview.setTransform(combineTransforms(transform, initialTransform));
	}
	_getDragDistance(currentPosition) {
		const pickupPosition = this._pickupPositionOnPage;
		if (pickupPosition) return {
			x: currentPosition.x - pickupPosition.x,
			y: currentPosition.y - pickupPosition.y
		};
		return {
			x: 0,
			y: 0
		};
	}
	_cleanupCachedDimensions() {
		this._boundaryRect = this._previewRect = void 0;
		this._parentPositions.clear();
	}
	_containInsideBoundaryOnResize() {
		let { x, y } = this._passiveTransform;
		if (x === 0 && y === 0 || this.isDragging() || !this._boundaryElement) return;
		const elementRect = this._rootElement.getBoundingClientRect();
		const boundaryRect = this._boundaryElement.getBoundingClientRect();
		if (boundaryRect.width === 0 && boundaryRect.height === 0 || elementRect.width === 0 && elementRect.height === 0) return;
		const leftOverflow = boundaryRect.left - elementRect.left;
		const rightOverflow = elementRect.right - boundaryRect.right;
		const topOverflow = boundaryRect.top - elementRect.top;
		const bottomOverflow = elementRect.bottom - boundaryRect.bottom;
		if (boundaryRect.width > elementRect.width) {
			if (leftOverflow > 0) x += leftOverflow;
			if (rightOverflow > 0) x -= rightOverflow;
		} else x = 0;
		if (boundaryRect.height > elementRect.height) {
			if (topOverflow > 0) y += topOverflow;
			if (bottomOverflow > 0) y -= bottomOverflow;
		} else y = 0;
		if (x !== this._passiveTransform.x || y !== this._passiveTransform.y) this.setFreeDragPosition({
			y,
			x
		});
	}
	_getDragStartDelay(event) {
		const value = this.dragStartDelay;
		if (typeof value === "number") return value;
		else if (isTouchEvent(event)) return value.touch;
		return value ? value.mouse : 0;
	}
	_updateOnScroll(event) {
		const scrollDifference = this._parentPositions.handleScroll(event);
		if (scrollDifference) {
			const target = _getEventTarget(event);
			if (this._boundaryRect && target !== this._boundaryElement && target.contains(this._boundaryElement)) adjustDomRect(this._boundaryRect, scrollDifference.top, scrollDifference.left);
			this._pickupPositionOnPage.x += scrollDifference.left;
			this._pickupPositionOnPage.y += scrollDifference.top;
			if (!this._dropContainer) {
				this._activeTransform.x -= scrollDifference.left;
				this._activeTransform.y -= scrollDifference.top;
				this._applyRootElementTransform(this._activeTransform.x, this._activeTransform.y);
			}
		}
	}
	_getViewportScrollPosition() {
		var _this$_parentPosition;
		return ((_this$_parentPosition = this._parentPositions.positions.get(this._document)) === null || _this$_parentPosition === void 0 ? void 0 : _this$_parentPosition.scrollPosition) || this._parentPositions.getViewportScrollPosition();
	}
	_getShadowRoot() {
		if (this._cachedShadowRoot === void 0) this._cachedShadowRoot = _getShadowRoot(this._rootElement);
		return this._cachedShadowRoot;
	}
	_getPreviewInsertionPoint(initialParent, shadowRoot) {
		const previewContainer = this._previewContainer || "global";
		if (previewContainer === "parent") return initialParent;
		if (previewContainer === "global") {
			const documentRef = this._document;
			return shadowRoot || documentRef.fullscreenElement || documentRef.webkitFullscreenElement || documentRef.body;
		}
		return coerceElement(previewContainer);
	}
	_getPreviewRect() {
		if (!this._previewRect || !this._previewRect.width && !this._previewRect.height) this._previewRect = this._preview ? this._preview.getBoundingClientRect() : this._initialDomRect;
		return this._previewRect;
	}
	_getTargetHandle(event) {
		return this._handles.find((handle) => {
			return event.target && (event.target === handle || handle.contains(event.target));
		});
	}
	_conditionallyInsertAnchor(newContainer, exitContainer, nextItemElement) {
		if (newContainer === this._initialContainer) {
			var _this$_anchor2;
			(_this$_anchor2 = this._anchor) === null || _this$_anchor2 === void 0 || _this$_anchor2.remove();
			this._anchor = null;
		} else if (exitContainer === this._initialContainer && exitContainer.hasAnchor) {
			var _this$_anchor3;
			const anchor = (_this$_anchor3 = this._anchor) !== null && _this$_anchor3 !== void 0 ? _this$_anchor3 : this._anchor = deepCloneNode(this._placeholder);
			anchor.classList.remove(PLACEHOLDER_CLASS);
			anchor.classList.add("cdk-drag-anchor");
			anchor.style.transform = "";
			if (nextItemElement) nextItemElement.before(anchor);
			else coerceElement(exitContainer.element).appendChild(anchor);
		}
	}
};
function clamp$1(value, min, max) {
	return Math.max(min, Math.min(max, value));
}
function isTouchEvent(event) {
	return event.type[0] === "t";
}
function shadowDomSelectStart(event) {
	event.preventDefault();
}
function moveItemInArray(array, fromIndex, toIndex) {
	const from = clamp(fromIndex, array.length - 1);
	const to = clamp(toIndex, array.length - 1);
	if (from === to) return;
	const target = array[from];
	const delta = to < from ? -1 : 1;
	for (let i = from; i !== to; i += delta) array[i] = array[i + delta];
	array[to] = target;
}
function clamp(value, max) {
	return Math.max(0, Math.min(max, value));
}
var SingleAxisSortStrategy = class {
	constructor(_dragDropRegistry) {
		_defineProperty(this, "_dragDropRegistry", void 0);
		_defineProperty(this, "_element", void 0);
		_defineProperty(this, "_sortPredicate", void 0);
		_defineProperty(this, "_itemPositions", []);
		_defineProperty(this, "_activeDraggables", void 0);
		_defineProperty(this, "orientation", "vertical");
		_defineProperty(this, "direction", "ltr");
		_defineProperty(this, "_previousSwap", {
			drag: null,
			delta: 0,
			overlaps: false
		});
		this._dragDropRegistry = _dragDropRegistry;
	}
	start(items) {
		this.withItems(items);
	}
	sort(item, pointerX, pointerY, pointerDelta) {
		const siblings = this._itemPositions;
		const newIndex = this._getItemIndexFromPointerPosition(item, pointerX, pointerY, pointerDelta);
		if (newIndex === -1 && siblings.length > 0) return null;
		const isHorizontal = this.orientation === "horizontal";
		const currentIndex = siblings.findIndex((currentItem) => currentItem.drag === item);
		const siblingAtNewPosition = siblings[newIndex];
		const currentPosition = siblings[currentIndex].clientRect;
		const newPosition = siblingAtNewPosition.clientRect;
		const delta = currentIndex > newIndex ? 1 : -1;
		const itemOffset = this._getItemOffsetPx(currentPosition, newPosition, delta);
		const siblingOffset = this._getSiblingOffsetPx(currentIndex, siblings, delta);
		const oldOrder = siblings.slice();
		moveItemInArray(siblings, currentIndex, newIndex);
		siblings.forEach((sibling, index) => {
			if (oldOrder[index] === sibling) return;
			const isDraggedItem = sibling.drag === item;
			const offset = isDraggedItem ? itemOffset : siblingOffset;
			const elementToOffset = isDraggedItem ? item.getPlaceholderElement() : sibling.drag.getRootElement();
			sibling.offset += offset;
			const transformAmount = Math.round(sibling.offset * (1 / sibling.drag.scale));
			if (isHorizontal) {
				elementToOffset.style.transform = combineTransforms(`translate3d(${transformAmount}px, 0, 0)`, sibling.initialTransform);
				adjustDomRect(sibling.clientRect, 0, offset);
			} else {
				elementToOffset.style.transform = combineTransforms(`translate3d(0, ${transformAmount}px, 0)`, sibling.initialTransform);
				adjustDomRect(sibling.clientRect, offset, 0);
			}
		});
		this._previousSwap.overlaps = isInsideClientRect(newPosition, pointerX, pointerY);
		this._previousSwap.drag = siblingAtNewPosition.drag;
		this._previousSwap.delta = isHorizontal ? pointerDelta.x : pointerDelta.y;
		return {
			previousIndex: currentIndex,
			currentIndex: newIndex
		};
	}
	enter(item, pointerX, pointerY, index) {
		const activeDraggables = this._activeDraggables;
		const currentIndex = activeDraggables.indexOf(item);
		const placeholder = item.getPlaceholderElement();
		if (currentIndex > -1) activeDraggables.splice(currentIndex, 1);
		const newIndex = index == null || index < 0 ? this._getItemIndexFromPointerPosition(item, pointerX, pointerY) : index;
		let newPositionReference = activeDraggables[newIndex];
		if (newPositionReference === item) newPositionReference = activeDraggables[newIndex + 1];
		if (!newPositionReference && (newIndex == null || newIndex === -1 || newIndex < activeDraggables.length - 1) && this._shouldEnterAsFirstChild(pointerX, pointerY)) newPositionReference = activeDraggables[0];
		if (newPositionReference && !this._dragDropRegistry.isDragging(newPositionReference)) {
			const element = newPositionReference.getRootElement();
			element.parentElement.insertBefore(placeholder, element);
			activeDraggables.splice(newIndex, 0, item);
		} else {
			this._element.appendChild(placeholder);
			activeDraggables.push(item);
		}
		placeholder.style.transform = "";
		this._cacheItemPositions();
	}
	withItems(items) {
		this._activeDraggables = items.slice();
		this._cacheItemPositions();
	}
	withSortPredicate(predicate) {
		this._sortPredicate = predicate;
	}
	reset() {
		var _this$_activeDraggabl;
		(_this$_activeDraggabl = this._activeDraggables) === null || _this$_activeDraggabl === void 0 || _this$_activeDraggabl.forEach((item) => {
			const rootElement = item.getRootElement();
			if (rootElement) {
				var _this$_itemPositions$;
				const initialTransform = (_this$_itemPositions$ = this._itemPositions.find((p) => p.drag === item)) === null || _this$_itemPositions$ === void 0 ? void 0 : _this$_itemPositions$.initialTransform;
				rootElement.style.transform = initialTransform || "";
			}
		});
		this._itemPositions = [];
		this._activeDraggables = [];
		this._previousSwap.drag = null;
		this._previousSwap.delta = 0;
		this._previousSwap.overlaps = false;
	}
	getActiveItemsSnapshot() {
		return this._activeDraggables;
	}
	getItemIndex(item) {
		return this._getVisualItemPositions().findIndex((currentItem) => currentItem.drag === item);
	}
	getItemAtIndex(index) {
		var _this$_getVisualItemP;
		return ((_this$_getVisualItemP = this._getVisualItemPositions()[index]) === null || _this$_getVisualItemP === void 0 ? void 0 : _this$_getVisualItemP.drag) || null;
	}
	updateOnScroll(topDifference, leftDifference) {
		this._itemPositions.forEach(({ clientRect }) => {
			adjustDomRect(clientRect, topDifference, leftDifference);
		});
		this._itemPositions.forEach(({ drag }) => {
			if (this._dragDropRegistry.isDragging(drag)) drag._sortFromLastPointerPosition();
		});
	}
	withElementContainer(container) {
		this._element = container;
	}
	_cacheItemPositions() {
		const isHorizontal = this.orientation === "horizontal";
		this._itemPositions = this._activeDraggables.map((drag) => {
			const elementToMeasure = drag.getVisibleElement();
			return {
				drag,
				offset: 0,
				initialTransform: elementToMeasure.style.transform || "",
				clientRect: getMutableClientRect(elementToMeasure)
			};
		}).sort((a, b) => {
			return isHorizontal ? a.clientRect.left - b.clientRect.left : a.clientRect.top - b.clientRect.top;
		});
	}
	_getVisualItemPositions() {
		return this.orientation === "horizontal" && this.direction === "rtl" ? this._itemPositions.slice().reverse() : this._itemPositions;
	}
	_getItemOffsetPx(currentPosition, newPosition, delta) {
		const isHorizontal = this.orientation === "horizontal";
		let itemOffset = isHorizontal ? newPosition.left - currentPosition.left : newPosition.top - currentPosition.top;
		if (delta === -1) itemOffset += isHorizontal ? newPosition.width - currentPosition.width : newPosition.height - currentPosition.height;
		return itemOffset;
	}
	_getSiblingOffsetPx(currentIndex, siblings, delta) {
		const isHorizontal = this.orientation === "horizontal";
		const currentPosition = siblings[currentIndex].clientRect;
		const immediateSibling = siblings[currentIndex + delta * -1];
		let siblingOffset = currentPosition[isHorizontal ? "width" : "height"] * delta;
		if (immediateSibling) {
			const start = isHorizontal ? "left" : "top";
			const end = isHorizontal ? "right" : "bottom";
			if (delta === -1) siblingOffset -= immediateSibling.clientRect[start] - currentPosition[end];
			else siblingOffset += currentPosition[start] - immediateSibling.clientRect[end];
		}
		return siblingOffset;
	}
	_shouldEnterAsFirstChild(pointerX, pointerY) {
		if (!this._activeDraggables.length) return false;
		const itemPositions = this._itemPositions;
		const isHorizontal = this.orientation === "horizontal";
		if (itemPositions[0].drag !== this._activeDraggables[0]) {
			const lastItemRect = itemPositions[itemPositions.length - 1].clientRect;
			return isHorizontal ? pointerX >= lastItemRect.right : pointerY >= lastItemRect.bottom;
		} else {
			const firstItemRect = itemPositions[0].clientRect;
			return isHorizontal ? pointerX <= firstItemRect.left : pointerY <= firstItemRect.top;
		}
	}
	_getItemIndexFromPointerPosition(item, pointerX, pointerY, delta) {
		const isHorizontal = this.orientation === "horizontal";
		const index = this._itemPositions.findIndex(({ drag, clientRect }) => {
			if (drag === item) return false;
			if (delta) {
				const direction = isHorizontal ? delta.x : delta.y;
				if (drag === this._previousSwap.drag && this._previousSwap.overlaps && direction === this._previousSwap.delta) return false;
			}
			return isHorizontal ? pointerX >= Math.floor(clientRect.left) && pointerX < Math.floor(clientRect.right) : pointerY >= Math.floor(clientRect.top) && pointerY < Math.floor(clientRect.bottom);
		});
		return index === -1 || !this._sortPredicate(index, item) ? -1 : index;
	}
};
var MixedSortStrategy = class {
	constructor(_document, _dragDropRegistry) {
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_dragDropRegistry", void 0);
		_defineProperty(this, "_element", void 0);
		_defineProperty(this, "_sortPredicate", void 0);
		_defineProperty(this, "_rootNode", void 0);
		_defineProperty(this, "_activeItems", void 0);
		_defineProperty(this, "_previousSwap", {
			drag: null,
			deltaX: 0,
			deltaY: 0,
			overlaps: false
		});
		_defineProperty(this, "_relatedNodes", []);
		this._document = _document;
		this._dragDropRegistry = _dragDropRegistry;
	}
	start(items) {
		const childNodes = this._element.childNodes;
		this._relatedNodes = [];
		for (let i = 0; i < childNodes.length; i++) {
			const node = childNodes[i];
			this._relatedNodes.push([node, node.nextSibling]);
		}
		this.withItems(items);
	}
	sort(item, pointerX, pointerY, pointerDelta) {
		const newIndex = this._getItemIndexFromPointerPosition(item, pointerX, pointerY);
		const previousSwap = this._previousSwap;
		if (newIndex === -1 || this._activeItems[newIndex] === item) return null;
		const toSwapWith = this._activeItems[newIndex];
		if (previousSwap.drag === toSwapWith && previousSwap.overlaps && previousSwap.deltaX === pointerDelta.x && previousSwap.deltaY === pointerDelta.y) return null;
		const previousIndex = this.getItemIndex(item);
		const current = item.getPlaceholderElement();
		const overlapElement = toSwapWith.getRootElement();
		if (newIndex > previousIndex) overlapElement.after(current);
		else overlapElement.before(current);
		moveItemInArray(this._activeItems, previousIndex, newIndex);
		const newOverlapElement = this._getRootNode().elementFromPoint(pointerX, pointerY);
		previousSwap.deltaX = pointerDelta.x;
		previousSwap.deltaY = pointerDelta.y;
		previousSwap.drag = toSwapWith;
		previousSwap.overlaps = overlapElement === newOverlapElement || overlapElement.contains(newOverlapElement);
		return {
			previousIndex,
			currentIndex: newIndex
		};
	}
	enter(item, pointerX, pointerY, index) {
		const currentIndex = this._activeItems.indexOf(item);
		if (currentIndex > -1) this._activeItems.splice(currentIndex, 1);
		let enterIndex = index == null || index < 0 ? this._getItemIndexFromPointerPosition(item, pointerX, pointerY) : index;
		if (enterIndex === -1) enterIndex = this._getClosestItemIndexToPointer(item, pointerX, pointerY);
		const targetItem = this._activeItems[enterIndex];
		if (targetItem && !this._dragDropRegistry.isDragging(targetItem)) {
			this._activeItems.splice(enterIndex, 0, item);
			targetItem.getRootElement().before(item.getPlaceholderElement());
		} else {
			this._activeItems.push(item);
			this._element.appendChild(item.getPlaceholderElement());
		}
	}
	withItems(items) {
		this._activeItems = items.slice();
	}
	withSortPredicate(predicate) {
		this._sortPredicate = predicate;
	}
	reset() {
		const root = this._element;
		const previousSwap = this._previousSwap;
		for (let i = this._relatedNodes.length - 1; i > -1; i--) {
			const [node, nextSibling] = this._relatedNodes[i];
			if (node.parentNode === root && node.nextSibling !== nextSibling) {
				if (nextSibling === null) root.appendChild(node);
				else if (nextSibling.parentNode === root) root.insertBefore(node, nextSibling);
			}
		}
		this._relatedNodes = [];
		this._activeItems = [];
		previousSwap.drag = null;
		previousSwap.deltaX = previousSwap.deltaY = 0;
		previousSwap.overlaps = false;
	}
	getActiveItemsSnapshot() {
		return this._activeItems;
	}
	getItemIndex(item) {
		return this._activeItems.indexOf(item);
	}
	getItemAtIndex(index) {
		return this._activeItems[index] || null;
	}
	updateOnScroll() {
		this._activeItems.forEach((item) => {
			if (this._dragDropRegistry.isDragging(item)) item._sortFromLastPointerPosition();
		});
	}
	withElementContainer(container) {
		if (container !== this._element) {
			this._element = container;
			this._rootNode = void 0;
		}
	}
	_getItemIndexFromPointerPosition(item, pointerX, pointerY) {
		const elementAtPoint = this._getRootNode().elementFromPoint(Math.floor(pointerX), Math.floor(pointerY));
		const index = elementAtPoint ? this._activeItems.findIndex((item) => {
			const root = item.getRootElement();
			return elementAtPoint === root || root.contains(elementAtPoint);
		}) : -1;
		return index === -1 || !this._sortPredicate(index, item) ? -1 : index;
	}
	_getRootNode() {
		if (!this._rootNode) this._rootNode = _getShadowRoot(this._element) || this._document;
		return this._rootNode;
	}
	_getClosestItemIndexToPointer(item, pointerX, pointerY) {
		if (this._activeItems.length === 0) return -1;
		if (this._activeItems.length === 1) return 0;
		let minDistance = Infinity;
		let minIndex = -1;
		for (let i = 0; i < this._activeItems.length; i++) {
			const current = this._activeItems[i];
			if (current !== item) {
				const { x, y } = current.getRootElement().getBoundingClientRect();
				const distance = Math.hypot(pointerX - x, pointerY - y);
				if (distance < minDistance) {
					minDistance = distance;
					minIndex = i;
				}
			}
		}
		return minIndex;
	}
};
var DROP_PROXIMITY_THRESHOLD = .05;
var SCROLL_PROXIMITY_THRESHOLD = .05;
var AutoScrollVerticalDirection;
(function(AutoScrollVerticalDirection) {
	AutoScrollVerticalDirection[AutoScrollVerticalDirection["NONE"] = 0] = "NONE";
	AutoScrollVerticalDirection[AutoScrollVerticalDirection["UP"] = 1] = "UP";
	AutoScrollVerticalDirection[AutoScrollVerticalDirection["DOWN"] = 2] = "DOWN";
})(AutoScrollVerticalDirection || (AutoScrollVerticalDirection = {}));
var AutoScrollHorizontalDirection;
(function(AutoScrollHorizontalDirection) {
	AutoScrollHorizontalDirection[AutoScrollHorizontalDirection["NONE"] = 0] = "NONE";
	AutoScrollHorizontalDirection[AutoScrollHorizontalDirection["LEFT"] = 1] = "LEFT";
	AutoScrollHorizontalDirection[AutoScrollHorizontalDirection["RIGHT"] = 2] = "RIGHT";
})(AutoScrollHorizontalDirection || (AutoScrollHorizontalDirection = {}));
function createDropListRef(injector, element) {
	return new DropListRef(element, injector.get(DragDropRegistry), injector.get(DOCUMENT), injector.get(NgZone), injector.get(ViewportRuler));
}
var DropListRef = class {
	constructor(element, _dragDropRegistry, _document, _ngZone, _viewportRuler) {
		_defineProperty(this, "_dragDropRegistry", void 0);
		_defineProperty(this, "_ngZone", void 0);
		_defineProperty(this, "_viewportRuler", void 0);
		_defineProperty(this, "element", void 0);
		_defineProperty(this, "disabled", false);
		_defineProperty(this, "sortingDisabled", false);
		_defineProperty(this, "lockAxis", null);
		_defineProperty(this, "autoScrollDisabled", false);
		_defineProperty(this, "autoScrollStep", 2);
		_defineProperty(this, "hasAnchor", false);
		_defineProperty(this, "enterPredicate", () => true);
		_defineProperty(this, "sortPredicate", () => true);
		_defineProperty(this, "beforeStarted", new Subject());
		_defineProperty(this, "entered", new Subject());
		_defineProperty(this, "exited", new Subject());
		_defineProperty(this, "dropped", new Subject());
		_defineProperty(this, "sorted", new Subject());
		_defineProperty(this, "receivingStarted", new Subject());
		_defineProperty(this, "receivingStopped", new Subject());
		_defineProperty(this, "data", void 0);
		_defineProperty(this, "_container", void 0);
		_defineProperty(this, "_isDragging", false);
		_defineProperty(this, "_parentPositions", void 0);
		_defineProperty(this, "_sortStrategy", void 0);
		_defineProperty(this, "_domRect", void 0);
		_defineProperty(this, "_draggables", []);
		_defineProperty(this, "_siblings", []);
		_defineProperty(this, "_activeSiblings", /* @__PURE__ */ new Set());
		_defineProperty(this, "_viewportScrollSubscription", Subscription.EMPTY);
		_defineProperty(this, "_verticalScrollDirection", AutoScrollVerticalDirection.NONE);
		_defineProperty(this, "_horizontalScrollDirection", AutoScrollHorizontalDirection.NONE);
		_defineProperty(this, "_scrollNode", void 0);
		_defineProperty(this, "_stopScrollTimers", new Subject());
		_defineProperty(this, "_cachedShadowRoot", null);
		_defineProperty(this, "_document", void 0);
		_defineProperty(this, "_scrollableElements", []);
		_defineProperty(this, "_initialScrollSnap", void 0);
		_defineProperty(this, "_direction", "ltr");
		_defineProperty(this, "_startScrollInterval", () => {
			this._stopScrolling();
			interval(0, animationFrameScheduler).pipe(takeUntil(this._stopScrollTimers)).subscribe(() => {
				const node = this._scrollNode;
				const scrollStep = this.autoScrollStep;
				if (this._verticalScrollDirection === AutoScrollVerticalDirection.UP) node.scrollBy(0, -scrollStep);
				else if (this._verticalScrollDirection === AutoScrollVerticalDirection.DOWN) node.scrollBy(0, scrollStep);
				if (this._horizontalScrollDirection === AutoScrollHorizontalDirection.LEFT) node.scrollBy(-scrollStep, 0);
				else if (this._horizontalScrollDirection === AutoScrollHorizontalDirection.RIGHT) node.scrollBy(scrollStep, 0);
			});
		});
		this._dragDropRegistry = _dragDropRegistry;
		this._ngZone = _ngZone;
		this._viewportRuler = _viewportRuler;
		const coercedElement = this.element = coerceElement(element);
		this._document = _document;
		this.withOrientation("vertical").withElementContainer(coercedElement);
		_dragDropRegistry.registerDropContainer(this);
		this._parentPositions = new ParentPositionTracker(_document);
	}
	dispose() {
		this._stopScrolling();
		this._stopScrollTimers.complete();
		this._viewportScrollSubscription.unsubscribe();
		this.beforeStarted.complete();
		this.entered.complete();
		this.exited.complete();
		this.dropped.complete();
		this.sorted.complete();
		this.receivingStarted.complete();
		this.receivingStopped.complete();
		this._activeSiblings.clear();
		this._scrollNode = null;
		this._parentPositions.clear();
		this._dragDropRegistry.removeDropContainer(this);
	}
	isDragging() {
		return this._isDragging;
	}
	start() {
		this._draggingStarted();
		this._notifyReceivingSiblings();
	}
	enter(item, pointerX, pointerY, index) {
		this._draggingStarted();
		if (index == null && this.sortingDisabled) index = this._draggables.indexOf(item);
		this._sortStrategy.enter(item, pointerX, pointerY, index);
		this._cacheParentPositions();
		this._notifyReceivingSiblings();
		this.entered.next({
			item,
			container: this,
			currentIndex: this.getItemIndex(item)
		});
	}
	exit(item) {
		this._reset();
		this.exited.next({
			item,
			container: this
		});
	}
	drop(item, currentIndex, previousIndex, previousContainer, isPointerOverContainer, distance, dropPoint, event) {
		this._reset();
		this.dropped.next({
			item,
			currentIndex,
			previousIndex,
			container: this,
			previousContainer,
			isPointerOverContainer,
			distance,
			dropPoint,
			event
		});
	}
	withItems(items) {
		const previousItems = this._draggables;
		this._draggables = items;
		items.forEach((item) => item._withDropContainer(this));
		if (this.isDragging()) {
			if (previousItems.filter((item) => item.isDragging()).every((item) => items.indexOf(item) === -1)) this._reset();
			else this._sortStrategy.withItems(this._draggables);
		}
		return this;
	}
	withDirection(direction) {
		this._direction = direction;
		if (this._sortStrategy instanceof SingleAxisSortStrategy) this._sortStrategy.direction = direction;
		return this;
	}
	connectedTo(connectedTo) {
		this._siblings = connectedTo.slice();
		return this;
	}
	withOrientation(orientation) {
		if (orientation === "mixed") this._sortStrategy = new MixedSortStrategy(this._document, this._dragDropRegistry);
		else {
			const strategy = new SingleAxisSortStrategy(this._dragDropRegistry);
			strategy.direction = this._direction;
			strategy.orientation = orientation;
			this._sortStrategy = strategy;
		}
		this._sortStrategy.withElementContainer(this._container);
		this._sortStrategy.withSortPredicate((index, item) => this.sortPredicate(index, item, this));
		return this;
	}
	withScrollableParents(elements) {
		const element = this._container;
		this._scrollableElements = elements.indexOf(element) === -1 ? [element, ...elements] : elements.slice();
		return this;
	}
	withElementContainer(container) {
		if (container === this._container) return this;
		const element = coerceElement(this.element);
		if ((typeof ngDevMode === "undefined" || ngDevMode) && container !== element && !element.contains(container)) throw new Error("Invalid DOM structure for drop list. Alternate container element must be a descendant of the drop list.");
		const oldContainerIndex = this._scrollableElements.indexOf(this._container);
		const newContainerIndex = this._scrollableElements.indexOf(container);
		if (oldContainerIndex > -1) this._scrollableElements.splice(oldContainerIndex, 1);
		if (newContainerIndex > -1) this._scrollableElements.splice(newContainerIndex, 1);
		if (this._sortStrategy) this._sortStrategy.withElementContainer(container);
		this._cachedShadowRoot = null;
		this._scrollableElements.unshift(container);
		this._container = container;
		return this;
	}
	getScrollableParents() {
		return this._scrollableElements;
	}
	getItemIndex(item) {
		return this._isDragging ? this._sortStrategy.getItemIndex(item) : this._draggables.indexOf(item);
	}
	getItemAtIndex(index) {
		return this._isDragging ? this._sortStrategy.getItemAtIndex(index) : this._draggables[index] || null;
	}
	isReceiving() {
		return this._activeSiblings.size > 0;
	}
	_sortItem(item, pointerX, pointerY, pointerDelta) {
		if (this.sortingDisabled || !this._domRect || !isPointerNearDomRect(this._domRect, DROP_PROXIMITY_THRESHOLD, pointerX, pointerY)) return;
		const result = this._sortStrategy.sort(item, pointerX, pointerY, pointerDelta);
		if (result) this.sorted.next({
			previousIndex: result.previousIndex,
			currentIndex: result.currentIndex,
			container: this,
			item
		});
	}
	_startScrollingIfNecessary(pointerX, pointerY) {
		if (this.autoScrollDisabled) return;
		let scrollNode;
		let verticalScrollDirection = AutoScrollVerticalDirection.NONE;
		let horizontalScrollDirection = AutoScrollHorizontalDirection.NONE;
		this._parentPositions.positions.forEach((position, element) => {
			if (element === this._document || !position.clientRect || scrollNode) return;
			if (isPointerNearDomRect(position.clientRect, DROP_PROXIMITY_THRESHOLD, pointerX, pointerY)) {
				[verticalScrollDirection, horizontalScrollDirection] = getElementScrollDirections(element, position.clientRect, this._direction, pointerX, pointerY);
				if (verticalScrollDirection || horizontalScrollDirection) scrollNode = element;
			}
		});
		if (!verticalScrollDirection && !horizontalScrollDirection) {
			const { width, height } = this._viewportRuler.getViewportSize();
			const domRect = {
				width,
				height,
				top: 0,
				right: width,
				bottom: height,
				left: 0
			};
			verticalScrollDirection = getVerticalScrollDirection(domRect, pointerY);
			horizontalScrollDirection = getHorizontalScrollDirection(domRect, pointerX);
			scrollNode = window;
		}
		if (scrollNode && (verticalScrollDirection !== this._verticalScrollDirection || horizontalScrollDirection !== this._horizontalScrollDirection || scrollNode !== this._scrollNode)) {
			this._verticalScrollDirection = verticalScrollDirection;
			this._horizontalScrollDirection = horizontalScrollDirection;
			this._scrollNode = scrollNode;
			if ((verticalScrollDirection || horizontalScrollDirection) && scrollNode) this._ngZone.runOutsideAngular(this._startScrollInterval);
			else this._stopScrolling();
		}
	}
	_stopScrolling() {
		this._stopScrollTimers.next();
	}
	_draggingStarted() {
		const styles = this._container.style;
		this.beforeStarted.next();
		this._isDragging = true;
		if ((typeof ngDevMode === "undefined" || ngDevMode) && this._container !== coerceElement(this.element)) {
			for (const drag of this._draggables) if (!drag.isDragging() && drag.getVisibleElement().parentNode !== this._container) throw new Error("Invalid DOM structure for drop list. All items must be placed directly inside of the element container.");
		}
		this._initialScrollSnap = styles.msScrollSnapType || styles.scrollSnapType || "";
		styles.scrollSnapType = styles.msScrollSnapType = "none";
		this._sortStrategy.start(this._draggables);
		this._cacheParentPositions();
		this._viewportScrollSubscription.unsubscribe();
		this._listenToScrollEvents();
	}
	_cacheParentPositions() {
		this._parentPositions.cache(this._scrollableElements);
		this._domRect = this._parentPositions.positions.get(this._container).clientRect;
	}
	_reset() {
		this._isDragging = false;
		const styles = this._container.style;
		styles.scrollSnapType = styles.msScrollSnapType = this._initialScrollSnap;
		this._siblings.forEach((sibling) => sibling._stopReceiving(this));
		this._sortStrategy.reset();
		this._stopScrolling();
		this._viewportScrollSubscription.unsubscribe();
		this._parentPositions.clear();
	}
	_isOverContainer(x, y) {
		return this._domRect != null && isInsideClientRect(this._domRect, x, y);
	}
	_getSiblingContainerFromPosition(item, x, y) {
		return this._siblings.find((sibling) => sibling._canReceive(item, x, y));
	}
	_canReceive(item, x, y) {
		if (!this._domRect || !isInsideClientRect(this._domRect, x, y) || !this.enterPredicate(item, this)) return false;
		const elementFromPoint = this._getShadowRoot().elementFromPoint(x, y);
		if (!elementFromPoint) return false;
		return elementFromPoint === this._container || this._container.contains(elementFromPoint);
	}
	_startReceiving(sibling, items) {
		const activeSiblings = this._activeSiblings;
		if (!activeSiblings.has(sibling) && items.every((item) => {
			return this.enterPredicate(item, this) || this._draggables.indexOf(item) > -1;
		})) {
			activeSiblings.add(sibling);
			this._cacheParentPositions();
			this._listenToScrollEvents();
			this.receivingStarted.next({
				initiator: sibling,
				receiver: this,
				items
			});
		}
	}
	_stopReceiving(sibling) {
		this._activeSiblings.delete(sibling);
		this._viewportScrollSubscription.unsubscribe();
		this.receivingStopped.next({
			initiator: sibling,
			receiver: this
		});
	}
	_listenToScrollEvents() {
		this._viewportScrollSubscription = this._dragDropRegistry.scrolled(this._getShadowRoot()).subscribe((event) => {
			if (this.isDragging()) {
				const scrollDifference = this._parentPositions.handleScroll(event);
				if (scrollDifference) this._sortStrategy.updateOnScroll(scrollDifference.top, scrollDifference.left);
			} else if (this.isReceiving()) this._cacheParentPositions();
		});
	}
	_getShadowRoot() {
		if (!this._cachedShadowRoot) {
			const shadowRoot = _getShadowRoot(this._container);
			this._cachedShadowRoot = shadowRoot || this._document;
		}
		return this._cachedShadowRoot;
	}
	_notifyReceivingSiblings() {
		const draggedItems = this._sortStrategy.getActiveItemsSnapshot().filter((item) => item.isDragging());
		this._siblings.forEach((sibling) => sibling._startReceiving(this, draggedItems));
	}
};
function getVerticalScrollDirection(clientRect, pointerY) {
	const { top, bottom, height } = clientRect;
	const yThreshold = height * SCROLL_PROXIMITY_THRESHOLD;
	if (pointerY >= top - yThreshold && pointerY <= top + yThreshold) return AutoScrollVerticalDirection.UP;
	else if (pointerY >= bottom - yThreshold && pointerY <= bottom + yThreshold) return AutoScrollVerticalDirection.DOWN;
	return AutoScrollVerticalDirection.NONE;
}
function getHorizontalScrollDirection(clientRect, pointerX) {
	const { left, right, width } = clientRect;
	const xThreshold = width * SCROLL_PROXIMITY_THRESHOLD;
	if (pointerX >= left - xThreshold && pointerX <= left + xThreshold) return AutoScrollHorizontalDirection.LEFT;
	else if (pointerX >= right - xThreshold && pointerX <= right + xThreshold) return AutoScrollHorizontalDirection.RIGHT;
	return AutoScrollHorizontalDirection.NONE;
}
function getElementScrollDirections(element, clientRect, direction, pointerX, pointerY) {
	const computedVertical = getVerticalScrollDirection(clientRect, pointerY);
	const computedHorizontal = getHorizontalScrollDirection(clientRect, pointerX);
	let verticalScrollDirection = AutoScrollVerticalDirection.NONE;
	let horizontalScrollDirection = AutoScrollHorizontalDirection.NONE;
	if (computedVertical) {
		const scrollTop = element.scrollTop;
		if (computedVertical === AutoScrollVerticalDirection.UP) {
			if (scrollTop > 0) verticalScrollDirection = AutoScrollVerticalDirection.UP;
		} else if (element.scrollHeight - scrollTop > element.clientHeight) verticalScrollDirection = AutoScrollVerticalDirection.DOWN;
	}
	if (computedHorizontal) {
		const scrollLeft = element.scrollLeft;
		if (direction === "rtl") {
			if (computedHorizontal === AutoScrollHorizontalDirection.RIGHT) {
				if (scrollLeft < 0) horizontalScrollDirection = AutoScrollHorizontalDirection.RIGHT;
			} else if (element.scrollWidth + scrollLeft > element.clientWidth) horizontalScrollDirection = AutoScrollHorizontalDirection.LEFT;
		} else if (computedHorizontal === AutoScrollHorizontalDirection.LEFT) {
			if (scrollLeft > 0) horizontalScrollDirection = AutoScrollHorizontalDirection.LEFT;
		} else if (element.scrollWidth - scrollLeft > element.clientWidth) horizontalScrollDirection = AutoScrollHorizontalDirection.RIGHT;
	}
	return [verticalScrollDirection, horizontalScrollDirection];
}
var DragDrop = class {
	constructor() {
		_defineProperty(this, "_injector", inject(Injector));
	}
	createDrag(element, config) {
		return createDragRef(this._injector, element, config);
	}
	createDropList(element) {
		return createDropListRef(this._injector, element);
	}
};
_DragDrop = DragDrop;
_defineProperty(DragDrop, "ɵfac", function DragDrop_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _DragDrop)();
});
_defineProperty(DragDrop, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _DragDrop,
	factory: _DragDrop.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DragDrop, [{ type: Service }], null, null);
})();
var CDK_DRAG_PARENT = new InjectionToken("CDK_DRAG_PARENT");
function assertElementNode(node, name) {
	if (node.nodeType !== 1) throw Error(`${name} must be attached to an element node. Currently attached to "${node.nodeName}".`);
}
var CDK_DRAG_HANDLE = new InjectionToken("CdkDragHandle");
var CdkDragHandle = class {
	get disabled() {
		return this._disabled;
	}
	set disabled(value) {
		this._disabled = value;
		this._stateChanges.next(this);
	}
	constructor() {
		var _this$_parentDrag;
		_defineProperty(this, "element", inject(ElementRef));
		_defineProperty(this, "_parentDrag", inject(CDK_DRAG_PARENT, {
			optional: true,
			skipSelf: true
		}));
		_defineProperty(this, "_dragDropRegistry", inject(DragDropRegistry));
		_defineProperty(this, "_stateChanges", new Subject());
		_defineProperty(this, "_disabled", false);
		if (typeof ngDevMode === "undefined" || ngDevMode) assertElementNode(this.element.nativeElement, "cdkDragHandle");
		(_this$_parentDrag = this._parentDrag) === null || _this$_parentDrag === void 0 || _this$_parentDrag._addHandle(this);
	}
	ngAfterViewInit() {
		if (!this._parentDrag) {
			let parent = this.element.nativeElement.parentElement;
			while (parent) {
				const ref = this._dragDropRegistry.getDragDirectiveForNode(parent);
				if (ref) {
					this._parentDrag = ref;
					ref._addHandle(this);
					break;
				}
				parent = parent.parentElement;
			}
		}
	}
	ngOnDestroy() {
		var _this$_parentDrag2;
		(_this$_parentDrag2 = this._parentDrag) === null || _this$_parentDrag2 === void 0 || _this$_parentDrag2._removeHandle(this);
		this._stateChanges.complete();
	}
};
_CdkDragHandle = CdkDragHandle;
_defineProperty(CdkDragHandle, "ɵfac", function CdkDragHandle_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDragHandle)();
});
_defineProperty(CdkDragHandle, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDragHandle,
	selectors: [[
		"",
		"cdkDragHandle",
		""
	]],
	hostAttrs: [1, "cdk-drag-handle"],
	inputs: { disabled: [
		2,
		"cdkDragHandleDisabled",
		"disabled",
		booleanAttribute
	] },
	features: [ɵɵProvidersFeature([{
		provide: CDK_DRAG_HANDLE,
		useExisting: _CdkDragHandle
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDragHandle, [{
		type: Directive,
		args: [{
			selector: "[cdkDragHandle]",
			host: { "class": "cdk-drag-handle" },
			providers: [{
				provide: CDK_DRAG_HANDLE,
				useExisting: CdkDragHandle
			}]
		}]
	}], () => [], { disabled: [{
		type: Input,
		args: [{
			alias: "cdkDragHandleDisabled",
			transform: booleanAttribute
		}]
	}] });
})();
var CDK_DRAG_CONFIG = new InjectionToken("CDK_DRAG_CONFIG");
var CDK_DROP_LIST = new InjectionToken("CdkDropList");
var CdkDrag = class {
	get disabled() {
		return this._disabled || !!(this.dropContainer && this.dropContainer.disabled);
	}
	set disabled(value) {
		this._disabled = value;
		this._dragRef.disabled = this._disabled;
	}
	constructor() {
		_defineProperty(this, "element", inject(ElementRef));
		_defineProperty(this, "dropContainer", inject(CDK_DROP_LIST, {
			optional: true,
			skipSelf: true
		}));
		_defineProperty(this, "_ngZone", inject(NgZone));
		_defineProperty(this, "_viewContainerRef", inject(ViewContainerRef));
		_defineProperty(this, "_dir", inject(Directionality, { optional: true }));
		_defineProperty(this, "_changeDetectorRef", inject(ChangeDetectorRef));
		_defineProperty(this, "_selfHandle", inject(CDK_DRAG_HANDLE, {
			optional: true,
			self: true
		}));
		_defineProperty(this, "_parentDrag", inject(CDK_DRAG_PARENT, {
			optional: true,
			skipSelf: true
		}));
		_defineProperty(this, "_dragDropRegistry", inject(DragDropRegistry));
		_defineProperty(this, "_destroyed", new Subject());
		_defineProperty(this, "_handles", new BehaviorSubject([]));
		_defineProperty(this, "_previewTemplate", null);
		_defineProperty(this, "_placeholderTemplate", null);
		_defineProperty(this, "_dragRef", void 0);
		_defineProperty(this, "data", void 0);
		_defineProperty(this, "lockAxis", null);
		_defineProperty(this, "rootElementSelector", void 0);
		_defineProperty(this, "boundaryElement", void 0);
		_defineProperty(this, "dragStartDelay", void 0);
		_defineProperty(this, "freeDragPosition", void 0);
		_defineProperty(this, "_disabled", false);
		_defineProperty(this, "constrainPosition", void 0);
		_defineProperty(this, "previewClass", void 0);
		_defineProperty(this, "previewContainer", void 0);
		_defineProperty(this, "scale", 1);
		_defineProperty(this, "started", new EventEmitter());
		_defineProperty(this, "released", new EventEmitter());
		_defineProperty(this, "ended", new EventEmitter());
		_defineProperty(this, "entered", new EventEmitter());
		_defineProperty(this, "exited", new EventEmitter());
		_defineProperty(this, "dropped", new EventEmitter());
		_defineProperty(this, "moved", new Observable((observer) => {
			const subscription = this._dragRef.moved.pipe(map((movedEvent) => ({
				source: this,
				pointerPosition: movedEvent.pointerPosition,
				event: movedEvent.event,
				delta: movedEvent.delta,
				distance: movedEvent.distance
			}))).subscribe(observer);
			return () => {
				subscription.unsubscribe();
			};
		}));
		_defineProperty(this, "_injector", inject(Injector));
		const dropContainer = this.dropContainer;
		const config = inject(CDK_DRAG_CONFIG, { optional: true });
		this._dragRef = createDragRef(this._injector, this.element, {
			dragStartThreshold: config && config.dragStartThreshold != null ? config.dragStartThreshold : 5,
			pointerDirectionChangeThreshold: config && config.pointerDirectionChangeThreshold != null ? config.pointerDirectionChangeThreshold : 5,
			zIndex: config === null || config === void 0 ? void 0 : config.zIndex
		});
		this._dragRef.data = this;
		this._dragDropRegistry.registerDirectiveNode(this.element.nativeElement, this);
		if (config) this._assignDefaults(config);
		if (dropContainer) {
			dropContainer.addItem(this);
			dropContainer._dropListRef.beforeStarted.pipe(takeUntil(this._destroyed)).subscribe(() => {
				this._dragRef.scale = this.scale;
			});
		}
		this._syncInputs(this._dragRef);
		this._handleEvents(this._dragRef);
	}
	getPlaceholderElement() {
		return this._dragRef.getPlaceholderElement();
	}
	getRootElement() {
		return this._dragRef.getRootElement();
	}
	reset() {
		this._dragRef.reset();
	}
	resetToBoundary() {
		this._dragRef.resetToBoundary();
	}
	getFreeDragPosition() {
		return this._dragRef.getFreeDragPosition();
	}
	setFreeDragPosition(value) {
		this._dragRef.setFreeDragPosition(value);
	}
	ngAfterViewInit() {
		afterNextRender(() => {
			this._updateRootElement();
			this._setupHandlesListener();
			this._dragRef.scale = this.scale;
			if (this.freeDragPosition) this._dragRef.setFreeDragPosition(this.freeDragPosition);
		}, { injector: this._injector });
	}
	ngOnChanges(changes) {
		const rootSelectorChange = changes["rootElementSelector"];
		const positionChange = changes["freeDragPosition"];
		if (rootSelectorChange && !rootSelectorChange.firstChange) this._updateRootElement();
		this._dragRef.scale = this.scale;
		if (positionChange && !positionChange.firstChange && this.freeDragPosition) this._dragRef.setFreeDragPosition(this.freeDragPosition);
	}
	ngOnDestroy() {
		if (this.dropContainer) this.dropContainer.removeItem(this);
		this._dragDropRegistry.removeDirectiveNode(this.element.nativeElement);
		this._ngZone.runOutsideAngular(() => {
			this._handles.complete();
			this._destroyed.next();
			this._destroyed.complete();
			this._dragRef.dispose();
		});
	}
	_addHandle(handle) {
		const handles = this._handles.getValue();
		handles.push(handle);
		this._handles.next(handles);
	}
	_removeHandle(handle) {
		const handles = this._handles.getValue();
		const index = handles.indexOf(handle);
		if (index > -1) {
			handles.splice(index, 1);
			this._handles.next(handles);
		}
	}
	_setPreviewTemplate(preview) {
		this._previewTemplate = preview;
	}
	_resetPreviewTemplate(preview) {
		if (preview === this._previewTemplate) this._previewTemplate = null;
	}
	_setPlaceholderTemplate(placeholder) {
		this._placeholderTemplate = placeholder;
	}
	_resetPlaceholderTemplate(placeholder) {
		if (placeholder === this._placeholderTemplate) this._placeholderTemplate = null;
	}
	_updateRootElement() {
		const element = this.element.nativeElement;
		let rootElement = element;
		if (this.rootElementSelector) {
			var _element$parentElemen;
			rootElement = element.closest !== void 0 ? element.closest(this.rootElementSelector) : (_element$parentElemen = element.parentElement) === null || _element$parentElemen === void 0 ? void 0 : _element$parentElemen.closest(this.rootElementSelector);
		}
		if (rootElement && (typeof ngDevMode === "undefined" || ngDevMode)) assertElementNode(rootElement, "cdkDrag");
		this._dragRef.withRootElement(rootElement || element);
	}
	_getBoundaryElement() {
		const boundary = this.boundaryElement;
		if (!boundary) return null;
		if (typeof boundary === "string") return this.element.nativeElement.closest(boundary);
		return coerceElement(boundary);
	}
	_syncInputs(ref) {
		ref.beforeStarted.subscribe(() => {
			if (!ref.isDragging()) {
				const dir = this._dir;
				const dragStartDelay = this.dragStartDelay;
				const placeholder = this._placeholderTemplate ? {
					template: this._placeholderTemplate.templateRef,
					context: this._placeholderTemplate.data,
					viewContainer: this._viewContainerRef
				} : null;
				const preview = this._previewTemplate ? {
					template: this._previewTemplate.templateRef,
					context: this._previewTemplate.data,
					matchSize: this._previewTemplate.matchSize,
					viewContainer: this._viewContainerRef
				} : null;
				ref.disabled = this.disabled;
				ref.lockAxis = this.lockAxis;
				ref.scale = this.scale;
				ref.dragStartDelay = typeof dragStartDelay === "object" && dragStartDelay ? dragStartDelay : coerceNumberProperty(dragStartDelay);
				ref.constrainPosition = this.constrainPosition;
				ref.previewClass = this.previewClass;
				ref.withBoundaryElement(this._getBoundaryElement()).withPlaceholderTemplate(placeholder).withPreviewTemplate(preview).withPreviewContainer(this.previewContainer || "global");
				if (dir) ref.withDirection(dir.value);
			}
		});
		ref.beforeStarted.pipe(take(1)).subscribe(() => {
			if (this._parentDrag) {
				ref.withParent(this._parentDrag._dragRef);
				return;
			}
			let parent = this.element.nativeElement.parentElement;
			while (parent) {
				const parentDrag = this._dragDropRegistry.getDragDirectiveForNode(parent);
				if (parentDrag) {
					ref.withParent(parentDrag._dragRef);
					break;
				}
				parent = parent.parentElement;
			}
		});
	}
	_handleEvents(ref) {
		ref.started.subscribe((startEvent) => {
			this.started.emit({
				source: this,
				event: startEvent.event
			});
			this._changeDetectorRef.markForCheck();
		});
		ref.released.subscribe((releaseEvent) => {
			this.released.emit({
				source: this,
				event: releaseEvent.event
			});
		});
		ref.ended.subscribe((endEvent) => {
			this.ended.emit({
				source: this,
				distance: endEvent.distance,
				dropPoint: endEvent.dropPoint,
				event: endEvent.event
			});
			this._changeDetectorRef.markForCheck();
		});
		ref.entered.subscribe((enterEvent) => {
			this.entered.emit({
				container: enterEvent.container.data,
				item: this,
				currentIndex: enterEvent.currentIndex
			});
		});
		ref.exited.subscribe((exitEvent) => {
			this.exited.emit({
				container: exitEvent.container.data,
				item: this
			});
		});
		ref.dropped.subscribe((dropEvent) => {
			this.dropped.emit({
				previousIndex: dropEvent.previousIndex,
				currentIndex: dropEvent.currentIndex,
				previousContainer: dropEvent.previousContainer.data,
				container: dropEvent.container.data,
				isPointerOverContainer: dropEvent.isPointerOverContainer,
				item: this,
				distance: dropEvent.distance,
				dropPoint: dropEvent.dropPoint,
				event: dropEvent.event
			});
		});
	}
	_assignDefaults(config) {
		const { lockAxis, dragStartDelay, constrainPosition, previewClass, boundaryElement, draggingDisabled, rootElementSelector, previewContainer } = config;
		this.disabled = draggingDisabled == null ? false : draggingDisabled;
		this.dragStartDelay = dragStartDelay || 0;
		this.lockAxis = lockAxis || null;
		if (constrainPosition) this.constrainPosition = constrainPosition;
		if (previewClass) this.previewClass = previewClass;
		if (boundaryElement) this.boundaryElement = boundaryElement;
		if (rootElementSelector) this.rootElementSelector = rootElementSelector;
		if (previewContainer) this.previewContainer = previewContainer;
	}
	_setupHandlesListener() {
		this._handles.pipe(tap((handles) => {
			const handleElements = handles.map((handle) => handle.element);
			if (this._selfHandle && this.rootElementSelector) handleElements.push(this.element);
			this._dragRef.withHandles(handleElements);
		}), switchMap((handles) => {
			return merge(...handles.map((item) => item._stateChanges.pipe(startWith(item))));
		}), takeUntil(this._destroyed)).subscribe((handleInstance) => {
			const dragRef = this._dragRef;
			const handle = handleInstance.element.nativeElement;
			handleInstance.disabled ? dragRef.disableHandle(handle) : dragRef.enableHandle(handle);
		});
	}
};
_CdkDrag = CdkDrag;
_defineProperty(CdkDrag, "ɵfac", function CdkDrag_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDrag)();
});
_defineProperty(CdkDrag, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDrag,
	selectors: [[
		"",
		"cdkDrag",
		""
	]],
	hostAttrs: [1, "cdk-drag"],
	hostVars: 4,
	hostBindings: function CdkDrag_HostBindings(rf, ctx) {
		if (rf & 2) ɵɵclassProp("cdk-drag-disabled", ctx.disabled)("cdk-drag-dragging", ctx._dragRef.isDragging());
	},
	inputs: {
		data: [
			0,
			"cdkDragData",
			"data"
		],
		lockAxis: [
			0,
			"cdkDragLockAxis",
			"lockAxis"
		],
		rootElementSelector: [
			0,
			"cdkDragRootElement",
			"rootElementSelector"
		],
		boundaryElement: [
			0,
			"cdkDragBoundary",
			"boundaryElement"
		],
		dragStartDelay: [
			0,
			"cdkDragStartDelay",
			"dragStartDelay"
		],
		freeDragPosition: [
			0,
			"cdkDragFreeDragPosition",
			"freeDragPosition"
		],
		disabled: [
			2,
			"cdkDragDisabled",
			"disabled",
			booleanAttribute
		],
		constrainPosition: [
			0,
			"cdkDragConstrainPosition",
			"constrainPosition"
		],
		previewClass: [
			0,
			"cdkDragPreviewClass",
			"previewClass"
		],
		previewContainer: [
			0,
			"cdkDragPreviewContainer",
			"previewContainer"
		],
		scale: [
			2,
			"cdkDragScale",
			"scale",
			numberAttribute
		]
	},
	outputs: {
		started: "cdkDragStarted",
		released: "cdkDragReleased",
		ended: "cdkDragEnded",
		entered: "cdkDragEntered",
		exited: "cdkDragExited",
		dropped: "cdkDragDropped",
		moved: "cdkDragMoved"
	},
	exportAs: ["cdkDrag"],
	features: [ɵɵProvidersFeature([{
		provide: CDK_DRAG_PARENT,
		useExisting: _CdkDrag
	}]), ɵɵNgOnChangesFeature]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDrag, [{
		type: Directive,
		args: [{
			selector: "[cdkDrag]",
			exportAs: "cdkDrag",
			host: {
				"class": "cdk-drag",
				"[class.cdk-drag-disabled]": "disabled",
				"[class.cdk-drag-dragging]": "_dragRef.isDragging()"
			},
			providers: [{
				provide: CDK_DRAG_PARENT,
				useExisting: CdkDrag
			}]
		}]
	}], () => [], {
		data: [{
			type: Input,
			args: ["cdkDragData"]
		}],
		lockAxis: [{
			type: Input,
			args: ["cdkDragLockAxis"]
		}],
		rootElementSelector: [{
			type: Input,
			args: ["cdkDragRootElement"]
		}],
		boundaryElement: [{
			type: Input,
			args: ["cdkDragBoundary"]
		}],
		dragStartDelay: [{
			type: Input,
			args: ["cdkDragStartDelay"]
		}],
		freeDragPosition: [{
			type: Input,
			args: ["cdkDragFreeDragPosition"]
		}],
		disabled: [{
			type: Input,
			args: [{
				alias: "cdkDragDisabled",
				transform: booleanAttribute
			}]
		}],
		constrainPosition: [{
			type: Input,
			args: ["cdkDragConstrainPosition"]
		}],
		previewClass: [{
			type: Input,
			args: ["cdkDragPreviewClass"]
		}],
		previewContainer: [{
			type: Input,
			args: ["cdkDragPreviewContainer"]
		}],
		scale: [{
			type: Input,
			args: [{
				alias: "cdkDragScale",
				transform: numberAttribute
			}]
		}],
		started: [{
			type: Output,
			args: ["cdkDragStarted"]
		}],
		released: [{
			type: Output,
			args: ["cdkDragReleased"]
		}],
		ended: [{
			type: Output,
			args: ["cdkDragEnded"]
		}],
		entered: [{
			type: Output,
			args: ["cdkDragEntered"]
		}],
		exited: [{
			type: Output,
			args: ["cdkDragExited"]
		}],
		dropped: [{
			type: Output,
			args: ["cdkDragDropped"]
		}],
		moved: [{
			type: Output,
			args: ["cdkDragMoved"]
		}]
	});
})();
var CDK_DROP_LIST_GROUP = new InjectionToken("CdkDropListGroup");
var CdkDropListGroup = class {
	constructor() {
		_defineProperty(this, "_items", /* @__PURE__ */ new Set());
		_defineProperty(this, "disabled", false);
	}
	ngOnDestroy() {
		this._items.clear();
	}
};
_CdkDropListGroup = CdkDropListGroup;
_defineProperty(CdkDropListGroup, "ɵfac", function CdkDropListGroup_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDropListGroup)();
});
_defineProperty(CdkDropListGroup, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDropListGroup,
	selectors: [[
		"",
		"cdkDropListGroup",
		""
	]],
	inputs: { disabled: [
		2,
		"cdkDropListGroupDisabled",
		"disabled",
		booleanAttribute
	] },
	exportAs: ["cdkDropListGroup"],
	features: [ɵɵProvidersFeature([{
		provide: CDK_DROP_LIST_GROUP,
		useExisting: _CdkDropListGroup
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDropListGroup, [{
		type: Directive,
		args: [{
			selector: "[cdkDropListGroup]",
			exportAs: "cdkDropListGroup",
			providers: [{
				provide: CDK_DROP_LIST_GROUP,
				useExisting: CdkDropListGroup
			}]
		}]
	}], null, { disabled: [{
		type: Input,
		args: [{
			alias: "cdkDropListGroupDisabled",
			transform: booleanAttribute
		}]
	}] });
})();
var CdkDropList = class CdkDropList {
	get disabled() {
		return this._disabled || !!this._group && this._group.disabled;
	}
	set disabled(value) {
		this._dropListRef.disabled = this._disabled = value;
	}
	constructor() {
		_defineProperty(this, "element", inject(ElementRef));
		_defineProperty(this, "_changeDetectorRef", inject(ChangeDetectorRef));
		_defineProperty(this, "_scrollDispatcher", inject(ScrollDispatcher));
		_defineProperty(this, "_dir", inject(Directionality, { optional: true }));
		_defineProperty(this, "_group", inject(CDK_DROP_LIST_GROUP, {
			optional: true,
			skipSelf: true
		}));
		_defineProperty(this, "_latestSortedRefs", void 0);
		_defineProperty(this, "_destroyed", new Subject());
		_defineProperty(this, "_scrollableParentsResolved", false);
		_defineProperty(this, "_dropListRef", void 0);
		_defineProperty(this, "connectedTo", []);
		_defineProperty(this, "data", void 0);
		_defineProperty(this, "orientation", "vertical");
		_defineProperty(this, "id", inject(_IdGenerator).getId("cdk-drop-list-"));
		_defineProperty(this, "lockAxis", null);
		_defineProperty(this, "_disabled", false);
		_defineProperty(this, "sortingDisabled", false);
		_defineProperty(this, "enterPredicate", () => true);
		_defineProperty(this, "sortPredicate", () => true);
		_defineProperty(this, "autoScrollDisabled", false);
		_defineProperty(this, "autoScrollStep", void 0);
		_defineProperty(this, "elementContainerSelector", null);
		_defineProperty(this, "hasAnchor", false);
		_defineProperty(this, "dropped", new EventEmitter());
		_defineProperty(this, "entered", new EventEmitter());
		_defineProperty(this, "exited", new EventEmitter());
		_defineProperty(this, "sorted", new EventEmitter());
		_defineProperty(this, "_unsortedItems", /* @__PURE__ */ new Set());
		const config = inject(CDK_DRAG_CONFIG, { optional: true });
		const injector = inject(Injector);
		if (typeof ngDevMode === "undefined" || ngDevMode) assertElementNode(this.element.nativeElement, "cdkDropList");
		this._dropListRef = createDropListRef(injector, this.element);
		this._dropListRef.data = this;
		if (config) this._assignDefaults(config);
		this._dropListRef.enterPredicate = (drag, drop) => {
			return this.enterPredicate(drag.data, drop.data);
		};
		this._dropListRef.sortPredicate = (index, drag, drop) => {
			return this.sortPredicate(index, drag.data, drop.data);
		};
		this._setupInputSyncSubscription(this._dropListRef);
		this._handleEvents(this._dropListRef);
		CdkDropList._dropLists.push(this);
		if (this._group) this._group._items.add(this);
	}
	addItem(item) {
		this._unsortedItems.add(item);
		item._dragRef._withDropContainer(this._dropListRef);
		if (this._dropListRef.isDragging()) this._syncItemsWithRef(this.getSortedItems().map((item) => item._dragRef));
	}
	removeItem(item) {
		this._unsortedItems.delete(item);
		if (this._latestSortedRefs) {
			const index = this._latestSortedRefs.indexOf(item._dragRef);
			if (index > -1) {
				this._latestSortedRefs.splice(index, 1);
				this._syncItemsWithRef(this._latestSortedRefs);
			}
		}
	}
	getSortedItems() {
		return Array.from(this._unsortedItems).sort((a, b) => {
			return a._dragRef.getVisibleElement().compareDocumentPosition(b._dragRef.getVisibleElement()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
		});
	}
	ngOnDestroy() {
		const index = CdkDropList._dropLists.indexOf(this);
		if (index > -1) CdkDropList._dropLists.splice(index, 1);
		if (this._group) this._group._items.delete(this);
		this._latestSortedRefs = void 0;
		this._unsortedItems.clear();
		this._dropListRef.dispose();
		this._destroyed.next();
		this._destroyed.complete();
	}
	_setupInputSyncSubscription(ref) {
		if (this._dir) this._dir.change.pipe(startWith(this._dir.value), takeUntil(this._destroyed)).subscribe((value) => ref.withDirection(value));
		ref.beforeStarted.subscribe(() => {
			const siblings = coerceArray(this.connectedTo).map((drop) => {
				if (typeof drop === "string") {
					const correspondingDropList = CdkDropList._dropLists.find((list) => list.id === drop);
					if (!correspondingDropList && (typeof ngDevMode === "undefined" || ngDevMode)) console.warn(`CdkDropList could not find connected drop list with id "${drop}"`);
					return correspondingDropList;
				}
				return drop;
			});
			if (this._group) this._group._items.forEach((drop) => {
				if (siblings.indexOf(drop) === -1) siblings.push(drop);
			});
			if (!this._scrollableParentsResolved) {
				const scrollableParents = this._scrollDispatcher.getAncestorScrollContainers(this.element).map((scrollable) => scrollable.getElementRef().nativeElement);
				this._dropListRef.withScrollableParents(scrollableParents);
				this._scrollableParentsResolved = true;
			}
			if (this.elementContainerSelector) {
				const container = this.element.nativeElement.querySelector(this.elementContainerSelector);
				if (!container && (typeof ngDevMode === "undefined" || ngDevMode)) throw new Error(`CdkDropList could not find an element container matching the selector "${this.elementContainerSelector}"`);
				ref.withElementContainer(container);
			}
			ref.disabled = this.disabled;
			ref.lockAxis = this.lockAxis;
			ref.sortingDisabled = this.sortingDisabled;
			ref.autoScrollDisabled = this.autoScrollDisabled;
			ref.autoScrollStep = coerceNumberProperty(this.autoScrollStep, 2);
			ref.hasAnchor = this.hasAnchor;
			ref.connectedTo(siblings.filter((drop) => drop && drop !== this).map((list) => list._dropListRef)).withOrientation(this.orientation);
		});
	}
	_handleEvents(ref) {
		ref.beforeStarted.subscribe(() => {
			this._syncItemsWithRef(this.getSortedItems().map((item) => item._dragRef));
			this._changeDetectorRef.markForCheck();
		});
		ref.entered.subscribe((event) => {
			this.entered.emit({
				container: this,
				item: event.item.data,
				currentIndex: event.currentIndex
			});
		});
		ref.exited.subscribe((event) => {
			this.exited.emit({
				container: this,
				item: event.item.data
			});
			this._changeDetectorRef.markForCheck();
		});
		ref.sorted.subscribe((event) => {
			this.sorted.emit({
				previousIndex: event.previousIndex,
				currentIndex: event.currentIndex,
				container: this,
				item: event.item.data
			});
		});
		ref.dropped.subscribe((dropEvent) => {
			this.dropped.emit({
				previousIndex: dropEvent.previousIndex,
				currentIndex: dropEvent.currentIndex,
				previousContainer: dropEvent.previousContainer.data,
				container: dropEvent.container.data,
				item: dropEvent.item.data,
				isPointerOverContainer: dropEvent.isPointerOverContainer,
				distance: dropEvent.distance,
				dropPoint: dropEvent.dropPoint,
				event: dropEvent.event
			});
			this._changeDetectorRef.markForCheck();
		});
		merge(ref.receivingStarted, ref.receivingStopped).subscribe(() => this._changeDetectorRef.markForCheck());
	}
	_assignDefaults(config) {
		const { lockAxis, draggingDisabled, sortingDisabled, listAutoScrollDisabled, listOrientation } = config;
		this.disabled = draggingDisabled == null ? false : draggingDisabled;
		this.sortingDisabled = sortingDisabled == null ? false : sortingDisabled;
		this.autoScrollDisabled = listAutoScrollDisabled == null ? false : listAutoScrollDisabled;
		this.orientation = listOrientation || "vertical";
		this.lockAxis = lockAxis || null;
	}
	_syncItemsWithRef(items) {
		this._latestSortedRefs = items;
		this._dropListRef.withItems(items);
	}
};
_CdkDropList = CdkDropList;
_defineProperty(CdkDropList, "_dropLists", []);
_defineProperty(CdkDropList, "ɵfac", function CdkDropList_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDropList)();
});
_defineProperty(CdkDropList, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDropList,
	selectors: [[
		"",
		"cdkDropList",
		""
	], ["cdk-drop-list"]],
	hostAttrs: [1, "cdk-drop-list"],
	hostVars: 7,
	hostBindings: function CdkDropList_HostBindings(rf, ctx) {
		if (rf & 2) {
			ɵɵattribute("id", ctx.id);
			ɵɵclassProp("cdk-drop-list-disabled", ctx.disabled)("cdk-drop-list-dragging", ctx._dropListRef.isDragging())("cdk-drop-list-receiving", ctx._dropListRef.isReceiving());
		}
	},
	inputs: {
		connectedTo: [
			0,
			"cdkDropListConnectedTo",
			"connectedTo"
		],
		data: [
			0,
			"cdkDropListData",
			"data"
		],
		orientation: [
			0,
			"cdkDropListOrientation",
			"orientation"
		],
		id: "id",
		lockAxis: [
			0,
			"cdkDropListLockAxis",
			"lockAxis"
		],
		disabled: [
			2,
			"cdkDropListDisabled",
			"disabled",
			booleanAttribute
		],
		sortingDisabled: [
			2,
			"cdkDropListSortingDisabled",
			"sortingDisabled",
			booleanAttribute
		],
		enterPredicate: [
			0,
			"cdkDropListEnterPredicate",
			"enterPredicate"
		],
		sortPredicate: [
			0,
			"cdkDropListSortPredicate",
			"sortPredicate"
		],
		autoScrollDisabled: [
			2,
			"cdkDropListAutoScrollDisabled",
			"autoScrollDisabled",
			booleanAttribute
		],
		autoScrollStep: [
			0,
			"cdkDropListAutoScrollStep",
			"autoScrollStep"
		],
		elementContainerSelector: [
			0,
			"cdkDropListElementContainer",
			"elementContainerSelector"
		],
		hasAnchor: [
			2,
			"cdkDropListHasAnchor",
			"hasAnchor",
			booleanAttribute
		]
	},
	outputs: {
		dropped: "cdkDropListDropped",
		entered: "cdkDropListEntered",
		exited: "cdkDropListExited",
		sorted: "cdkDropListSorted"
	},
	exportAs: ["cdkDropList"],
	features: [ɵɵProvidersFeature([{
		provide: CDK_DROP_LIST_GROUP,
		useValue: void 0
	}, {
		provide: CDK_DROP_LIST,
		useExisting: _CdkDropList
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDropList, [{
		type: Directive,
		args: [{
			selector: "[cdkDropList], cdk-drop-list",
			exportAs: "cdkDropList",
			providers: [{
				provide: CDK_DROP_LIST_GROUP,
				useValue: void 0
			}, {
				provide: CDK_DROP_LIST,
				useExisting: CdkDropList
			}],
			host: {
				"class": "cdk-drop-list",
				"[attr.id]": "id",
				"[class.cdk-drop-list-disabled]": "disabled",
				"[class.cdk-drop-list-dragging]": "_dropListRef.isDragging()",
				"[class.cdk-drop-list-receiving]": "_dropListRef.isReceiving()"
			}
		}]
	}], () => [], {
		connectedTo: [{
			type: Input,
			args: ["cdkDropListConnectedTo"]
		}],
		data: [{
			type: Input,
			args: ["cdkDropListData"]
		}],
		orientation: [{
			type: Input,
			args: ["cdkDropListOrientation"]
		}],
		id: [{ type: Input }],
		lockAxis: [{
			type: Input,
			args: ["cdkDropListLockAxis"]
		}],
		disabled: [{
			type: Input,
			args: [{
				alias: "cdkDropListDisabled",
				transform: booleanAttribute
			}]
		}],
		sortingDisabled: [{
			type: Input,
			args: [{
				alias: "cdkDropListSortingDisabled",
				transform: booleanAttribute
			}]
		}],
		enterPredicate: [{
			type: Input,
			args: ["cdkDropListEnterPredicate"]
		}],
		sortPredicate: [{
			type: Input,
			args: ["cdkDropListSortPredicate"]
		}],
		autoScrollDisabled: [{
			type: Input,
			args: [{
				alias: "cdkDropListAutoScrollDisabled",
				transform: booleanAttribute
			}]
		}],
		autoScrollStep: [{
			type: Input,
			args: ["cdkDropListAutoScrollStep"]
		}],
		elementContainerSelector: [{
			type: Input,
			args: ["cdkDropListElementContainer"]
		}],
		hasAnchor: [{
			type: Input,
			args: [{
				alias: "cdkDropListHasAnchor",
				transform: booleanAttribute
			}]
		}],
		dropped: [{
			type: Output,
			args: ["cdkDropListDropped"]
		}],
		entered: [{
			type: Output,
			args: ["cdkDropListEntered"]
		}],
		exited: [{
			type: Output,
			args: ["cdkDropListExited"]
		}],
		sorted: [{
			type: Output,
			args: ["cdkDropListSorted"]
		}]
	});
})();
var CDK_DRAG_PREVIEW = new InjectionToken("CdkDragPreview");
var CdkDragPreview = class {
	constructor() {
		var _this$_drag;
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "_drag", inject(CDK_DRAG_PARENT, { optional: true }));
		_defineProperty(this, "data", void 0);
		_defineProperty(this, "matchSize", false);
		(_this$_drag = this._drag) === null || _this$_drag === void 0 || _this$_drag._setPreviewTemplate(this);
	}
	ngOnDestroy() {
		var _this$_drag2;
		(_this$_drag2 = this._drag) === null || _this$_drag2 === void 0 || _this$_drag2._resetPreviewTemplate(this);
	}
};
_CdkDragPreview = CdkDragPreview;
_defineProperty(CdkDragPreview, "ɵfac", function CdkDragPreview_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDragPreview)();
});
_defineProperty(CdkDragPreview, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDragPreview,
	selectors: [[
		"ng-template",
		"cdkDragPreview",
		""
	]],
	inputs: {
		data: "data",
		matchSize: [
			2,
			"matchSize",
			"matchSize",
			booleanAttribute
		]
	},
	features: [ɵɵProvidersFeature([{
		provide: CDK_DRAG_PREVIEW,
		useExisting: _CdkDragPreview
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDragPreview, [{
		type: Directive,
		args: [{
			selector: "ng-template[cdkDragPreview]",
			providers: [{
				provide: CDK_DRAG_PREVIEW,
				useExisting: CdkDragPreview
			}]
		}]
	}], () => [], {
		data: [{ type: Input }],
		matchSize: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}]
	});
})();
var CDK_DRAG_PLACEHOLDER = new InjectionToken("CdkDragPlaceholder");
var CdkDragPlaceholder = class {
	constructor() {
		var _this$_drag3;
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "_drag", inject(CDK_DRAG_PARENT, { optional: true }));
		_defineProperty(this, "data", void 0);
		(_this$_drag3 = this._drag) === null || _this$_drag3 === void 0 || _this$_drag3._setPlaceholderTemplate(this);
	}
	ngOnDestroy() {
		var _this$_drag4;
		(_this$_drag4 = this._drag) === null || _this$_drag4 === void 0 || _this$_drag4._resetPlaceholderTemplate(this);
	}
};
_CdkDragPlaceholder = CdkDragPlaceholder;
_defineProperty(CdkDragPlaceholder, "ɵfac", function CdkDragPlaceholder_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _CdkDragPlaceholder)();
});
_defineProperty(CdkDragPlaceholder, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _CdkDragPlaceholder,
	selectors: [[
		"ng-template",
		"cdkDragPlaceholder",
		""
	]],
	inputs: { data: "data" },
	features: [ɵɵProvidersFeature([{
		provide: CDK_DRAG_PLACEHOLDER,
		useExisting: _CdkDragPlaceholder
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(CdkDragPlaceholder, [{
		type: Directive,
		args: [{
			selector: "ng-template[cdkDragPlaceholder]",
			providers: [{
				provide: CDK_DRAG_PLACEHOLDER,
				useExisting: CdkDragPlaceholder
			}]
		}]
	}], () => [], { data: [{ type: Input }] });
})();
var DRAG_DROP_DIRECTIVES = [
	CdkDropList,
	CdkDropListGroup,
	CdkDrag,
	CdkDragHandle,
	CdkDragPreview,
	CdkDragPlaceholder
];
var DragDropModule = class {};
_DragDropModule = DragDropModule;
_defineProperty(DragDropModule, "ɵfac", function DragDropModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _DragDropModule)();
});
_defineProperty(DragDropModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _DragDropModule,
	imports: [
		CdkDropList,
		CdkDropListGroup,
		CdkDrag,
		CdkDragHandle,
		CdkDragPreview,
		CdkDragPlaceholder
	],
	exports: [
		CdkScrollableModule,
		CdkDropList,
		CdkDropListGroup,
		CdkDrag,
		CdkDragHandle,
		CdkDragPreview,
		CdkDragPlaceholder
	]
}));
_defineProperty(DragDropModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({
	providers: [DragDrop],
	imports: [CdkScrollableModule]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DragDropModule, [{
		type: NgModule,
		args: [{
			imports: DRAG_DROP_DIRECTIVES,
			exports: [CdkScrollableModule, ...DRAG_DROP_DIRECTIVES],
			providers: [DragDrop]
		}]
	}], null, null);
})();
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-modal.mjs
var _excluded = ["nzVisible"];
var _NzModalCloseComponent;
var _BaseModalContainerComponent;
var _NzModalConfirmContainerComponent;
var _NzModalFooterComponent;
var _NzModalTitleComponent;
var _NzModalContainerComponent;
var _NzModalService;
var _NzModalContentDirective;
var _NzModalFooterDirective;
var _NzModalTitleDirective;
var _NzModalComponent;
var _NzModalModule;
var noopFun = () => void 0;
var ModalOptions = class {
	constructor() {
		_defineProperty(this, "nzCentered", false);
		_defineProperty(this, "nzClosable", true);
		_defineProperty(this, "nzOkLoading", false);
		_defineProperty(this, "nzOkDisabled", false);
		_defineProperty(this, "nzCancelDisabled", false);
		_defineProperty(this, "nzCancelLoading", false);
		_defineProperty(this, "nzDraggable", false);
		_defineProperty(this, "nzNoAnimation", false);
		_defineProperty(this, "nzAutofocus", "auto");
		_defineProperty(this, "nzMask", void 0);
		_defineProperty(this, "nzMaskClosable", void 0);
		_defineProperty(this, "nzKeyboard", true);
		_defineProperty(this, "nzZIndex", 1e3);
		_defineProperty(this, "nzWidth", 520);
		_defineProperty(this, "nzCloseIcon", "close");
		_defineProperty(this, "nzOkType", "primary");
		_defineProperty(this, "nzOkDanger", false);
		_defineProperty(this, "nzModalType", "default");
		_defineProperty(this, "nzOnCancel", noopFun);
		_defineProperty(this, "nzOnOk", noopFun);
		_defineProperty(this, "nzData", void 0);
		_defineProperty(this, "nzMaskStyle", void 0);
		_defineProperty(this, "nzBodyStyle", void 0);
		_defineProperty(this, "nzWrapClassName", void 0);
		_defineProperty(this, "nzClassName", void 0);
		_defineProperty(this, "nzStyle", void 0);
		_defineProperty(this, "nzTitle", void 0);
		_defineProperty(this, "nzFooter", void 0);
		_defineProperty(this, "nzCancelText", void 0);
		_defineProperty(this, "nzOkText", void 0);
		_defineProperty(this, "nzContent", void 0);
		_defineProperty(this, "nzCloseOnNavigation", void 0);
		_defineProperty(this, "nzViewContainerRef", void 0);
		_defineProperty(this, "nzAfterOpen", void 0);
		_defineProperty(this, "nzAfterClose", void 0);
		_defineProperty(this, "nzIconType", "question-circle");
		_defineProperty(this, "nzDirection", void 0);
	}
};
var ZOOM_CLASS_NAME_MAP = {
	enter: "ant-zoom-enter",
	enterActive: "ant-zoom-enter-active",
	leave: "ant-zoom-leave",
	leaveActive: "ant-zoom-leave-active"
};
var FADE_CLASS_NAME_MAP = {
	enter: "ant-fade-enter",
	enterActive: "ant-fade-enter-active",
	leave: "ant-fade-leave",
	leaveActive: "ant-fade-leave-active"
};
var MODAL_MASK_CLASS_NAME = "ant-modal-mask";
var NZ_CONFIG_MODULE_NAME = "modal";
var NZ_MODAL_DATA = new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-modal-data" : "");
var NzModalCloseComponent = (_NzModalCloseComponent = class NzModalCloseComponent {
	constructor() {
		_defineProperty(this, "config", inject(ModalOptions));
	}
}, _defineProperty(_NzModalCloseComponent, "ɵfac", function NzModalCloseComponent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalCloseComponent)();
}), _defineProperty(_NzModalCloseComponent, "ɵcmp", (function() {
	function NzModalCloseComponent_ng_container_1_Template(rf, ctx) {
		if (rf & 1) {
			ɵɵelementContainerStart(0);
			ɵɵelement(1, "nz-icon", 2);
			ɵɵelementContainerEnd();
		}
		if (rf & 2) {
			const closeIcon_r1 = ctx.$implicit;
			ɵɵadvance();
			ɵɵproperty("nzType", closeIcon_r1);
		}
	}
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _NzModalCloseComponent,
		selectors: [[
			"button",
			"nz-modal-close",
			""
		]],
		hostAttrs: [
			"aria-label",
			"Close",
			1,
			"ant-modal-close"
		],
		exportAs: ["nzModalCloseBuiltin"],
		decls: 2,
		vars: 1,
		consts: [
			[1, "ant-modal-close-x"],
			[4, "nzStringTemplateOutlet"],
			[
				1,
				"ant-modal-close-icon",
				3,
				"nzType"
			]
		],
		template: function NzModalCloseComponent_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "span", 0);
				ɵɵtemplate(1, NzModalCloseComponent_ng_container_1_Template, 2, 1, "ng-container", 1);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx.config.nzCloseIcon);
			}
		},
		dependencies: [
			NzIconModule,
			NzIconDirective,
			NzOutletModule,
			NzStringTemplateOutletDirective
		],
		encapsulation: 2
	});
})()), _NzModalCloseComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalCloseComponent, [{
		type: Component,
		args: [{
			selector: "button[nz-modal-close]",
			exportAs: "nzModalCloseBuiltin",
			template: `
    <span class="ant-modal-close-x">
      <ng-container *nzStringTemplateOutlet="config.nzCloseIcon; let closeIcon">
        <nz-icon [nzType]="closeIcon" class="ant-modal-close-icon" />
      </ng-container>
    </span>
  `,
			host: {
				class: "ant-modal-close",
				"aria-label": "Close"
			},
			imports: [NzIconModule, NzOutletModule]
		}]
	}], null, null);
})();
function applyConfigDefaults(config, defaultOptions) {
	return _objectSpread2(_objectSpread2({}, defaultOptions), config);
}
function getValueWithConfig(userValue, configValue, defaultValue) {
	return typeof userValue === "undefined" ? typeof configValue === "undefined" ? defaultValue : configValue : userValue;
}
function getConfigFromComponent(component) {
	const { nzCentered, nzMask, nzMaskClosable, nzClosable, nzOkLoading, nzOkDisabled, nzCancelDisabled, nzCancelLoading, nzKeyboard, nzNoAnimation, nzDraggable, nzContent, nzFooter, nzZIndex, nzWidth, nzWrapClassName, nzClassName, nzStyle, nzTitle, nzCloseIcon, nzMaskStyle, nzBodyStyle, nzOkText, nzCancelText, nzOkType, nzOkDanger, nzIconType, nzModalType, nzOnOk, nzOnCancel, nzAfterOpen, nzAfterClose, nzCloseOnNavigation, nzAutofocus } = component;
	return {
		nzCentered,
		nzMask,
		nzMaskClosable,
		nzDraggable,
		nzClosable,
		nzOkLoading,
		nzOkDisabled,
		nzCancelDisabled,
		nzCancelLoading,
		nzKeyboard,
		nzNoAnimation,
		nzContent,
		nzFooter,
		nzZIndex,
		nzWidth,
		nzWrapClassName,
		nzClassName,
		nzStyle,
		nzTitle,
		nzCloseIcon,
		nzMaskStyle,
		nzBodyStyle,
		nzOkText,
		nzCancelText,
		nzOkType,
		nzOkDanger,
		nzIconType,
		nzModalType,
		nzOnOk,
		nzOnCancel,
		nzAfterOpen,
		nzAfterClose,
		nzCloseOnNavigation,
		nzAutofocus
	};
}
function throwNzModalContentAlreadyAttachedError() {
	throw Error("Attempting to attach modal content after content is already attached");
}
var BaseModalContainerComponent = (_BaseModalContainerComponent = class BaseModalContainerComponent extends BasePortalOutlet {
	get showMask() {
		const defaultConfig = this.nzConfigService.getConfigForComponent("modal") || {};
		return !!getValueWithConfig(this.config.nzMask, defaultConfig.nzMask, true);
	}
	get maskClosable() {
		const defaultConfig = this.nzConfigService.getConfigForComponent("modal") || {};
		return !!getValueWithConfig(this.config.nzMaskClosable, defaultConfig.nzMaskClosable, true);
	}
	constructor() {
		super();
		_defineProperty(this, "document", inject(DOCUMENT));
		_defineProperty(this, "cdr", inject(ChangeDetectorRef));
		_defineProperty(this, "config", inject(ModalOptions));
		_defineProperty(this, "ngZone", inject(NgZone));
		_defineProperty(this, "host", inject(ElementRef));
		_defineProperty(this, "focusTrapFactory", inject(FocusTrapFactory));
		_defineProperty(this, "renderer", inject(Renderer2));
		_defineProperty(this, "overlayRef", inject(OverlayRef));
		_defineProperty(this, "nzConfigService", inject(NzConfigService));
		_defineProperty(this, "animationType", inject(ANIMATION_MODULE_TYPE, { optional: true }));
		_defineProperty(this, "destroyRef", inject(DestroyRef));
		_defineProperty(this, "portalOutlet", void 0);
		_defineProperty(this, "modalElementRef", void 0);
		_defineProperty(this, "animationStateChanged", new EventEmitter());
		_defineProperty(this, "containerClick", new EventEmitter());
		_defineProperty(this, "cancelTriggered", new EventEmitter());
		_defineProperty(this, "okTriggered", new EventEmitter());
		_defineProperty(this, "modalRef", void 0);
		_defineProperty(this, "isStringContent", false);
		_defineProperty(this, "dir", "ltr");
		_defineProperty(this, "elementFocusedBeforeModalWasOpened", null);
		_defineProperty(this, "focusTrap", void 0);
		_defineProperty(this, "mouseDown", false);
		_defineProperty(this, "oldMaskStyle", null);
		this.dir = this.overlayRef.getDirection();
		this.isStringContent = typeof this.config.nzContent === "string";
		onConfigChangeEventForComponent(NZ_CONFIG_MODULE_NAME, () => this.updateMaskClassname());
		this.destroyRef.onDestroy(() => {
			this.setMaskExitAnimationClass(this.overlayRef.backdropElement, true);
		});
	}
	onContainerClick(e) {
		if (e.target === e.currentTarget && !this.mouseDown && this.showMask && this.maskClosable) this.containerClick.emit();
	}
	onCloseClick() {
		this.cancelTriggered.emit();
	}
	onOkClick() {
		this.okTriggered.emit();
	}
	markForCheck() {
		this.cdr.markForCheck();
	}
	attachComponentPortal(portal) {
		if (this.portalOutlet.hasAttached()) throwNzModalContentAlreadyAttachedError();
		this.savePreviouslyFocusedElement();
		this.setZIndexForBackdrop();
		const result = this.portalOutlet.attachComponentPortal(portal);
		this._startEnterAnimation();
		return result;
	}
	attachTemplatePortal(portal) {
		if (this.portalOutlet.hasAttached()) throwNzModalContentAlreadyAttachedError();
		this.savePreviouslyFocusedElement();
		this.setZIndexForBackdrop();
		const result = this.portalOutlet.attachTemplatePortal(portal);
		this._startEnterAnimation();
		return result;
	}
	attachStringContent() {
		this.savePreviouslyFocusedElement();
		this.setZIndexForBackdrop();
		this._startEnterAnimation();
	}
	getNativeElement() {
		return this.host.nativeElement;
	}
	animationDisabled() {
		return this.config.nzNoAnimation || this.animationType === "NoopAnimations";
	}
	setModalTransformOrigin() {
		const modalElement = this.modalElementRef.nativeElement;
		if (this.elementFocusedBeforeModalWasOpened) {
			const previouslyDOMRect = this.elementFocusedBeforeModalWasOpened.getBoundingClientRect();
			const lastPosition = getElementOffset(this.elementFocusedBeforeModalWasOpened);
			const x = lastPosition.left + previouslyDOMRect.width / 2;
			const y = lastPosition.top + previouslyDOMRect.height / 2;
			const transformOrigin = `${x - modalElement.offsetLeft}px ${y - modalElement.offsetTop}px 0px`;
			this.renderer.setStyle(modalElement, "transform-origin", transformOrigin);
		}
	}
	savePreviouslyFocusedElement() {
		if (!this.focusTrap) this.focusTrap = this.focusTrapFactory.create(this.host.nativeElement);
		if (this.document) {
			this.elementFocusedBeforeModalWasOpened = this.document.activeElement;
			if (this.host.nativeElement.focus) this.ngZone.runOutsideAngular(() => requestAnimationFrame$1(() => this.host.nativeElement.focus()));
		}
	}
	trapFocus() {
		const element = this.host.nativeElement;
		if (this.config.nzAutofocus) this.focusTrap.focusInitialElementWhenReady();
		else {
			const activeElement = this.document.activeElement;
			if (activeElement !== element && !element.contains(activeElement)) element.focus();
		}
	}
	restoreFocus() {
		var _this$elementFocusedB, _this$focusTrap;
		(_this$elementFocusedB = this.elementFocusedBeforeModalWasOpened) === null || _this$elementFocusedB === void 0 || _this$elementFocusedB.focus();
		(_this$focusTrap = this.focusTrap) === null || _this$focusTrap === void 0 || _this$focusTrap.destroy();
	}
	isAnimating(element, animationName) {
		var _element$getAnimation;
		return !!((_element$getAnimation = element.getAnimations) === null || _element$getAnimation === void 0 ? void 0 : _element$getAnimation.call(element).some((animation) => animation.animationName === animationName));
	}
	setEnterInitialClass() {
		if (this.animationDisabled()) return;
		const modalElement = this.modalElementRef.nativeElement;
		const backdropElement = this.overlayRef.backdropElement;
		modalElement.classList.add(ZOOM_CLASS_NAME_MAP.enter);
		if (backdropElement) backdropElement.classList.add(FADE_CLASS_NAME_MAP.enter);
	}
	setEnterActiveClass() {
		if (this.animationDisabled()) return;
		this.setModalTransformOrigin();
		const modalElement = this.modalElementRef.nativeElement;
		const backdropElement = this.overlayRef.backdropElement;
		modalElement.classList.add(ZOOM_CLASS_NAME_MAP.enterActive);
		if (backdropElement) backdropElement.classList.add(FADE_CLASS_NAME_MAP.enterActive);
	}
	setExitAnimationClass(backdropElement) {
		const modalElement = this.modalElementRef.nativeElement;
		modalElement.classList.add(ZOOM_CLASS_NAME_MAP.leave);
		modalElement.classList.add(ZOOM_CLASS_NAME_MAP.leaveActive);
		this.setMaskExitAnimationClass(backdropElement);
	}
	setMaskExitAnimationClass(backdropElement, force = false) {
		if (backdropElement) {
			if (this.animationDisabled() || force) {
				backdropElement.classList.remove(MODAL_MASK_CLASS_NAME);
				return;
			}
			backdropElement.classList.add(FADE_CLASS_NAME_MAP.leave);
			backdropElement.classList.add(FADE_CLASS_NAME_MAP.leaveActive);
		}
	}
	cleanAnimationClass() {
		if (this.animationDisabled()) return;
		const backdropElement = this.overlayRef.backdropElement;
		const modalElement = this.modalElementRef.nativeElement;
		if (backdropElement) {
			backdropElement.classList.remove(FADE_CLASS_NAME_MAP.enter);
			backdropElement.classList.remove(FADE_CLASS_NAME_MAP.enterActive);
		}
		modalElement.classList.remove(ZOOM_CLASS_NAME_MAP.enter);
		modalElement.classList.remove(ZOOM_CLASS_NAME_MAP.enterActive);
		modalElement.classList.remove(ZOOM_CLASS_NAME_MAP.leave);
		modalElement.classList.remove(ZOOM_CLASS_NAME_MAP.leaveActive);
	}
	setZIndexForBackdrop() {
		const backdropElement = this.overlayRef.backdropElement;
		if (backdropElement) {
			if (isNotNil(this.config.nzZIndex)) this.renderer.setStyle(backdropElement, "z-index", this.config.nzZIndex);
		}
	}
	bindBackdropStyle() {
		const backdropElement = this.overlayRef.backdropElement;
		if (backdropElement) {
			if (this.oldMaskStyle) {
				const styles = this.oldMaskStyle;
				Object.keys(styles).forEach((key) => {
					this.renderer.removeStyle(backdropElement, key);
				});
				this.oldMaskStyle = null;
			}
			this.setZIndexForBackdrop();
			if (typeof this.config.nzMaskStyle === "object" && Object.keys(this.config.nzMaskStyle).length) {
				const styles = _objectSpread2({}, this.config.nzMaskStyle);
				Object.keys(styles).forEach((key) => {
					this.renderer.setStyle(backdropElement, key, styles[key]);
				});
				this.oldMaskStyle = styles;
			}
		}
	}
	updateMaskClassname() {
		const backdropElement = this.overlayRef.backdropElement;
		if (backdropElement) {
			if (this.showMask) backdropElement.classList.add(MODAL_MASK_CLASS_NAME);
			else backdropElement.classList.remove(MODAL_MASK_CLASS_NAME);
		}
	}
	_startEnterAnimation() {
		this.bindBackdropStyle();
		this.animationStateChanged.emit("enter-start");
		if (this.animationDisabled()) {
			this.trapFocus();
			this.animationStateChanged.emit("enter-active");
		} else {
			this.setEnterInitialClass();
			const element = this.modalElementRef.nativeElement;
			const finish = () => {
				element.removeEventListener("animationend", onAnimationEnd);
				this.trapFocus();
				this.cleanAnimationClass();
				this.animationStateChanged.emit("enter-active");
			};
			const onAnimationEnd = (event) => {
				if (event.target === element && event.animationName === "antZoomIn" && !element.classList.contains(ZOOM_CLASS_NAME_MAP.leave)) finish();
			};
			element.addEventListener("animationend", onAnimationEnd);
			requestAnimationFrame$1(() => {
				if (!element.isConnected || element.classList.contains(ZOOM_CLASS_NAME_MAP.leave)) return;
				this.setEnterActiveClass();
				if (!this.isAnimating(element, "antZoomIn")) finish();
			});
		}
	}
	_startLeaveAnimation(backdropElement) {
		this.animationStateChanged.emit("leave-start");
		if (this.animationDisabled()) {
			this.restoreFocus();
			this.animationStateChanged.emit("leave-active");
		} else {
			this.setExitAnimationClass(backdropElement);
			const element = this.modalElementRef.nativeElement;
			let pendingAnimations = backdropElement ? 2 : 1;
			const finish = () => {
				if (--pendingAnimations > 0) return;
				this.restoreFocus();
				this.cleanAnimationClass();
				this.animationStateChanged.emit("leave-active");
			};
			const onModalAnimationEnd = (event) => {
				if (event.target !== element || event.animationName !== "antZoomOut") return;
				element.removeEventListener("animationend", onModalAnimationEnd);
				finish();
			};
			if (this.isAnimating(element, "antZoomOut")) element.addEventListener("animationend", onModalAnimationEnd);
			else finish();
			if (backdropElement) {
				const backdropParent = backdropElement.parentNode;
				const observer = new MutationObserver(() => {
					if (!backdropElement.isConnected) finishBackdrop();
				});
				const finishBackdrop = () => {
					backdropElement.removeEventListener("animationend", onBackdropAnimationEnd);
					observer.disconnect();
					finish();
				};
				const onBackdropAnimationEnd = (event) => {
					if (event.target !== backdropElement || event.animationName !== "antFadeOut") return;
					finishBackdrop();
				};
				backdropElement.addEventListener("animationend", onBackdropAnimationEnd);
				if (backdropParent) observer.observe(backdropParent, { childList: true });
			}
		}
	}
	setupMouseListeners(modalContainer) {
		fromEventOutsideAngular(this.host.nativeElement, "mouseup").pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
			if (this.mouseDown) setTimeout(() => {
				this.mouseDown = false;
			});
		});
		fromEventOutsideAngular(modalContainer.nativeElement, "mousedown").pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
			this.mouseDown = true;
		});
	}
}, _defineProperty(_BaseModalContainerComponent, "ɵfac", function BaseModalContainerComponent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _BaseModalContainerComponent)();
}), _defineProperty(_BaseModalContainerComponent, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _BaseModalContainerComponent,
	features: [ɵɵInheritDefinitionFeature]
})), _BaseModalContainerComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BaseModalContainerComponent, [{ type: Directive }], () => [], null);
})();
var NzModalConfirmContainerComponent = (_NzModalConfirmContainerComponent = class NzModalConfirmContainerComponent extends BaseModalContainerComponent {
	constructor(..._args) {
		super(..._args);
		_defineProperty(this, "cancelTriggered", new EventEmitter());
		_defineProperty(this, "okTriggered", new EventEmitter());
	}
	set _portalOutlet(portalOutlet) {
		this.portalOutlet = portalOutlet;
	}
	set _modalElementRef(elementRef) {
		this.modalElementRef = elementRef;
	}
	ngOnInit() {
		this.setupMouseListeners(this.modalElementRef);
	}
	onCancel() {
		this.cancelTriggered.emit();
	}
	onOk() {
		this.okTriggered.emit();
	}
}, _defineProperty(_NzModalConfirmContainerComponent, "ɵfac", /*@__PURE__*/ (() => {
	let ɵNzModalConfirmContainerComponent_BaseFactory = void 0;
	return function NzModalConfirmContainerComponent_Factory(__ngFactoryType__) {
		return (ɵNzModalConfirmContainerComponent_BaseFactory || (ɵNzModalConfirmContainerComponent_BaseFactory = ɵɵgetInheritedFactory(_NzModalConfirmContainerComponent)))(__ngFactoryType__ || _NzModalConfirmContainerComponent);
	};
})()), _defineProperty(_NzModalConfirmContainerComponent, "ɵcmp", (function() {
	const _c0 = ["modalElement"];
	function NzModalConfirmContainerComponent_Conditional_4_Template(rf, ctx) {
		if (rf & 1) {
			const _r1 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 16);
			ɵɵlistener("click", function NzModalConfirmContainerComponent_Conditional_4_Template_button_click_0_listener() {
				ɵɵrestoreView(_r1);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onCloseClick());
			});
			ɵɵelementEnd();
		}
	}
	function NzModalConfirmContainerComponent_ng_container_10_Template(rf, ctx) {
		if (rf & 1) {
			ɵɵelementContainerStart(0);
			ɵɵelement(1, "span", 12);
			ɵɵelementContainerEnd();
		}
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵadvance();
			ɵɵproperty("innerHTML", ctx_r1.config.nzTitle, ɵɵsanitizeHtml);
		}
	}
	function NzModalConfirmContainerComponent_ng_template_12_Template(rf, ctx) {}
	function NzModalConfirmContainerComponent_Conditional_13_Template(rf, ctx) {
		if (rf & 1) ɵɵelement(0, "div", 12);
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵproperty("innerHTML", ctx_r1.config.nzContent, ɵɵsanitizeHtml);
		}
	}
	function NzModalConfirmContainerComponent_Conditional_15_Template(rf, ctx) {
		if (rf & 1) {
			const _r3 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 17);
			ɵɵlistener("click", function NzModalConfirmContainerComponent_Conditional_15_Template_button_click_0_listener() {
				ɵɵrestoreView(_r3);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onCancel());
			});
			ɵɵtext(1);
			ɵɵpipe(2, "nzI18n");
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵproperty("nzLoading", ctx_r1.config.nzCancelLoading)("disabled", ctx_r1.config.nzCancelDisabled);
			ɵɵattribute("cdkFocusInitial", ctx_r1.config.nzAutofocus === "cancel" || null);
			ɵɵadvance();
			ɵɵtextInterpolate1(" ", ctx_r1.config.nzCancelText || ɵɵpipeBind1(2, 4, "Modal.cancelText"), " ");
		}
	}
	function NzModalConfirmContainerComponent_Conditional_16_Template(rf, ctx) {
		if (rf & 1) {
			const _r4 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 18);
			ɵɵlistener("click", function NzModalConfirmContainerComponent_Conditional_16_Template_button_click_0_listener() {
				ɵɵrestoreView(_r4);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onOk());
			});
			ɵɵtext(1);
			ɵɵpipe(2, "nzI18n");
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵproperty("nzType", ctx_r1.config.nzOkType)("nzLoading", ctx_r1.config.nzOkLoading)("disabled", ctx_r1.config.nzOkDisabled)("nzDanger", ctx_r1.config.nzOkDanger);
			ɵɵattribute("cdkFocusInitial", ctx_r1.config.nzAutofocus === "ok" || null);
			ɵɵadvance();
			ɵɵtextInterpolate1(" ", ctx_r1.config.nzOkText || ɵɵpipeBind1(2, 6, "Modal.okText"), " ");
		}
	}
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _NzModalConfirmContainerComponent,
		selectors: [["nz-modal-confirm-container"]],
		viewQuery: function NzModalConfirmContainerComponent_Query(rf, ctx) {
			if (rf & 1) ɵɵviewQuery(CdkPortalOutlet, 7)(_c0, 7);
			if (rf & 2) {
				let _t = void 0;
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx._portalOutlet = _t.first);
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx._modalElementRef = _t.first);
			}
		},
		hostAttrs: [
			"tabindex",
			"-1",
			"role",
			"dialog"
		],
		hostVars: 8,
		hostBindings: function NzModalConfirmContainerComponent_HostBindings(rf, ctx) {
			if (rf & 1) ɵɵlistener("click", function NzModalConfirmContainerComponent_click_HostBindingHandler($event) {
				return ctx.onContainerClick($event);
			});
			if (rf & 2) {
				ɵɵclassMap(ctx.config.nzWrapClassName ? "ant-modal-wrap " + ctx.config.nzWrapClassName : "ant-modal-wrap");
				ɵɵstyleProp("z-index", ctx.config.nzZIndex);
				ɵɵclassProp("ant-modal-wrap-rtl", ctx.dir === "rtl")("ant-modal-centered", ctx.config.nzCentered);
			}
		},
		outputs: {
			cancelTriggered: "cancelTriggered",
			okTriggered: "okTriggered"
		},
		exportAs: ["nzModalConfirmContainer"],
		features: [ɵɵHostDirectivesFeature([CdkScrollable]), ɵɵInheritDefinitionFeature],
		decls: 17,
		vars: 16,
		consts: [
			["modalElement", ""],
			[
				"role",
				"document",
				1,
				"ant-modal"
			],
			[1, "ant-modal-content"],
			["nz-modal-close", ""],
			[1, "ant-modal-body"],
			[1, "ant-modal-confirm-body-wrapper"],
			[1, "ant-modal-confirm-body"],
			[3, "nzType"],
			[1, "ant-modal-confirm-title"],
			[4, "nzStringTemplateOutlet"],
			[1, "ant-modal-confirm-content"],
			["cdkPortalOutlet", ""],
			[3, "innerHTML"],
			[1, "ant-modal-confirm-btns"],
			[
				"nz-button",
				"",
				3,
				"nzLoading",
				"disabled"
			],
			[
				"nz-button",
				"",
				3,
				"nzType",
				"nzLoading",
				"disabled",
				"nzDanger"
			],
			[
				"nz-modal-close",
				"",
				3,
				"click"
			],
			[
				"nz-button",
				"",
				3,
				"click",
				"nzLoading",
				"disabled"
			],
			[
				"nz-button",
				"",
				3,
				"click",
				"nzType",
				"nzLoading",
				"disabled",
				"nzDanger"
			]
		],
		template: function NzModalConfirmContainerComponent_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 1, 0);
				ɵɵpipe(2, "nzToCssUnit");
				ɵɵelementStart(3, "div", 2);
				ɵɵconditionalCreate(4, NzModalConfirmContainerComponent_Conditional_4_Template, 1, 0, "button", 3);
				ɵɵelementStart(5, "div", 4)(6, "div", 5)(7, "div", 6);
				ɵɵelement(8, "nz-icon", 7);
				ɵɵelementStart(9, "span", 8);
				ɵɵtemplate(10, NzModalConfirmContainerComponent_ng_container_10_Template, 2, 1, "ng-container", 9);
				ɵɵelementEnd();
				ɵɵelementStart(11, "div", 10);
				ɵɵtemplate(12, NzModalConfirmContainerComponent_ng_template_12_Template, 0, 0, "ng-template", 11);
				ɵɵconditionalCreate(13, NzModalConfirmContainerComponent_Conditional_13_Template, 1, 1, "div", 12);
				ɵɵelementEnd()();
				ɵɵelementStart(14, "div", 13);
				ɵɵconditionalCreate(15, NzModalConfirmContainerComponent_Conditional_15_Template, 3, 6, "button", 14);
				ɵɵconditionalCreate(16, NzModalConfirmContainerComponent_Conditional_16_Template, 3, 8, "button", 15);
				ɵɵelementEnd()()()()();
			}
			if (rf & 2) {
				var _ctx$config;
				ɵɵstyleMap(ctx.config.nzStyle);
				ɵɵclassMap(ctx.config.nzClassName);
				ɵɵstyleProp("width", ɵɵpipeBind1(2, 14, (_ctx$config = ctx.config) === null || _ctx$config === void 0 ? void 0 : _ctx$config.nzWidth));
				ɵɵadvance(4);
				ɵɵconditional(ctx.config.nzClosable ? 4 : -1);
				ɵɵadvance();
				ɵɵstyleMap(ctx.config.nzBodyStyle);
				ɵɵadvance(3);
				ɵɵproperty("nzType", ctx.config.nzIconType);
				ɵɵadvance(2);
				ɵɵproperty("nzStringTemplateOutlet", ctx.config.nzTitle);
				ɵɵadvance(3);
				ɵɵconditional(ctx.isStringContent ? 13 : -1);
				ɵɵadvance(2);
				ɵɵconditional(ctx.config.nzCancelText !== null ? 15 : -1);
				ɵɵadvance();
				ɵɵconditional(ctx.config.nzOkText !== null ? 16 : -1);
			}
		},
		dependencies: [
			NzPipesModule,
			NzIconModule,
			NzIconDirective,
			NzModalCloseComponent,
			NzOutletModule,
			NzStringTemplateOutletDirective,
			PortalModule,
			CdkPortalOutlet,
			NzButtonModule,
			NzButtonComponent,
			NzTransitionPatchDirective,
			NzWaveDirective,
			NzToCssUnitPipe,
			NzI18nPipe
		],
		encapsulation: 2
	});
})()), _NzModalConfirmContainerComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalConfirmContainerComponent, [{
		type: Component,
		args: [{
			selector: "nz-modal-confirm-container",
			exportAs: "nzModalConfirmContainer",
			imports: [
				NzPipesModule,
				NzI18nPipe,
				NzIconModule,
				NzModalCloseComponent,
				NzOutletModule,
				PortalModule,
				NzButtonModule
			],
			template: `
    <div
      #modalElement
      role="document"
      class="ant-modal"
      [class]="config.nzClassName!"
      [style]="config.nzStyle!"
      [style.width]="config?.nzWidth! | nzToCssUnit"
    >
      <div class="ant-modal-content">
        @if (config.nzClosable) {
          <button nz-modal-close (click)="onCloseClick()"></button>
        }

        <div class="ant-modal-body" [style]="config.nzBodyStyle!">
          <div class="ant-modal-confirm-body-wrapper">
            <div class="ant-modal-confirm-body">
              <nz-icon [nzType]="config.nzIconType!" />
              <span class="ant-modal-confirm-title">
                <ng-container *nzStringTemplateOutlet="config.nzTitle">
                  <span [innerHTML]="config.nzTitle"></span>
                </ng-container>
              </span>
              <div class="ant-modal-confirm-content">
                <ng-template cdkPortalOutlet />
                @if (isStringContent) {
                  <div [innerHTML]="config.nzContent"></div>
                }
              </div>
            </div>
            <div class="ant-modal-confirm-btns">
              @if (config.nzCancelText !== null) {
                <button
                  [attr.cdkFocusInitial]="config.nzAutofocus === 'cancel' || null"
                  nz-button
                  (click)="onCancel()"
                  [nzLoading]="config.nzCancelLoading"
                  [disabled]="config.nzCancelDisabled"
                >
                  {{ config.nzCancelText || ('Modal.cancelText' | nzI18n) }}
                </button>
              }
              @if (config.nzOkText !== null) {
                <button
                  [attr.cdkFocusInitial]="config.nzAutofocus === 'ok' || null"
                  nz-button
                  [nzType]="config.nzOkType!"
                  (click)="onOk()"
                  [nzLoading]="config.nzOkLoading"
                  [disabled]="config.nzOkDisabled"
                  [nzDanger]="config.nzOkDanger"
                >
                  {{ config.nzOkText || ('Modal.okText' | nzI18n) }}
                </button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
			hostDirectives: [CdkScrollable],
			host: {
				tabindex: "-1",
				role: "dialog",
				"[class]": "config.nzWrapClassName ? \"ant-modal-wrap \" + config.nzWrapClassName : \"ant-modal-wrap\"",
				"[class.ant-modal-wrap-rtl]": `dir === 'rtl'`,
				"[class.ant-modal-centered]": "config.nzCentered",
				"[style.zIndex]": "config.nzZIndex",
				"(click)": "onContainerClick($event)"
			}
		}]
	}], null, {
		_portalOutlet: [{
			type: ViewChild,
			args: [CdkPortalOutlet, { static: true }]
		}],
		_modalElementRef: [{
			type: ViewChild,
			args: ["modalElement", { static: true }]
		}],
		cancelTriggered: [{ type: Output }],
		okTriggered: [{ type: Output }]
	});
})();
var NzModalFooterComponent = (_NzModalFooterComponent = class NzModalFooterComponent {
	constructor() {
		_defineProperty(this, "cdr", inject(ChangeDetectorRef));
		_defineProperty(this, "config", inject(ModalOptions));
		_defineProperty(this, "modalRef", input.required(...ngDevMode ? [{ debugName: "modalRef" }] : /* istanbul ignore next */ []));
		_defineProperty(this, "cancelTriggered", output());
		_defineProperty(this, "okTriggered", output());
		_defineProperty(this, "buttons", Array.isArray(this.config.nzFooter) ? this.config.nzFooter.map(mergeDefaultOption) : null);
	}
	onCancel() {
		this.cancelTriggered.emit();
	}
	onOk() {
		this.okTriggered.emit();
	}
	markForCheck() {
		this.cdr.markForCheck();
	}
	getButtonCallableProp(options, prop) {
		const value = options[prop];
		const componentInstance = this.modalRef().getContentComponent();
		return typeof value === "function" ? value.apply(options, componentInstance && [componentInstance]) : value;
	}
	onButtonClick(options) {
		if (!this.getButtonCallableProp(options, "loading")) {
			const result = this.getButtonCallableProp(options, "onClick");
			if (options.autoLoading && isPromise(result)) {
				options.loading = true;
				result.then(() => options.loading = false).catch((e) => {
					options.loading = false;
					throw e;
				});
			}
		}
	}
}, _defineProperty(_NzModalFooterComponent, "ɵfac", function NzModalFooterComponent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalFooterComponent)();
}), _defineProperty(_NzModalFooterComponent, "ɵcmp", (function() {
	const _c0 = (a0, a1) => ({
		$implicit: a0,
		modalRef: a1
	});
	function NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_1_For_1_Template(rf, ctx) {
		if (rf & 1) {
			const _r1 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 3);
			ɵɵlistener("click", function NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_1_For_1_Template_button_click_0_listener() {
				const button_r2 = ɵɵrestoreView(_r1).$implicit;
				const ctx_r2 = ɵɵnextContext(4);
				return ɵɵresetView(ctx_r2.onButtonClick(button_r2));
			});
			ɵɵtext(1);
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const button_r2 = ctx.$implicit;
			const ctx_r2 = ɵɵnextContext(4);
			ɵɵproperty("hidden", !ctx_r2.getButtonCallableProp(button_r2, "show"))("nzLoading", ctx_r2.getButtonCallableProp(button_r2, "loading"))("disabled", ctx_r2.getButtonCallableProp(button_r2, "disabled"))("nzType", button_r2.type)("nzDanger", button_r2.danger)("nzShape", button_r2.shape)("nzSize", button_r2.size)("nzGhost", button_r2.ghost);
			ɵɵadvance();
			ɵɵtextInterpolate1(" ", button_r2.label, " ");
		}
	}
	function NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_1_Template(rf, ctx) {
		if (rf & 1) ɵɵrepeaterCreate(0, NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_1_For_1_Template, 2, 9, "button", 2, ɵɵrepeaterTrackByIdentity);
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext(3);
			ɵɵrepeater(ctx_r2.buttons);
		}
	}
	function NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_2_Template(rf, ctx) {
		if (rf & 1) ɵɵelement(0, "div", 1);
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext(3);
			ɵɵproperty("innerHTML", ctx_r2.config.nzFooter, ɵɵsanitizeHtml);
		}
	}
	function NzModalFooterComponent_Conditional_0_ng_container_0_Template(rf, ctx) {
		if (rf & 1) {
			ɵɵelementContainerStart(0);
			ɵɵconditionalCreate(1, NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_1_Template, 2, 0)(2, NzModalFooterComponent_Conditional_0_ng_container_0_Conditional_2_Template, 1, 1, "div", 1);
			ɵɵelementContainerEnd();
		}
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext(2);
			ɵɵadvance();
			ɵɵconditional(ctx_r2.buttons ? 1 : 2);
		}
	}
	function NzModalFooterComponent_Conditional_0_Template(rf, ctx) {
		if (rf & 1) ɵɵtemplate(0, NzModalFooterComponent_Conditional_0_ng_container_0_Template, 3, 1, "ng-container", 0);
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext();
			ɵɵproperty("nzStringTemplateOutlet", ctx_r2.config.nzFooter)("nzStringTemplateOutletContext", ɵɵpureFunction2(2, _c0, ctx_r2.config.nzData, ctx_r2.modalRef()));
		}
	}
	function NzModalFooterComponent_Conditional_1_Conditional_0_Template(rf, ctx) {
		if (rf & 1) {
			const _r4 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 6);
			ɵɵlistener("click", function NzModalFooterComponent_Conditional_1_Conditional_0_Template_button_click_0_listener() {
				ɵɵrestoreView(_r4);
				const ctx_r2 = ɵɵnextContext(2);
				return ɵɵresetView(ctx_r2.onCancel());
			});
			ɵɵtext(1);
			ɵɵpipe(2, "nzI18n");
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext(2);
			ɵɵproperty("nzLoading", ctx_r2.config.nzCancelLoading)("disabled", ctx_r2.config.nzCancelDisabled);
			ɵɵattribute("cdkFocusInitial", ctx_r2.config.nzAutofocus === "cancel" || null);
			ɵɵadvance();
			ɵɵtextInterpolate1(" ", ctx_r2.config.nzCancelText || ɵɵpipeBind1(2, 4, "Modal.cancelText"), " ");
		}
	}
	function NzModalFooterComponent_Conditional_1_Conditional_1_Template(rf, ctx) {
		if (rf & 1) {
			const _r5 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 7);
			ɵɵlistener("click", function NzModalFooterComponent_Conditional_1_Conditional_1_Template_button_click_0_listener() {
				ɵɵrestoreView(_r5);
				const ctx_r2 = ɵɵnextContext(2);
				return ɵɵresetView(ctx_r2.onOk());
			});
			ɵɵtext(1);
			ɵɵpipe(2, "nzI18n");
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext(2);
			ɵɵproperty("nzType", ctx_r2.config.nzOkType)("nzDanger", ctx_r2.config.nzOkDanger)("nzLoading", ctx_r2.config.nzOkLoading)("disabled", ctx_r2.config.nzOkDisabled);
			ɵɵattribute("cdkFocusInitial", ctx_r2.config.nzAutofocus === "ok" || null);
			ɵɵadvance();
			ɵɵtextInterpolate1(" ", ctx_r2.config.nzOkText || ɵɵpipeBind1(2, 6, "Modal.okText"), " ");
		}
	}
	function NzModalFooterComponent_Conditional_1_Template(rf, ctx) {
		if (rf & 1) {
			ɵɵconditionalCreate(0, NzModalFooterComponent_Conditional_1_Conditional_0_Template, 3, 6, "button", 4);
			ɵɵconditionalCreate(1, NzModalFooterComponent_Conditional_1_Conditional_1_Template, 3, 8, "button", 5);
		}
		if (rf & 2) {
			const ctx_r2 = ɵɵnextContext();
			ɵɵconditional(ctx_r2.config.nzCancelText !== null ? 0 : -1);
			ɵɵadvance();
			ɵɵconditional(ctx_r2.config.nzOkText !== null ? 1 : -1);
		}
	}
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _NzModalFooterComponent,
		selectors: [[
			"div",
			"nz-modal-footer",
			""
		]],
		hostAttrs: [1, "ant-modal-footer"],
		inputs: { modalRef: [1, "modalRef"] },
		outputs: {
			cancelTriggered: "cancelTriggered",
			okTriggered: "okTriggered"
		},
		exportAs: ["nzModalFooterBuiltin"],
		decls: 2,
		vars: 1,
		consts: [
			[
				4,
				"nzStringTemplateOutlet",
				"nzStringTemplateOutletContext"
			],
			[3, "innerHTML"],
			[
				"nz-button",
				"",
				3,
				"hidden",
				"nzLoading",
				"disabled",
				"nzType",
				"nzDanger",
				"nzShape",
				"nzSize",
				"nzGhost"
			],
			[
				"nz-button",
				"",
				3,
				"click",
				"hidden",
				"nzLoading",
				"disabled",
				"nzType",
				"nzDanger",
				"nzShape",
				"nzSize",
				"nzGhost"
			],
			[
				"nz-button",
				"",
				3,
				"nzLoading",
				"disabled"
			],
			[
				"nz-button",
				"",
				3,
				"nzType",
				"nzDanger",
				"nzLoading",
				"disabled"
			],
			[
				"nz-button",
				"",
				3,
				"click",
				"nzLoading",
				"disabled"
			],
			[
				"nz-button",
				"",
				3,
				"click",
				"nzType",
				"nzDanger",
				"nzLoading",
				"disabled"
			]
		],
		template: function NzModalFooterComponent_Template(rf, ctx) {
			if (rf & 1) ɵɵconditionalCreate(0, NzModalFooterComponent_Conditional_0_Template, 1, 5, "ng-container")(1, NzModalFooterComponent_Conditional_1_Template, 2, 2);
			if (rf & 2) ɵɵconditional(ctx.config.nzFooter ? 0 : 1);
		},
		dependencies: [
			NzOutletModule,
			NzStringTemplateOutletDirective,
			NzButtonModule,
			NzButtonComponent,
			NzTransitionPatchDirective,
			NzWaveDirective,
			NzI18nPipe
		],
		encapsulation: 2
	});
})()), _NzModalFooterComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalFooterComponent, [{
		type: Component,
		args: [{
			selector: "div[nz-modal-footer]",
			exportAs: "nzModalFooterBuiltin",
			imports: [
				NzOutletModule,
				NzButtonModule,
				NzI18nPipe
			],
			template: `
    @if (config.nzFooter) {
      <ng-container
        *nzStringTemplateOutlet="config.nzFooter; context: { $implicit: config.nzData, modalRef: modalRef() }"
      >
        @if (buttons) {
          @for (button of buttons; track button) {
            <button
              nz-button
              (click)="onButtonClick(button)"
              [hidden]="!getButtonCallableProp(button, 'show')"
              [nzLoading]="getButtonCallableProp(button, 'loading')"
              [disabled]="getButtonCallableProp(button, 'disabled')"
              [nzType]="button.type!"
              [nzDanger]="button.danger"
              [nzShape]="button.shape!"
              [nzSize]="button.size!"
              [nzGhost]="button.ghost!"
            >
              {{ button.label }}
            </button>
          }
        } @else {
          <div [innerHTML]="config.nzFooter"></div>
        }
      </ng-container>
    } @else {
      @if (config.nzCancelText !== null) {
        <button
          [attr.cdkFocusInitial]="config.nzAutofocus === 'cancel' || null"
          nz-button
          (click)="onCancel()"
          [nzLoading]="config.nzCancelLoading"
          [disabled]="config.nzCancelDisabled"
        >
          {{ config.nzCancelText || ('Modal.cancelText' | nzI18n) }}
        </button>
      }
      @if (config.nzOkText !== null) {
        <button
          [attr.cdkFocusInitial]="config.nzAutofocus === 'ok' || null"
          nz-button
          [nzType]="config.nzOkType!"
          [nzDanger]="config.nzOkDanger"
          (click)="onOk()"
          [nzLoading]="config.nzOkLoading"
          [disabled]="config.nzOkDisabled"
        >
          {{ config.nzOkText || ('Modal.okText' | nzI18n) }}
        </button>
      }
    }
  `,
			host: { class: "ant-modal-footer" }
		}]
	}], null, {
		modalRef: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "modalRef",
				required: true
			}]
		}],
		cancelTriggered: [{
			type: Output,
			args: ["cancelTriggered"]
		}],
		okTriggered: [{
			type: Output,
			args: ["okTriggered"]
		}]
	});
})();
function mergeDefaultOption(options) {
	return _objectSpread2({
		type: null,
		size: "default",
		autoLoading: true,
		show: true,
		loading: false,
		disabled: false
	}, options);
}
var NzModalTitleComponent = (_NzModalTitleComponent = class NzModalTitleComponent {
	constructor() {
		_defineProperty(this, "config", inject(ModalOptions));
	}
}, _defineProperty(_NzModalTitleComponent, "ɵfac", function NzModalTitleComponent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalTitleComponent)();
}), _defineProperty(_NzModalTitleComponent, "ɵcmp", (function() {
	function NzModalTitleComponent_ng_container_1_Template(rf, ctx) {
		if (rf & 1) {
			ɵɵelementContainerStart(0);
			ɵɵelement(1, "div", 2);
			ɵɵelementContainerEnd();
		}
		if (rf & 2) {
			const ctx_r0 = ɵɵnextContext();
			ɵɵadvance();
			ɵɵproperty("innerHTML", ctx_r0.config.nzTitle, ɵɵsanitizeHtml);
		}
	}
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _NzModalTitleComponent,
		selectors: [[
			"div",
			"nz-modal-title",
			""
		]],
		hostAttrs: [1, "ant-modal-header"],
		exportAs: ["nzModalTitleBuiltin"],
		decls: 2,
		vars: 1,
		consts: [
			[1, "ant-modal-title"],
			[4, "nzStringTemplateOutlet"],
			[3, "innerHTML"]
		],
		template: function NzModalTitleComponent_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 0);
				ɵɵtemplate(1, NzModalTitleComponent_ng_container_1_Template, 2, 1, "ng-container", 1);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx.config.nzTitle);
			}
		},
		dependencies: [NzOutletModule, NzStringTemplateOutletDirective],
		encapsulation: 2
	});
})()), _NzModalTitleComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalTitleComponent, [{
		type: Component,
		args: [{
			selector: "div[nz-modal-title]",
			exportAs: "nzModalTitleBuiltin",
			template: `
    <div class="ant-modal-title">
      <ng-container *nzStringTemplateOutlet="config.nzTitle">
        <div [innerHTML]="config.nzTitle"></div>
      </ng-container>
    </div>
  `,
			host: { class: "ant-modal-header" },
			imports: [NzOutletModule]
		}]
	}], null, null);
})();
var NzModalContainerComponent = (_NzModalContainerComponent = class NzModalContainerComponent extends BaseModalContainerComponent {
	constructor(..._args2) {
		super(..._args2);
		_defineProperty(this, "modalFooter", void 0);
	}
	set _portalOutlet(portalOutlet) {
		this.portalOutlet = portalOutlet;
	}
	set _modalElementRef(elementRef) {
		this.modalElementRef = elementRef;
	}
	markForCheck() {
		var _this$modalFooter;
		super.markForCheck();
		(_this$modalFooter = this.modalFooter) === null || _this$modalFooter === void 0 || _this$modalFooter.markForCheck();
	}
	ngOnInit() {
		this.setupMouseListeners(this.modalElementRef);
	}
	onDragEnded(event) {
		const element = this.modalElementRef.nativeElement;
		const dragPosition = event.source.getFreeDragPosition();
		const { top, left } = getComputedStyle(element);
		this.renderer.setStyle(element, "top", coerceCssPixelValue((parseFloat(top) || 0) + dragPosition.y));
		this.renderer.setStyle(element, "left", coerceCssPixelValue((parseFloat(left) || 0) + dragPosition.x));
		event.source.reset();
	}
}, _defineProperty(_NzModalContainerComponent, "ɵfac", /*@__PURE__*/ (() => {
	let ɵNzModalContainerComponent_BaseFactory = void 0;
	return function NzModalContainerComponent_Factory(__ngFactoryType__) {
		return (ɵNzModalContainerComponent_BaseFactory || (ɵNzModalContainerComponent_BaseFactory = ɵɵgetInheritedFactory(_NzModalContainerComponent)))(__ngFactoryType__ || _NzModalContainerComponent);
	};
})()), _defineProperty(_NzModalContainerComponent, "ɵcmp", (function() {
	const _c0 = ["modalElement"];
	function NzModalContainerComponent_Conditional_4_Template(rf, ctx) {
		if (rf & 1) {
			const _r1 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "button", 9);
			ɵɵlistener("click", function NzModalContainerComponent_Conditional_4_Template_button_click_0_listener() {
				ɵɵrestoreView(_r1);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onCloseClick());
			});
			ɵɵelementEnd();
		}
	}
	function NzModalContainerComponent_Conditional_5_Template(rf, ctx) {
		if (rf & 1) ɵɵelement(0, "div", 10);
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵstyleProp("cursor", ctx_r1.config.nzDraggable ? "move" : "auto");
		}
	}
	function NzModalContainerComponent_ng_template_7_Template(rf, ctx) {}
	function NzModalContainerComponent_Conditional_8_Template(rf, ctx) {
		if (rf & 1) ɵɵelement(0, "div", 7);
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵproperty("innerHTML", ctx_r1.config.nzContent, ɵɵsanitizeHtml);
		}
	}
	function NzModalContainerComponent_Conditional_9_Template(rf, ctx) {
		if (rf & 1) {
			const _r3 = ɵɵgetCurrentView();
			ɵɵelementStart(0, "div", 11);
			ɵɵlistener("cancelTriggered", function NzModalContainerComponent_Conditional_9_Template_div_cancelTriggered_0_listener() {
				ɵɵrestoreView(_r3);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onCloseClick());
			})("okTriggered", function NzModalContainerComponent_Conditional_9_Template_div_okTriggered_0_listener() {
				ɵɵrestoreView(_r3);
				const ctx_r1 = ɵɵnextContext();
				return ɵɵresetView(ctx_r1.onOkClick());
			});
			ɵɵelementEnd();
		}
		if (rf & 2) {
			const ctx_r1 = ɵɵnextContext();
			ɵɵproperty("modalRef", ctx_r1.modalRef);
		}
	}
	return /*@__PURE__*/ ɵɵdefineComponent({
		type: _NzModalContainerComponent,
		selectors: [["nz-modal-container"]],
		viewQuery: function NzModalContainerComponent_Query(rf, ctx) {
			if (rf & 1) ɵɵviewQuery(CdkPortalOutlet, 7)(_c0, 7)(NzModalFooterComponent, 5);
			if (rf & 2) {
				let _t = void 0;
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx._portalOutlet = _t.first);
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx._modalElementRef = _t.first);
				ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.modalFooter = _t.first);
			}
		},
		hostAttrs: [
			"tabindex",
			"-1",
			"role",
			"dialog"
		],
		hostVars: 8,
		hostBindings: function NzModalContainerComponent_HostBindings(rf, ctx) {
			if (rf & 1) ɵɵlistener("click", function NzModalContainerComponent_click_HostBindingHandler($event) {
				return ctx.onContainerClick($event);
			});
			if (rf & 2) {
				ɵɵclassMap(ctx.config.nzWrapClassName ? "ant-modal-wrap " + ctx.config.nzWrapClassName : "ant-modal-wrap");
				ɵɵstyleProp("z-index", ctx.config.nzZIndex);
				ɵɵclassProp("ant-modal-wrap-rtl", ctx.dir === "rtl")("ant-modal-centered", ctx.config.nzCentered);
			}
		},
		exportAs: ["nzModalContainer"],
		features: [ɵɵHostDirectivesFeature([CdkScrollable]), ɵɵInheritDefinitionFeature],
		decls: 10,
		vars: 15,
		consts: [
			["modalElement", ""],
			[
				"cdkDrag",
				"",
				"cdkDragBoundary",
				".cdk-overlay-container",
				"role",
				"document",
				1,
				"ant-modal",
				3,
				"cdkDragEnded",
				"cdkDragDisabled"
			],
			[1, "ant-modal-content"],
			["nz-modal-close", ""],
			[
				"nz-modal-title",
				"",
				"cdkDragHandle",
				"",
				3,
				"cursor"
			],
			[1, "ant-modal-body"],
			["cdkPortalOutlet", ""],
			[3, "innerHTML"],
			[
				"nz-modal-footer",
				"",
				3,
				"modalRef"
			],
			[
				"nz-modal-close",
				"",
				3,
				"click"
			],
			[
				"nz-modal-title",
				"",
				"cdkDragHandle",
				""
			],
			[
				"nz-modal-footer",
				"",
				3,
				"cancelTriggered",
				"okTriggered",
				"modalRef"
			]
		],
		template: function NzModalContainerComponent_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 1, 0);
				ɵɵpipe(2, "nzToCssUnit");
				ɵɵlistener("cdkDragEnded", function NzModalContainerComponent_Template_div_cdkDragEnded_0_listener($event) {
					return ctx.onDragEnded($event);
				});
				ɵɵelementStart(3, "div", 2);
				ɵɵconditionalCreate(4, NzModalContainerComponent_Conditional_4_Template, 1, 0, "button", 3);
				ɵɵconditionalCreate(5, NzModalContainerComponent_Conditional_5_Template, 1, 2, "div", 4);
				ɵɵelementStart(6, "div", 5);
				ɵɵtemplate(7, NzModalContainerComponent_ng_template_7_Template, 0, 0, "ng-template", 6);
				ɵɵconditionalCreate(8, NzModalContainerComponent_Conditional_8_Template, 1, 1, "div", 7);
				ɵɵelementEnd();
				ɵɵconditionalCreate(9, NzModalContainerComponent_Conditional_9_Template, 1, 1, "div", 8);
				ɵɵelementEnd()();
			}
			if (rf & 2) {
				var _ctx$config2;
				ɵɵstyleMap(ctx.config.nzStyle);
				ɵɵclassMap(ctx.config.nzClassName);
				ɵɵstyleProp("width", ɵɵpipeBind1(2, 13, (_ctx$config2 = ctx.config) === null || _ctx$config2 === void 0 ? void 0 : _ctx$config2.nzWidth));
				ɵɵproperty("cdkDragDisabled", !ctx.config.nzDraggable);
				ɵɵadvance(4);
				ɵɵconditional(ctx.config.nzClosable ? 4 : -1);
				ɵɵadvance();
				ɵɵconditional(ctx.config.nzTitle ? 5 : -1);
				ɵɵadvance();
				ɵɵstyleMap(ctx.config.nzBodyStyle);
				ɵɵadvance(2);
				ɵɵconditional(ctx.isStringContent ? 8 : -1);
				ɵɵadvance();
				ɵɵconditional(ctx.config.nzFooter !== null ? 9 : -1);
			}
		},
		dependencies: [
			NzModalCloseComponent,
			NzModalTitleComponent,
			PortalModule,
			CdkPortalOutlet,
			NzModalFooterComponent,
			NzPipesModule,
			CdkDrag,
			CdkDragHandle,
			NzToCssUnitPipe
		],
		encapsulation: 2
	});
})()), _NzModalContainerComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalContainerComponent, [{
		type: Component,
		args: [{
			selector: "nz-modal-container",
			exportAs: "nzModalContainer",
			imports: [
				NzModalCloseComponent,
				NzModalTitleComponent,
				PortalModule,
				NzModalFooterComponent,
				NzPipesModule,
				CdkDrag,
				CdkDragHandle
			],
			hostDirectives: [CdkScrollable],
			template: `
    <div
      #modalElement
      cdkDrag
      cdkDragBoundary=".cdk-overlay-container"
      [cdkDragDisabled]="!config.nzDraggable"
      (cdkDragEnded)="onDragEnded($event)"
      role="document"
      class="ant-modal"
      [class]="config.nzClassName!"
      [style]="config.nzStyle!"
      [style.width]="config?.nzWidth! | nzToCssUnit"
    >
      <div class="ant-modal-content">
        @if (config.nzClosable) {
          <button nz-modal-close (click)="onCloseClick()"></button>
        }
        @if (config.nzTitle) {
          <div nz-modal-title cdkDragHandle [style.cursor]="config.nzDraggable ? 'move' : 'auto'"></div>
        }

        <div class="ant-modal-body" [style]="config.nzBodyStyle!">
          <ng-template cdkPortalOutlet />
          @if (isStringContent) {
            <div [innerHTML]="config.nzContent"></div>
          }
        </div>
        @if (config.nzFooter !== null) {
          <div
            nz-modal-footer
            [modalRef]="modalRef"
            (cancelTriggered)="onCloseClick()"
            (okTriggered)="onOkClick()"
          ></div>
        }
      </div>
    </div>
  `,
			host: {
				tabindex: "-1",
				role: "dialog",
				"[class]": "config.nzWrapClassName ? \"ant-modal-wrap \" + config.nzWrapClassName : \"ant-modal-wrap\"",
				"[class.ant-modal-wrap-rtl]": `dir === 'rtl'`,
				"[class.ant-modal-centered]": "config.nzCentered",
				"[style.zIndex]": "config.nzZIndex",
				"(click)": "onContainerClick($event)"
			}
		}]
	}], null, {
		_portalOutlet: [{
			type: ViewChild,
			args: [CdkPortalOutlet, { static: true }]
		}],
		_modalElementRef: [{
			type: ViewChild,
			args: ["modalElement", { static: true }]
		}],
		modalFooter: [{
			type: ViewChild,
			args: [NzModalFooterComponent]
		}]
	});
})();
var NzModalState = {
	OPEN: 0,
	CLOSING: 1,
	CLOSED: 2
};
var NzTriggerAction = {
	CANCEL: "cancel",
	OK: "ok"
};
var NzModalRef = class {
	constructor(overlayRef, config, containerInstance) {
		_defineProperty(this, "overlayRef", void 0);
		_defineProperty(this, "config", void 0);
		_defineProperty(this, "containerInstance", void 0);
		_defineProperty(this, "componentInstance", null);
		_defineProperty(this, "componentRef", null);
		_defineProperty(this, "result", void 0);
		_defineProperty(this, "state", NzModalState.OPEN);
		_defineProperty(this, "afterClose", new Subject());
		_defineProperty(this, "afterOpen", new ReplaySubject(1));
		_defineProperty(this, "destroy$", new Subject());
		this.overlayRef = overlayRef;
		this.config = config;
		this.containerInstance = containerInstance;
		containerInstance.animationStateChanged.pipe(filter((event) => event === "enter-active"), take(1)).subscribe(() => {
			this.afterOpen.next();
			this.afterOpen.complete();
			if (config.nzAfterOpen instanceof EventEmitter) config.nzAfterOpen.emit();
		});
		containerInstance.animationStateChanged.pipe(filter((event) => event === "leave-active"), take(1)).subscribe(() => this._finishDialogClose());
		containerInstance.containerClick.pipe(takeUntil(this.destroy$)).subscribe(() => {
			if (!this.config.nzCancelLoading && !this.config.nzOkLoading) this.trigger(NzTriggerAction.CANCEL);
		});
		overlayRef.keydownEvents().pipe(filter(() => this.config.nzKeyboard && !this.config.nzCancelLoading && !this.config.nzOkLoading), filter((event) => event.keyCode === 27 && !hasModifierKey(event))).subscribe((event) => {
			event.preventDefault();
			this.trigger(NzTriggerAction.CANCEL);
		});
		containerInstance.cancelTriggered.pipe(takeUntil(this.destroy$)).subscribe(() => this.trigger(NzTriggerAction.CANCEL));
		containerInstance.okTriggered.pipe(takeUntil(this.destroy$)).subscribe(() => this.trigger(NzTriggerAction.OK));
		overlayRef.detachments().subscribe(() => {
			this.afterOpen.complete();
			this.afterClose.next(this.result);
			this.afterClose.complete();
			if (config.nzAfterClose instanceof EventEmitter) config.nzAfterClose.emit(this.result);
			this.componentInstance = null;
			this.componentRef = null;
			this.overlayRef.dispose();
		});
	}
	getContentComponent() {
		return this.componentInstance;
	}
	getContentComponentRef() {
		return this.componentRef;
	}
	getElement() {
		return this.containerInstance.getNativeElement();
	}
	destroy(result) {
		this.close(result);
	}
	triggerOk() {
		return this.trigger(NzTriggerAction.OK);
	}
	triggerCancel() {
		return this.trigger(NzTriggerAction.CANCEL);
	}
	close(result) {
		if (this.state !== NzModalState.OPEN) return;
		this.result = result;
		this.state = NzModalState.CLOSING;
		const backdropElement = this.overlayRef.backdropElement;
		this.overlayRef.detachBackdrop();
		this.containerInstance._startLeaveAnimation(backdropElement);
	}
	updateConfig(config) {
		Object.assign(this.config, config);
		this.containerInstance.bindBackdropStyle();
		this.containerInstance.markForCheck();
	}
	getState() {
		return this.state;
	}
	getConfig() {
		return this.config;
	}
	getBackdropElement() {
		return this.overlayRef.backdropElement;
	}
	trigger(action) {
		var _this = this;
		return _asyncToGenerator(function* () {
			if (_this.state === NzModalState.CLOSING) return;
			const { trigger, loadingKey } = {
				[NzTriggerAction.OK]: {
					trigger: _this.config.nzOnOk,
					loadingKey: "nzOkLoading"
				},
				[NzTriggerAction.CANCEL]: {
					trigger: _this.config.nzOnCancel,
					loadingKey: "nzCancelLoading"
				}
			}[action];
			if (_this.config[loadingKey]) return;
			if (trigger instanceof EventEmitter) trigger.emit(_this.getContentComponent());
			else if (typeof trigger === "function") {
				const result = trigger(_this.getContentComponent());
				if (isPromise(result)) {
					_this.config[loadingKey] = true;
					_this.updateConfig(_this.config);
					let doClose = false;
					try {
						doClose = yield result;
					} finally {
						_this.config[loadingKey] = false;
						_this.updateConfig(_this.config);
						_this.closeWhitResult(doClose);
					}
				} else _this.closeWhitResult(result);
			}
		})();
	}
	closeWhitResult(result) {
		if (result !== false) this.close(result);
	}
	_finishDialogClose() {
		this.state = NzModalState.CLOSED;
		this.overlayRef.dispose();
		this.destroy$.next();
	}
};
var NzModalService = (_NzModalService = class NzModalService {
	constructor() {
		_defineProperty(this, "injector", inject(Injector));
		_defineProperty(this, "nzConfigService", inject(NzConfigService));
		_defineProperty(this, "directionality", inject(Directionality));
		_defineProperty(this, "parentModal", inject(NzModalService, {
			skipSelf: true,
			optional: true
		}));
		_defineProperty(this, "openModalsAtThisLevel", []);
		_defineProperty(this, "afterAllClosedAtThisLevel", new Subject());
		_defineProperty(this, "afterAllClose", defer(() => this.openModals.length ? this._afterAllClosed : this._afterAllClosed.pipe(startWith(void 0))));
	}
	get openModals() {
		return this.parentModal ? this.parentModal.openModals : this.openModalsAtThisLevel;
	}
	get _afterAllClosed() {
		const parent = this.parentModal;
		return parent ? parent._afterAllClosed : this.afterAllClosedAtThisLevel;
	}
	create(config) {
		return this.open(config.nzContent, config);
	}
	closeAll() {
		this.closeModals(this.openModals);
	}
	confirm(options = {}, confirmType = "confirm") {
		if ("nzFooter" in options) warn(`The Confirm-Modal doesn't support "nzFooter", this property will be ignored.`);
		if (!("nzWidth" in options)) options.nzWidth = 416;
		if (!("nzMaskClosable" in options)) options.nzMaskClosable = false;
		options.nzModalType = "confirm";
		options.nzClassName = `ant-modal-confirm ant-modal-confirm-${confirmType} ${options.nzClassName || ""}`;
		return this.create(options);
	}
	info(options = {}) {
		return this.confirmFactory(options, "info");
	}
	success(options = {}) {
		return this.confirmFactory(options, "success");
	}
	error(options = {}) {
		return this.confirmFactory(options, "error");
	}
	warning(options = {}) {
		return this.confirmFactory(options, "warning");
	}
	open(componentOrTemplateRef, config) {
		const configMerged = applyConfigDefaults(config || {}, new ModalOptions());
		const overlayRef = this.createOverlay(configMerged);
		const modalContainer = this.attachModalContainer(overlayRef, configMerged);
		const modalRef = this.attachModalContent(componentOrTemplateRef, modalContainer, overlayRef, configMerged);
		modalContainer.modalRef = modalRef;
		overlayZIndexSetter(overlayRef, config === null || config === void 0 ? void 0 : config.nzZIndex);
		this.openModals.push(modalRef);
		modalRef.afterClose.subscribe(() => this.removeOpenModal(modalRef));
		return modalRef;
	}
	removeOpenModal(modalRef) {
		const index = this.openModals.indexOf(modalRef);
		if (index > -1) {
			this.openModals.splice(index, 1);
			if (!this.openModals.length) this._afterAllClosed.next();
		}
	}
	closeModals(dialogs) {
		let i = dialogs.length;
		while (i--) {
			dialogs[i].close();
			if (!this.openModals.length) this._afterAllClosed.next();
		}
	}
	createOverlay(config) {
		const globalConfig = this.nzConfigService.getConfigForComponent("modal") || {};
		return createOverlayRef(this.injector, {
			hasBackdrop: true,
			scrollStrategy: createBlockScrollStrategy(this.injector),
			backdropClass: getValueWithConfig(config.nzMask, globalConfig.nzMask, true) ? MODAL_MASK_CLASS_NAME : "",
			positionStrategy: createGlobalPositionStrategy(this.injector),
			disposeOnNavigation: getValueWithConfig(config.nzCloseOnNavigation, globalConfig.nzCloseOnNavigation, true),
			direction: getValueWithConfig(config.nzDirection, globalConfig.nzDirection, this.directionality.valueSignal())
		});
	}
	attachModalContainer(overlayRef, config) {
		const userInjector = config && config.nzViewContainerRef && config.nzViewContainerRef.injector;
		const injector = Injector.create({
			parent: userInjector || this.injector,
			providers: [{
				provide: OverlayRef,
				useValue: overlayRef
			}, {
				provide: ModalOptions,
				useValue: config
			}]
		});
		const containerPortal = new ComponentPortal(config.nzModalType === "confirm" ? NzModalConfirmContainerComponent : NzModalContainerComponent, config.nzViewContainerRef, injector);
		return overlayRef.attach(containerPortal).instance;
	}
	attachModalContent(componentOrTemplateRef, modalContainer, overlayRef, config) {
		const modalRef = new NzModalRef(overlayRef, config, modalContainer);
		if (isTemplateRef(componentOrTemplateRef)) modalContainer.attachTemplatePortal(new TemplatePortal(componentOrTemplateRef, null, {
			$implicit: config.nzData,
			modalRef
		}));
		else if (isNotNil(componentOrTemplateRef) && typeof componentOrTemplateRef !== "string") {
			const injector = this.createInjector(modalRef, config);
			const contentRef = modalContainer.attachComponentPortal(new ComponentPortal(componentOrTemplateRef, config.nzViewContainerRef, injector));
			modalRef.componentRef = contentRef;
			modalRef.componentInstance = contentRef.instance;
		} else modalContainer.attachStringContent();
		return modalRef;
	}
	createInjector(modalRef, config) {
		const userInjector = config && config.nzViewContainerRef && config.nzViewContainerRef.injector;
		return Injector.create({
			parent: userInjector || this.injector,
			providers: [{
				provide: NzModalRef,
				useValue: modalRef
			}, {
				provide: NZ_MODAL_DATA,
				useValue: config.nzData
			}]
		});
	}
	confirmFactory(options = {}, confirmType) {
		const iconMap = {
			info: "info-circle",
			success: "check-circle",
			error: "close-circle",
			warning: "exclamation-circle"
		};
		if (!("nzIconType" in options)) options.nzIconType = iconMap[confirmType];
		if (!("nzCancelText" in options)) options.nzCancelText = null;
		return this.confirm(options, confirmType);
	}
	ngOnDestroy() {
		this.closeModals(this.openModalsAtThisLevel);
		this.afterAllClosedAtThisLevel.complete();
	}
}, _defineProperty(_NzModalService, "ɵfac", function NzModalService_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalService)();
}), _defineProperty(_NzModalService, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _NzModalService,
	factory: _NzModalService.ɵfac
})), _NzModalService);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalService, [{ type: Injectable }], null, null);
})();
var NzModalContentDirective = (_NzModalContentDirective = class NzModalContentDirective {
	constructor() {
		_defineProperty(this, "templateRef", inject(TemplateRef));
	}
}, _defineProperty(_NzModalContentDirective, "ɵfac", function NzModalContentDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalContentDirective)();
}), _defineProperty(_NzModalContentDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzModalContentDirective,
	selectors: [[
		"",
		"nzModalContent",
		""
	]],
	exportAs: ["nzModalContent"]
})), _NzModalContentDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalContentDirective, [{
		type: Directive,
		args: [{
			selector: "[nzModalContent]",
			exportAs: "nzModalContent"
		}]
	}], null, null);
})();
var NzModalFooterDirective = (_NzModalFooterDirective = class NzModalFooterDirective {
	constructor() {
		var _this$nzModalRef;
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "nzModalRef", inject(NzModalRef, { optional: true }));
		(_this$nzModalRef = this.nzModalRef) === null || _this$nzModalRef === void 0 || _this$nzModalRef.updateConfig({ nzFooter: this.templateRef });
	}
}, _defineProperty(_NzModalFooterDirective, "ɵfac", function NzModalFooterDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalFooterDirective)();
}), _defineProperty(_NzModalFooterDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzModalFooterDirective,
	selectors: [[
		"",
		"nzModalFooter",
		""
	]],
	exportAs: ["nzModalFooter"]
})), _NzModalFooterDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalFooterDirective, [{
		type: Directive,
		args: [{
			selector: "[nzModalFooter]",
			exportAs: "nzModalFooter"
		}]
	}], () => [], null);
})();
var NzModalTitleDirective = (_NzModalTitleDirective = class NzModalTitleDirective {
	constructor() {
		var _this$nzModalRef2;
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "nzModalRef", inject(NzModalRef, { optional: true }));
		(_this$nzModalRef2 = this.nzModalRef) === null || _this$nzModalRef2 === void 0 || _this$nzModalRef2.updateConfig({ nzTitle: this.templateRef });
	}
}, _defineProperty(_NzModalTitleDirective, "ɵfac", function NzModalTitleDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalTitleDirective)();
}), _defineProperty(_NzModalTitleDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzModalTitleDirective,
	selectors: [[
		"",
		"nzModalTitle",
		""
	]],
	exportAs: ["nzModalTitle"]
})), _NzModalTitleDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalTitleDirective, [{
		type: Directive,
		args: [{
			selector: "[nzModalTitle]",
			exportAs: "nzModalTitle"
		}]
	}], () => [], null);
})();
var NzModalComponent = (_NzModalComponent = class NzModalComponent {
	set modalTitle(value) {
		if (value) this.setTitleWithTemplate(value);
	}
	set modalFooter(value) {
		if (value) this.setFooterWithTemplate(value);
	}
	get afterOpen() {
		return this.nzAfterOpen.asObservable();
	}
	get afterClose() {
		return this.nzAfterClose.asObservable();
	}
	constructor() {
		_defineProperty(this, "cdr", inject(ChangeDetectorRef));
		_defineProperty(this, "modal", inject(NzModalService));
		_defineProperty(this, "viewContainerRef", inject(ViewContainerRef));
		_defineProperty(this, "destroyRef", inject(DestroyRef));
		_defineProperty(this, "nzMask", void 0);
		_defineProperty(this, "nzMaskClosable", void 0);
		_defineProperty(this, "nzCloseOnNavigation", void 0);
		_defineProperty(this, "nzVisible", false);
		_defineProperty(this, "nzClosable", true);
		_defineProperty(this, "nzOkLoading", false);
		_defineProperty(this, "nzOkDisabled", false);
		_defineProperty(this, "nzCancelDisabled", false);
		_defineProperty(this, "nzCancelLoading", false);
		_defineProperty(this, "nzKeyboard", true);
		_defineProperty(this, "nzNoAnimation", false);
		_defineProperty(this, "nzCentered", false);
		_defineProperty(this, "nzDraggable", false);
		_defineProperty(this, "nzContent", void 0);
		_defineProperty(this, "nzFooter", void 0);
		_defineProperty(this, "nzZIndex", 1e3);
		_defineProperty(this, "nzWidth", 520);
		_defineProperty(this, "nzWrapClassName", void 0);
		_defineProperty(this, "nzClassName", void 0);
		_defineProperty(this, "nzStyle", void 0);
		_defineProperty(this, "nzTitle", void 0);
		_defineProperty(this, "nzCloseIcon", "close");
		_defineProperty(this, "nzMaskStyle", void 0);
		_defineProperty(this, "nzBodyStyle", void 0);
		_defineProperty(this, "nzOkText", void 0);
		_defineProperty(this, "nzCancelText", void 0);
		_defineProperty(this, "nzOkType", "primary");
		_defineProperty(this, "nzOkDanger", false);
		_defineProperty(this, "nzIconType", "question-circle");
		_defineProperty(this, "nzModalType", "default");
		_defineProperty(this, "nzAutofocus", "auto");
		_defineProperty(this, "nzOnOk", new EventEmitter());
		_defineProperty(this, "nzOnCancel", new EventEmitter());
		_defineProperty(this, "nzAfterOpen", new EventEmitter());
		_defineProperty(this, "nzAfterClose", new EventEmitter());
		_defineProperty(this, "nzVisibleChange", new EventEmitter());
		_defineProperty(this, "contentFromContentChild", void 0);
		_defineProperty(this, "modalRef", null);
		this.destroyRef.onDestroy(() => {
			var _this$modalRef;
			(_this$modalRef = this.modalRef) === null || _this$modalRef === void 0 || _this$modalRef._finishDialogClose();
		});
	}
	open() {
		if (!this.nzVisible) {
			this.nzVisible = true;
			this.nzVisibleChange.emit(true);
		}
		if (!this.modalRef) {
			const config = this.getConfig();
			this.modalRef = this.modal.create(config);
			this.modalRef.afterClose.asObservable().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
				this.close();
			});
		}
	}
	close(result) {
		if (this.nzVisible) {
			this.nzVisible = false;
			this.nzVisibleChange.emit(false);
		}
		if (this.modalRef) {
			this.modalRef.close(result);
			this.modalRef = null;
		}
	}
	destroy(result) {
		this.close(result);
	}
	triggerOk() {
		var _this$modalRef2;
		(_this$modalRef2 = this.modalRef) === null || _this$modalRef2 === void 0 || _this$modalRef2.triggerOk();
	}
	triggerCancel() {
		var _this$modalRef3;
		(_this$modalRef3 = this.modalRef) === null || _this$modalRef3 === void 0 || _this$modalRef3.triggerCancel();
	}
	getContentComponent() {
		var _this$modalRef4;
		return (_this$modalRef4 = this.modalRef) === null || _this$modalRef4 === void 0 ? void 0 : _this$modalRef4.getContentComponent();
	}
	getElement() {
		var _this$modalRef5;
		return (_this$modalRef5 = this.modalRef) === null || _this$modalRef5 === void 0 ? void 0 : _this$modalRef5.getElement();
	}
	getModalRef() {
		return this.modalRef;
	}
	setTitleWithTemplate(templateRef) {
		this.nzTitle = templateRef;
		if (this.modalRef) Promise.resolve().then(() => {
			this.modalRef.updateConfig({ nzTitle: this.nzTitle });
		});
	}
	setFooterWithTemplate(templateRef) {
		this.nzFooter = templateRef;
		if (this.modalRef) Promise.resolve().then(() => {
			this.modalRef.updateConfig({ nzFooter: this.nzFooter });
		});
		this.cdr.markForCheck();
	}
	getConfig() {
		const componentConfig = getConfigFromComponent(this);
		componentConfig.nzViewContainerRef = this.viewContainerRef;
		componentConfig.nzContent = this.nzContent || this.contentFromContentChild;
		return componentConfig;
	}
	ngOnChanges(changes) {
		const { nzVisible } = changes, otherChanges = _objectWithoutProperties(changes, _excluded);
		if (Object.keys(otherChanges).length && this.modalRef) this.modalRef.updateConfig(getConfigFromComponent(this));
		if (nzVisible) {
			if (this.nzVisible) this.open();
			else this.close();
		}
	}
}, _defineProperty(_NzModalComponent, "ɵfac", function NzModalComponent_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalComponent)();
}), _defineProperty(_NzModalComponent, "ɵcmp", /*@__PURE__*/ ɵɵdefineComponent({
	type: _NzModalComponent,
	selectors: [["nz-modal"]],
	contentQueries: function NzModalComponent_ContentQueries(rf, ctx, dirIndex) {
		if (rf & 1) ɵɵcontentQuery(dirIndex, NzModalTitleDirective, 7, TemplateRef)(dirIndex, NzModalContentDirective, 7, TemplateRef)(dirIndex, NzModalFooterDirective, 7, TemplateRef);
		if (rf & 2) {
			let _t = void 0;
			ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.modalTitle = _t.first);
			ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.contentFromContentChild = _t.first);
			ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.modalFooter = _t.first);
		}
	},
	inputs: {
		nzMask: [
			2,
			"nzMask",
			"nzMask",
			booleanAttribute
		],
		nzMaskClosable: [
			2,
			"nzMaskClosable",
			"nzMaskClosable",
			booleanAttribute
		],
		nzCloseOnNavigation: [
			2,
			"nzCloseOnNavigation",
			"nzCloseOnNavigation",
			booleanAttribute
		],
		nzVisible: [
			2,
			"nzVisible",
			"nzVisible",
			booleanAttribute
		],
		nzClosable: [
			2,
			"nzClosable",
			"nzClosable",
			booleanAttribute
		],
		nzOkLoading: [
			2,
			"nzOkLoading",
			"nzOkLoading",
			booleanAttribute
		],
		nzOkDisabled: [
			2,
			"nzOkDisabled",
			"nzOkDisabled",
			booleanAttribute
		],
		nzCancelDisabled: [
			2,
			"nzCancelDisabled",
			"nzCancelDisabled",
			booleanAttribute
		],
		nzCancelLoading: [
			2,
			"nzCancelLoading",
			"nzCancelLoading",
			booleanAttribute
		],
		nzKeyboard: [
			2,
			"nzKeyboard",
			"nzKeyboard",
			booleanAttribute
		],
		nzNoAnimation: [
			2,
			"nzNoAnimation",
			"nzNoAnimation",
			booleanAttribute
		],
		nzCentered: [
			2,
			"nzCentered",
			"nzCentered",
			booleanAttribute
		],
		nzDraggable: [
			2,
			"nzDraggable",
			"nzDraggable",
			booleanAttribute
		],
		nzContent: "nzContent",
		nzFooter: "nzFooter",
		nzZIndex: [
			2,
			"nzZIndex",
			"nzZIndex",
			numberAttribute
		],
		nzWidth: "nzWidth",
		nzWrapClassName: "nzWrapClassName",
		nzClassName: "nzClassName",
		nzStyle: "nzStyle",
		nzTitle: "nzTitle",
		nzCloseIcon: "nzCloseIcon",
		nzMaskStyle: "nzMaskStyle",
		nzBodyStyle: "nzBodyStyle",
		nzOkText: "nzOkText",
		nzCancelText: "nzCancelText",
		nzOkType: "nzOkType",
		nzOkDanger: [
			2,
			"nzOkDanger",
			"nzOkDanger",
			booleanAttribute
		],
		nzIconType: "nzIconType",
		nzModalType: "nzModalType",
		nzAutofocus: "nzAutofocus"
	},
	outputs: {
		nzOnOk: "nzOnOk",
		nzOnCancel: "nzOnCancel",
		nzAfterOpen: "nzAfterOpen",
		nzAfterClose: "nzAfterClose",
		nzVisibleChange: "nzVisibleChange"
	},
	exportAs: ["nzModal"],
	features: [ɵɵNgOnChangesFeature],
	decls: 0,
	vars: 0,
	template: function NzModalComponent_Template(rf, ctx) {},
	encapsulation: 2
})), _NzModalComponent);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalComponent, [{
		type: Component,
		args: [{
			selector: "nz-modal",
			exportAs: "nzModal",
			template: ``
		}]
	}], () => [], {
		nzMask: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzMaskClosable: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzCloseOnNavigation: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzVisible: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzClosable: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzOkLoading: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzOkDisabled: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzCancelDisabled: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzCancelLoading: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzKeyboard: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzNoAnimation: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzCentered: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzDraggable: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzContent: [{ type: Input }],
		nzFooter: [{ type: Input }],
		nzZIndex: [{
			type: Input,
			args: [{ transform: numberAttribute }]
		}],
		nzWidth: [{ type: Input }],
		nzWrapClassName: [{ type: Input }],
		nzClassName: [{ type: Input }],
		nzStyle: [{ type: Input }],
		nzTitle: [{ type: Input }],
		nzCloseIcon: [{ type: Input }],
		nzMaskStyle: [{ type: Input }],
		nzBodyStyle: [{ type: Input }],
		nzOkText: [{ type: Input }],
		nzCancelText: [{ type: Input }],
		nzOkType: [{ type: Input }],
		nzOkDanger: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzIconType: [{ type: Input }],
		nzModalType: [{ type: Input }],
		nzAutofocus: [{ type: Input }],
		nzOnOk: [{ type: Output }],
		nzOnCancel: [{ type: Output }],
		nzAfterOpen: [{ type: Output }],
		nzAfterClose: [{ type: Output }],
		nzVisibleChange: [{ type: Output }],
		modalTitle: [{
			type: ContentChild,
			args: [NzModalTitleDirective, {
				static: true,
				read: TemplateRef
			}]
		}],
		contentFromContentChild: [{
			type: ContentChild,
			args: [NzModalContentDirective, {
				static: true,
				read: TemplateRef
			}]
		}],
		modalFooter: [{
			type: ContentChild,
			args: [NzModalFooterDirective, {
				static: true,
				read: TemplateRef
			}]
		}]
	});
})();
var NzModalModule = (_NzModalModule = class NzModalModule {}, _defineProperty(_NzModalModule, "ɵfac", function NzModalModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzModalModule)();
}), _defineProperty(_NzModalModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzModalModule,
	imports: [
		NzModalComponent,
		NzModalFooterDirective,
		NzModalContentDirective,
		NzModalCloseComponent,
		NzModalFooterComponent,
		NzModalTitleComponent,
		NzModalTitleDirective,
		NzModalContainerComponent,
		NzModalConfirmContainerComponent
	],
	exports: [
		NzModalComponent,
		NzModalFooterDirective,
		NzModalContentDirective,
		NzModalTitleDirective
	]
})), _defineProperty(_NzModalModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({
	providers: [NzModalService],
	imports: [
		NzModalCloseComponent,
		NzModalFooterComponent,
		NzModalTitleComponent,
		NzModalContainerComponent,
		NzModalConfirmContainerComponent
	]
})), _NzModalModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzModalModule, [{
		type: NgModule,
		args: [{
			imports: [
				NzModalComponent,
				NzModalFooterDirective,
				NzModalContentDirective,
				NzModalCloseComponent,
				NzModalFooterComponent,
				NzModalTitleComponent,
				NzModalTitleDirective,
				NzModalContainerComponent,
				NzModalConfirmContainerComponent
			],
			exports: [
				NzModalComponent,
				NzModalFooterDirective,
				NzModalContentDirective,
				NzModalTitleDirective
			],
			providers: [NzModalService]
		}]
	}], null, null);
})();
var NzModalLegacyAPI = class {};
export { BaseModalContainerComponent, FADE_CLASS_NAME_MAP, MODAL_MASK_CLASS_NAME, ModalOptions, NZ_CONFIG_MODULE_NAME, NZ_MODAL_DATA, NzModalCloseComponent, NzModalComponent, NzModalConfirmContainerComponent, NzModalContainerComponent, NzModalContentDirective, NzModalFooterComponent, NzModalFooterDirective, NzModalLegacyAPI, NzModalModule, NzModalRef, NzModalService, NzModalState, NzModalTitleComponent, NzModalTitleDirective, NzTriggerAction, ZOOM_CLASS_NAME_MAP, applyConfigDefaults, getConfigFromComponent, getValueWithConfig, throwNzModalContentAlreadyAttachedError };
