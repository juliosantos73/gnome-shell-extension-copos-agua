import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

const GOAL = 8;

export default class GlassesExtension extends Extension {

    _createPanel(gicon) {
        this._title = new St.Label({
            style_class: 'copos-titulo',
            x_align: Clutter.ActorAlign.CENTER,
        });
        this._row = new St.BoxLayout({style_class: 'copos-fila'});
        for (let i = 0; i < GOAL; i++)
            this._row.add_child(new St.Icon({gicon, style_class: 'copos-copo'}));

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

    _fillGlasses() {
        this._row.get_children().forEach((glass, i) => {
            if (i < this._glasses)
                glass.add_style_class_name('cheio');
            else
                glass.remove_style_class_name('cheio');
        });
    }

    _update() {
        this._glasses = Math.max(0, Math.min(GOAL, this._glasses));

        this._title.text = this._glasses >= GOAL
            ? 'Meta atingida!'
            : `${this._glasses} de ${GOAL} copos`;

        this._drinkMenuItem.setSensitive(this._glasses < GOAL);
        this._text.set_text(`${this._glasses}`);

        if (this._settings.get_int('copos') !== this._glasses)
            this._settings.set_int('copos', this._glasses);

        this._fillGlasses();
    }

    _checkDay() {
        const today = new Date().toDateString();

        if (this._settings.get_string('dia') !== today) {
            this._glasses = 0;
            this._settings.set_int('copos', this._glasses);
            this._settings.set_string('dia', today);
            return true;
        }
        return false;
    }

    _drink() {
        this._checkDay()
        if (this._glasses >= GOAL)
            return;
        this._glasses++;
        this._update();
    }


    enable() {
        this._settings = this.getSettings();

        const iconFile = Gio.File.new_for_path(`${this.path}/assets/icons/copo-symbolic.svg`);
        const gicon = new Gio.FileIcon({file: iconFile});

        const box = new St.BoxLayout();
        const icon = new St.Icon({
            gicon,
            style_class: 'system-status-icon',
        });

        this._glasses = this._settings.get_int('copos');
        this._checkDay();

        this._button = new PanelMenu.Button(0.5, 'Copos de Água');
        this._button._clickGesture.required_button = Clutter.BUTTON_SECONDARY;
        const drinkGesture = new Clutter.ClickGesture({
            required_button: Clutter.BUTTON_PRIMARY,
            recognize_on_press: true,
        });
        drinkGesture.connect('recognize', () => {
            this._checkDay();
            if (this._glasses >= GOAL)
                this._button.menu.toggle();
            else
                this._drink();
        });
        this._button.add_action(drinkGesture);

        this._createPanel(gicon);

        this._text = new St.Label({
            text: `${this._glasses}`,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._drinkMenuItem = this._button.menu.addAction('Bebi um copo', () => this._drink());

        this._button.menu.addAction('Zerar', () => {
            this._glasses = 0;
            this._update();
        });

        this._button.menu.connect('open-state-changed', (_menu, isOpen) => {
            if (isOpen && this._checkDay())
                this._update();
        });

        box.add_child(icon);
        box.add_child(this._text);
        this._button.add_child(box);

        this._update();

        Main.panel.addToStatusArea(this.uuid, this._button);
    }

    disable() {
        this._button?.destroy();
        this._settings = null;
        this._button = null;
        this._text = null;
        this._title = null;
        this._row = null;
        this._drinkMenuItem = null;
    }
}