/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/searchnew.js
 * @since  1.6.40
 */

 /* globals $_, js_vars, strip_tags */
'use strict';

var error_occured = false;
var already_submitted = false;

// Queue manager object - manages the queue
const qm = {

	// Store the assigned process limits
	maxprocesses: js_vars.proc_limit,

	// Concurrent process counter
	processes: 0,

	// List of jobs which are pending
	pending: [],

	// Selected album
	aid: 0,

	// Auto orientation
	ao: false,

	// Looks for a chance to start new jobs 
	step: function () {

		// Starts as many as limit allows, assuming we have anything left to do
		while (this.processes < this.maxprocesses && this.pending.length > 0) {

			// Grab next job from pending list
			var nextjob = this.pending.shift();

			// signal it to start
			nextjob.commence();

			// increment the process counter
			this.processes++;
		}
	},

	// Add a job to the pending queue
	add: function (job) {
		this.pending.push(job);
	},

	// Queue manager is notified of a completed job 
	notifydone: function () {

		// Decrement the process counter
		this.processes--;

		// Look for next job
		this.step();

		// If queue is empty and that was last running job we announce completion
		if (this.pending.length === 0 && this.processes === 0) {
			this.queuedone();
		}
	},

	queuedone: function () {
		if (error_occured) {
			$_.id('submit_button').innerHTML = '<img src="images/message/error.png" border="0" alt="" width="16" height="16" class="icon">';
			const sbb = $_.id('submit_button_bottom');
			sbb.innerHTML = '<img src="images/icons/ok.png" border="0" alt="" width="16" height="16" class="icon">' + js_vars.lang_continue;
			sbb.disabled = false;
			$_.ae(sbb, 'click', e=>redirect('editpics.php?album=' + qm.aid));
		} else {
			redirect('editpics.php?album=' + this.aid);
		}
	}
};

// Job class - represents a single job in the system
function Job (obj) {

	// This is the object we are representing, update its status as things happen
	this.obj = obj;

	// Register methods
	this.commence = job_start;
	this.notifydone = job_done;
	this.notifyfailed = job_failed;
}

// Start the job
function job_start () {

	// Get url stub from the p tag's name
	let url = this.obj.getAttribute('name');

	// append the album id
	url += '&aid=' + qm.aid;
	// and possible auto-orient request
	if (qm.ao) { url += '&ao=1'; }

	// Send http request
	request(url, this);
}

// Job is completed
function job_done (response) {

	let src;
	let title = '';

	if (response.match(/(Fatal error).*(Allowed memory size of)/)) {
		src = 'images/message/stop.png';
		title = strip_tags(response);
		error_occured = true;
	} else {
		switch (response) {
		case 'OK':
			src = 'images/batch/ok.png';
			break;

		case 'DUPE':
			src = 'images/batch/duplicate.png';
			break;

		default:
			src = 'images/batch/unknown.png';
			title = strip_tags(response);
			error_occured = true;
			break;
		}
	}

	this.obj.insertAdjacentHTML('beforeend', `<img src="${src}" title="${title}">`);

	// Notify the queue manager
	qm.notifydone();
}

// Job has failed (http request failed)
function job_failed (request) {
	error_occured = true;
	job_done(request.statusText);
}

// Sends the http request
function request (url, job) {
	fetch(url)
	.then(resp => resp.text())
	.then(data => job.notifydone(data));
}

// Start the script
function process () {

	const aidbox = $_.id('aid');

	// append the album id
	qm.aid = aidbox.options[aidbox.selectedIndex].value;

	if (qm.aid == 0) {
		alert(js_vars.no_album_selected);
		return false;
	}

	// auto-orient request
	qm.ao = $_.id('autorient').checked;

	// Collect object that represent jobs from the html list
	const queuelist = $_.id('queue');
	const objects = $_.qs('p', queuelist);
	let selected_files = 0;

	// Cycle through the objects, making jobs from them, adding them to the queue manager
	for (let i = 0; i < objects.length; i++) {

		// if this is image is not selected then skip it
		if ($_.id('checkbox_' + objects[i].id).checked === false) {
			continue;
		}

		selected_files++;

		// add job to queue
		qm.add(new Job(objects[i]));

		// clear the display from any previous run
		objects[i].innerHTML = '';
	}

	if (selected_files == 0) {
		alert(js_vars.no_file_selected);
		return false;
	}

	// Start the queue manager
	qm.step();

	// Disable buttons and show loader image
	if (!already_submitted) {
	//	$('#submit_button, #submit_button_bottom').html('<img src="images/loader.gif" border="0" alt="" width="16" height="16" class="icon" />').attr('disabled', 'disabled');
		$_.qs('#submit_button, #submit_button_bottom',true).forEach(e=>{
			e.innerHTML = '<img src="images/loader.gif" border="0" alt="" width="16" height="16" class="icon" />';
			e.disabled = true;
		});
	}
	already_submitted = true;

	return false;
}

$_.ae(document, 'DOMContentLoaded', () => $_.ae($_.qs('#submit_button, #submit_button_bottom',true), 'click', e=> {e.preventDefault();process();}));


