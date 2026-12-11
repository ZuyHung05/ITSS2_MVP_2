import { $n as Output, Er as ViewContainerRef, In as Input, Jl as _defineProperty, Mc as InjectionToken, Ol as signal, Pl as ɵɵdefineInjector, Tc as EventEmitter, Wi as setClassMetadata, ca as ɵɵNgOnChangesFeature, dr as Service, io as ɵɵdefineNgModule, la as ɵɵProvidersFeature, ml as inject, oo as ɵɵdefineService, qn as NgModule, ro as ɵɵdefineDirective, va as ɵɵattribute, vr as TemplateRef, wn as Directive, yc as DOCUMENT } from "./core-D-y2s1QM.js";
import { b as isTemplateRef } from "./ng-zorro-antd-icon-CsiD8B6Q.js";
// node_modules/@angular/cdk/fesm2022/_directionality-chunk.mjs
var _Directionality;
var DIR_DOCUMENT = new InjectionToken("cdk-dir-doc", {
	providedIn: "root",
	factory: () => inject(DOCUMENT)
});
var RTL_LOCALE_PATTERN = /^(ar|ckb|dv|he|iw|fa|nqo|ps|sd|ug|ur|yi|.*[-_](Adlm|Arab|Hebr|Nkoo|Rohg|Thaa))(?!.*[-_](Latn|Cyrl)($|-|_))($|-|_)/i;
function _resolveDirectionality(rawValue) {
	var _navigator;
	const value = (rawValue === null || rawValue === void 0 ? void 0 : rawValue.toLowerCase()) || "";
	if (value === "auto" && typeof navigator !== "undefined" && ((_navigator = navigator) === null || _navigator === void 0 ? void 0 : _navigator.language)) return RTL_LOCALE_PATTERN.test(navigator.language) ? "rtl" : "ltr";
	return value === "rtl" ? "rtl" : "ltr";
}
var Directionality = class {
	get value() {
		return this.valueSignal();
	}
	constructor() {
		_defineProperty(this, "valueSignal", signal("ltr", ...ngDevMode ? [{ debugName: "valueSignal" }] : []));
		_defineProperty(this, "change", new EventEmitter());
		const _document = inject(DIR_DOCUMENT, { optional: true });
		if (_document) {
			const bodyDir = _document.body ? _document.body.dir : null;
			const htmlDir = _document.documentElement ? _document.documentElement.dir : null;
			this.valueSignal.set(_resolveDirectionality(bodyDir || htmlDir || "ltr"));
		}
	}
	ngOnDestroy() {
		this.change.complete();
	}
};
_Directionality = Directionality;
_defineProperty(Directionality, "ɵfac", function Directionality_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _Directionality)();
});
_defineProperty(Directionality, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _Directionality,
	factory: _Directionality.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(Directionality, [{ type: Service }], () => [], null);
})();
// node_modules/@angular/cdk/fesm2022/bidi.mjs
var _Dir;
var _BidiModule;
var Dir = class {
	constructor() {
		_defineProperty(this, "_isInitialized", false);
		_defineProperty(this, "_rawDir", "");
		_defineProperty(this, "change", new EventEmitter());
		_defineProperty(this, "valueSignal", signal("ltr", ...ngDevMode ? [{ debugName: "valueSignal" }] : []));
	}
	get dir() {
		return this.valueSignal();
	}
	set dir(value) {
		const previousValue = this.valueSignal();
		this.valueSignal.set(_resolveDirectionality(value));
		this._rawDir = value;
		if (previousValue !== this.valueSignal() && this._isInitialized) this.change.emit(this.valueSignal());
	}
	get value() {
		return this.dir;
	}
	ngAfterContentInit() {
		this._isInitialized = true;
	}
	ngOnDestroy() {
		this.change.complete();
	}
};
_Dir = Dir;
_defineProperty(Dir, "ɵfac", function Dir_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _Dir)();
});
_defineProperty(Dir, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _Dir,
	selectors: [[
		"",
		"dir",
		""
	]],
	hostVars: 1,
	hostBindings: function Dir_HostBindings(rf, ctx) {
		if (rf & 2) ɵɵattribute("dir", ctx._rawDir);
	},
	inputs: { dir: "dir" },
	outputs: { change: "dirChange" },
	exportAs: ["dir"],
	features: [ɵɵProvidersFeature([{
		provide: Directionality,
		useExisting: _Dir
	}])]
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(Dir, [{
		type: Directive,
		args: [{
			selector: "[dir]",
			providers: [{
				provide: Directionality,
				useExisting: Dir
			}],
			host: { "[attr.dir]": "_rawDir" },
			exportAs: "dir"
		}]
	}], null, {
		change: [{
			type: Output,
			args: ["dirChange"]
		}],
		dir: [{ type: Input }]
	});
})();
var BidiModule = class {};
_BidiModule = BidiModule;
_defineProperty(BidiModule, "ɵfac", function BidiModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _BidiModule)();
});
_defineProperty(BidiModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _BidiModule,
	imports: [Dir],
	exports: [Dir]
}));
_defineProperty(BidiModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BidiModule, [{
		type: NgModule,
		args: [{
			imports: [Dir],
			exports: [Dir]
		}]
	}], null, null);
})();
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-outlet.mjs
var _NzStringTemplateOutletDirective = class NzStringTemplateOutletDirective {
	constructor() {
		_defineProperty(this, "viewContainer", inject(ViewContainerRef));
		_defineProperty(this, "templateRef", inject(TemplateRef));
		_defineProperty(this, "embeddedViewRef", null);
		_defineProperty(this, "context", new NzStringTemplateOutletContext());
		_defineProperty(this, "nzStringTemplateOutletContext", null);
		_defineProperty(this, "nzStringTemplateOutlet", null);
	}
	static ngTemplateContextGuard(_dir, _ctx) {
		return true;
	}
	recreateView() {
		this.viewContainer.clear();
		if (isTemplateRef(this.nzStringTemplateOutlet)) this.embeddedViewRef = this.viewContainer.createEmbeddedView(this.nzStringTemplateOutlet, this.nzStringTemplateOutletContext);
		else this.embeddedViewRef = this.viewContainer.createEmbeddedView(this.templateRef, this.context);
	}
	updateContext() {
		const newCtx = isTemplateRef(this.nzStringTemplateOutlet) ? this.nzStringTemplateOutletContext : this.context;
		const oldCtx = this.embeddedViewRef.context;
		if (newCtx) for (const propName of Object.keys(newCtx)) oldCtx[propName] = newCtx[propName];
	}
	ngOnChanges(changes) {
		const { nzStringTemplateOutletContext, nzStringTemplateOutlet } = changes;
		const shouldRecreateView = () => {
			let shouldOutletRecreate = false;
			if (nzStringTemplateOutlet) shouldOutletRecreate = nzStringTemplateOutlet.firstChange || isTemplateRef(nzStringTemplateOutlet.previousValue) || isTemplateRef(nzStringTemplateOutlet.currentValue);
			const hasContextShapeChanged = (ctxChange) => {
				const prevCtxKeys = Object.keys(ctxChange.previousValue || {});
				const currCtxKeys = Object.keys(ctxChange.currentValue || {});
				if (prevCtxKeys.length === currCtxKeys.length) {
					for (const propName of currCtxKeys) if (prevCtxKeys.indexOf(propName) === -1) return true;
					return false;
				} else return true;
			};
			return nzStringTemplateOutletContext && hasContextShapeChanged(nzStringTemplateOutletContext) || shouldOutletRecreate;
		};
		if (nzStringTemplateOutlet) this.context.$implicit = nzStringTemplateOutlet.currentValue;
		if (shouldRecreateView()) this.recreateView();
		else this.updateContext();
	}
};
var _NzOutletModule;
var NzStringTemplateOutletDirective = (_defineProperty(_NzStringTemplateOutletDirective, "ɵfac", function NzStringTemplateOutletDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzStringTemplateOutletDirective)();
}), _defineProperty(_NzStringTemplateOutletDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzStringTemplateOutletDirective,
	selectors: [[
		"",
		"nzStringTemplateOutlet",
		""
	]],
	inputs: {
		nzStringTemplateOutletContext: "nzStringTemplateOutletContext",
		nzStringTemplateOutlet: "nzStringTemplateOutlet"
	},
	exportAs: ["nzStringTemplateOutlet"],
	features: [ɵɵNgOnChangesFeature]
})), _NzStringTemplateOutletDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzStringTemplateOutletDirective, [{
		type: Directive,
		args: [{
			selector: "[nzStringTemplateOutlet]",
			exportAs: "nzStringTemplateOutlet"
		}]
	}], null, {
		nzStringTemplateOutletContext: [{ type: Input }],
		nzStringTemplateOutlet: [{ type: Input }]
	});
})();
var NzStringTemplateOutletContext = class {
	constructor() {
		_defineProperty(this, "$implicit", void 0);
	}
};
var NzOutletModule = (_NzOutletModule = class NzOutletModule {}, _defineProperty(_NzOutletModule, "ɵfac", function NzOutletModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzOutletModule)();
}), _defineProperty(_NzOutletModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzOutletModule,
	imports: [NzStringTemplateOutletDirective],
	exports: [NzStringTemplateOutletDirective]
})), _defineProperty(_NzOutletModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzOutletModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzOutletModule, [{
		type: NgModule,
		args: [{
			imports: [NzStringTemplateOutletDirective],
			exports: [NzStringTemplateOutletDirective]
		}]
	}], null, null);
})();
export { Directionality as i, NzStringTemplateOutletDirective as n, BidiModule as r, NzOutletModule as t };
