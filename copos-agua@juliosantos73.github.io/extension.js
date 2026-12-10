import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

export default class CoposExtension extends Extension {
    enable() {
        this._botao = new PanelMenu.Button(0.5, 'Copos de Água');
        this._texto = new St.Label({
            text: 'Olá',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._botao.add_child(this._texto);
        Main.panel.addToStatusArea(this.uuid, this._botao);
    }

    disable() {
        this._botao?.destroy();
        this._botao = null;
        this._texto = null;
    }
}
