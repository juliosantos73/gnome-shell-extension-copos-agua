import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

export default class GlassesExtension extends Extension {

    _previewGlasses(index) {
        // index = -1 -> pointer left the row: clear the preview
        const target = index < 0 ? this._glasses
            : index < this._glasses ? index : index + 1;

        this._row.get_children().forEach((glass, i) => {
            const icon = glass.child;
            this._setClass(icon, 'preview-fill', i >= this._glasses && i < target);
            this._setClass(icon, 'preview-empty', i < this._glasses && i >= target);
        });
    }

    _setClass(actor, name, enabled) {
        if (enabled)
            actor.add_style_class_name(name);
        else
            actor.remove_style_class_name(name);
    }

    _createPanel(gicon) {
        this._title = new St.Label({
            style_class: 'water-glasses-title',
            x_align: Clutter.ActorAlign.CENTER,
        });
        this._row = new St.BoxLayout({
            style_class: 'water-glasses-row',
            reactive: true,
            track_hover: true,
        });
        this._row.connect('notify::hover', () => {
            if (!this._row.hover)
                this._previewGlasses(-1);
        });
        this._buildGlasses(gicon);

        const panel = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style: 'spacing: 12px; padding: 6px;',
        });
        panel.add_child(this._title);
        panel.add_child(this._row);

        const item = new PopupMenu.PopupBaseMenuItem({reactive: false});
        item.add_child(panel);
        this._button.menu.addMenuItem(item);
    }

    _buildGlasses(gicon) {
        this._row.destroy_all_children();

        for (let i = 0; i < this._goal; i++) {
            const glass = new St.Button({
                style_class: 'water-glasses-button',
                can_focus: true,
                track_hover: true,
                child: new St.Icon({gicon, style_class: 'water-glasses-glass'}),
            });
            glass.connect('clicked', () => this._toggleGlass(i));
            glass.connect('notify::hover', () => {
                if (glass.hover)
                    this._previewGlasses(i);
            });
            this._row.add_child(glass);
        }
    }

    _fillGlasses() {
        this._row.get_children().forEach((glass, i) => {
            if (i < this._glasses)
                glass.child.add_style_class_name('filled');
            else
                glass.child.remove_style_class_name('filled');
        });
    }

    _update() {
        this._glasses = Math.max(0, Math.min(this._goal, this._glasses));

        this._title.text = this._glasses >= this._goal
            ? 'Goal reached!'
            : `${this._glasses} of ${this._goal} glasses`;

        this._text.set_text(`${this._glasses}`);

        if (this._settings.get_int('glasses') !== this._glasses)
            this._settings.set_int('glasses', this._glasses);

        this._fillGlasses();
    }

    _checkDay() {
        const today = new Date().toDateString();

        if (this._settings.get_string('day') !== today) {
            this._glasses = 0;
            this._settings.set_int('glasses', this._glasses);
            this._settings.set_string('day', today);
            return true;
        }
        return false;
    }

    _toggleGlass(index) {
        this._checkDay();
        // Filled glass -> empty it (and the ones after); empty glass -> fill up to it
        this._glasses = index < this._glasses ? index : index + 1;
        this._update();
        this._previewGlasses(-1);
    }

    enable() {
        this._settings = this.getSettings();

        const iconFile = Gio.File.new_for_path(`${this.path}/assets/icons/glass-symbolic.svg`);
        const gicon = new Gio.FileIcon({file: iconFile});

        const box = new St.BoxLayout();
        const icon = new St.Icon({
            gicon,
            style_class: 'system-status-icon',
        });

        this._goal = this._settings.get_int('goal');
        this._glasses = this._settings.get_int('glasses');
        this._checkDay();

        this._button = new PanelMenu.Button(0.5, 'Water Glasses');
        this._createPanel(gicon);

        this._text = new St.Label({
            text: `${this._glasses}`,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._button.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        this._button.menu.addAction('Reset', () => {
            this._glasses = 0;
            this._update();
        });

        this._menuOpenId = this._button.menu.connect('open-state-changed', (_menu, isOpen) => {
            if (isOpen && this._checkDay())
                this._update();
        });

        this._goalChangedId = this._settings.connect('changed::goal', () => {
            this._goal = this._settings.get_int('goal');
            this._buildGlasses(gicon);
            this._update();
        });

        box.add_child(icon);
        box.add_child(this._text);
        this._button.add_child(box);

        this._update();

        Main.panel.addToStatusArea(this.uuid, this._button);
    }

    disable() {
        if (this._goalChangedId) {
            this._settings.disconnect(this._goalChangedId);
            this._goalChangedId = null;
        }
        if (this._menuOpenId) {
            this._button.menu.disconnect(this._menuOpenId);
            this._menuOpenId = null;
        }
        this._title?.destroy();
        this._row?.destroy();
        this._text?.destroy();
        this._button?.destroy();
        this._settings = null;
        this._button = null;
        this._text = null;
        this._title = null;
        this._row = null;
    }
}
