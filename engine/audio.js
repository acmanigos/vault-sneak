import { $ } from '../ui/controls.js'

let ac,on=false;
function chime(...notes){
  if(!on||!window.AudioContext)return;
  ac??=new AudioContext();
  ac.resume();
  notes.forEach((n,i)=>{
    let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.09;
    o.frequency.value=n;
    o.type='triangle';
    v.gain.setValueAtTime(.18,t);
    v.gain.exponentialRampToValueAtTime(.001,t+.32);
    o.connect(v).connect(ac.destination);
    o.start(t);
    o.stop(t+.33)
  })
}
function toggleSound(){
  on=!on;
  $('sound').textContent=on?'Sound on':'Sound off';
  chime(440,660)
};

export { chime, toggleSound }
