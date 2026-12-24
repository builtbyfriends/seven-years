// The theme and the person's own color, and the part of the settings that changes them.
import { accentPalette, Avatar, Button, HueSlider, Setting, SettingList, ViewSwitch } from "@doomed/seven-years";
import { choice, feature, number, Press, Surface } from "doomed";
import { ME } from "./project-data";

const THEMES = ["light", "dark", "system"] as const;
const THEME_LABELS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export const Appearance = feature("appearance", {
  state: {
    theme: choice(THEMES, "system"),
    /** The hue of the accent, from 0 to 360. */
    accent: number(300),
  },
  actions: {
    pickTheme: {
      input: { theme: choice(THEMES) },
      run(s, { theme }, { ui }) {
        s.theme = theme;
        ui.setTheme(theme);
      },
    },
    pickAccent: {
      input: { hue: number() },
      run(s, { hue }, { ui }) {
        s.accent = hue;
        ui.setPalette("me", accentPalette(hue));
      },
    },
    shuffleAccent: {
      run(s, _, { ui, random }) {
        s.accent = Math.floor(random() * 360);
        ui.setPalette("me", accentPalette(s.accent));
      },
    },
  },
  view: (s, a) => (
    <SettingList label="Appearance">
      <Setting title="Theme" detail="Light, dark, or the same as your computer">
        <ViewSwitch label="Theme" value={s.theme} options={THEME_LABELS} onChange={(theme) => a.pickTheme({ theme })} />
      </Setting>
      <Setting title="Accent" detail="The color of what is yours">
        <HueSlider label="Accent" value={s.accent} onChange={(hue) => a.pickAccent({ hue })} />
        <Button label="Shuffle" size="sm" onPress={() => a.shuffleAccent()} />
      </Setting>
      <Setting title="Preview" detail="Your picture and accent buttons">
        <Avatar {...ME} />
        <Surface palette="me" color="accent" border="none" radius="full" padding="none">
          {/* Only shows the color. */}
          <Press label="Upgrade" color="accent" variant="ghost" radius="full" compact onPress={() => a.pickTheme({ theme: s.theme })} />
        </Surface>
      </Setting>
    </SettingList>
  ),
});
