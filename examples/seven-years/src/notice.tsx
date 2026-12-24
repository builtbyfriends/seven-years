// One short line at the edge of the window, for something that a press did and that the page doesn't show.
import { feature, Overlay, Stack, Surface, Text, text } from "doomed";

const SHOWN_FOR = 2500;

export const Notice = feature("notice", {
  state: { message: text("") },
  actions: {
    say: { input: { message: text() }, run: (s, { message }) => void (s.message = message) },
    copy: {
      input: { copied: text() },
      run(s, { copied }, { ui }) {
        ui.copy(copied);
        s.message = "Copied";
      },
    },
  },
  timers: { hide: { every: (s) => (s.message ? SHOWN_FOR : null), run: (s) => void (s.message = "") } },
  view: ({ message }) =>
    message ? (
      <Overlay id="notice" open kind="toast" label="Notice">
        <Surface color="surfaceHigh" border="strong" glass radius="md" padding="sm" label={message}>
          <Stack>
            <Text size="sm" role="status">
              {message}
            </Text>
          </Stack>
        </Surface>
      </Overlay>
    ) : null,
});
