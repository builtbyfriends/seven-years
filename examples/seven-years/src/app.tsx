import { accentPalette } from "@doomed/seven-years";
import { app, Stack } from "doomed";
import { Appearance } from "./appearance";
import { Bots } from "./bots";
import { Call } from "./call";
import { Layout } from "./layout";
import { Lists } from "./lists";
import { Notice } from "./notice";
import { ProjectChat } from "./project-chat";
import { Schedules } from "./schedules";

export default app({
  title: "Launch Pad, Seven Years",
  look: ({ appearance }) => ({ theme: appearance?.state.theme, palettes: { me: accentPalette(appearance?.state.accent) } }),
  features: [ProjectChat, Call, Lists, Appearance, Notice, Layout, Bots, Schedules],
  view: () => (
    <Stack height="fill" gap="none">
      <ProjectChat />
      <Notice />
    </Stack>
  ),
});
