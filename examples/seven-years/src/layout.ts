// Which parts of the window the person has open or folded.
import { choice, feature, flag, list } from "doomed";
import { toggled } from "./lists";
import { FOLDS } from "./sidebar";

export const Layout = feature("layout", {
  state: {
    isSidebarHidden: flag(false),
    isProfileOpen: flag(true),
    isCrewOpen: flag(true),
    /** Groups of the sidebar that are folded. */
    sidebarFolded: list(choice(FOLDS)),
  },
  actions: {
    toggleSidebar: { run: (s) => void (s.isSidebarHidden = !s.isSidebarHidden) },
    toggleProfile: { run: (s) => void (s.isProfileOpen = !s.isProfileOpen) },
    toggleCrew: { run: (s) => void (s.isCrewOpen = !s.isCrewOpen) },
    fold: { input: { group: choice(FOLDS) }, run: (s, { group }) => void (s.sidebarFolded = toggled(s.sidebarFolded, group)) },
  },
  view: () => null,
});
