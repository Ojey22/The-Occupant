import { useEffect, useState } from 'react';
import { createEngine } from './engine/createEngine.js';
import { EngineProvider } from './engine/EngineContext.js';
import { isWebGLAvailable } from './three/configureThree.js';
import { Experience } from './scene/Experience.jsx';
import { ErrorBoundary } from './ui/ErrorBoundary.jsx';
import { IntroSequence, SkipButton, Veil, EnterButton } from './ui/intro/IntroSequence.jsx';
import { Hud, Caption, ChapterCard, ActionButton } from './ui/hud/Hud.jsx';
import { InventorySheet, ExhibitDocument } from './ui/documents/Documents.jsx';
import { DoorHotspots, Subtitles } from './ui/door/DoorHotspots.jsx';
import { MetamorphosisText, CorridorReadout, Toast, StillLine, TrailCanvas, Cursor, WebGLFailure } from './ui/overlays/Overlays.jsx';
import { PropertyRecord, Mark } from './ui/record/PropertyRecord.jsx';
import { Epilogue } from './ui/epilogue/Epilogue.jsx';

/**
 * THE OCCUPANT
 * Layer order matches the original document order: elements sharing a
 * z-index stack by source order, so this list is part of the design.
 */
export default function App() {
  const [engine] = useState(createEngine);
  const [webgl] = useState(isWebGLAvailable);

  useEffect(() => engine.input.attach(window), [engine]);

  return (
    <EngineProvider value={engine}>
      {webgl && (
        <ErrorBoundary fallback={<WebGLFailure />}>
          <Experience />
        </ErrorBoundary>
      )}
      <Veil />
      <EnterButton />
      <IntroSequence />
      <SkipButton />
      <Hud />
      <Caption />
      <ChapterCard />
      <InventorySheet />
      <ExhibitDocument />
      <DoorHotspots />
      <Subtitles />
      <MetamorphosisText />
      <CorridorReadout />
      <Toast />
      <StillLine />
      <ActionButton />
      <PropertyRecord />
      <Epilogue />
      <Mark />
      <TrailCanvas />
      <Cursor />
      {!webgl && <WebGLFailure />}
    </EngineProvider>
  );
}
