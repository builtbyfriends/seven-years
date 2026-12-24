import { defineConfig } from "doomed";
import { sevenYearsDesign } from "./src/tokens";

export default defineConfig({
  id: "com.builtbyfriends.seven-years",
  name: "Seven Years",
  version: "1.0.0",
  entry: "src/app.tsx",
  window: { width: 1344, height: 812 },
  design: sevenYearsDesign,
});
