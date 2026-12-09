/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license	   GNU General Public License version 3 or later; see LICENSE
 *
 * js/catmgr.js
 * @since  1.6.40
 */

 /* globals $_, js_vars */
'use strict';

function checkFormSubmit()
{
	document.catsortconfig.submit();
}

function ChangeThumb(index)
{
	document.images.Thumb.src = Pic[index]
}

function confirmDel(catName)
{
    return confirm(js_vars.lang_confirm_delete + " (" + catName + ") ?");
}

function build(target, category, thiscat)
{
    if (target.length > 1) {
        return;
    }
    const source = $_.id('build_source');
    let oListFragment = document.createDocumentFragment();
    for (let i = 0; i < source.length; i++){
        const option = source.options[i];
        if (option.value == thiscat) {
            continue;
        } else if (option.value == category){
            target.insertBefore(oListFragment, target.options[0]);
            oListFragment = document.createDocumentFragment();
            target.selectedIndex = i;
        } else {
            const child = option.cloneNode(true);
            child.value = option.value;
            child.text = option.text;
            oListFragment.appendChild(child);
        }
    }
    target.appendChild(oListFragment);
    target.focus();
}

function setbuild(obj, cid, thiscat)
{
    const func = function () { build(obj, cid, thiscat) };
    
    if (typeof(document.onbeforeactivate) == 'undefined') {
        obj.onfocus = func;
    } else {
        obj.onbeforeactivate = func;
    }
}

function updateParent(obj, cid)
{
    if (obj.options[obj.selectedIndex].value) {
        window.location.href = 'catmgr.php?op=setparent&cid=' + cid + '&parent=' + obj.options[obj.selectedIndex].value + '&form_token=' + js_vars.form_token + '&timestamp=' + js_vars.timestamp;
    }
}
	