import { Pane } from "@doomed/seven-years";
import { type Node, Stack, Text } from "doomed";
import { Appearance } from "./appearance";

export interface SettingsPageProps {
  /** Brings the sidebar back. */
  start?: Node;
}

export const SettingsPage = ({ start }: SettingsPageProps) => (
  <Pane label="Appearance" start={start}>
    <Stack align="center">
      <Stack width="fill" maxWidth={576} gap="lg" padding={{ top: start ? "lg" : 40 }}>
        <Text size="xl" weight="medium" role="heading">
          Appearance
        </Text>
        <Appearance />
      </Stack>
    </Stack>
  </Pane>
);
