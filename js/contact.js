/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/contact.js
 * @since  1.6.40
 */

 /* globals $_, js_vars */
'use strict';

function validateContactFormFields() {
    if (js_vars.contact.check.one) {
        if(document.contactForm.sender_name.value == '') {
            $_.id('name_remark').style.display = 'block';
            document.contactForm.sender_name.focus();
            return false;
        }else{
            $_.id('name_remark').style.display = 'none';
        }
    }
    
    if (js_vars.contact.check.two) {
        if(document.contactForm.sender_name.value == js_vars.contact.your_name) {
             alert(js_vars.contact.name_field_invalid);
             document.contactForm.sender_name.value = '';
             $_.id('name_remark').style.display = 'block';
             document.contactForm.sender_name.focus();
             return false;
        }else{
            $_.id('name_remark').style.display = 'none';
        }
    }
    
    if (js_vars.contact.check.three) {
        if(document.contactForm.sender_email.value == '') {
            $_.id('email_remark').style.display = 'block';
            document.contactForm.sender_email.focus();
            return false;
        }else{
            $_.id('email_remark').style.display = 'none';
        }

        const string = document.contactForm.sender_email.value;
        if (string.search(/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/) == -1) {
            $_.id('email_remark').style.display = 'block';
            alert(js_vars.contact.email_field_invalid);
            document.contactForm.sender_email.focus();
            return false;
        }else{
            $_.id('email_remark').style.display = 'none';
        }
    }
    
    if (js_vars.contact.check.four) {
        if(document.contactForm.subject.value == '') {
             $_.id('subject_remark').style.display = 'none';
             document.contactForm.subject.focus();
             return false;
        }else{
            $_.id('subject_remark').style.display = 'none';
        }
    }
    
    if (document.contactForm.message.value == '') {
         $_.id('message_remark').style.display = 'none';
         document.contactForm.message.focus();
         return false;
    }else{
        $_.id('message_remark').style.display = 'none';
    }
}
