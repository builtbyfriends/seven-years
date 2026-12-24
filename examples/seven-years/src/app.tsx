import { accentPalette } from "@doomed/seven-years";
import { app, Stack } from "doomed";
import { Appearance } from "./appearance";
import { Call } from "./call";
import { Lists } from "./lists";
import { Notice } from "./notice";
import { ProjectChat } from "./project-chat";

export default app({
  title: "Launch Pad, Seven Years",
  look: ({ appearance }) => ({ theme: appearance?.state.theme, palettes: { me: accentPalette(appearance?.state.accent) } }),
  features: [ProjectChat, Call, Lists, Appearance, Notice],
  view: () => (
    <Stack height="fill" gap="none">
      <ProjectChat />
      <Notice />
    </Stack>
  ),
});
