/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/modifyalb.js
 * @since  1.6.40
 */

 /* globals $_, js_vars */
'use strict';

function ChangeThumb(index)
{
    if (index == -1) {
        index = 0;
    }
    
    document.images.Thumb.src = Pic[index];
}

var checkobj;

function agreesubmit(el){

    checkobj = el;
    
    if (document.all || document.getElementById) {
        for (let i = 0; i < checkobj.form.length; i++) {  //hunt down submit button
            var tempobj = checkobj.form.elements[i];
            if (tempobj.type.toLowerCase() == "submit") {
                tempobj.disabled = !checkobj.checked;
                tempobj.style.cursor = (checkobj.checked ? 'pointer' : 'url(' + js_vars.cursor_stop + '),text');
            }
        }
    }
}

function defaultagree(el){

    if (!document.all && !document.getElementById) {
        if (window.checkobj && checkobj.checked) {
            return true;
        } else {
            alert(js_vars.reset_views_confirm);
            return false;
        }
    }
}

function showHidePW (ppcb, show=false) {
	if (show) {
        $_.show(ppcb.parentElement.parentElement.nextElementSibling, 'table-row');
        $_.show(ppcb.parentElement.parentElement.nextElementSibling.nextElementSibling, 'table-row');
	} else {
        $_.hide(ppcb.parentElement.parentElement.nextElementSibling);
        $_.hide(ppcb.parentElement.parentElement.nextElementSibling.nextElementSibling);
	}
}

// When the document is ready i.e. on page load
$_.ae(document, 'DOMContentLoaded', () => {
	const ppcb = $_.id('password_protect');
    showHidePW(ppcb, ppcb.checked);
    
    // Bind the onclick event to password protect checkbox
    $_.ae(ppcb, 'click', e=>{
        showHidePW(ppcb, e.target.checked);
    });
});
