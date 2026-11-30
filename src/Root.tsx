import {Composition} from "remotion";
import {Tes} from "./Tes";
import {Eleven, calculateElevenMetadata} from "./Eleven";
import {Film, calculateFilmMetadata} from "./film/Film";
import {Petir} from "./videos/petir/Petir";
import {PetirTest} from "./videos/petir/TestCanvas";
import {TOTAL} from "./videos/petir/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Tes"
        component={Tes}
        durationInFrames={90}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="Eleven"
        component={Eleven}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          audioFile: "voice/demo.mp3",
          transcriptFile: "voice/demo.json",
          captions: [],
          durationInSeconds: 5,
        }}
        calculateMetadata={calculateElevenMetadata}
      />
      <Composition
        id="Petir"
        component={Petir}
        durationInFrames={TOTAL}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="PetirTest"
        component={PetirTest}
        durationInFrames={2}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="Film"
        component={Film}
        durationInFrames={21330}
        fps={90}
        width={1920}
        height={1080}
        defaultProps={{manifest: {title: "", fps: 90, durationMs: 1000, scenes: []}}}
        calculateMetadata={calculateFilmMetadata}
      />
    </>
  );
};
