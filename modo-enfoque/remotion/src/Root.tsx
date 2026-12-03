import React from 'react';
import { Composition } from 'remotion';
import { Ep1, EP1_DURATION } from './Ep1';
import { Ep2, EP2_DURATION } from './Ep2';
import { Ep3, EP3_DURATION } from './Ep3';
import { Ep4, EP4_DURATION } from './Ep4';
import { Ep5, EP5_DURATION } from './Ep5';
import { Ep6, EP6_DURATION } from './Ep6';
import { Ep7, EP7_DURATION } from './Ep7';
import { Ep8, EP8_DURATION } from './Ep8';
import { Ep9, EP9_DURATION } from './Ep9';
import { Ep10, EP10_DURATION } from './Ep10';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep1" component={Ep1} durationInFrames={EP1_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Ep2" component={Ep2} durationInFrames={EP2_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Ep3" component={Ep3} durationInFrames={EP3_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Ep4" component={Ep4} durationInFrames={EP4_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep5" component={Ep5} durationInFrames={EP5_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep6" component={Ep6} durationInFrames={EP6_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep7" component={Ep7} durationInFrames={EP7_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep8" component={Ep8} durationInFrames={EP8_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep9" component={Ep9} durationInFrames={EP9_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ep10" component={Ep10} durationInFrames={EP10_DURATION} fps={30} width={1080} height={1920} />
  </>
);
