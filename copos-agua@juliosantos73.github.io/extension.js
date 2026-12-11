import Clutter from 'gi://Clutter';
import St from 'gi://St';

import Gio from 'gi://Gio';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

const META = 8;

export default class CoposExtension extends Extension {

    _criarPainel(desenho) {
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

    _encherCopos() {
        this._fila.get_children().forEach((copo, i) => {
            if (i < this._copos)
                copo.add_style_class_name('cheio');
            else
                copo.remove_style_class_name('cheio');
        });
    }

    _atualizar() {
        if (this._copos >= META) {
            this._copos = META;
            this._titulo.text = 'Meta atingida!';
            this._desabilitarBotao();
        } else {
            this._titulo.text = `${this._copos} de ${META} copos`;
            this._habilitarBotao();
        }

        this._texto.set_text(`${this._copos}`);
        this._settings.set_int('copos', this._copos);
        this._encherCopos();
    }

    _verificarDia() {
        const hoje = new Date().toDateString();

        if (this._settings.get_string('dia') !== hoje) {
            this._copos = 0;
            this._settings.set_int('copos', this._copos);
            this._settings.set_string('dia', hoje);
        }
    }

    _habilitarBotao() {
        if (this._itemMenuBebi) {
            this._itemMenuBebi.set_reactive(true);
            this._itemMenuBebi.remove_style_class_name('insensitive');
        }
    }

    _desabilitarBotao() {
        if (this._itemMenuBebi) {
            this._itemMenuBebi.set_reactive(false);
            this._itemMenuBebi.add_style_class_name('insensitive');
        }
    }

    enable() {
        this._settings = this.getSettings();

        const desenho = Gio.icon_new_for_string(`${this.path}/assets/icons/copo-symbolic.svg`);

        const caixa = new St.BoxLayout();
        const icone = new St.Icon({
            gicon: desenho,
            style_class: 'system-status-icon',
        });

        this._copos = this._settings.get_int('copos');
        this._verificarDia();

        this._botao = new PanelMenu.Button(0.5, 'Copos de Água');
        this._criarPainel(desenho);

        this._texto = new St.Label({
            text: `${this._copos}`,
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._itemMenuBebi = this._botao.menu.addAction('Bebi um copo', () => {
            this._verificarDia();
            this._copos++;
            this._atualizar();
        });

        this._itemMenuZerar = this._botao.menu.addAction('Zerar', () => {
            this._copos = 0;
            this._atualizar();
        });

        caixa.add_child(icone);
        caixa.add_child(this._texto);
        this._botao.add_child(caixa);

        this._atualizar();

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
        this._itemMenuZerar = null;
    }
}