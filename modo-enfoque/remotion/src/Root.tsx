import React from 'react';
import { Composition } from 'remotion';
import { Ep1, EP1_DURATION } from './Ep1';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep1" component={Ep1} durationInFrames={EP1_DURATION} fps={30} width={1080} height={1920} />
  </>
);
