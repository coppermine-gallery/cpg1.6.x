/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/edit_one_pic.js
 * @since  1.6.40
 */

 /* globals $_, js_vars */
'use strict';

function textCounter(field, maxlimit) {
    if (field.value.length > maxlimit) {
        // too long, so trim it
        field.value = field.value.substring(0, maxlimit);
    }
}


function checkPermissions(album, html) {
    const is_public  = ($_.id('public_albums').value.split(',').indexOf(album) != -1);
    const is_private = ($_.id('private_albums').value.split(',').indexOf(album) != -1);
    const public_need_approval   = (js_vars.public_need_approval == 1);
    const private_need_approval  = (js_vars.private_need_approval == 1);
    const users_cannot_edit_pics = (js_vars.public_can_edit_pics == 0);
    const pic_currently_public   = (js_vars.pic_currently_public == 1);
    let note = '';
    const linebreak = html ? '<br />' : "\n";
    if (is_public) {
        if (public_need_approval) {
            note = js_vars.note_approve_public;
        }
        if (users_cannot_edit_pics) {
            note += (note ? linebreak : '') + js_vars.note_edit_control;
        }
    } else if (is_private && private_need_approval && pic_currently_public) {
        note = js_vars.note_approve_private;
    }
    return note;
}


$_.ae(document, 'DOMContentLoaded', () => {
//    $('.elastic').elastic();
//	$('#album').change(function() {
	$_.ae('album', 'change', e=>{
        const sel_album = e.target.value;
        const note = checkPermissions(sel_album, true);
        $_.id('note_permissions').innerHTML = note;
        if (note) {
//            $('#wrapper_permissions').fadeIn('slow');
        } else {
//            $('#wrapper_permissions').hide();            
        }
	});
//    $_.id('cpgform_editonepic').submit(function() {
    $_.ae('cpgform_editonepic', 'submit', e=>{
       const sel_album = $_.id('album').value;
       const note = checkPermissions(sel_album, false);
        if (note) {
            return confirm(note + "\n\n" + js_vars.confirm_move);
        }
        return true;
    });
});