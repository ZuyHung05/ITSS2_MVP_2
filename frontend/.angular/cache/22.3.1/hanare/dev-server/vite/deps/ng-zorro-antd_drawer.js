import { $n as Output, $o as ɵɵloadQuery, Bt as computed, Da as ɵɵcontentQuery, Ea as ɵɵconditionalCreate, En as ElementRef, Er as ViewContainerRef, Fn as Injectable, Gs as ɵɵtemplate, Hl as ɵɵresetView, Hs as ɵɵstyleProp, In as Input, Jl as _defineProperty, Js as ɵɵtextInterpolate, Ks as ɵɵtemplateRefExtractor, Mc as InjectionToken, Nc as Injector, Nl as ɵɵdefineInjectable, O as booleanAttribute, Ol as signal, Pl as ɵɵdefineInjector, Qo as ɵɵlistener, S as ViewChild, Sa as ɵɵclassProp, So as ɵɵelementStart, Tc as EventEmitter, Ul as ɵɵrestoreView, Vo as ɵɵinterpolate1, Vs as ɵɵstyleMap, Wi as setClassMetadata, X as input, _o as ɵɵelement, bc as DestroyRef, bo as ɵɵelementContainerStart, ca as ɵɵNgOnChangesFeature, cn as Component, da as ɵɵanimateEnter, es as ɵɵnextContext, fa as ɵɵanimateEnterListener, ft as reflectComponentType, i as ContentChild, io as ɵɵdefineNgModule, ir as Renderer2, ko as ɵɵgetCurrentView, la as ɵɵProvidersFeature, ll as forwardRef, ls as ɵɵproperty, ma as ɵɵanimateLeaveListener, mc as ANIMATION_MODULE_TYPE, ml as inject, no as ɵɵdefineComponent, pa as ɵɵanimateLeave, ql as _objectSpread2, qn as NgModule, qs as ɵɵtext, r as ChangeDetectorRef, rl as assertInInjectionContext, ro as ɵɵdefineDirective, sa as ɵɵInheritDefinitionFeature, sl as effect, ua as ɵɵadvance, uc as ɵɵviewQuery, vo as ɵɵelementContainer, vr as TemplateRef, wa as ɵɵconditional, wn as Directive, wr as Type, xa as ɵɵclassMap, xo as ɵɵelementEnd, xs as ɵɵqueryRefresh, yc as DOCUMENT, yo as ɵɵelementContainerEnd } from "./core-D-y2s1QM.js";
import { Ct as take, Qn as Subject, Tt as debounceTime, fr as __esDecorate, g as takeUntil, pr as __runInitializers } from "./esm5-BZW1Z2OF.js";
import { a as OverlayKeyboardDispatcher, c as createGlobalPositionStrategy, f as ComponentPortal, i as PortalModule, l as createOverlayRef, m as CdkScrollable, n as requestAnimationFrame, p as TemplatePortal, r as CdkPortalOutlet, s as createBlockScrollStrategy, t as overlayZIndexSetter, y as FocusTrapFactory } from "./ng-zorro-antd-core-overlay-DRpRUr2Z.js";
import { i as Directionality, n as NzStringTemplateOutletDirective, t as NzOutletModule } from "./ng-zorro-antd-core-outlet-oVMARrXg.js";
import { Y as NgTemplateOutlet, jt as Location } from "./common-BuVTTnsm.js";
import { E as takeUntilDestroyed, S as toCssPixel, b as isTemplateRef, o as NzIconDirective, p as WithConfig, s as NzIconModule, w as coerceCssPixelValue } from "./ng-zorro-antd-icon-CsiD8B6Q.js";
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-animation.mjs
var _Class = class {};
var _Class2;
var _NzNoAnimationDirective;
var _NzNoAnimationModule;
var _NzAnimationCollapseDirective;
var _NzAnimationTreeCollapseService;
var _NzAnimationTreeCollapseDirective;
_defineProperty(_Class, "SLOW", "0.3s"), _defineProperty(_Class, "BASE", "0.2s"), _defineProperty(_Class, "FAST", "0.1s");
_Class2 = class {}, _defineProperty(_Class2, "EASE_BASE_OUT", "cubic-bezier(0.7, 0.3, 0.1, 1)"), _defineProperty(_Class2, "EASE_BASE_IN", "cubic-bezier(0.9, 0, 0.3, 0.7)"), _defineProperty(_Class2, "EASE_OUT", "cubic-bezier(0.215, 0.61, 0.355, 1)"), _defineProperty(_Class2, "EASE_IN", "cubic-bezier(0.55, 0.055, 0.675, 0.19)"), _defineProperty(_Class2, "EASE_IN_OUT", "cubic-bezier(0.645, 0.045, 0.355, 1)"), _defineProperty(_Class2, "EASE_OUT_BACK", "cubic-bezier(0.12, 0.4, 0.29, 1.46)"), _defineProperty(_Class2, "EASE_IN_BACK", "cubic-bezier(0.71, -0.46, 0.88, 0.6)"), _defineProperty(_Class2, "EASE_IN_OUT_BACK", "cubic-bezier(0.71, -0.46, 0.29, 1.46)"), _defineProperty(_Class2, "EASE_OUT_CIRC", "cubic-bezier(0.08, 0.82, 0.17, 1)"), _defineProperty(_Class2, "EASE_IN_CIRC", "cubic-bezier(0.6, 0.04, 0.98, 0.34)"), _defineProperty(_Class2, "EASE_IN_OUT_CIRC", "cubic-bezier(0.78, 0.14, 0.15, 0.86)"), _defineProperty(_Class2, "EASE_OUT_QUINT", "cubic-bezier(0.23, 1, 0.32, 1)"), _defineProperty(_Class2, "EASE_IN_QUINT", "cubic-bezier(0.755, 0.05, 0.855, 0.06)"), _defineProperty(_Class2, "EASE_IN_OUT_QUINT", "cubic-bezier(0.86, 0, 0.07, 1)");
var NZ_NO_ANIMATION_CLASS = "nz-animate-disabled";
var NzNoAnimationDirective = (_NzNoAnimationDirective = class NzNoAnimationDirective {
	constructor() {
		_defineProperty(this, "animationType", inject(ANIMATION_MODULE_TYPE, { optional: true }));
		_defineProperty(this, "nzNoAnimation", input(false, _objectSpread2(_objectSpread2({}, ngDevMode ? { debugName: "nzNoAnimation" } : /* istanbul ignore next */ {}), {}, { transform: booleanAttribute })));
	}
}, _defineProperty(_NzNoAnimationDirective, "ɵfac", function NzNoAnimationDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzNoAnimationDirective)();
}), _defineProperty(_NzNoAnimationDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzNoAnimationDirective,
	selectors: [[
		"",
		"nzNoAnimation",
		""
	]],
	hostVars: 2,
	hostBindings: function NzNoAnimationDirective_HostBindings(rf, ctx) {
		if (rf & 2) ɵɵclassProp("nz-animate-disabled", ctx.nzNoAnimation() || ctx.animationType === "NoopAnimations");
	},
	inputs: { nzNoAnimation: [1, "nzNoAnimation"] },
	exportAs: ["nzNoAnimation"]
})), _NzNoAnimationDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzNoAnimationDirective, [{
		type: Directive,
		args: [{
			selector: "[nzNoAnimation]",
			exportAs: "nzNoAnimation",
			host: { [`[class.nz-animate-disabled]`]: `nzNoAnimation() || animationType === 'NoopAnimations'` }
		}]
	}], null, { nzNoAnimation: [{
		type: Input,
		args: [{
			isSignal: true,
			alias: "nzNoAnimation",
			required: false
		}]
	}] });
})();
var NzNoAnimationModule = (_NzNoAnimationModule = class NzNoAnimationModule {}, _defineProperty(_NzNoAnimationModule, "ɵfac", function NzNoAnimationModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzNoAnimationModule)();
}), _defineProperty(_NzNoAnimationModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzNoAnimationModule,
	imports: [NzNoAnimationDirective],
	exports: [NzNoAnimationDirective]
})), _defineProperty(_NzNoAnimationModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzNoAnimationModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzNoAnimationModule, [{
		type: NgModule,
		args: [{
			imports: [NzNoAnimationDirective],
			exports: [NzNoAnimationDirective]
		}]
	}], null, null);
})();
function _internalAnimationEnabled() {
	return inject(ANIMATION_MODULE_TYPE, { optional: true }) !== "NoopAnimations";
}
function isAnimationEnabled(getter) {
	if (typeof ngDevMode !== "undefined" && ngDevMode) assertInInjectionContext(isAnimationEnabled);
	return _internalAnimationEnabled() ? computed(getter) : signal(false);
}
function withAnimationCheck(classNameGetter) {
	if (typeof ngDevMode !== "undefined" && ngDevMode) assertInInjectionContext(withAnimationCheck);
	return _internalAnimationEnabled() ? computed(classNameGetter) : signal(NZ_NO_ANIMATION_CLASS);
}
var COLLAPSE_MOTION_CLASS = "ant-motion-collapse";
var NzAnimationCollapseDirective = (_NzAnimationCollapseDirective = class NzAnimationCollapseDirective {
	constructor() {
		_defineProperty(this, "elementRef", inject(ElementRef));
		_defineProperty(this, "noAnimation", inject(NzNoAnimationDirective, {
			optional: true,
			host: true
		}));
		_defineProperty(this, "animationEnabled", isAnimationEnabled(() => {
			var _this$noAnimation;
			return !((_this$noAnimation = this.noAnimation) === null || _this$noAnimation === void 0 ? void 0 : _this$noAnimation.nzNoAnimation());
		}));
		_defineProperty(this, "open", input(false, ...ngDevMode ? [{ debugName: "open" }] : /* istanbul ignore next */ []));
		_defineProperty(this, "leavedClassName", input("", ...ngDevMode ? [{ debugName: "leavedClassName" }] : /* istanbul ignore next */ []));
		_defineProperty(this, "firstRender", true);
		effect(() => {
			const open = this.open();
			const animationEnabled = this.animationEnabled() && !this.firstRender;
			const element = this.elementRef.nativeElement;
			const leavedClassName = this.leavedClassName();
			if (open && leavedClassName) element.classList.remove(leavedClassName);
			if (animationEnabled) {
				element.classList.add(COLLAPSE_MOTION_CLASS);
				if (open) requestAnimationFrame(() => {
					const scrollHeight = this.getActualScrollHeight(element);
					element.style.height = coerceCssPixelValue(scrollHeight);
					element.style.opacity = "1";
				});
				else {
					const scrollHeight = this.getActualScrollHeight(element);
					element.style.height = coerceCssPixelValue(scrollHeight);
					requestAnimationFrame(() => {
						element.style.height = coerceCssPixelValue(0);
						element.style.opacity = "0";
					});
				}
			} else if (open) {
				element.style.height = "auto";
				element.style.opacity = "1";
			} else {
				element.style.height = coerceCssPixelValue(0);
				element.style.opacity = "0";
				if (leavedClassName) element.classList.add(leavedClassName);
			}
			this.firstRender = false;
		});
	}
	getActualScrollHeight(element) {
		return Array.from(element.children).reduce((acc, child) => acc + child.offsetHeight, 0);
	}
	onTransitionEnd(event) {
		if (!this.animationEnabled() || event.target !== this.elementRef.nativeElement) return;
		if (this.open()) this.elementRef.nativeElement.style.height = "auto";
		else if (this.leavedClassName()) this.elementRef.nativeElement.classList.add(this.leavedClassName());
		this.elementRef.nativeElement.classList.remove(COLLAPSE_MOTION_CLASS);
	}
}, _defineProperty(_NzAnimationCollapseDirective, "ɵfac", function NzAnimationCollapseDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzAnimationCollapseDirective)();
}), _defineProperty(_NzAnimationCollapseDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzAnimationCollapseDirective,
	selectors: [[
		"",
		"animation-collapse",
		""
	]],
	hostBindings: function NzAnimationCollapseDirective_HostBindings(rf, ctx) {
		if (rf & 1) ɵɵlistener("transitionend", function NzAnimationCollapseDirective_transitionend_HostBindingHandler($event) {
			return ctx.onTransitionEnd($event);
		});
	},
	inputs: {
		open: [1, "open"],
		leavedClassName: [1, "leavedClassName"]
	}
})), _NzAnimationCollapseDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzAnimationCollapseDirective, [{
		type: Directive,
		args: [{
			selector: "[animation-collapse]",
			host: { "(transitionend)": "onTransitionEnd($event)" }
		}]
	}], () => [], {
		open: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "open",
				required: false
			}]
		}],
		leavedClassName: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "leavedClassName",
				required: false
			}]
		}]
	});
})();
var NzAnimationTreeCollapseService = (_NzAnimationTreeCollapseService = class NzAnimationTreeCollapseService {
	constructor() {
		_defineProperty(this, "firstRender", true);
		_defineProperty(this, "virtualScroll", false);
		_defineProperty(this, "animationDone$", new Subject());
		this.animationDone$.pipe(debounceTime(50), take(1)).subscribe(() => {
			this.firstRender = false;
		});
	}
}, _defineProperty(_NzAnimationTreeCollapseService, "ɵfac", function NzAnimationTreeCollapseService_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzAnimationTreeCollapseService)();
}), _defineProperty(_NzAnimationTreeCollapseService, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _NzAnimationTreeCollapseService,
	factory: _NzAnimationTreeCollapseService.ɵfac
})), _NzAnimationTreeCollapseService);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzAnimationTreeCollapseService, [{ type: Injectable }], () => [], null);
})();
var NzAnimationTreeCollapseDirective = (_NzAnimationTreeCollapseDirective = class NzAnimationTreeCollapseDirective {
	constructor() {
		_defineProperty(this, "treeCollapseService", inject(NzAnimationTreeCollapseService, { optional: true }));
		_defineProperty(this, "noAnimation", inject(NzNoAnimationDirective, {
			optional: true,
			host: true
		}));
		_defineProperty(this, "animationEnabled", isAnimationEnabled(() => {
			var _this$noAnimation2, _this$treeCollapseSer, _this$treeCollapseSer2;
			return !((_this$noAnimation2 = this.noAnimation) === null || _this$noAnimation2 === void 0 ? void 0 : _this$noAnimation2.nzNoAnimation()) && !((_this$treeCollapseSer = (_this$treeCollapseSer2 = this.treeCollapseService) === null || _this$treeCollapseSer2 === void 0 ? void 0 : _this$treeCollapseSer2.virtualScroll) !== null && _this$treeCollapseSer !== void 0 ? _this$treeCollapseSer : false);
		}));
	}
	get firstRender() {
		var _this$treeCollapseSer3, _this$treeCollapseSer4;
		return (_this$treeCollapseSer3 = (_this$treeCollapseSer4 = this.treeCollapseService) === null || _this$treeCollapseSer4 === void 0 ? void 0 : _this$treeCollapseSer4.firstRender) !== null && _this$treeCollapseSer3 !== void 0 ? _this$treeCollapseSer3 : false;
	}
	onAnimationEnter(event) {
		if (!this.animationEnabled() || this.firstRender) {
			var _this$treeCollapseSer5;
			(_this$treeCollapseSer5 = this.treeCollapseService) === null || _this$treeCollapseSer5 === void 0 || _this$treeCollapseSer5.animationDone$.next();
			event.animationComplete();
			return;
		}
		const element = event.target;
		element.style.height = coerceCssPixelValue(0);
		element.style.opacity = "0";
		element.classList.add(COLLAPSE_MOTION_CLASS);
		const onTransitionEnd = (e) => {
			if (e.propertyName !== "height") return;
			element.removeEventListener("transitionend", onTransitionEnd);
			element.style.height = "auto";
			element.classList.remove(COLLAPSE_MOTION_CLASS);
			event.animationComplete();
		};
		requestAnimationFrame(() => {
			element.style.height = coerceCssPixelValue(element.scrollHeight);
			element.style.opacity = "1";
		});
		element.addEventListener("transitionend", onTransitionEnd);
	}
	onAnimationLeave(event) {
		if (!this.animationEnabled()) {
			event.animationComplete();
			return;
		}
		const element = event.target;
		element.style.height = coerceCssPixelValue(element.scrollHeight);
		element.style.opacity = "1";
		element.classList.add(COLLAPSE_MOTION_CLASS);
		const onTransitionEnd = (e) => {
			if (e.propertyName !== "height") return;
			element.removeEventListener("transitionend", onTransitionEnd);
			event.animationComplete();
		};
		requestAnimationFrame(() => {
			element.style.height = coerceCssPixelValue(0);
			element.style.opacity = "0";
			element.style.marginBottom = "0";
		});
		element.addEventListener("transitionend", onTransitionEnd);
	}
}, _defineProperty(_NzAnimationTreeCollapseDirective, "ɵfac", function NzAnimationTreeCollapseDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzAnimationTreeCollapseDirective)();
}), _defineProperty(_NzAnimationTreeCollapseDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzAnimationTreeCollapseDirective,
	selectors: [[
		"",
		"animation-tree-collapse",
		""
	]],
	hostBindings: function NzAnimationTreeCollapseDirective_HostBindings(rf, ctx) {
		if (rf & 1) {
			ɵɵanimateEnterListener(function NzAnimationTreeCollapseDirective_animateenter_HostBindingHandler($event) {
				return ctx.onAnimationEnter($event);
			});
			ɵɵanimateLeaveListener(function NzAnimationTreeCollapseDirective_animateleave_HostBindingHandler($event) {
				return ctx.onAnimationLeave($event);
			});
		}
	}
})), _NzAnimationTreeCollapseDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzAnimationTreeCollapseDirective, [{
		type: Directive,
		args: [{
			selector: "[animation-tree-collapse]",
			host: {
				"(animate.enter)": "onAnimationEnter($event)",
				"(animate.leave)": "onAnimationLeave($event)"
			}
		}]
	}], null, null);
})();
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-drawer.mjs
var _NzDrawerContentDirective = class NzDrawerContentDirective {
	constructor() {
		_defineProperty(this, "templateRef", inject(TemplateRef));
	}
};
var _NzDrawerFooterDirective;
var _NzDrawerService;
var _NzDrawerModule;
var NzDrawerContentDirective = (_defineProperty(_NzDrawerContentDirective, "ɵfac", function NzDrawerContentDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzDrawerContentDirective)();
}), _defineProperty(_NzDrawerContentDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzDrawerContentDirective,
	selectors: [[
		"",
		"nzDrawerContent",
		""
	]],
	exportAs: ["nzDrawerContent"]
})), _NzDrawerContentDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzDrawerContentDirective, [{
		type: Directive,
		args: [{
			selector: "[nzDrawerContent]",
			exportAs: "nzDrawerContent"
		}]
	}], null, null);
})();
var NzDrawerRef = class {};
var NzDrawerFooterDirective = (_NzDrawerFooterDirective = class NzDrawerFooterDirective {
	constructor() {
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "drawerRef", inject(NzDrawerRef, { optional: true }));
		inject(DestroyRef).onDestroy(() => {
			var _this$drawerRef;
			if (((_this$drawerRef = this.drawerRef) === null || _this$drawerRef === void 0 ? void 0 : _this$drawerRef.nzFooter) === this.templateRef) this.drawerRef.updateConfig({ nzFooter: void 0 });
		});
	}
	ngOnInit() {
		var _this$drawerRef2;
		(_this$drawerRef2 = this.drawerRef) === null || _this$drawerRef2 === void 0 || _this$drawerRef2.updateConfig({ nzFooter: this.templateRef });
	}
}, _defineProperty(_NzDrawerFooterDirective, "ɵfac", function NzDrawerFooterDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzDrawerFooterDirective)();
}), _defineProperty(_NzDrawerFooterDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzDrawerFooterDirective,
	selectors: [[
		"",
		"nzDrawerFooter",
		""
	]],
	exportAs: ["nzDrawerFooter"]
})), _NzDrawerFooterDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzDrawerFooterDirective, [{
		type: Directive,
		args: [{
			selector: "[nzDrawerFooter]",
			exportAs: "nzDrawerFooter"
		}]
	}], () => [], null);
})();
var DRAWER_DEFAULT_SIZE = 378;
var DRAWER_LARGE_SIZE = 736;
var NZ_DRAWER_DATA = new InjectionToken(typeof ngDevMode !== "undefined" && ngDevMode ? "nz-drawer-data" : "");
var DRAWER_ANIMATE_DURATION = 300;
var NZ_CONFIG_MODULE_NAME = "drawer";
var NzDrawerComponent = (() => {
	var _NzDrawerComponent;
	let _classSuper = NzDrawerRef;
	let _nzMaskClosable_decorators;
	let _nzMaskClosable_initializers = [];
	let _nzMaskClosable_extraInitializers = [];
	let _nzMask_decorators;
	let _nzMask_initializers = [];
	let _nzMask_extraInitializers = [];
	let _nzCloseOnNavigation_decorators;
	let _nzCloseOnNavigation_initializers = [];
	let _nzCloseOnNavigation_extraInitializers = [];
	let _nzDirection_decorators;
	let _nzDirection_initializers = [];
	let _nzDirection_extraInitializers = [];
	return _NzDrawerComponent = class NzDrawerComponent extends _classSuper {
		get nzFooter() {
			return this.footer();
		}
		set nzFooter(value) {
			this.footer.set(value);
		}
		set nzVisible(value) {
			this.isOpen = value;
		}
		get nzVisible() {
			return this.isOpen;
		}
		get offsetTransform() {
			if (!this.isOpen || this.nzOffsetX + this.nzOffsetY === 0) return null;
			switch (this.nzPlacement) {
				case "left": return `translateX(${this.nzOffsetX}px)`;
				case "right": return `translateX(-${this.nzOffsetX}px)`;
				case "top": return `translateY(${this.nzOffsetY}px)`;
				case "bottom": return `translateY(-${this.nzOffsetY}px)`;
			}
		}
		get transform() {
			if (this.isOpen) return null;
			switch (this.nzPlacement) {
				case "left": return `translateX(-100%)`;
				case "right": return `translateX(100%)`;
				case "top": return `translateY(-100%)`;
				case "bottom": return `translateY(100%)`;
			}
		}
		get width() {
			if (this.isLeftOrRight) {
				const defaultWidth = this.nzSize === "large" ? 736 : 378;
				return this.nzWidth === void 0 ? toCssPixel(defaultWidth) : toCssPixel(this.nzWidth);
			}
			return null;
		}
		get height() {
			if (!this.isLeftOrRight) {
				const defaultHeight = this.nzSize === "large" ? 736 : 378;
				return this.nzHeight === void 0 ? toCssPixel(defaultHeight) : toCssPixel(this.nzHeight);
			}
			return null;
		}
		get isLeftOrRight() {
			return this.nzPlacement === "left" || this.nzPlacement === "right";
		}
		get afterOpen() {
			return this.nzAfterOpen.asObservable();
		}
		get afterClose() {
			return this.nzAfterClose.asObservable();
		}
		get isNzContentTemplateRef() {
			return isTemplateRef(this.nzContent);
		}
		constructor() {
			super();
			_defineProperty(this, "renderer", inject(Renderer2));
			_defineProperty(this, "injector", inject(Injector));
			_defineProperty(this, "cdr", inject(ChangeDetectorRef));
			_defineProperty(this, "focusTrapFactory", inject(FocusTrapFactory));
			_defineProperty(this, "viewContainerRef", inject(ViewContainerRef));
			_defineProperty(this, "overlayKeyboardDispatcher", inject(OverlayKeyboardDispatcher));
			_defineProperty(this, "directionality", inject(Directionality));
			_defineProperty(this, "destroyRef", inject(DestroyRef));
			_defineProperty(this, "document", inject(DOCUMENT));
			_defineProperty(this, "location", inject(Location, { optional: true }));
			_defineProperty(this, "_nzModuleName", NZ_CONFIG_MODULE_NAME);
			_defineProperty(this, "nzContent", void 0);
			_defineProperty(this, "nzCloseIcon", "close");
			_defineProperty(this, "nzClosable", true);
			_defineProperty(this, "nzMaskClosable", __runInitializers(this, _nzMaskClosable_initializers, true));
			_defineProperty(this, "nzMask", (__runInitializers(this, _nzMaskClosable_extraInitializers), __runInitializers(this, _nzMask_initializers, true)));
			_defineProperty(this, "nzCloseOnNavigation", (__runInitializers(this, _nzMask_extraInitializers), __runInitializers(this, _nzCloseOnNavigation_initializers, true)));
			_defineProperty(this, "nzNoAnimation", (__runInitializers(this, _nzCloseOnNavigation_extraInitializers), false));
			_defineProperty(this, "nzKeyboard", true);
			_defineProperty(this, "nzTitle", void 0);
			_defineProperty(this, "nzExtra", void 0);
			_defineProperty(this, "footer", signal(void 0, ...ngDevMode ? [{ debugName: "footer" }] : /* istanbul ignore next */ []));
			_defineProperty(this, "nzOnCancel", void 0);
			_defineProperty(this, "nzPlacement", "right");
			_defineProperty(this, "nzSize", "default");
			_defineProperty(this, "nzMaskStyle", {});
			_defineProperty(this, "nzBodyStyle", {});
			_defineProperty(this, "nzWrapClassName", void 0);
			_defineProperty(this, "nzWidth", void 0);
			_defineProperty(this, "nzHeight", void 0);
			_defineProperty(this, "nzZIndex", 1e3);
			_defineProperty(this, "nzOffsetX", 0);
			_defineProperty(this, "nzOffsetY", 0);
			_defineProperty(this, "componentInstance", null);
			_defineProperty(this, "componentRef", null);
			_defineProperty(this, "nzOnViewInit", new EventEmitter());
			_defineProperty(this, "nzOnClose", new EventEmitter());
			_defineProperty(this, "nzVisibleChange", new EventEmitter());
			_defineProperty(this, "drawerTemplate", void 0);
			_defineProperty(this, "bodyPortalOutlet", void 0);
			_defineProperty(this, "contentFromContentChild", void 0);
			_defineProperty(this, "previouslyFocusedElement", void 0);
			_defineProperty(this, "placementChanging", false);
			_defineProperty(this, "placementChangeTimeoutId", void 0);
			_defineProperty(this, "nzContentParams", void 0);
			_defineProperty(this, "nzData", void 0);
			_defineProperty(this, "overlayRef", void 0);
			_defineProperty(this, "portal", void 0);
			_defineProperty(this, "focusTrap", void 0);
			_defineProperty(this, "isOpen", false);
			_defineProperty(this, "inAnimation", false);
			_defineProperty(this, "templateContext", {
				$implicit: void 0,
				drawerRef: this
			});
			_defineProperty(this, "isTemplateRef", isTemplateRef);
			_defineProperty(this, "maskAnimationEnter", withAnimationCheck(() => "ant-drawer-mask-motion-enter"));
			_defineProperty(this, "maskAnimationLeave", withAnimationCheck(() => "ant-drawer-mask-motion-leave"));
			_defineProperty(this, "nzAfterOpen", new Subject());
			_defineProperty(this, "nzAfterClose", new Subject());
			_defineProperty(this, "nzDirection", __runInitializers(this, _nzDirection_initializers, void 0));
			_defineProperty(this, "dir", (__runInitializers(this, _nzDirection_extraInitializers), () => this.nzDirection || this.directionality.valueSignal()));
			this.destroyRef.onDestroy(() => {
				clearTimeout(this.placementChangeTimeoutId);
				this.disposeOverlay();
			});
		}
		ngOnInit() {
			this.attachOverlay();
			this.subscribeToNavigation();
			this.updateOverlayStyle();
			this.updateBodyOverflow();
			this.templateContext = {
				$implicit: this.nzData || this.nzContentParams,
				drawerRef: this
			};
			this.cdr.detectChanges();
		}
		ngAfterViewInit() {
			this.attachBodyContent();
			if (this.nzOnViewInit.observers.length) setTimeout(() => {
				this.nzOnViewInit.emit();
			});
		}
		ngOnChanges(changes) {
			const { nzPlacement, nzVisible } = changes;
			if (nzVisible) {
				if (changes.nzVisible.currentValue) this.open();
				else this.close();
			}
			if (nzPlacement && !nzPlacement.isFirstChange()) this.triggerPlacementChangeCycleOnce();
		}
		getAnimationDuration() {
			return this.nzNoAnimation ? 0 : 300;
		}
		triggerPlacementChangeCycleOnce() {
			if (!this.nzNoAnimation) {
				this.placementChanging = true;
				this.cdr.markForCheck();
				clearTimeout(this.placementChangeTimeoutId);
				this.placementChangeTimeoutId = setTimeout(() => {
					this.placementChanging = false;
					this.cdr.markForCheck();
				}, this.getAnimationDuration());
			}
		}
		close(result) {
			this.isOpen = false;
			this.inAnimation = true;
			this.nzVisibleChange.emit(false);
			this.updateOverlayStyle();
			this.overlayKeyboardDispatcher.remove(this.overlayRef);
			this.cdr.detectChanges();
			setTimeout(() => {
				this.updateBodyOverflow();
				this.restoreFocus();
				this.inAnimation = false;
				this.cdr.markForCheck();
				this.nzAfterClose.next(result);
				this.nzAfterClose.complete();
				this.componentInstance = null;
				this.componentRef = null;
			}, this.getAnimationDuration());
		}
		open() {
			this.attachOverlay();
			this.isOpen = true;
			this.inAnimation = true;
			this.nzVisibleChange.emit(true);
			this.overlayKeyboardDispatcher.add(this.overlayRef);
			this.updateOverlayStyle();
			this.updateBodyOverflow();
			this.savePreviouslyFocusedElement();
			this.trapFocus();
			this.cdr.detectChanges();
			setTimeout(() => {
				this.inAnimation = false;
				this.cdr.detectChanges();
				this.nzAfterOpen.next();
			}, this.getAnimationDuration());
		}
		getContentComponent() {
			return this.componentInstance;
		}
		getContentComponentRef() {
			return this.componentRef;
		}
		updateConfig(options) {
			const previousPlacement = this.nzPlacement;
			Object.assign(this, options);
			if (this.overlayRef && this.nzPlacement !== previousPlacement) this.triggerPlacementChangeCycleOnce();
			if (this.overlayRef) overlayZIndexSetter(this.overlayRef, this.nzZIndex);
			this.cdr.markForCheck();
		}
		closeClick() {
			this.nzOnClose.emit();
		}
		maskClick() {
			if (this.nzMaskClosable && this.nzMask) this.nzOnClose.emit();
		}
		attachBodyContent() {
			this.bodyPortalOutlet.dispose();
			if (this.nzContent instanceof Type) {
				var _reflectComponentType;
				const childInjector = Injector.create({
					parent: this.injector,
					providers: [{
						provide: NzDrawerRef,
						useValue: this
					}, {
						provide: NZ_DRAWER_DATA,
						useValue: this.nzData
					}]
				});
				const componentPortal = new ComponentPortal(this.nzContent, null, childInjector);
				this.componentRef = this.bodyPortalOutlet.attachComponentPortal(componentPortal);
				this.componentInstance = this.componentRef.instance;
				const contentParams = this.nzData || this.nzContentParams;
				const signalInputNames = new Set((_reflectComponentType = reflectComponentType(this.nzContent)) === null || _reflectComponentType === void 0 ? void 0 : _reflectComponentType.inputs.filter((input) => input.isSignal).map((input) => input.propName));
				for (const [key, value] of Object.entries(contentParams !== null && contentParams !== void 0 ? contentParams : {})) if (!signalInputNames.has(key)) {
					const instance = this.componentRef.instance;
					instance[key] = value;
				}
				this.componentRef.changeDetectorRef.detectChanges();
			}
		}
		attachOverlay() {
			if (!this.overlayRef) {
				this.portal = new TemplatePortal(this.drawerTemplate, this.viewContainerRef);
				this.overlayRef = createOverlayRef(this.injector, {
					positionStrategy: createGlobalPositionStrategy(this.injector),
					scrollStrategy: createBlockScrollStrategy(this.injector)
				});
				overlayZIndexSetter(this.overlayRef, this.nzZIndex);
			}
			if (this.overlayRef && !this.overlayRef.hasAttached()) {
				this.overlayRef.attach(this.portal);
				this.overlayRef.keydownEvents().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
					if (event.keyCode === 27 && this.isOpen && this.nzKeyboard) this.nzOnClose.emit();
				});
				this.overlayRef.detachments().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
					this.close();
					this.disposeOverlay();
				});
			}
		}
		subscribeToNavigation() {
			var _this$location;
			const subscription = (_this$location = this.location) === null || _this$location === void 0 ? void 0 : _this$location.subscribe(() => {
				if (this.nzCloseOnNavigation) this.disposeOverlay();
			});
			this.destroyRef.onDestroy(() => subscription === null || subscription === void 0 ? void 0 : subscription.unsubscribe());
		}
		disposeOverlay() {
			var _this$overlayRef;
			(_this$overlayRef = this.overlayRef) === null || _this$overlayRef === void 0 || _this$overlayRef.dispose();
			this.overlayRef = null;
		}
		updateOverlayStyle() {
			if (this.overlayRef && this.overlayRef.overlayElement) this.renderer.setStyle(this.overlayRef.overlayElement, "pointer-events", this.isOpen ? "auto" : "none");
		}
		updateBodyOverflow() {
			if (this.overlayRef) {
				if (this.isOpen) this.overlayRef.getConfig().scrollStrategy.enable();
				else this.overlayRef.getConfig().scrollStrategy.disable();
			}
		}
		savePreviouslyFocusedElement() {
			if (this.document && !this.previouslyFocusedElement) {
				var _this$previouslyFocus;
				this.previouslyFocusedElement = this.document.activeElement;
				(_this$previouslyFocus = this.previouslyFocusedElement) === null || _this$previouslyFocus === void 0 || _this$previouslyFocus.blur();
			}
		}
		trapFocus() {
			if (!this.focusTrap && this.overlayRef && this.overlayRef.overlayElement) {
				this.focusTrap = this.focusTrapFactory.create(this.overlayRef.overlayElement);
				this.focusTrap.focusInitialElement();
			}
		}
		restoreFocus() {
			if (this.previouslyFocusedElement) {
				this.previouslyFocusedElement.focus();
				this.previouslyFocusedElement = void 0;
			}
			if (this.focusTrap) this.focusTrap.destroy();
		}
	}, (() => {
		var _classSuper$Symbol$me;
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create((_classSuper$Symbol$me = _classSuper[Symbol.metadata]) !== null && _classSuper$Symbol$me !== void 0 ? _classSuper$Symbol$me : null) : void 0;
		_nzMaskClosable_decorators = [WithConfig()];
		_nzMask_decorators = [WithConfig()];
		_nzCloseOnNavigation_decorators = [WithConfig()];
		_nzDirection_decorators = [WithConfig()];
		__esDecorate(null, null, _nzMaskClosable_decorators, {
			kind: "field",
			name: "nzMaskClosable",
			static: false,
			private: false,
			access: {
				has: (obj) => "nzMaskClosable" in obj,
				get: (obj) => obj.nzMaskClosable,
				set: (obj, value) => {
					obj.nzMaskClosable = value;
				}
			},
			metadata: _metadata
		}, _nzMaskClosable_initializers, _nzMaskClosable_extraInitializers);
		__esDecorate(null, null, _nzMask_decorators, {
			kind: "field",
			name: "nzMask",
			static: false,
			private: false,
			access: {
				has: (obj) => "nzMask" in obj,
				get: (obj) => obj.nzMask,
				set: (obj, value) => {
					obj.nzMask = value;
				}
			},
			metadata: _metadata
		}, _nzMask_initializers, _nzMask_extraInitializers);
		__esDecorate(null, null, _nzCloseOnNavigation_decorators, {
			kind: "field",
			name: "nzCloseOnNavigation",
			static: false,
			private: false,
			access: {
				has: (obj) => "nzCloseOnNavigation" in obj,
				get: (obj) => obj.nzCloseOnNavigation,
				set: (obj, value) => {
					obj.nzCloseOnNavigation = value;
				}
			},
			metadata: _metadata
		}, _nzCloseOnNavigation_initializers, _nzCloseOnNavigation_extraInitializers);
		__esDecorate(null, null, _nzDirection_decorators, {
			kind: "field",
			name: "nzDirection",
			static: false,
			private: false,
			access: {
				has: (obj) => "nzDirection" in obj,
				get: (obj) => obj.nzDirection,
				set: (obj, value) => {
					obj.nzDirection = value;
				}
			},
			metadata: _metadata
		}, _nzDirection_initializers, _nzDirection_extraInitializers);
		if (_metadata) Object.defineProperty(_NzDrawerComponent, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _defineProperty(_NzDrawerComponent, "ɵfac", function NzDrawerComponent_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || _NzDrawerComponent)();
	}), _defineProperty(_NzDrawerComponent, "ɵcmp", (function() {
		const _c0 = ["drawerTemplate"];
		function NzDrawerComponent_ng_template_0_Conditional_1_Template(rf, ctx) {
			if (rf & 1) {
				const _r1 = ɵɵgetCurrentView();
				ɵɵelementStart(0, "div", 10);
				ɵɵanimateLeave(function NzDrawerComponent_ng_template_0_Conditional_1_Template_animateleave_cb() {
					ɵɵrestoreView(_r1);
					const ctx_r1 = ɵɵnextContext(2);
					return ɵɵresetView(ctx_r1.maskAnimationLeave());
				});
				ɵɵanimateEnter(function NzDrawerComponent_ng_template_0_Conditional_1_Template_animateenter_cb() {
					ɵɵrestoreView(_r1);
					const ctx_r1 = ɵɵnextContext(2);
					return ɵɵresetView(ctx_r1.maskAnimationEnter());
				});
				ɵɵlistener("click", function NzDrawerComponent_ng_template_0_Conditional_1_Template_div_click_0_listener() {
					ɵɵrestoreView(_r1);
					const ctx_r1 = ɵɵnextContext(2);
					return ɵɵresetView(ctx_r1.maskClick());
				});
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(2);
				ɵɵstyleMap(ctx_r1.nzMaskStyle);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_2_ng_container_1_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementContainerStart(0);
				ɵɵelement(1, "nz-icon", 18);
				ɵɵelementContainerEnd();
			}
			if (rf & 2) {
				const closeIcon_r4 = ctx.$implicit;
				ɵɵadvance();
				ɵɵproperty("nzType", closeIcon_r4);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_2_Template(rf, ctx) {
			if (rf & 1) {
				const _r3 = ɵɵgetCurrentView();
				ɵɵelementStart(0, "button", 16);
				ɵɵlistener("click", function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_2_Template_button_click_0_listener() {
					ɵɵrestoreView(_r3);
					const ctx_r1 = ɵɵnextContext(3);
					return ɵɵresetView(ctx_r1.closeClick());
				});
				ɵɵtemplate(1, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_2_ng_container_1_Template, 2, 1, "ng-container", 17);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(3);
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx_r1.nzCloseIcon);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_3_ng_container_1_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementContainerStart(0);
				ɵɵtext(1);
				ɵɵelementContainerEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(4);
				ɵɵadvance();
				ɵɵtextInterpolate(ctx_r1.nzTitle);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_3_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 14);
				ɵɵtemplate(1, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_3_ng_container_1_Template, 2, 1, "ng-container", 17);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(3);
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx_r1.nzTitle);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_4_ng_container_1_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementContainerStart(0);
				ɵɵtext(1);
				ɵɵelementContainerEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(4);
				ɵɵadvance();
				ɵɵtextInterpolate(ctx_r1.nzExtra);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Conditional_4_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 15);
				ɵɵtemplate(1, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_4_ng_container_1_Template, 2, 1, "ng-container", 17);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(3);
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx_r1.nzExtra);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_5_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 11)(1, "div", 12);
				ɵɵconditionalCreate(2, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_2_Template, 2, 1, "button", 13);
				ɵɵconditionalCreate(3, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_3_Template, 2, 1, "div", 14);
				ɵɵelementEnd();
				ɵɵconditionalCreate(4, NzDrawerComponent_ng_template_0_Conditional_5_Conditional_4_Template, 2, 1, "div", 15);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(2);
				ɵɵclassProp("ant-drawer-header-close-only", !ctx_r1.nzTitle);
				ɵɵadvance(2);
				ɵɵconditional(ctx_r1.nzClosable ? 2 : -1);
				ɵɵadvance();
				ɵɵconditional(ctx_r1.nzTitle ? 3 : -1);
				ɵɵadvance();
				ɵɵconditional(ctx_r1.nzExtra ? 4 : -1);
			}
		}
		function NzDrawerComponent_ng_template_0_ng_template_7_Template(rf, ctx) {}
		function NzDrawerComponent_ng_template_0_Conditional_8_Conditional_0_ng_container_0_Template(rf, ctx) {
			if (rf & 1) ɵɵelementContainer(0);
		}
		function NzDrawerComponent_ng_template_0_Conditional_8_Conditional_0_Template(rf, ctx) {
			if (rf & 1) ɵɵtemplate(0, NzDrawerComponent_ng_template_0_Conditional_8_Conditional_0_ng_container_0_Template, 1, 0, "ng-container", 19);
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(3);
				ɵɵproperty("ngTemplateOutlet", ctx_r1.nzContent)("ngTemplateOutletContext", ctx_r1.templateContext);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_8_Template(rf, ctx) {
			if (rf & 1) ɵɵconditionalCreate(0, NzDrawerComponent_ng_template_0_Conditional_8_Conditional_0_Template, 1, 2, "ng-container");
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(2);
				ɵɵconditional(ctx_r1.isTemplateRef(ctx_r1.nzContent) ? 0 : -1);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_9_ng_template_0_Template(rf, ctx) {}
		function NzDrawerComponent_ng_template_0_Conditional_9_Template(rf, ctx) {
			if (rf & 1) ɵɵtemplate(0, NzDrawerComponent_ng_template_0_Conditional_9_ng_template_0_Template, 0, 0, "ng-template", 8);
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(2);
				ɵɵproperty("ngTemplateOutlet", ctx_r1.contentFromContentChild);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_10_ng_container_1_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementContainerStart(0);
				ɵɵtext(1);
				ɵɵelementContainerEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(3);
				ɵɵadvance();
				ɵɵtextInterpolate(ctx_r1.nzFooter);
			}
		}
		function NzDrawerComponent_ng_template_0_Conditional_10_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 9);
				ɵɵtemplate(1, NzDrawerComponent_ng_template_0_Conditional_10_ng_container_1_Template, 2, 1, "ng-container", 17);
				ɵɵelementEnd();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext(2);
				ɵɵadvance();
				ɵɵproperty("nzStringTemplateOutlet", ctx_r1.nzFooter);
			}
		}
		function NzDrawerComponent_ng_template_0_Template(rf, ctx) {
			if (rf & 1) {
				ɵɵelementStart(0, "div", 1);
				ɵɵconditionalCreate(1, NzDrawerComponent_ng_template_0_Conditional_1_Template, 1, 2, "div", 2);
				ɵɵelementStart(2, "div")(3, "div", 3)(4, "div", 4);
				ɵɵconditionalCreate(5, NzDrawerComponent_ng_template_0_Conditional_5_Template, 5, 5, "div", 5);
				ɵɵelementStart(6, "div", 6);
				ɵɵtemplate(7, NzDrawerComponent_ng_template_0_ng_template_7_Template, 0, 0, "ng-template", 7);
				ɵɵconditionalCreate(8, NzDrawerComponent_ng_template_0_Conditional_8_Template, 1, 1)(9, NzDrawerComponent_ng_template_0_Conditional_9_Template, 1, 1, null, 8);
				ɵɵelementEnd();
				ɵɵconditionalCreate(10, NzDrawerComponent_ng_template_0_Conditional_10_Template, 2, 1, "div", 9);
				ɵɵelementEnd()()()();
			}
			if (rf & 2) {
				const ctx_r1 = ɵɵnextContext();
				ɵɵstyleProp("transform", ctx_r1.offsetTransform)("transition", ctx_r1.placementChanging ? "none" : null)("z-index", ctx_r1.nzZIndex);
				ɵɵclassProp("ant-drawer-rtl", ctx_r1.dir() === "rtl")("ant-drawer-open", ctx_r1.isOpen)("no-mask", !ctx_r1.nzMask)("ant-drawer-top", ctx_r1.nzPlacement === "top")("ant-drawer-bottom", ctx_r1.nzPlacement === "bottom")("ant-drawer-right", ctx_r1.nzPlacement === "right")("ant-drawer-left", ctx_r1.nzPlacement === "left");
				ɵɵproperty("nzNoAnimation", ctx_r1.nzNoAnimation);
				ɵɵadvance();
				ɵɵconditional(ctx_r1.nzMask && ctx_r1.isOpen ? 1 : -1);
				ɵɵadvance();
				ɵɵclassMap(ɵɵinterpolate1("ant-drawer-content-wrapper ", ctx_r1.nzWrapClassName));
				ɵɵstyleProp("width", ctx_r1.width)("height", ctx_r1.height)("transform", ctx_r1.transform)("transition", ctx_r1.placementChanging ? "none" : null);
				ɵɵadvance(2);
				ɵɵstyleProp("height", ctx_r1.isLeftOrRight ? "100%" : null);
				ɵɵadvance();
				ɵɵconditional(ctx_r1.nzTitle || ctx_r1.nzClosable ? 5 : -1);
				ɵɵadvance();
				ɵɵstyleMap(ctx_r1.nzBodyStyle);
				ɵɵadvance(2);
				ɵɵconditional(ctx_r1.nzContent ? 8 : ctx_r1.contentFromContentChild && (ctx_r1.isOpen || ctx_r1.inAnimation) ? 9 : -1);
				ɵɵadvance(2);
				ɵɵconditional(ctx_r1.nzFooter ? 10 : -1);
			}
		}
		return /*@__PURE__*/ ɵɵdefineComponent({
			type: _NzDrawerComponent,
			selectors: [["nz-drawer"]],
			contentQueries: function NzDrawerComponent_ContentQueries(rf, ctx, dirIndex) {
				if (rf & 1) ɵɵcontentQuery(dirIndex, NzDrawerContentDirective, 7, TemplateRef);
				if (rf & 2) {
					let _t = void 0;
					ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.contentFromContentChild = _t.first);
				}
			},
			viewQuery: function NzDrawerComponent_Query(rf, ctx) {
				if (rf & 1) ɵɵviewQuery(_c0, 7)(CdkPortalOutlet, 5);
				if (rf & 2) {
					let _t = void 0;
					ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.drawerTemplate = _t.first);
					ɵɵqueryRefresh(_t = ɵɵloadQuery()) && (ctx.bodyPortalOutlet = _t.first);
				}
			},
			inputs: {
				nzContent: "nzContent",
				nzCloseIcon: "nzCloseIcon",
				nzClosable: [
					2,
					"nzClosable",
					"nzClosable",
					booleanAttribute
				],
				nzMaskClosable: [
					2,
					"nzMaskClosable",
					"nzMaskClosable",
					booleanAttribute
				],
				nzMask: [
					2,
					"nzMask",
					"nzMask",
					booleanAttribute
				],
				nzCloseOnNavigation: [
					2,
					"nzCloseOnNavigation",
					"nzCloseOnNavigation",
					booleanAttribute
				],
				nzNoAnimation: [
					2,
					"nzNoAnimation",
					"nzNoAnimation",
					booleanAttribute
				],
				nzKeyboard: [
					2,
					"nzKeyboard",
					"nzKeyboard",
					booleanAttribute
				],
				nzTitle: "nzTitle",
				nzExtra: "nzExtra",
				nzFooter: "nzFooter",
				nzPlacement: "nzPlacement",
				nzSize: "nzSize",
				nzMaskStyle: "nzMaskStyle",
				nzBodyStyle: "nzBodyStyle",
				nzWrapClassName: "nzWrapClassName",
				nzWidth: "nzWidth",
				nzHeight: "nzHeight",
				nzZIndex: "nzZIndex",
				nzOffsetX: "nzOffsetX",
				nzOffsetY: "nzOffsetY",
				nzVisible: [
					2,
					"nzVisible",
					"nzVisible",
					booleanAttribute
				]
			},
			outputs: {
				nzOnViewInit: "nzOnViewInit",
				nzOnClose: "nzOnClose",
				nzVisibleChange: "nzVisibleChange"
			},
			exportAs: ["nzDrawer"],
			features: [
				ɵɵProvidersFeature([{
					provide: NzDrawerRef,
					useExisting: forwardRef(() => _NzDrawerComponent)
				}]),
				ɵɵInheritDefinitionFeature,
				ɵɵNgOnChangesFeature
			],
			decls: 2,
			vars: 0,
			consts: [
				["drawerTemplate", ""],
				[
					1,
					"ant-drawer",
					3,
					"nzNoAnimation"
				],
				[
					1,
					"ant-drawer-mask",
					3,
					"style"
				],
				[1, "ant-drawer-content"],
				[1, "ant-drawer-wrapper-body"],
				[
					1,
					"ant-drawer-header",
					3,
					"ant-drawer-header-close-only"
				],
				[
					"cdkScrollable",
					"",
					1,
					"ant-drawer-body"
				],
				["cdkPortalOutlet", ""],
				[3, "ngTemplateOutlet"],
				[1, "ant-drawer-footer"],
				[
					1,
					"ant-drawer-mask",
					3,
					"click"
				],
				[1, "ant-drawer-header"],
				[1, "ant-drawer-header-title"],
				[
					"aria-label",
					"Close",
					1,
					"ant-drawer-close"
				],
				[1, "ant-drawer-title"],
				[1, "ant-drawer-extra"],
				[
					"aria-label",
					"Close",
					1,
					"ant-drawer-close",
					3,
					"click"
				],
				[4, "nzStringTemplateOutlet"],
				[3, "nzType"],
				[
					4,
					"ngTemplateOutlet",
					"ngTemplateOutletContext"
				]
			],
			template: function NzDrawerComponent_Template(rf, ctx) {
				if (rf & 1) ɵɵtemplate(0, NzDrawerComponent_ng_template_0_Template, 11, 40, "ng-template", null, 0, ɵɵtemplateRefExtractor);
			},
			dependencies: [
				NzNoAnimationDirective,
				NzOutletModule,
				NzStringTemplateOutletDirective,
				NzIconModule,
				NzIconDirective,
				PortalModule,
				CdkPortalOutlet,
				NgTemplateOutlet,
				CdkScrollable
			],
			encapsulation: 2
		});
	})()), _NzDrawerComponent;
})();
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzDrawerComponent, [{
		type: Component,
		args: [{
			selector: "nz-drawer",
			exportAs: "nzDrawer",
			providers: [{
				provide: NzDrawerRef,
				useExisting: forwardRef(() => NzDrawerComponent)
			}],
			imports: [
				NzNoAnimationDirective,
				NzOutletModule,
				NzIconModule,
				PortalModule,
				NgTemplateOutlet,
				CdkScrollable
			],
			template: `
    <ng-template #drawerTemplate>
      <div
        class="ant-drawer"
        [nzNoAnimation]="nzNoAnimation"
        [class.ant-drawer-rtl]="dir() === 'rtl'"
        [class.ant-drawer-open]="isOpen"
        [class.no-mask]="!nzMask"
        [class.ant-drawer-top]="nzPlacement === 'top'"
        [class.ant-drawer-bottom]="nzPlacement === 'bottom'"
        [class.ant-drawer-right]="nzPlacement === 'right'"
        [class.ant-drawer-left]="nzPlacement === 'left'"
        [style.transform]="offsetTransform"
        [style.transition]="placementChanging ? 'none' : null"
        [style.zIndex]="nzZIndex"
      >
        @if (nzMask && isOpen) {
          <div
            class="ant-drawer-mask"
            [animate.enter]="maskAnimationEnter()"
            [animate.leave]="maskAnimationLeave()"
            (click)="maskClick()"
            [style]="nzMaskStyle"
          ></div>
        }
        <div
          class="ant-drawer-content-wrapper {{ nzWrapClassName }}"
          [style.width]="width"
          [style.height]="height"
          [style.transform]="transform"
          [style.transition]="placementChanging ? 'none' : null"
        >
          <div class="ant-drawer-content">
            <div class="ant-drawer-wrapper-body" [style.height]="isLeftOrRight ? '100%' : null">
              @if (nzTitle || nzClosable) {
                <div class="ant-drawer-header" [class.ant-drawer-header-close-only]="!nzTitle">
                  <div class="ant-drawer-header-title">
                    @if (nzClosable) {
                      <button (click)="closeClick()" aria-label="Close" class="ant-drawer-close">
                        <ng-container *nzStringTemplateOutlet="nzCloseIcon; let closeIcon">
                          <nz-icon [nzType]="closeIcon" />
                        </ng-container>
                      </button>
                    }

                    @if (nzTitle) {
                      <div class="ant-drawer-title">
                        <ng-container *nzStringTemplateOutlet="nzTitle">{{ nzTitle }}</ng-container>
                      </div>
                    }
                  </div>
                  @if (nzExtra) {
                    <div class="ant-drawer-extra">
                      <ng-container *nzStringTemplateOutlet="nzExtra">{{ nzExtra }}</ng-container>
                    </div>
                  }
                </div>
              }
              <div class="ant-drawer-body" [style]="nzBodyStyle" cdkScrollable>
                <ng-template cdkPortalOutlet />
                @if (nzContent) {
                  @if (isTemplateRef(nzContent)) {
                    <ng-container *ngTemplateOutlet="nzContent; context: templateContext" />
                  }
                } @else if (contentFromContentChild && (isOpen || inAnimation)) {
                  <ng-template [ngTemplateOutlet]="contentFromContentChild" />
                }
              </div>
              @if (nzFooter) {
                <div class="ant-drawer-footer">
                  <ng-container *nzStringTemplateOutlet="nzFooter">{{ nzFooter }}</ng-container>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </ng-template>
  `
		}]
	}], () => [], {
		nzContent: [{ type: Input }],
		nzCloseIcon: [{ type: Input }],
		nzClosable: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzMaskClosable: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzMask: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzCloseOnNavigation: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzNoAnimation: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzKeyboard: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzTitle: [{ type: Input }],
		nzExtra: [{ type: Input }],
		nzFooter: [{ type: Input }],
		nzPlacement: [{ type: Input }],
		nzSize: [{ type: Input }],
		nzMaskStyle: [{ type: Input }],
		nzBodyStyle: [{ type: Input }],
		nzWrapClassName: [{ type: Input }],
		nzWidth: [{ type: Input }],
		nzHeight: [{ type: Input }],
		nzZIndex: [{ type: Input }],
		nzOffsetX: [{ type: Input }],
		nzOffsetY: [{ type: Input }],
		nzVisible: [{
			type: Input,
			args: [{ transform: booleanAttribute }]
		}],
		nzOnViewInit: [{ type: Output }],
		nzOnClose: [{ type: Output }],
		nzVisibleChange: [{ type: Output }],
		drawerTemplate: [{
			type: ViewChild,
			args: ["drawerTemplate", { static: true }]
		}],
		bodyPortalOutlet: [{
			type: ViewChild,
			args: [CdkPortalOutlet, { static: false }]
		}],
		contentFromContentChild: [{
			type: ContentChild,
			args: [NzDrawerContentDirective, {
				static: true,
				read: TemplateRef
			}]
		}],
		nzDirection: []
	});
})();
var DrawerBuilderForService = class {
	constructor(overlayRef, options) {
		_defineProperty(this, "overlayRef", void 0);
		_defineProperty(this, "options", void 0);
		_defineProperty(this, "drawerRef", void 0);
		_defineProperty(this, "unsubscribe$", new Subject());
		this.overlayRef = overlayRef;
		this.options = options;
		this.drawerRef = this.overlayRef.attach(new ComponentPortal(NzDrawerComponent)).instance;
		this.updateOptions(this.options);
		this.drawerRef.savePreviouslyFocusedElement();
		this.drawerRef.nzOnViewInit.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
			this.drawerRef.open();
		});
		this.drawerRef.nzOnClose.subscribe(() => {
			if (this.drawerRef.nzOnCancel) this.drawerRef.nzOnCancel().then((canClose) => {
				if (canClose !== false) this.drawerRef.close();
			});
			else this.drawerRef.close();
		});
		this.drawerRef.afterClose.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
			this.overlayRef.dispose();
			this.drawerRef = null;
			this.unsubscribe$.next();
			this.unsubscribe$.complete();
		});
	}
	getInstance() {
		return this.drawerRef;
	}
	updateOptions(options) {
		Object.assign(this.drawerRef, options);
	}
};
var NzDrawerService = (_NzDrawerService = class NzDrawerService {
	constructor() {
		_defineProperty(this, "injector", inject(Injector));
	}
	create(options) {
		return new DrawerBuilderForService(createOverlayRef(this.injector), options).getInstance();
	}
}, _defineProperty(_NzDrawerService, "ɵfac", function NzDrawerService_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzDrawerService)();
}), _defineProperty(_NzDrawerService, "ɵprov", /*@__PURE__*/ ɵɵdefineInjectable({
	token: _NzDrawerService,
	factory: _NzDrawerService.ɵfac
})), _NzDrawerService);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzDrawerService, [{ type: Injectable }], null, null);
})();
var NzDrawerModule = (_NzDrawerModule = class NzDrawerModule {}, _defineProperty(_NzDrawerModule, "ɵfac", function NzDrawerModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzDrawerModule)();
}), _defineProperty(_NzDrawerModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzDrawerModule,
	imports: [
		NzDrawerComponent,
		NzDrawerContentDirective,
		NzDrawerFooterDirective
	],
	exports: [
		NzDrawerComponent,
		NzDrawerContentDirective,
		NzDrawerFooterDirective
	]
})), _defineProperty(_NzDrawerModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({
	providers: [NzDrawerService],
	imports: [NzDrawerComponent]
})), _NzDrawerModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzDrawerModule, [{
		type: NgModule,
		args: [{
			imports: [
				NzDrawerComponent,
				NzDrawerContentDirective,
				NzDrawerFooterDirective
			],
			providers: [NzDrawerService],
			exports: [
				NzDrawerComponent,
				NzDrawerContentDirective,
				NzDrawerFooterDirective
			]
		}]
	}], null, null);
})();
export { DRAWER_ANIMATE_DURATION, DRAWER_DEFAULT_SIZE, DRAWER_LARGE_SIZE, DrawerBuilderForService, NZ_DRAWER_DATA, NzDrawerComponent, NzDrawerContentDirective, NzDrawerFooterDirective, NzDrawerModule, NzDrawerRef, NzDrawerService };
