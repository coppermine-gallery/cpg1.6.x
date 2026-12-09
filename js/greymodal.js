
class GModal {
//	dlg;
//	options = {
//		cb: this.callBack
//	};
	constructor (titl, href, height, width, opts={}) {
		const ddef = document.createElement('div');
	//	this.options = Object.assign({}, {cb: this.callBack}, opts);
		//this.dlg = document.getElementById(ddef);
		this.dlg = document.createElement('dialog');
		this.dlg.setAttribute('class','gmodal');
		this.dlg.style.width = width;
		this.dlg.style.height = height;
		this.dlg.addEventListener('close', (e) => {
			let dlg = e.target;
			this.close(dlg.returnValue);
		});
		this.dlg.setAttribute('tabindex','-1');
		this.dlg.innerHTML = '<div class="mdl-titl">'+titl+'</div><form method="dialog"><button class="close-btn" aria-label="Close dialog">&times;</button></form>';
		if (opts.noform??false) {
			let dv = document.createElement(opts.frame?'iframe':'div');
		//	dv.appendChild(typeof ddef=='string' ? document.querySelector(ddef) : ddef);
//			dv.innerHTML = "<div id=\"GB_overlay\"></div><div id=\"GB_window\"><div id=\"GB_caption\" class=\"tableh1\"></div>"
//        + "<img src=\""+js_vars.icon_close_path+"\" alt=\"\" title=\""+js_vars.lang_close+"\"/><img id=\"GBloading\" src=\"images/loader.gif\" style=\"top:36px;left:20px\" /></div>";
		//	this.dlg.appendChild(dv);
			if (opts.frame) {
				const overlay = document.createElement('div');
				overlay.innerHTML = '<img class="GMloading" src="images/loader.gif" style="position:absolute;top:50%;left:50%">';
				this.dlg.appendChild(overlay);
				dv.addEventListener('load', () => overlay.remove());
				dv.src = href;
			} else {
				fetch(href)
				.then(resp => { if (resp.ok) return resp.text(); throw resp; })
				.then(text => dv.innerHTML = text);
			}
			this.dlg.appendChild(dv);
		} else {
			let frm = document.createElement('form');
			frm.setAttribute('method','dialog');
			if (opts.attribs) {
				for (const [key, value] of Object.entries(opts.attribs)) {
					frm.setAttribute(key, value);
				}
			}
			frm._dlog = this;
			frm.setAttribute('onsubmit','return this._dlog.submit(this,event)');
			frm.setAttribute('onreset','this._dlog.close("cancel")');
			frm.appendChild(typeof ddef=='string' ? document.querySelector(ddef) : ddef);
			this.dlg.appendChild(frm);
		}
//		this.options = Object.assign({},this.options,opts);
		document.body.appendChild(this.dlg);
	}

	show (mdl=true) {
		if (mdl) {
			this.dlg.showModal();
		} else {
			this.dlg.show();
		}
	}

	close (val) {
		console.log('closrv: '+val);
		this.dlg.close(val);
		document.body.removeChild(this.dlg);
	}

	submit (frm,evt) {
		const fd = new FormData(frm);
		console.log(this.dlg.returnValue);
	//	this.options.cb(this.dlg.returnValue, fd);
		return this.options.cb(evt.submitter.value, fd);
	}

	callBack (rslt, fd) {
		console.log(...fd.entries());
	}

}