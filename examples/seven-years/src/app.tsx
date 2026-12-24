import { app } from "doomed";
import { ProjectChat } from "./project-chat";

export default app({
  title: "Launch Pad, Seven Years",
  features: [ProjectChat],
  view: () => <ProjectChat />,
});
