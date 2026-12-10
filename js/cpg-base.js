/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license	   GNU General Public License version 3 or later; see LICENSE
 *
 * js/cpg-base.js
 * @since  1.6.40
 */

/* this script will occur wherever jquery would have occured*/
/* it provides some simple shortcuts for selecting, hiding and creating elements*/

const $_ = {
	// shorthand element selectors
	id: (id) => document.getElementById(id),
	qs: (ss,a=false,d=document) => a?d.querySelectorAll(ss):d.querySelector(ss),
	// add event listeners
	ae: (elm, evnt, func, capt=false) => {
		if (elm instanceof NodeList) {
			elm.forEach(e=>e.addEventListener(evnt, func, capt));
			return;
		}
		if (typeof elm === 'string') {
			const eid = $_.id(elm);
			if (eid) eid.addEventListener(evnt, func, capt);
			return;
		}
		if (elm) elm.addEventListener(evnt, func, capt);
	},
	// show/hine elements
	hide: (elm) => $_.show(elm,'none'),
	show: (elm, d='block') => {
		if (elm instanceof NodeList) {
			elm.forEach(e=>e.style.display = d);
			return;
		}
		if (typeof elm === 'string') {
			$_.id(elm).style.display = d;
			return;
		}
		if (elm) elm.style.display = d;
	},
	// utility element creator
	element: (type, attr, cont, style) => {
		const elem = document.createElement(type);
		for (const key in attr) {
			elem.setAttribute(key, attr[key]);
		}
		if (cont) elem.innerHTML = cont;
		if (style) {
			for (const [key, value] of Object.entries(style)) {
				elem.style[key] = value;
			}
		}
		return elem;
	}
};
