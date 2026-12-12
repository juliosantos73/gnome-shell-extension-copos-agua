import Adw from 'gi://Adw';
import Gio from 'gi://Gio';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class WaterGlassesPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        window._settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'General',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(page);

        const group = new Adw.PreferencesGroup({
            title: 'Daily goal',
            description: 'How many glasses of water you want to drink each day.',
        });
        page.add(group);

        const goalRow = Adw.SpinRow.new_with_range(1, 12, 1);
        goalRow.title = 'Glasses per day';
        group.add(goalRow);

        window._settings.bind('goal', goalRow, 'value', Gio.SettingsBindFlags.DEFAULT);
    }
}
