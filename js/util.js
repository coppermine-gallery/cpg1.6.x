/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/util.js
 * @since  1.6.40
 */

 /* globals $_ */
'use strict';

function showProgress (done, totl) {
	const pb = document.getElementById("toolprog");
	const p = Math.floor(100 * done / totl);
	pb.style.width = p + '%';
}

var _toolAbort = false;

var processTool = function (totl, formd) {
	fetch('util.ajax.php', {method: 'POST', body: new URLSearchParams(formd)})
	.then(resp => resp.json())
	.then(data => {
		if (_toolAbort) {
			$_.id('toolmsgs').innerHTML += '@ ABORTED @<br>';
			$_.show('backtool');
		} else if (data.nxi > 0) {
			showProgress(data.nxi, totl);
			formd.startpic = data.nxi;
			formd.skps = data.skps;
			formd.wrns = data.wrns;
			formd.errs = data.errs;
			// refresh the form token if requested
			if (data.tkn) {
				formd.timestamp = data.tkn[0];
				formd.form_token = data.tkn[1];
			}
			// continue processing
			processTool(totl, formd);
		} else if (data.err) {
			$_.hide('toolpdsp');
			$_.show('backtool');
		} else {
			$_.hide('toolpdsp');
//				showProgress(1,1);
			$_.show('backtool');
		}
		if (data.msg) {
			$_.id('toolmsgs').innerHTML += data.msg;
		}
	});
};

$_.ae(document, 'DOMContentLoaded', () => {
	$_.ae($_.qs('input[type="radio"][name="action"]',true),'change',e=>{
		$_.qs('input[type="radio"][name="action"]',true).forEach(e=>{
			const ttool = e.id;
			const twrap = ttool+'_wrapper';
			const tw = $_.id(twrap);
			if (e.checked) {
				const fd = new FormData();
				fd.append('_tool', ttool);
				fetch('util.ajax.php', {method: 'POST', body: fd})
				.then(resp => resp.text())
				.then(data => {
					tw.innerHTML = data;
					$_.show(tw);
				});
			} else {
				$_.hide(tw);
				tw.innerHTML = '';
			}
		});
	});
});

