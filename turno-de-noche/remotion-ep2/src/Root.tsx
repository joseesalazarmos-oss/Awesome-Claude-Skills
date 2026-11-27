import React from 'react';
import { Composition } from 'remotion';
import { Ep2 } from './Ep2';

export const RemotionRoot: React.FC = () => (
  <Composition id="Ep2" component={Ep2} durationInFrames={60 * 30} fps={30} width={1280} height={720} />
);
