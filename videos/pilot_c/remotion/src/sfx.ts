// Frames at 24 fps. trimStart/duration are in frames.
export const SFX: {src: string; frame: number; volume: number; trimStart?: number; duration?: number}[] = [
  // room_tone removed (12.12.): broadband hiss under the whole video, user heard it as noise
  // S1
  {src: 'sfx/whoosh_2.wav', frame: 83, volume: 0.45},
  {src: 'sfx/whoosh_3.wav', frame: 104, volume: 0.4},
  // S2
  {src: 'sfx/hook_scrape.wav', frame: 122, volume: 0.5},
  {src: 'sfx/nose_squish.wav', frame: 148, volume: 0.6},
  // S3
  {src: 'sfx/bone_crack.wav', frame: 166, volume: 0.7},
  {src: 'sfx/brain_pull.wav', frame: 208, volume: 0.6},
  {src: 'sfx/bowl_splat.wav', frame: 230, volume: 0.65},
  // S4
  {src: 'sfx/whoosh_4.wav', frame: 256, volume: 0.45},
  {src: 'sfx/throw_thud.wav', frame: 265, volume: 0.6},
  {src: 'sfx/throw_clatter.wav', frame: 270, volume: 0.6},
  {src: 'sfx/whoosh_3.wav', frame: 317, volume: 0.4},
  // S5
  {src: 'sfx/knife_slice.wav', frame: 331, volume: 0.65},
  {src: 'sfx/organ_plop_1.wav', frame: 366, volume: 0.6},
  {src: 'sfx/lid_clack_1.wav', frame: 374, volume: 0.55},
  {src: 'sfx/organ_plop_2.wav', frame: 376, volume: 0.6},
  {src: 'sfx/lid_clack_2.wav', frame: 384, volume: 0.55},
  {src: 'sfx/organ_plop_3.wav', frame: 390, volume: 0.6},
  {src: 'sfx/lid_clack_3.wav', frame: 398, volume: 0.55},
  {src: 'sfx/organ_plop_4.wav', frame: 402, volume: 0.6},
  {src: 'sfx/lid_clack_4.wav', frame: 410, volume: 0.55},
  {src: 'sfx/whoosh_2.wav', frame: 451, volume: 0.45},
  // S6
  {src: 'sfx/heartbeat.wav', frame: 455, volume: 0.6, duration: 68},
  {src: 'sfx/bubble_pop.wav', frame: 497, volume: 0.4},
  {src: 'sfx/bubble_pop.wav', frame: 508, volume: 0.4},
  {src: 'sfx/bubble_pop.wav', frame: 519, volume: 0.4},
  {src: 'sfx/whoosh_3.wav', frame: 521, volume: 0.4},
  // S7
  {src: 'sfx/salt_pour.wav', frame: 538, volume: 0.5},
  {src: 'sfx/whoosh_4.wav', frame: 619, volume: 0.45},
  // S8
  {src: 'sfx/cloth_wrap.wav', frame: 626, volume: 0.6},
  {src: 'sfx/bubble_pop.wav', frame: 660, volume: 0.4},
  // S9
  {src: 'sfx/whoosh_2.wav', frame: 668, volume: 0.4},
  {src: 'sfx/bubble_pop.wav', frame: 671, volume: 0.45},
  {src: 'sfx/review_ding.wav', frame: 702, volume: 0.4},
  // S10
  {src: 'sfx/crickets.wav', frame: 724, volume: 0.5},
  {src: 'sfx/crickets.wav', frame: 770, volume: 0.35},
  {src: 'sfx/bubble_pop.wav', frame: 756, volume: 0.35},
  {src: 'sfx/norm_its_fine.wav', frame: 760, volume: 1.0},
];

// "Investigations" by Kevin MacLeod (CC BY 3.0), pre-levelled to -20 LUFS; 0.2 keeps it ~22 dB under the voice
export const MUSIC = {src: 'sfx/music_investigations.mp3', volume: 0.2, loop: false};
