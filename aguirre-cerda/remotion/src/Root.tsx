import React from 'react';
import {Composition} from 'remotion';
import {Parte1, D1} from './Parte1';
import {Parte2, D2} from './Parte2';
export const Root: React.FC = () => (
  <>
    <Composition id="Parte1" component={Parte1} durationInFrames={Math.round(D1 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Parte2" component={Parte2} durationInFrames={Math.round(D2 * 30)} fps={30} width={1080} height={1920} />
  </>
);
