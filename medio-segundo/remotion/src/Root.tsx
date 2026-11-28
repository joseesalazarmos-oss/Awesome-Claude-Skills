import React from 'react';
import { Composition } from 'remotion';
import { Storyboard } from './Storyboard';
import { Reel1 } from './Reel1';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Storyboard" component={Storyboard} durationInFrames={15} fps={1} width={1080} height={1920} />
    <Composition id="Reel1" component={Reel1} durationInFrames={37 * 30} fps={30} width={1080} height={1920} />
  </>
);
