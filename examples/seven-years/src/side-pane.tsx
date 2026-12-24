// What is next to the chat: the project's threads, or its library.
import { Button, IconButton, Item, Pane, PictureTile, Tabs, ThreadGroup, Title, ViewSwitch } from "@doomed/seven-years";
import { Grid, Stack, type Node } from "doomed";
import { DOCS, IMAGES, LINKS } from "./project-data";
import { PROJECT_TABS, ThreadGroups, type ThreadGroupsProps, type View, VIEWS } from "./threads-page";

export interface SidePaneProps extends ThreadGroupsProps {
  tab: "Threads" | "Library";
  /** The groups of the library that are folded. */
  folded: readonly string[];
  onTab: (tab: "Threads" | "Library") => void;
  onView: (view: View) => void;
  onFoldLibrary: (group: string) => void;
  onHide: () => void;
  onSearch: () => void;
  /** The button that picks the states. */
  filter?: Node;
  onOther: () => void;
}

export function SidePane({ tab, folded, onTab, onView, onFoldLibrary, onHide, onSearch, filter, onOther, ...groups }: SidePaneProps) {
  const group = (title: string) => ({ title, open: !folded.includes(title), onToggle: () => onFoldLibrary(title) });
  return (
    <Pane
      label="Project panel"
      maxWidth={492}
      bar={[
        <Tabs key="tabs" label="Project panel" value={tab} tabs={[PROJECT_TABS[1], PROJECT_TABS[2]]} onChange={onTab} />,
        <IconButton key="add" label="Add a tab" icon="add" onPress={onOther} />,
      ]}
      barEnd={[
        <IconButton key="hide" label="Hide panel" icon="side-panel" onPress={onHide} />,
      ]}
    >
      <Title title="Launch Pad" hue="blue">
        <IconButton label={tab === "Threads" ? "Search threads" : "Search the library"} icon="search" onPress={onSearch} />
        {tab === "Threads" && filter}
        {tab === "Threads" ? <ViewSwitch label="View" value="list" options={VIEWS} onChange={onView} /> : <Button label="Add" icon="add" onPress={onOther} />}
      </Title>
      {tab === "Threads" ? (
        <ThreadGroups {...groups} />
      ) : (
        [
          <ThreadGroup key="docs" {...group("Docs")} count={DOCS.length}>
            {DOCS.map((doc) => (
              <Item key={doc.title} icon="file" {...doc} onPress={onOther} />
            ))}
          </ThreadGroup>,
          <ThreadGroup key="images" {...group("Images")} count={IMAGES.length}>
            <Stack padding={{ top: "sm" }}>
              <Grid columns={3} gap="sm">
                {IMAGES.map((name) => (
                  <PictureTile key={name} name={name} />
                ))}
              </Grid>
            </Stack>
          </ThreadGroup>,
          <ThreadGroup key="links" {...group("Links")} count={LINKS.length}>
            {LINKS.map((link) => (
              <Item key={link.title} icon="link" {...link} onPress={onOther} />
            ))}
          </ThreadGroup>,
        ]
      )}
    </Pane>
  );
}
