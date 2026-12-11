import { Jl as _defineProperty, Pl as ɵɵdefineInjector, Uc as PLATFORM_ID, Wi as setClassMetadata, dr as Service, io as ɵɵdefineNgModule, ml as inject, oo as ɵɵdefineService, qn as NgModule } from "./core-D-y2s1QM.js";
import { u as isPlatformBrowser } from "./common-BuVTTnsm.js";
// node_modules/@angular/cdk/fesm2022/_platform-chunk.mjs
var _Platform;
var hasV8BreakIterator;
try {
	hasV8BreakIterator = typeof Intl !== "undefined" && Intl.v8BreakIterator;
} catch (_unused) {
	hasV8BreakIterator = false;
}
var Platform = class {
	constructor() {
		_defineProperty(this, "_platformId", inject(PLATFORM_ID));
		_defineProperty(this, "isBrowser", this._platformId ? isPlatformBrowser(this._platformId) : typeof document === "object" && !!document);
		_defineProperty(this, "EDGE", this.isBrowser && /(edge)/i.test(navigator.userAgent));
		_defineProperty(this, "TRIDENT", this.isBrowser && /(msie|trident)/i.test(navigator.userAgent));
		_defineProperty(this, "BLINK", this.isBrowser && !!(window.chrome || hasV8BreakIterator) && typeof CSS !== "undefined" && !this.EDGE && !this.TRIDENT);
		_defineProperty(this, "WEBKIT", this.isBrowser && /AppleWebKit/i.test(navigator.userAgent) && !this.BLINK && !this.EDGE && !this.TRIDENT);
		_defineProperty(this, "IOS", this.isBrowser && /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window));
		_defineProperty(this, "FIREFOX", this.isBrowser && /(firefox|minefield)/i.test(navigator.userAgent));
		_defineProperty(this, "ANDROID", this.isBrowser && /android/i.test(navigator.userAgent) && !this.TRIDENT);
		_defineProperty(this, "SAFARI", this.isBrowser && /safari/i.test(navigator.userAgent) && this.WEBKIT);
	}
};
_Platform = Platform;
_defineProperty(Platform, "ɵfac", function Platform_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _Platform)();
});
_defineProperty(Platform, "ɵprov", /*@__PURE__*/ ɵɵdefineService({
	token: _Platform,
	factory: _Platform.ɵfac
}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(Platform, [{ type: Service }], null, null);
})();
// node_modules/@angular/cdk/fesm2022/platform.mjs
var _PlatformModule;
var PlatformModule = class {};
_PlatformModule = PlatformModule;
_defineProperty(PlatformModule, "ɵfac", function PlatformModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _PlatformModule)();
});
_defineProperty(PlatformModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({ type: _PlatformModule }));
_defineProperty(PlatformModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({}));
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(PlatformModule, [{
		type: NgModule,
		args: [{}]
	}], null, null);
})();
export { Platform as t };
