import React from 'react';
import { Composition } from 'remotion';
import { C01_3D, C01_3D_DURATION } from './C01_3D';
import { C02_3D, C02_3D_DURATION } from './C02_3D';
import { C03_3D, C03_3D_DURATION } from './C03_3D';
import { Ep1, EP1_DURATION } from './Ep1';
import { Ep2, EP2_DURATION } from './Ep2';
import { Ep3, EP3_DURATION } from './Ep3';
import { Ep4, EP4_DURATION } from './Ep4';
import { Ep5, EP5_DURATION } from './Ep5';
import { Ep6, EP6_DURATION } from './Ep6';
import { Ep7, EP7_DURATION } from './Ep7';
import { Ep8, EP8_DURATION } from './Ep8';
import { C01, C01_DURATION } from './C01';
import { CC01, CC01_DURATION } from './CC01';
import { HC01, HC01_DURATION } from './HC01';
import { HC02, HC02_DURATION } from './HC02';
import { HC03, HC03_DURATION } from './HC03';
import { HC04, HC04_DURATION } from './HC04';
import { HC05, HC05_DURATION } from './HC05';
import { HC06, HC06_DURATION } from './HC06';
import { HC07, HC07_DURATION } from './HC07';
import { HC08, HC08_DURATION } from './HC08';
import { HC09, HC09_DURATION } from './HC09';
import { HC10, HC10_DURATION } from './HC10';
import { HC11, HC11_DURATION } from './HC11';
import { HC12, HC12_DURATION } from './HC12';
import { C02, C02_DURATION } from './C02';
import { C03, C03_DURATION } from './C03';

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
      <Composition id="HC01" component={HC01} durationInFrames={HC01_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC02" component={HC02} durationInFrames={HC02_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC03" component={HC03} durationInFrames={HC03_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC04" component={HC04} durationInFrames={HC04_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC05" component={HC05} durationInFrames={HC05_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC06" component={HC06} durationInFrames={HC06_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC07" component={HC07} durationInFrames={HC07_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC08" component={HC08} durationInFrames={HC08_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC09" component={HC09} durationInFrames={HC09_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC10" component={HC10} durationInFrames={HC10_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC11" component={HC11} durationInFrames={HC11_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="HC12" component={HC12} durationInFrames={HC12_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="CC01" component={CC01} durationInFrames={CC01_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C01-3D" component={C01_3D} durationInFrames={C01_3D_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C02-3D" component={C02_3D} durationInFrames={C02_3D_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C03-3D" component={C03_3D} durationInFrames={C03_3D_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C01" component={C01} durationInFrames={C01_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C02" component={C02} durationInFrames={C02_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="C03" component={C03} durationInFrames={C03_DURATION} fps={30} width={1080} height={1920} />
  </>
);
