import React from "react";
import { Composition } from "remotion";
import { Documentary } from "./video";
export const Root: React.FC = () => <Composition id="Documentary" component={Documentary}
  durationInFrames={1800} fps={30} width={1080} height={1920} defaultProps={{ title: "XploreWithAman", scenes: [] }} />;
