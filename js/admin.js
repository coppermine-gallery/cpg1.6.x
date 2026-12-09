/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/admin.js
 * @since  1.6.40
 */

function resetToDefault(theFieldId, fieldType, numberOfItems) 
{
	var user_input = $('#' + theFieldId);
	var default_input = $('#reset_default_' + theFieldId);

	if(fieldType == 'textfield' || fieldType == 'password') {
		user_input.attr('value', default_input.attr('value'));
	}else if(fieldType == 'checkbox') {
		user_input.attr('checked', (default_input.attr('value') == 1) ? true : false);
	}else if(fieldType == 'radio') {
		$('#' + theFieldId + default_input.attr('value')).attr('checked', true);
	}else if(fieldType == 'select') {
		user_input.attr('value', default_input.attr('value'));
	}
	default_input.attr('checked', true);
	default_input.css('display', 'none');
}

function checkDefaultBox(theFieldId, fieldType, numberOfItems, warning) 
{
	if (js_vars.display_reset_boxes != '1' ) {
		return;
	}
	// Each time a config field is being changed (onblur/onchange), this JS is being run to enable/disable the default checkbox
	if(warning != '') {
		alert(warning + ' ' + js_vars.lang_warning_dont_submit);
	}
	var user_input = $('#' + theFieldId);
	var default_input = $('#reset_default_' + theFieldId);
	var show = false;

	if((fieldType == 'textfield' || fieldType == 'password' || fieldType == 'select') && (user_input.attr('value') != default_input.attr('value'))) {
		show = true;
	}else if(fieldType == 'checkbox' && (user_input.attr('checked') != default_input.attr('value'))) {
		show = true;
	}else if(fieldType == 'radio') {
		//for radio buttons we have to create a new default as it is a special one
		default_input = $('#reset_default_' + theFieldId.substring(0, (theFieldId.length - 1)));
		if (user_input.attr('value') != default_input.attr('value')) {
			show = true;
		}
	}

	if(show){
		default_input.css('display', 'inline');
		default_input.attr({checked: false, title: js_vars.lang_reset_to_default});
	}else{
		default_input.css('display', 'none');
		default_input.attr({checked: true, title: js_vars.lang_reset_to_default + ': ' + js_vars.lang_no_change_needed + ' (' + default_input.attr('value') + ')'});
	}
}

function deleteUnneededFields() 
{
	$('.deleteOnSubmit').remove();
	return true;
}

function toggleExpandCollapseButtons(action) 
{
	jQuery.each($("img[id^='expand']"), function(){
		$(this).css('display', (action == 'collapse') ? 'block' : 'none');
	});
	jQuery.each($("img[id^='collapse']"), function(){
		$(this).css('display', (action == 'collapse') ? 'none' : 'block');
	});
}

function thumbMethodUI (elm)
{
	const trtm = elm.closest('tr');
	const disp = trtm.nextElementSibling.style.display;
	const tval = elm.value;
	if ((tval == 'im') && (disp == 'none' || disp === '')) {
		$_.show(trtm.nextElementSibling,'table-row');
		$_.show(trtm.nextElementSibling.nextElementSibling,'table-row');
	} else if (disp == 'table-row') {
		$_.hide(trtm.nextElementSibling);
		$_.hide(trtm.nextElementSibling.nextElementSibling);
	}
}


//function adminPageLoaded(){
$_.ae(document, 'DOMContentLoaded', () => {

	$_.ae($_.qs('#cpgform input', true), 'invalid', e=>e.target.closest('.detail_body').classList.add('expanded'));

	$_.ae($_.qs('a.direct_config_link'), 'click', e=>{
		e.preventDefault();
		const url = new URL(e.target.href);
		const aname = url.hash.slice(1);	console.log(aname,$_.id(aname));
		const container = $_.id(aname).closest('.detail_body');	console.log(container);
		container.classList.add('expanded');
	});

	thumbMethodUI($_.id('thumb_method'));
	$_.ae($_.id('thumb_method'), 'change', e=>thumbMethodUI(e.target));

/*
	$('span[id^=expand_all]').click(function(){
			expand();
			show_section('expand_all_top');
			show_section('collapse_all_top');
			show_section('expand_all_bottom');
			show_section('collapse_all_bottom');
			toggleExpandCollapseButtons('expand');
		});

	$('span[id^=collapse_all]').click(function(){
			hideall();
			show_section('expand_all_top');
			show_section('collapse_all_top');
			show_section('expand_all_bottom');
			show_section('collapse_all_bottom');
			toggleExpandCollapseButtons('collapse');
		});
	show_section('expand_all_top');
	show_section('expand_all_bottom');

	hideall();

	thumbMethodUI(document.getElementById('thumb_method'));
	$('#thumb_method').change(function () {thumbMethodUI(this);});
*/
/*
	// Add the checkDefaultBox events only if the settings is enabled
	if (js_vars.display_reset_boxes == '1') {
		$.each(js_vars.default_values_check.textfield, function(){
			var key = this.key;
			var warning = this.warning;
			$('#' + this.key).change(function(){
				checkDefaultBox(key, 'textfield', '', warning);
			});
		});
		$.each(js_vars.default_values_check.checkbox, function(){
			var key = this.key;
			var warning = this.warning;
			$('#' + this.key).click(function(){
				checkDefaultBox(key, 'checkbox', '', warning);
			});
		});
		$.each(js_vars.default_values_check.radio, function(){
			var key = this.key;
			var warning = this.warning;
			if ($.support.cssFloat) {
				//non IE browsers
				$('#' + this.key).change(function(){
					checkDefaultBox(key, 'radio', '', warning);
				});
			}
			else {
				$('#' + this.key).focus(function(){
					checkDefaultBox(key, 'radio', '', warning);
				});
			}
		});
		$.each(js_vars.default_values_check.select, function(){
			var key = this.key;
			var warning = this.warning;
			var count = this.count;
			$('#' + this.key).change(function(){
				checkDefaultBox(key, 'select', '', warning, count);
			});
		});
	}
*/
});

function mfuCalc (id) {
	const n = $_.id(id+'_n').value;
	const m = $_.id(id+'_m').value;
	$_.id(id).value = n*m;
}
