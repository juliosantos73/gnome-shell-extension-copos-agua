import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

const META = 8;

export default class CoposExtension extends Extension {

    _createPanel(desenho) {
        this._titulo = new St.Label({
            style_class: 'copos-titulo',
            x_align: Clutter.ActorAlign.CENTER,
        });
        this._fila = new St.BoxLayout({style_class: 'copos-fila'});
        for (let i = 0; i < META; i++)
            this._fila.add_child(new St.Icon({gicon: desenho, style_class: 'copos-copo'}));

        const painel = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style: 'spacing: 12px; padding: 6px;',
        });
        painel.add_child(this._titulo);
        painel.add_child(this._fila);

        const item = new PopupMenu.PopupBaseMenuItem({reactive: false});
        item.add_child(painel);
        this._botao.menu.addMenuItem(item);
    }

    _fillGlasses() {
        this._fila.get_children().forEach((copo, i) => {
            if (i < this._copos)
                copo.add_style_class_name('cheio');
            else
                copo.remove_style_class_name('cheio');
        });
    }

    _update() {
        this._copos = Math.max(0, Math.min(META, this._copos));

        this._titulo.text = this._copos >= META
            ? 'Meta atingida!'
            : `${this._copos} de ${META} copos`;

        this._itemMenuBebi.setSensitive(this._copos < META);
        this._texto.set_text(`${this._copos}`);

        if (this._settings.get_int('copos') !== this._copos)
            this._settings.set_int('copos', this._copos);

        this._fillGlasses();
    }

    _checkDay() {
        const hoje = new Date().toDateString();

        if (this._settings.get_string('dia') !== hoje) {
            this._copos = 0;
            this._settings.set_int('copos', this._copos);
            this._settings.set_string('dia', hoje);
            return true;
        }
        return false;
    }

    enable() {
        this._settings = this.getSettings();

        const arquivo = Gio.File.new_for_path(`${this.path}/assets/icons/copo-symbolic.svg`);
        const desenho = new Gio.FileIcon({file: arquivo});

        const caixa = new St.BoxLayout();
        const icone = new St.Icon({
            gicon: desenho,
            style_class: 'system-status-icon',
        });

        this._copos = this._settings.get_int('copos');
        this._checkDay();

        this._botao = new PanelMenu.Button(0.5, 'Copos de Água');
        this._createPanel(desenho);

        this._texto = new St.Label({
            text: `${this._copos}`,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._itemMenuBebi = this._botao.menu.addAction('Bebi um copo', () => {
            this._checkDay();
            this._copos++;
            this._update();
        });

        this._botao.menu.addAction('Zerar', () => {
            this._copos = 0;
            this._update();
        });

        this._botao.menu.connect('open-state-changed', (_menu, aberto) => {
            if (aberto && this._checkDay())
                this._update();
        });

        caixa.add_child(icone);
        caixa.add_child(this._texto);
        this._botao.add_child(caixa);

        this._update();

        Main.panel.addToStatusArea(this.uuid, this._botao);
    }

    disable() {
        this._botao?.destroy();
        this._settings = null;
        this._botao = null;
        this._texto = null;
        this._titulo = null;
        this._fila = null;
        this._itemMenuBebi = null;
    }
}