import React from 'react';
import { Composition } from 'remotion';
import { Ep2 } from './Ep2';
import { Ep3 } from './Ep3';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep2" component={Ep2} durationInFrames={60 * 30} fps={30} width={1280} height={720} />
    <Composition id="Ep3" component={Ep3} durationInFrames={60 * 30} fps={30} width={1280} height={720} />
  </>
);
