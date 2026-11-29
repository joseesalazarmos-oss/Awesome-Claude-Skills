import React from 'react';
import { Composition } from 'remotion';
import { Storyboard } from './Storyboard';
import { Reel1 } from './Reel1';
import { Reel2 } from './Reel2';
import { Reel3 } from './Reel3';
import { Reel4 } from './Reel4';
import { Reel5 } from './Reel5';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Storyboard" component={Storyboard} durationInFrames={15} fps={1} width={1080} height={1920} />
    <Composition id="Reel1" component={Reel1} durationInFrames={37 * 30} fps={30} width={1080} height={1920} />
    <Composition id="Reel2" component={Reel2} durationInFrames={30 * 30} fps={30} width={1080} height={1920} />
    <Composition id="Reel3" component={Reel3} durationInFrames={30 * 30} fps={30} width={1080} height={1920} />
    <Composition id="Reel4" component={Reel4} durationInFrames={34 * 30} fps={30} width={1080} height={1920} />
    <Composition id="Reel5" component={Reel5} durationInFrames={36 * 30} fps={30} width={1080} height={1920} />
  </>
);
