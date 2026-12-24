// Pixel's question about the empty state of the board. It is in the chat, the thread, the channel and the inbox.
import { Button, Buttons, PictureCard, Question } from "@doomed/seven-years";
import { Canvas, type Drawing, Stack, Text } from "doomed";
import { EMPTY_STATES } from "./project-data";

export interface EmptyStateProps {
  picked: string;
  /** The one that the person sent to Pixel. */
  answer: string;
  onPick: (id: string) => void;
  onAnswer: () => void;
}

/** Lines and a robot, in the middle of a picture. */
function sketch(id: string, width: number, height: number): Drawing[] {
  const unit = height / 36;
  const line = (y: number, long: number): Drawing => ({ box: true, x: width / 2 - (long * unit) / 2, y: height / 2 + y * unit - unit, width: long * unit, height: 2 * unit, radius: unit, color: "muted" });
  if (id === "A") return [line(0, 24)];
  if (id === "C") return [line(-7, 28), line(0, 28), line(7, 28)];
  const [x, y] = [width / 2, height / 2 - 4 * unit];
  return [
    { box: true, x: x - 7 * unit, y: y - 5 * unit, width: 14 * unit, height: 9 * unit, radius: unit, color: "text" },
    { box: true, x: x - 4 * unit, y: y - 2 * unit, width: 2 * unit, height: 3 * unit, color: "surface" },
    { box: true, x: x + 2 * unit, y: y - 2 * unit, width: 2 * unit, height: 3 * unit, color: "surface" },
    { box: true, x: x - 0.75 * unit, y: y - 8 * unit, width: 1.5 * unit, height: 3 * unit, color: "text" },
    line(9, 24),
  ];
}

const Sketch = ({ id, width, height }: { id: string; width: number; height: number }) => (
  <Canvas plain label="" width={width} height={height} shapes={[{ box: true, x: 0, y: 0, width, height, radius: 6, color: "control" }, ...sketch(id, width, height)]} />
);

export function EmptyStateQuestion({ picked, answer, onPick, onAnswer, onLater }: EmptyStateProps & { onLater?: () => void }) {
  const answered = EMPTY_STATES.find(({ id }) => id === answer);
  if (answered) return <Text role="status" color="muted">{`You picked ${answered.id}, ${answered.title}. Pixel builds it now.`}</Text>;
  return (
    <Stack gap="sm">
      <Question
        label="Which empty state should the board use?"
        answers={EMPTY_STATES.map((state) => ({ ...state, picture: <Sketch id={state.id} width={52} height={36} /> }))}
        picked={picked}
        onPick={onPick}
      />
      <Buttons>
        <Button label={`Use ${picked}`} variant="solid" onPress={onAnswer} />
        {onLater && <Button label="Decide later" variant="ghost" onPress={onLater} />}
      </Buttons>
    </Stack>
  );
}

/** The three pictures as Pixel sent them. A press picks one, until the person has answered. */
export const EmptyStatePictures = ({ picked, answer, onPick }: Omit<EmptyStateProps, "onAnswer">) => (
  <Stack direction="row" gap="sm">
    {EMPTY_STATES.map(({ id, title }) => (
      <PictureCard key={id} label={`Pick ${title}`} caption={`${id} · ${title}`} selected={id === (answer || picked)} onPress={() => answer === "" && onPick(id)}>
        <Sketch id={id} width={162} height={102} />
      </PictureCard>
    ))}
  </Stack>
);
