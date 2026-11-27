const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => {
  const FPS = 30, DUR = 60, OUT = process.argv[2];
  const ff = spawn('ffmpeg', ['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium','-movflags','+faststart', OUT], { stdio: ['pipe','inherit','inherit'] });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto('http://localhost:' + (process.env.PORT || 8765) + '/ep1-3d.html#render'); await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
  const t0 = Date.now();
  for (let i = 0; i < FPS * DUR; i++) {
    const d = await pg.evaluate(t => window.frame(t, .94), i / FPS);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${FPS*DUR} ${((Date.now()-t0)/1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done');
})();
