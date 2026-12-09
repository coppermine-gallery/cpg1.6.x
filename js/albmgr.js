/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license    GNU General Public License version 3 or later; see LICENSE
 *
 * js/albmgr.js (Vanilla JS port)
 * @since  1.6.40
 */

// provides:
// window.getSerializePic
// window.getSerialize
// window.Sort

(function (window, document) {
    'use strict';

    function $(selector, root) {
        return (root || document).querySelector(selector);
    }

    function $$(selector, root) {
        return Array.from((root || document).querySelectorAll(selector));
    }

    function showEl(el, displayValue) {
        if (!el) return;
        el.style.display = displayValue || '';
    }

    function hideEl(el) {
        if (!el) return;
        el.style.display = 'none';
    }

    function toggleEl(el) {
        if (!el) return;
        const computed = window.getComputedStyle(el).display;
        if (computed === 'none') {
            el.style.display = el.dataset.prevDisplay || '';
        } else {
            el.dataset.prevDisplay = computed === 'inline' || computed === 'block' || computed === 'inline-block' ? computed : '';
            el.style.display = 'none';
        }
    }

    function fadeInSlow(el) {
        if (!el) return;
        el.style.transition = 'opacity 600ms ease';
        el.style.opacity = '0';
        el.style.display = '';
        // Trigger reflow before animating opacity
        void el.offsetHeight;
        requestAnimationFrame(function () {
            el.style.opacity = '1';
        });
    }

    function fetchJson(url, params) {
        const query = new URLSearchParams(params || {}).toString();
        const fullUrl = query ? `${url}?${query}` : url;
        return fetch(fullUrl, {
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        }).then(function (response) {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        });
    }

    function applyRowColors(tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;
        table.classList.add('tableb');
        const rows = Array.from(table.querySelectorAll('tr'));
        rows.forEach(function (row, index) {
            // Match jQuery :even (0-based even index) and :odd (0-based odd index)
            if (index % 2 === 0) {
                row.classList.remove('tableb_alternate');
            } else {
                row.classList.add('tableb_alternate');
            }
        });
    }

    // Write function to get the table serialize
    function getSerialize() {
        if (window.TableDnD) {
            window.TableDnD.currentTable = document.getElementById('album_sort');
            return window.TableDnD.serialize();
        }
        return '';
    }

    // Write function to get the table serialize
    function getSerializePic() {
        if (window.TableDnD) {
            window.TableDnD.currentTable = document.getElementById('pic_sort');
            return window.TableDnD.serialize();
        }
        return '';
    }

    window.getSerialize = getSerialize;
    window.getSerializePic = getSerializePic;

    const Sort = {
        updateAlbum: function (albumSelectedTr) {
            if (!albumSelectedTr) return false;

            // Get aid from albumSelectedTr
            const serializeRegexp = /[^\-]*$/;
            const match = String(albumSelectedTr).match(serializeRegexp);
            const aid = match ? match[0] : '';
            const form_token = js_vars.form_token;
            const timestamp = js_vars.timestamp;

            const editNameInput = $('#edit-name');
            const editedName = editNameInput ? editNameInput.value.trim() : '';

            // Check whether null and event to edit the album
            if (editedName.length > 0) {
                hideEl($('input#edit-name'));
                hideEl($('button#updateEvent'));
                hideEl($('button#updateCancel'));
                // Loading image
                showEl($('#loading'));

                const params = {
                    what: 'albmgr',
                    op: 'update',
                    aid: aid,
                    updatedname: editedName,
                    form_token: form_token,
                    timestamp: timestamp
                };

                // Make ajax call to update the table
                fetchJson('delete.php', params)
                    .then(function (data) {
                        const targetRow = document.getElementById(albumSelectedTr);
                        if (data.message === 'true') {
                            const editedObject = targetRow ? targetRow.querySelector('span.albumName') : null;
                            if (editedObject) {
                                editedObject.textContent = editedName;
                            }
                            if (targetRow) {
                                targetRow.style.backgroundColor = '#FFFFDD';
                            }
                            hideEl($('#loading'));
                        } else {
                            const error_msg = `<div class="cpg_message_validation"><h2>${data.title}</h2>${data.description}</div>`;
                            const formAlbum = $('#cpg_form_album');
                            if (formAlbum) {
                                formAlbum.insertAdjacentHTML('beforebegin', error_msg);
                            }
                            if (editNameInput) {
                                editNameInput.value = '';
                            }
                            hideEl($('#loading'));
                        }
                    })
                    .catch(function () {
                        hideEl($('#loading'));
                    });
            } else if (editNameInput) {
                editNameInput.value = '';
                editNameInput.focus();
            }

            return false;
        },

        addAlbum: function (cat) {
            const addNameInput = $('#add-name');
            const addedName = addNameInput ? addNameInput.value.trim() : '';
            const form_token = js_vars.form_token;
            const timestamp = js_vars.timestamp;
            let albumCount = 0;

            $$('.cpg_message_validation').forEach(function (el) {
                hideEl(el);
            });

            // Add new album check whether null and event
            if (addedName.length > 0) {
                hideEl($('input#add-name'));
                hideEl($('button#addEvent'));
                hideEl($('button#cancelEvent'));

                const currentRows = $$('#album_sort tr');
                if (currentRows.length > 0) {
                    albumCount = 100 + currentRows.length;
                } else {
                    albumCount = 100;
                }

                // Loading image
                showEl($('#loading'));

                const params = {
                    what: 'albmgr',
                    op: 'add',
                    cat: cat,
                    position: albumCount,
                    name: addedName,
                    form_token: form_token,
                    timestamp: timestamp
                };

                // Make ajax call to add the table
                fetchJson('delete.php', params)
                    .then(function (data) {
                        if (data.message === 'true') {
                            const sortDiv = $('div#sort');
                            if (sortDiv && sortDiv.innerHTML.trim() === '') {
                                sortDiv.innerHTML = '<table id="album_sort" cellspacing="0" cellpadding="0" border="0"></table>';
                            }

                            const album_tr =
                                `<tr id="sort-${data.newAid}">` +
                                `<td class="dragHandle"></td>` +
                                `<td class="album_text" width="96%">` +
                                `<span class="albumName">${data.album_name}</span>&nbsp;` +
                                `<a href="upload.php?album=${data.newAid}"><img src="${js_vars.icon_dir}upload.png" title="${js_vars.upload_file}" /></a>` +
                                `<span class="editAlbum"><img width="16" height="16" border="0" class="icon" alt="" src="${js_vars.icon_dir}edit.png">${js_vars.lang_edit}</span>` +
                                `</td>` +
                                `</tr>`;

                            const albumSortTable = $('#album_sort');
                            if (albumSortTable) {
                                const tbody = albumSortTable.tBodies[0] || albumSortTable;
                                tbody.insertAdjacentHTML('beforeend', album_tr);

                                if (window.TableDnD) {
                                    window.TableDnD.currentTable = albumSortTable;
                                    window.TableDnD.makeDraggable(window.TableDnD.currentTable);
                                }
                            }

                            Sort.addRowColors();
                            if (addNameInput) {
                                addNameInput.value = '';
                            }
                            hideEl($('#loading'));
                        } else {
                            const error_msg = `<div class="cpg_message_validation"><h2>${data.title}</h2>${data.description}</div>`;
                            const formAlbum = $('#cpg_form_album');
                            if (formAlbum) {
                                formAlbum.insertAdjacentHTML('beforebegin', error_msg);
                            }
                            if (addNameInput) {
                                addNameInput.value = '';
                            }
                            hideEl($('#loading'));
                        }
                    })
                    .catch(function () {
                        hideEl($('#loading'));
                    });
            } else if (addNameInput) {
                addNameInput.value = '';
                addNameInput.focus();
            }

            return false;
        },

        // Styles to album list
        addRowColors: function () {
            applyRowColors('album_sort');
        },

        // Show the message
        showMessage: function () {
            fadeInSlow($('#submit_reminder'));
            showEl($('#apply'));
        },

        // Disable Form Submit on Enter Key Press
        disableEnterKey: function (e) {
            const ev = e || window.event;
            const key = ev ? (ev.which || ev.keyCode) : 0;
            return key !== 13;
        }
    };

    window.Sort = Sort;

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    // Drag and drop to sort images
    onReady(function () {
        const change_album = js_vars.change_album;
        const confirm_modifs = js_vars.confirm_modifs;
        let photoSelectedObject = null;
        let photoselectedColor = null;
        let albumSelectOption = true;

        function addRowColorsPhoto() {
            applyRowColors('pic_sort');
        }
        addRowColorsPhoto();

        const picSortTable = $('#pic_sort');
        const pictureOrderInput = $('#picture_order');

        if (picSortTable && window.TableDnD) {
            window.TableDnD.build(picSortTable, {
                onDrop: function () {
                    if (pictureOrderInput) {
                        pictureOrderInput.value = getSerializePic();
                    }
                    albumSelectOption = false;
                }
            });
        }

        // Highlight the photo row on mousedown/click
        function handlePhotoSelect() {
            if (photoSelectedObject) {
                photoSelectedObject.style.backgroundColor = photoselectedColor || '';
                photoSelectedObject.classList.remove('selected');
            }
            this.classList.add('selected');
            photoselectedColor = this.style.backgroundColor || '';
            this.style.backgroundColor = '#E0ECFF';

            $$('button#pic_up, button#pic_down, button#pic_upup, button#pic_downdown').forEach(function (btn) {
                btn.removeAttribute('disabled');
            });

            photoSelectedObject = this;
        }

        if (window.LiveQuery) {
            window.LiveQuery.watch('#pic_sort tr', 'mousedown', handlePhotoSelect);
            window.LiveQuery.watch('#pic_sort tr', 'click', handlePhotoSelect);
        } else {
            $$('#pic_sort tr').forEach(function (row) {
                row.addEventListener('mousedown', handlePhotoSelect);
                row.addEventListener('click', handlePhotoSelect);
            });
        }

        // Sort items using up and down arrows
        $$('#pic_up, #pic_down, #pic_upup, #pic_downdown').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (photoSelectedObject && window.TableDnD) {
                    const id = this.getAttribute('id');
                    const moveCount = (id === 'pic_up' || id === 'pic_upup') ? -1 : 1;
                    const moveToExtreme = (id === 'pic_upup' || id === 'pic_downdown');
                    window.TableDnD.sortManually(moveCount, moveToExtreme, photoSelectedObject, 'pic_sort');
                    if (pictureOrderInput) {
                        pictureOrderInput.value = getSerializePic();
                    }
                    albumSelectOption = false;
                    Sort.showMessage();
                }
            });
        });

        $$('.thumbnail_view').forEach(function (btn) {
            btn.addEventListener('click', function () {
                $$('.pic_thumbnail').forEach(function (thumb) {
                    toggleEl(thumb);
                });
                if (this.getAttribute('id') === 'thumbnail_view2' && picSortTable) {
                    const scrollTarget = picSortTable.scrollHeight || 0;
                    window.scrollTo({
                        top: scrollTarget,
                        behavior: 'smooth'
                    });
                }
            });
        });

        const aidSelect = $("select[name='aid']");
        if (aidSelect) {
            aidSelect.addEventListener('change', function () {
                const getSelectedOption = this.value;
                if (!albumSelectOption) {
                    if (confirm(change_album)) {
                        window.location.href = `picmgr.php?aid=${getSelectedOption}`;
                        return true;
                    }
                    return false;
                }
                window.location.href = `picmgr.php?aid=${getSelectedOption}`;
            });
        }

        const cpgFormPic = $('#cpgformPic');
        if (cpgFormPic) {
            cpgFormPic.addEventListener('submit', function (e) {
                if (pictureOrderInput) {
                    pictureOrderInput.value = getSerializePic();
                }
                const picOrderField = $("input[name='picture_order']");
                const a = picOrderField ? (picOrderField.getAttribute('value') || picOrderField.value || '') : '';

                if (a.length > 0) {
                    if (confirm(confirm_modifs)) {
                        return true;
                    }
                }
                e.preventDefault();
                return false;
            });
        }
    });

    // Drag and drop sort albums
    onReady(function () {
        const confirm_modifs = js_vars.confirm_modifs;
        const confirm_delete = js_vars.confirm_delete;
        const dontDelete = js_vars.dontDelete;
        const category_change = js_vars.category_change;
        const page_change = js_vars.page_change;
        const category = js_vars.category;

        let object_edit = null;
        let albumObjectSelectedTr = null;
        let albumSelectedTr = null;
        let selectedColor = null;
        let categorySelectOption = true;

        Sort.addRowColors();

        const addNewAlbumBtn = $('#add_new_album');
        if (addNewAlbumBtn) {
            addNewAlbumBtn.addEventListener('click', function () {
                hideEl($('input#edit-name'));
                hideEl($('button#updateEvent'));
                hideEl($('button#updateCancel'));
                showEl($('input#add-name'));
                showEl($('button#addEvent'));
                showEl($('button#cancelEvent'));
                const addNameInput = $('#add-name');
                if (addNameInput) {
                    addNameInput.focus();
                }
            });
        }

        $$('.album_cancel').forEach(function (btn) {
            btn.addEventListener('click', function () {
                hideEl($('input#edit-name'));
                hideEl($('button#updateEvent'));
                hideEl($('button#updateCancel'));
            });
        });

        $$('.add_cancel').forEach(function (btn) {
            btn.addEventListener('click', function () {
                hideEl($('input#add-name'));
                hideEl($('button#addEvent'));
                hideEl($('button#cancelEvent'));
            });
        });

        function handleAlbumMouseOver() {
            const spans = this.querySelectorAll('span');
            if (spans.length > 0) {
                showEl(spans[spans.length - 1]);
            }
        }

        function handleAlbumMouseOut() {
            const spans = this.querySelectorAll('span');
            if (spans.length > 0) {
                hideEl(spans[spans.length - 1]);
            }
        }

        function handleAlbumSelect() {
            if (albumObjectSelectedTr) {
                albumObjectSelectedTr.style.backgroundColor = selectedColor || '';
                albumObjectSelectedTr.classList.remove('selected');
            }
            this.classList.add('selected');
            selectedColor = this.style.backgroundColor || '';
            this.style.backgroundColor = '#E0ECFF';

            $$(
                'button#upup_click, button#up_click, button#down_click, button#downdown_click, ' +
                'button#delete_album, button#modify_album, button#editfiles_album, button#thumbnail_album'
            ).forEach(function (btn) {
                btn.removeAttribute('disabled');
            });

            albumObjectSelectedTr = this;
        }

        function handleEditAlbumClick() {
            const albumNameSpan = this.parentElement ? this.parentElement.querySelector('span.albumName') : null;
            object_edit = albumNameSpan ? albumNameSpan.textContent : '';
            const tr = this.closest('tr');
            albumSelectedTr = tr ? tr.getAttribute('id') : null;

            hideEl($('input#add-name'));
            hideEl($('button#addEvent'));
            hideEl($('button#cancelEvent'));
            showEl($('input#edit-name'));
            showEl($('button#updateEvent'));
            showEl($('button#updateCancel'));

            const editNameInput = $('#edit-name');
            if (editNameInput) {
                editNameInput.value = object_edit;
                editNameInput.focus();
            }
        }

        function handleAddEventClick(e) {
            if (e) e.preventDefault();
            if (!isNaN(category)) {
                Sort.addAlbum(category);
            }
            return false;
        }

        function handleDeleteAlbumClick(e) {
            if (e) e.preventDefault();
            if (!albumObjectSelectedTr) {
                alert(dontDelete);
                return false;
            }
            const albumTrId = albumObjectSelectedTr.getAttribute('id') || '';
            const serializeRegexp = /[^\-]*$/;
            const match = albumTrId.match(serializeRegexp);
            const aid = match ? match[0] : '';
            const form_token = js_vars.form_token;
            const timestamp = js_vars.timestamp;

            if (confirm(confirm_delete)) {
                window.location.href = `delete.php?what=albmgr&op=delete&deleteAid=${aid}&cat=${category}&form_token=${form_token}&timestamp=${timestamp}`;
                return true;
            }
            return false;
        }

        function handleAlbumActionLinkClick(e) {
            if (e) e.preventDefault();
            if (!albumObjectSelectedTr) {
                return false;
            }
            const albumTrId = albumObjectSelectedTr.getAttribute('id') || '';
            const serializeRegexp = /[^\-]*$/;
            const match = albumTrId.match(serializeRegexp);
            const aid = match ? match[0] : '';
            const btnId = this.getAttribute('id');
            let album_link = '';

            if (btnId === 'modify_album') {
                album_link = `modifyalb.php?album=${aid}`;
            } else if (btnId === 'editfiles_album') {
                album_link = `editpics.php?album=${aid}`;
            } else if (btnId === 'thumbnail_album') {
                album_link = `thumbnails.php?album=${aid}`;
            } else {
                return false;
            }

            if (!categorySelectOption) {
                if (confirm(page_change)) {
                    window.location.href = album_link;
                    return true;
                }
                return false;
            }
            window.location.href = album_link;
        }

        if (window.LiveQuery) {
            window.LiveQuery.watch('#album_sort tr', 'mouseover', handleAlbumMouseOver);
            window.LiveQuery.watch('#album_sort tr', 'mouseout', handleAlbumMouseOut);
            window.LiveQuery.watch('#album_sort tr', 'mousedown', handleAlbumSelect);
            window.LiveQuery.watch('#album_sort tr', 'click', handleAlbumSelect);
            window.LiveQuery.watch('.editAlbum', 'click', handleEditAlbumClick);
            window.LiveQuery.watch('#addEvent', 'click', handleAddEventClick);
            window.LiveQuery.watch('button#delete_album', 'click', handleDeleteAlbumClick);
            window.LiveQuery.watch(
                'button#modify_album, button#editfiles_album, button#thumbnail_album',
                'click',
                handleAlbumActionLinkClick
            );
        }

        const updateEventBtn = $('#updateEvent');
        if (updateEventBtn) {
            updateEventBtn.addEventListener('click', function (e) {
                if (e) e.preventDefault();
                Sort.updateAlbum(albumSelectedTr);
                return false;
            });
        }

        const editNameInput = $('#edit-name');
        if (editNameInput) {
            editNameInput.addEventListener('keyup', function (e) {
                const key = e.which || e.keyCode;
                if (key === 13) {
                    e.preventDefault();
                    Sort.updateAlbum(albumSelectedTr);
                    return false;
                }
            });
        }

        const addNameInput = $('#add-name');
        if (addNameInput) {
            addNameInput.addEventListener('keyup', function (e) {
                const key = e.which || e.keyCode;
                if (key === 13) {
                    e.preventDefault();
                    const albumForm = $('#cpg_form_album');
                    if (albumForm) {
                        albumForm.addEventListener('submit', function (subEv) {
                            subEv.preventDefault();
                            return false;
                        }, { once: true });
                    }
                    if (!isNaN(category)) {
                        Sort.addAlbum(category);
                        return false;
                    }
                }
            });
        }

        const albumSortTable = $('#album_sort');
        const albumOrderInput = $('#album_order');
        if (albumSortTable && window.TableDnD) {
            window.TableDnD.build(albumSortTable, {
                onDrop: function () {
                    if (albumOrderInput) {
                        albumOrderInput.value = getSerialize();
                    }
                    categorySelectOption = false;
                }
            });
        }

        $$('#up_click, #down_click, #upup_click, #downdown_click').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (albumObjectSelectedTr && window.TableDnD) {
                    const id = this.getAttribute('id');
                    const moveCount = (id === 'up_click' || id === 'upup_click') ? -1 : 1;
                    const moveToExtreme = (id === 'upup_click' || id === 'downdown_click');
                    window.TableDnD.sortManually(moveCount, moveToExtreme, albumObjectSelectedTr, 'album_sort');
                    if (albumOrderInput) {
                        albumOrderInput.value = getSerialize();
                    }
                    categorySelectOption = false;
                    Sort.showMessage();
                }
            });
        });

        const cpgFormAlbum = $('#cpg_form_album');
        if (cpgFormAlbum) {
            cpgFormAlbum.addEventListener('submit', function (e) {
                const orderField = $("input[name='album_order']");
                const a = orderField ? (orderField.getAttribute('value') || orderField.value || '') : '';
                if (a.length > 0) {
                    if (confirm(confirm_modifs)) {
                        return true;
                    }
                }
                e.preventDefault();
                return false;
            });
        }

        const catSelect = $("select[name='cat']");
        if (catSelect) {
            catSelect.addEventListener('change', function () {
                const getSelectedOption = this.value;
                if (!categorySelectOption) {
                    if (confirm(category_change)) {
                        window.location.href = `albmgr.php?cat=${getSelectedOption}`;
                        return true;
                    }
                    return false;
                }
                window.location.href = `albmgr.php?cat=${getSelectedOption}`;
            });
        }
    });
})(window, document);
/*```[cite: 2]

### Note on `editAlbum` Lookup
In the original code, `$(this).prev().prev().text()` was used to read the album name inside the row[cite: 2]. In the refactored version, `this.parentElement.querySelector('span.albumName')` is used so it works reliably even if whitespace/text nodes or elements around the album title shift.
*/
