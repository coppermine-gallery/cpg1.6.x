/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license	   GNU General Public License version 3 or later; see LICENSE
 *
 * js/greymodal.js
 * @since  1.6.40
 */

 /* globals $_, js_vars */
'use strict';

class GModal {
	constructor (titl, href, height, width, opts={}) {
		const ddef = document.createElement('div');
		this.dlg = $_.element(
			'dialog',
			{class:'gmodal',tabindex:'-1'},
			'<div class="mdl-titl">'+titl+'</div><form method="dialog"><button class="close-btn" aria-label="Close dialog">&times;</button></form>',
			{width:width,height:height}
		);
		this.dlg.addEventListener('close', (e) => {
			let dlg = e.target;
			this.close(dlg.returnValue);
		});
		if (opts.noform??false) {
			let dv = document.createElement(opts.frame?'iframe':'div');
			if (opts.frame) {
				const overlay = $_.element('div', null, '<img class="GMloading" src="images/loader.gif" style="position:absolute;top:50%;left:50%">');
				this.dlg.insertAdjacentElement('beforeend', overlay);
				dv.addEventListener('load', () => overlay.remove());
				dv.src = href;
			} else {
				fetch(href)
				.then(resp => { if (resp.ok) return resp.text(); throw resp; })
				.then(text => dv.innerHTML = text);
			}
			this.dlg.insertAdjacentElement('beforeend', dv);
		} else {
			const frm = $_.element(
				'form',
				{...{method:'dialog',onsubmit:'return this._dlog.submit(this,event)',onreset:'this._dlog.close("cancel")',_dlog:this}, ...opts.attribs},
				'<div class="mdl-titl">'+titl+'</div><form method="dialog"><button class="close-btn" aria-label="Close dialog">&times;</button></form>',
				{width:width,height:height}
			);
		//	if (opts.attribs) {
		//		for (const [key, value] of Object.entries(opts.attribs)) {
		//			frm.setAttribute(key, value);
		//		}
		//	}
			frm.insertAdjacentElement('beforeend', typeof ddef=='string' ? document.querySelector(ddef) : ddef);
			this.dlg.insertAdjacentElement('beforeend', frm);
		}
		document.body.insertAdjacentElement('beforeend', this.dlg);
	}

	show (mdl=true) {
		if (mdl) {
			this.dlg.showModal();
		} else {
			this.dlg.show();
		}
	}

	close (val) {
		this.dlg.close(val);
		this.dlg.remove();
	}

	submit (frm,evt) {
		const fd = new FormData(frm);
	//	this.options.cb(this.dlg.returnValue, fd);
		return this.options.cb(evt.submitter.value, fd);
	}

	callBack (rslt, fd) {
		console.log(...fd.entries());
	}

}
