import { En as ElementRef, In as Input, Pl as ɵɵdefineInjector, Wi as setClassMetadata, bu as _defineProperty, ca as ɵɵNgOnChangesFeature, io as ɵɵdefineNgModule, ir as Renderer2, ml as inject, qn as NgModule, ro as ɵɵdefineDirective, wn as Directive } from "./core-BETz00my.js";
// node_modules/ng-zorro-antd/fesm2022/ng-zorro-antd-core-transition-patch.mjs
var _NzTransitionPatchDirective = class NzTransitionPatchDirective {
	setHiddenAttribute() {
		if (this.hidden) {
			if (typeof this.hidden === "string") this.renderer.setAttribute(this.elementRef.nativeElement, "hidden", this.hidden);
			else this.renderer.setAttribute(this.elementRef.nativeElement, "hidden", "");
		} else this.renderer.removeAttribute(this.elementRef.nativeElement, "hidden");
	}
	constructor() {
		_defineProperty(this, "elementRef", inject(ElementRef));
		_defineProperty(this, "renderer", inject(Renderer2));
		_defineProperty(this, "hidden", null);
		this.renderer.setAttribute(this.elementRef.nativeElement, "hidden", "");
	}
	ngOnChanges() {
		this.setHiddenAttribute();
	}
	ngAfterViewInit() {
		this.setHiddenAttribute();
	}
};
var _NzTransitionPatchModule;
var NzTransitionPatchDirective = (_defineProperty(_NzTransitionPatchDirective, "ɵfac", function NzTransitionPatchDirective_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzTransitionPatchDirective)();
}), _defineProperty(_NzTransitionPatchDirective, "ɵdir", /*@__PURE__*/ ɵɵdefineDirective({
	type: _NzTransitionPatchDirective,
	selectors: [
		[
			"",
			"nz-button",
			""
		],
		[
			"",
			"nz-icon",
			""
		],
		["nz-icon"],
		[
			"",
			"nz-menu-item",
			""
		],
		[
			"",
			"nz-submenu",
			""
		],
		["nz-select-top-control"],
		["nz-select-placeholder"],
		["nz-input-group"]
	],
	inputs: { hidden: "hidden" },
	features: [ɵɵNgOnChangesFeature]
})), _NzTransitionPatchDirective);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzTransitionPatchDirective, [{
		type: Directive,
		args: [{ selector: "[nz-button], [nz-icon], nz-icon, [nz-menu-item], [nz-submenu], nz-select-top-control, nz-select-placeholder, nz-input-group" }]
	}], () => [], { hidden: [{ type: Input }] });
})();
var NzTransitionPatchModule = (_NzTransitionPatchModule = class NzTransitionPatchModule {}, _defineProperty(_NzTransitionPatchModule, "ɵfac", function NzTransitionPatchModule_Factory(__ngFactoryType__) {
	return new (__ngFactoryType__ || _NzTransitionPatchModule)();
}), _defineProperty(_NzTransitionPatchModule, "ɵmod", /*@__PURE__*/ ɵɵdefineNgModule({
	type: _NzTransitionPatchModule,
	imports: [NzTransitionPatchDirective],
	exports: [NzTransitionPatchDirective]
})), _defineProperty(_NzTransitionPatchModule, "ɵinj", /*@__PURE__*/ ɵɵdefineInjector({})), _NzTransitionPatchModule);
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NzTransitionPatchModule, [{
		type: NgModule,
		args: [{
			imports: [NzTransitionPatchDirective],
			exports: [NzTransitionPatchDirective]
		}]
	}], null, null);
})();
export { NzTransitionPatchDirective as ɵNzTransitionPatchDirective, NzTransitionPatchModule as ɵNzTransitionPatchModule };
