import { Pane } from "@doomed/seven-years";
import { Stack, Text } from "doomed";

/** A place in the sidebar that has no page yet. It says so, instead of a press that does nothing. */
export const EmptyPage = ({ title }: { title: string }) => (
  <Pane label={title} isFilled>
    <Stack height="fill" justify="center" align="center" gap="xs">
      <Text size="lg" weight="medium" role="heading">
        {title}
      </Text>
      <Text color="muted">This page isn’t built yet.</Text>
    </Stack>
  </Pane>
);
