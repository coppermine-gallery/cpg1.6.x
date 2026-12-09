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

/**
 * TableDnD (Vanilla JS port), allows you to drag and drop table rows
 * Originally based on TableDnD plug-in by Denis Howlett <denish@isocra.com>
 * CPG Dev Team addition: sortManually(): to handle manual sorting in album and file managers
 */

// privides:
// window.TableDnD
// window.LiveQuery

(function (window, document) {
    'use strict';

    function applyStyles(el, styles) {
        if (!el || !styles) return;
        if (typeof styles === 'string') {
            el.style.cssText += ';' + styles;
            return;
        }
        Object.keys(styles).forEach(function (prop) {
            el.style[prop] = styles[prop];
        });
    }

    function resolveTables(target) {
        if (!target) return [];
        if (typeof target === 'string') {
            return Array.from(document.querySelectorAll(target));
        }
        if (target instanceof HTMLTableElement) {
            return [target];
        }
        if (target.tagName === 'TABLE') {
            return [target];
        }
        if (typeof target.length === 'number') {
            return Array.from(target).filter(function (el) {
                return el && el.tagName === 'TABLE';
            });
        }
        return [];
    }

    const TableDnD = {
        /** Keep hold of the current table being dragged */
        currentTable: null,
        /** Keep hold of the current drag object if any */
        dragObject: null,
        /** Keep hold of the current select object if any */
        selectObject: null,
        /** Keep hold of the Height.y current selected object on mouseDown */
        selectObjectY: null,
        /** The current mouse offset */
        mouseOffset: null,
        /** Assign first TR element height from the top of the browser */
        firstObjectHeight: null,
        /** Assign last TR element height from the top of the browser */
        lastObjectHeight: null,
        /** Keep hold of the current dragged object */
        currentHeight: null,
        /** Remember the old value of Y so that we don't do too much processing */
        oldY: 0,
        /** Track whether document-level listeners are attached */
        _listenersBound: false,

        /** Actually build the structure */
        build: function (targetOrOptions, maybeOptions) {
            let target = null;
            let options = {};

            if (targetOrOptions && (typeof targetOrOptions === 'string' || targetOrOptions.nodeType || typeof targetOrOptions.length === 'number')) {
                target = targetOrOptions;
                options = maybeOptions || {};
            } else {
                options = targetOrOptions || {};
                target = options.table || 'table';
            }

            const tables = resolveTables(target);

            tables.forEach(function (table) {
                table.tableDnDConfig = {
                    onDragStyle: options.onDragStyle,
                    onDropStyle: options.onDropStyle,
                    onDragClass: options.onDragClass ? options.onDragClass : 'tDnD_whileDrag',
                    onSelectedClass: options.onSelectedClass ? options.onSelectedClass : 'selected',
                    onDrop: options.onDrop,
                    onDragStart: options.onDragStart,
                    onAllowDrop: options.onAllowDrop,
                    scrollAmount: options.scrollAmount ? options.scrollAmount : 5
                };
                TableDnD.makeDraggable(table);
            });

            if (!TableDnD._listenersBound) {
                document.addEventListener('mousemove', TableDnD.mousemove);
                document.addEventListener('mouseup', TableDnD.mouseup);
                TableDnD._listenersBound = true;
            }

            return tables;
        },

        /** This function makes all the rows on the table draggable apart from those marked as "NoDrag" */
        makeDraggable: function (table) {
            if (!table) return;
            const rows = table.rows;
            const config = table.tableDnDConfig || {};
            const cells = table.querySelectorAll('td.dragHandle');

            cells.forEach(function (cell) {
                cell.style.cursor = 'move';

                // Avoid stacking duplicate mousedown listeners when re-invoked on mouseup
                if (cell._tDnDMouseDown) {
                    cell.removeEventListener('mousedown', cell._tDnDMouseDown);
                }

                const onMouseDown = function (ev) {
                    const row = cell.parentNode;
                    TableDnD.dragObject = row;
                    TableDnD.selectObject = row;

                    if (row && row.classList && config.onSelectedClass) {
                        row.classList.add(config.onSelectedClass);
                    }

                    TableDnD.selectObjectY = TableDnD.getPosition(row).y;
                    TableDnD.firstObjectHeight = rows.length ? TableDnD.getPosition(rows[0]).y : 0;
                    TableDnD.lastObjectHeight = rows.length ? TableDnD.getPosition(rows[rows.length - 1]).y : 0;
                    TableDnD.currentTable = table;
                    TableDnD.mouseOffset = TableDnD.getMouseOffset(cell, ev);

                    if (typeof config.onDragStart === 'function') {
                        config.onDragStart(table, cell);
                    }

                    ev.preventDefault();
                    return false;
                };

                cell._tDnDMouseDown = onMouseDown;
                cell.addEventListener('mousedown', onMouseDown);
            });
        },

        /** Get the mouse coordinates from the event */
        mouseCoords: function (ev) {
            ev = ev || window.event;
            if (ev.pageX || ev.pageY) {
                return { x: ev.pageX, y: ev.pageY };
            }
            const docEl = document.documentElement;
            const body = document.body;
            return {
                x: ev.clientX + (docEl.scrollLeft || body.scrollLeft || 0) - (docEl.clientLeft || 0),
                y: ev.clientY + (docEl.scrollTop || body.scrollTop || 0) - (docEl.clientTop || 0)
            };
        },

        /** Given a target element and a mouse event, get the mouse offset from that element */
        getMouseOffset: function (target, ev) {
            ev = ev || window.event;
            const docPos = this.getPosition(target);
            const mousePos = this.mouseCoords(ev);
            return { x: mousePos.x - docPos.x, y: mousePos.y - docPos.y };
        },

        /** Get the position of an element by going up the DOM tree and adding up all the offsets */
        getPosition: function (e) {
            let left = 0;
            let top = 0;

            if (!e) {
                return { x: 0, y: 0 };
            }

            if (e.offsetHeight === 0 && e.firstChild) {
                e = e.firstChild;
            }

            while (e.offsetParent) {
                left += e.offsetLeft;
                top += e.offsetTop;
                e = e.offsetParent;
            }

            left += e.offsetLeft || 0;
            top += e.offsetTop || 0;

            return { x: left, y: top };
        },

        mousemove: function (ev) {
            if (TableDnD.dragObject == null || !TableDnD.currentTable) {
                return;
            }

            const dragObj = TableDnD.dragObject;
            const config = TableDnD.currentTable.tableDnDConfig || {};
            const mousePos = TableDnD.mouseCoords(ev);
            const y = mousePos.y - TableDnD.mouseOffset.y;

            // Auto-scroll the window
            const yOffset = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
            const scrollAmount = config.scrollAmount || 5;

            if (mousePos.y - yOffset < scrollAmount) {
                window.scrollBy(0, -scrollAmount);
            } else {
                const windowHeight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
                if (windowHeight - (mousePos.y - yOffset) < scrollAmount) {
                    window.scrollBy(0, scrollAmount);
                }
            }

            if (y !== TableDnD.oldY) {
                const movingDown = y > TableDnD.oldY;
                TableDnD.oldY = y;

                if (config.onDragClass) {
                    dragObj.classList.add(config.onDragClass);
                } else if (config.onDragStyle) {
                    applyStyles(dragObj, config.onDragStyle);
                }

                const currentRow = TableDnD.findDropTargetRow(dragObj, y);
                if (currentRow && dragObj.parentNode) {
                    if (movingDown && dragObj !== currentRow) {
                        dragObj.parentNode.insertBefore(dragObj, currentRow.nextSibling);
                        if (window.Sort && typeof window.Sort.showMessage === 'function') {
                            window.Sort.showMessage();
                        }
                    } else if (!movingDown && dragObj !== currentRow) {
                        dragObj.parentNode.insertBefore(dragObj, currentRow);
                        if (window.Sort && typeof window.Sort.showMessage === 'function') {
                            window.Sort.showMessage();
                        }
                    }
                }
            }

            return false;
        },

        /** We're only worried about the y position really, because we can only move rows up and down */
        findDropTargetRow: function (draggedRow, y) {
            if (!TableDnD.currentTable) return null;
            const rows = TableDnD.currentTable.rows;
            const config = TableDnD.currentTable.tableDnDConfig || {};

            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                let rowY = this.getPosition(row).y;
                let rowHeight = parseInt(row.offsetHeight, 10) / 2;

                if (row.offsetHeight === 0 && row.firstChild) {
                    rowY = this.getPosition(row.firstChild).y;
                    rowHeight = parseInt(row.firstChild.offsetHeight, 10) / 2;
                }

                if (y > rowY - rowHeight && y < rowY + rowHeight) {
                    if (row === draggedRow) {
                        return null;
                    }

                    if (typeof config.onAllowDrop === 'function') {
                        return config.onAllowDrop(draggedRow, row) ? row : null;
                    }

                    const nodrop = row.classList && row.classList.contains('nodrop');
                    return !nodrop ? row : null;
                }
            }

            return null;
        },

        mouseup: function () {
            if (TableDnD.currentTable && TableDnD.dragObject) {
                const droppedRow = TableDnD.dragObject;
                const config = TableDnD.currentTable.tableDnDConfig || {};

                TableDnD.makeDraggable(TableDnD.currentTable);
                TableDnD.currentHeight = TableDnD.getPosition(droppedRow).y;

                if (config.onDragClass) {
                    droppedRow.classList.remove(config.onDragClass);
                } else if (config.onDropStyle) {
                    applyStyles(droppedRow, config.onDropStyle);
                }

                TableDnD.dragObject = null;

                if (typeof config.onDrop === 'function') {
                    config.onDrop(TableDnD.currentTable, droppedRow);
                }
            }
        },

        /** Manual sorting in album and file managers */
        sortManually: function (count, moveToExtreme, selectedRow, tableName) {
            TableDnD.currentTable = document.getElementById(tableName);
            if (!TableDnD.currentTable || !selectedRow) return false;

            const rowHeight = selectedRow.offsetHeight;
            const dragObj = selectedRow;

            TableDnD.currentHeight = TableDnD.getPosition(dragObj).y;
            if (TableDnD.currentHeight) {
                TableDnD.selectObjectY = TableDnD.currentHeight;
                TableDnD.currentHeight = null;
            }

            const prevY = TableDnD.selectObjectY;
            let y = TableDnD.selectObjectY + (count > 0 ? rowHeight : -rowHeight);
            const rows = TableDnD.currentTable.rows;

            TableDnD.firstObjectHeight = rows.length ? TableDnD.getPosition(rows[0]).y : 0;
            TableDnD.lastObjectHeight = rows.length ? TableDnD.getPosition(rows[rows.length - 1]).y : 0;

            if (moveToExtreme) {
                y = count < 0 ? TableDnD.firstObjectHeight : TableDnD.lastObjectHeight;
            } else if (TableDnD.firstObjectHeight > y || TableDnD.lastObjectHeight < y) {
                TableDnD.selectObjectY = prevY;
                return false;
            }

            TableDnD.selectObjectY = y;

            if (y !== TableDnD.oldY) {
                const movingDown = count > 0;
                const currentRow = TableDnD.findDropTargetRow(dragObj, y);

                if (currentRow && selectedRow.parentNode) {
                    if (movingDown && selectedRow !== currentRow) {
                        selectedRow.parentNode.insertBefore(selectedRow, currentRow.nextSibling);
                    } else if (!movingDown && TableDnD.selectObject !== currentRow) {
                        selectedRow.parentNode.insertBefore(selectedRow, currentRow);
                    }
                }
            }

            return true;
        },

        serialize: function () {
            if (TableDnD.currentTable) {
                let result = '';
                const rows = TableDnD.currentTable.rows;
                const serializeRegexp = /[^\-]*$/;

                for (let i = 0; i < rows.length; i++) {
                    const match = (rows[i].id || '').match(serializeRegexp);
                    const aid = match ? match[0] : '';
                    result += aid + ',';
                }
                return result;
            }
            return 'Error: No Table id set, you need to set an id on your table and every row';
        }
    };

    /**************************************************************************************
        Native MutationObserver replacement for livequery event/element handling
    ***************************************************************************************/
    class LiveQueryWatcher {
        constructor(selector, context, eventType, enterFn, leaveFn) {
            this.selector = selector;
            this.context = context || document;
            this.eventType = eventType || null;
            this.enterFn = enterFn || null;
            this.leaveFn = leaveFn || null;
            this.matchedElements = new Set();
            this.boundHandlers = new WeakMap();
            this.stopped = false;
        }

        _bindEvent(el) {
            if (!this.eventType || typeof this.enterFn !== 'function') return;
            const handler = (ev) => this.enterFn.call(el, ev);
            this.boundHandlers.set(el, handler);
            el.addEventListener(this.eventType, handler);
        }

        _unbindEvent(el) {
            if (!this.eventType) return;
            const handler = this.boundHandlers.get(el);
            if (handler) {
                el.removeEventListener(this.eventType, handler);
                this.boundHandlers.delete(el);
            }
        }

        run() {
            if (this.stopped) return;

            const currentMatches = new Set(this.context.querySelectorAll(this.selector));

            // Newly matched elements
            currentMatches.forEach((el) => {
                if (!this.matchedElements.has(el)) {
                    this.matchedElements.add(el);
                    if (this.eventType) {
                        this._bindEvent(el);
                    } else if (typeof this.enterFn === 'function') {
                        this.enterFn.call(el);
                    }
                }
            });

            // Elements no longer matching
            this.matchedElements.forEach((el) => {
                if (!currentMatches.has(el)) {
                    this.matchedElements.delete(el);
                    if (this.eventType) {
                        this._unbindEvent(el);
                    } else if (typeof this.leaveFn === 'function') {
                        this.leaveFn.call(el);
                    }
                }
            });
        }

        stop() {
            this.matchedElements.forEach((el) => {
                if (this.eventType) {
                    this._unbindEvent(el);
                } else if (typeof this.leaveFn === 'function') {
                    this.leaveFn.call(el);
                }
            });
            this.matchedElements.clear();
            this.stopped = true;
        }
    }

    const LiveQuery = {
        watchers: [],
        observer: null,
        running: false,

        watch: function (selector, arg1, arg2, arg3, context) {
            let eventType = null;
            let enterFn = null;
            let leaveFn = null;

            if (typeof arg1 === 'string') {
                eventType = arg1;
                enterFn = arg2;
                leaveFn = arg3;
            } else {
                enterFn = arg1;
                leaveFn = arg2;
            }

            const watcher = new LiveQueryWatcher(selector, context || document, eventType, enterFn, leaveFn);
            this.watchers.push(watcher);
            if (this.running) {
                watcher.run();
            }
            return watcher;
        },

        runAll: function () {
            if (!this.running) return;
            this.watchers.forEach(function (w) {
                w.run();
            });
        },

        play: function () {
            this.running = true;
            if (!this.observer && document.body) {
                this.observer = new MutationObserver(() => {
                    this.runAll();
                });
                this.observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });
            }
            this.runAll();
        },

        pause: function () {
            this.running = false;
        },

        stopAll: function () {
            this.running = false;
            this.watchers.forEach(function (w) {
                w.stop();
            });
            if (this.observer) {
                this.observer.disconnect();
                this.observer = null;
            }
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            LiveQuery.play();
        });
    } else {
        LiveQuery.play();
    }

    window.TableDnD = TableDnD;
    window.LiveQuery = LiveQuery;
})(window, document);
