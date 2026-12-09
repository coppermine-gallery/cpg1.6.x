/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/register.js
 * @since  1.6.40
 */

 /* globals $_ */
'use strict';

//$(document).ready(function() {
//   $('.formFieldWarning').hide();})

function checkRegisterFormSubmit() {
    $_.hide($_.qs('.formFieldWarning',true));
    let errors = 0;
    // Check the user name
    if ($_.id('username').value == '') {
        $_.show('username_warning1');
        errors++;
    } else {
	    if ($_.id('username').value.length < 2 ) {
	        $_.show('username_warning2');
	        errors++;
	    }
    }
    // Check the password
    if ($_.id('password').value.length < 2 ) {
        $_.show('password_warning1');
        errors++;
    } else {
        if ($_.id('password').value == $_.id('username').value) {
            $_.show('password_warning2');
            errors++;
        }
    }
    // Check the password_verification
    if ($_.id('password_verification').value != $_.id('password').value) {
        $_.show('password_verification_warning1');
        errors++;
    }
    // Check the email address
    if ($_.id('email').value == '') {
        $_.show('email_warning1');
        errors++;
    } else {
        if ($_.id('email').value.search(/^\w+((-|\.|\+)\w+)*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z]{2,63}$/) == -1) {
            $_.show('email_warning2');
            errors++;
        }
    }
    if (errors != 0) {
        $_.show('form_not_submit_top');
        $_.show('form_not_submit_bottom');
        return false;
    } else {
        return true;
    }
}


