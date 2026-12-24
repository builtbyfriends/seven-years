import { app } from "doomed";
import { Appearance } from "./appearance";
import { Call } from "./call";
import { ProjectChat } from "./project-chat";

export default app({
  title: "Launch Pad, Seven Years",
  features: [ProjectChat, Call, Appearance],
  view: () => <ProjectChat />,
});
