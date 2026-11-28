import React from 'react';
import { Composition } from 'remotion';
import { Storyboard } from './Storyboard';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Storyboard" component={Storyboard} durationInFrames={14} fps={1} width={1080} height={1920} />
  </>
);
