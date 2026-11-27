import numpy as np, wave
SR=44100; D=60; N=SR*D; t=np.arange(N)/SR; rng=np.random.default_rng(7)
out=np.zeros(N)
def seg(a,b): return slice(int(a*SR),int(b*SR))
def env(a,b,fi=.3,fo=.3):
    e=np.zeros(N); s=seg(a,b); tt=t[s]
    e[s]=np.clip((tt-a)/fi,0,1)*np.clip((b-tt)/fo,0,1); return e
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F[(f<lo)|(f>hi)]=0; return np.fft.irfft(F,len(x))
white=rng.standard_normal(N)
brown=np.cumsum(white); brown-=np.convolve(brown,np.ones(4410)/4410,'same'); brown/=np.abs(brown).max()
# wind / room tone
wind=band(white,80,600)*(0.5+0.5*np.sin(2*np.pi*.15*t)); wind/=np.abs(wind).max()
out+=wind*(.35*env(0,6.4,.6,1)+.08*env(6,54,1,.05))
# drone rising
dr=np.sin(2*np.pi*55*t)+np.sin(2*np.pi*57.5*t)+.5*np.sin(2*np.pi*110.3*t)
out+=dr*(0.03+0.2*np.clip((t-6)/48,0,1))*env(5,54,2,.05)
# booth hum
out+=.04*(np.sin(2*np.pi*60*t)+.5*np.sin(2*np.pi*120*t))*env(6,16,.4,.4)
# clock beep
out+=.15*np.sin(2*np.pi*1000*t)*env(12,12.12,.01,.02)
# static bursts
stat=band(white,800,9000); stat/=np.abs(stat).max()
for a,b,v in [(13.5,14.6,.12),(16,16.5,.5),(17.45,17.6,.4),(21.2,21.7,.5)]: out+=v*stat*env(a,b,.02,.05)
# footsteps
def thump(at,v=.5):
    s=seg(at,at+.25); tt=t[s]-at
    out[s]+=v*(np.sin(2*np.pi*70*tt)*np.exp(-tt*25)+ .3*white[s]*np.exp(-tt*60))
for a,b in [(24.3,29),(33,36)]:
    x=a
    while x<b: thump(x,.45); x+=0.604
# chair creak
cr=seg(29.6,33.2); tt=t[cr]
freq=380+120*np.sin(2*np.pi*1.3*tt)
ph=np.cumsum(2*np.pi*freq/SR); saw=2*((ph/(2*np.pi))%1)-1
out[cr]+=.12*saw*(0.5+0.5*np.sin(2*np.pi*7*tt))*np.clip((tt-29.6)/.3,0,1)*np.clip((33.2-tt)/.4,0,1)
# copier
out+=.15*np.sin(2*np.pi*1500*t)*env(36.6,36.75,.01,.02)
out+=.08*(np.sin(2*np.pi*120*t)+np.sin(2*np.pi*240*t))*env(36.6,41,.2,.2)
out+=.18*band(white,300,2500)/3*(0.6+0.4*np.sin(2*np.pi*.9*t))*env(37,40.6,.2,.2)
# hit at 42 and eerie tone for eyes
def boom(at,v):
    s=seg(at,at+2.5); tt=t[s]-at
    out[s]+=v*(np.sin(2*np.pi*42*tt)*np.exp(-tt*1.6)+.6*band(white,20,400)[s]*np.exp(-tt*4)/3)
boom(41.95,.8)
out+=.06*(np.sin(2*np.pi*1180*t)+np.sin(2*np.pi*1187*t))*env(43.2,46,1,.4)
# fluorescent buzz + clacks
out+=.05*np.sign(np.sin(2*np.pi*120*t))*.3*env(46,53.3,.3,.05)
for o in [49,50.3,51.3,52.1,52.7,53.25]:
    s=seg(o,o+.12); tt=t[s]-o; out[s]+=.6*white[s]*np.exp(-tt*70)+.4*np.sin(2*np.pi*180*tt)*np.exp(-tt*40)
boom(53.55,1.0)
out+=.35*stat*env(53.55,53.8,.01,.2)
# radio
rad=band(white,1200,3500); rad/=np.abs(rad).max()
crack=(rng.random(N)>.9993).astype(float); crack=np.convolve(crack,np.exp(-np.arange(200)/30),'same')
whis=band(white,2000,6000)/2*(0.5+0.5*np.sin(2*np.pi*3.1*t))*(0.5+0.5*np.sin(2*np.pi*.7*t))
out+=(.1*rad+.25*crack+.25*whis/np.abs(whis).max())*env(54.6,58.8,.2,.4)
out+=.12*np.sin(2*np.pi*48*t)*env(58.3,60,.6,1.2)
out=np.tanh(out*1.3); out/=np.abs(out).max()*1.12
st=np.stack([out,np.roll(out,90)],1)
import os; os.makedirs(os.path.join(os.path.dirname(__file__),'..','build'),exist_ok=True); w=wave.open(os.path.join(os.path.dirname(__file__),'..','build','ep1.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close(); print('audio ok')
