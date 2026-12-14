import React from "react";
import { Composition } from "remotion";
import { TemplateShort } from "./Short";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="TemplateShort" component={TemplateShort} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, skeleton: false }} />
    <Composition id="TemplateShortNoCaptions" component={TemplateShort} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, skeleton: false }} />
    <Composition id="TemplateShortSkeleton" component={TemplateShort} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, skeleton: true }} />
  </>
);
