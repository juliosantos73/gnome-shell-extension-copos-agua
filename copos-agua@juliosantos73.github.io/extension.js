import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

export default class CoposExtension extends Extension {

    _atualizar() {
        this._texto.set_text(`${this._copos}`);
        this._settings.set_int('copos', this._copos);
    }

    _verificarDia() {
        const hoje = new Date().toDateString();

        if (this._settings.get_string('dia') !== hoje) {
            this._copos = 0;
            this._settings.set_int('copos', this._copos);
            this._settings.set_string('dia', hoje);
        }
    }

    enable() {
        this._settings = this.getSettings();

        const caixa = new St.BoxLayout();
        const icone = new St.Icon({
            icon_name: 'emoji-food-symbolic',
            style_class: 'system-status-icon',
        });

        this._copos = this._settings.get_int('copos');
        this._verificarDia();
        this._botao = new PanelMenu.Button(0.5, 'Copos de Água');
        this._texto = new St.Label({
            text: `${this._copos}`,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._botao.menu.addAction('Bebi um copo', () => {
            this._verificarDia();
            this._copos++;
            this._atualizar();
        });
        this._botao.menu.addAction('Zerar', () => {
            this._copos = 0;
            this._atualizar();
        });

        caixa.add_child(icone);
        caixa.add_child(this._texto);
        this._botao.add_child(caixa);
        Main.panel.addToStatusArea(this.uuid, this._botao);
    }

    disable() {
        this._botao?.destroy();
        this._settings = null;
        this._botao = null;
        this._texto = null;
    }
}
