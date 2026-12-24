import { Pane } from "@doomed/seven-years";
import { type Node, Stack, Text } from "doomed";

/** A place in the sidebar that has no page yet. It says so, instead of a press that does nothing. */
export const EmptyPage = ({ title, start }: { key?: string; title: string; start?: Node }) => (
  <Pane label={title} start={start} isFilled>
    <Stack height="fill" justify="center" align="center" gap="xs">
      <Text size="lg" weight="medium" role="heading">
        {title}
      </Text>
      <Text color="muted">This page isn’t built yet.</Text>
    </Stack>
  </Pane>
);
