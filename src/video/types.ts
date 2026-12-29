export type SpeakerId = 'momo' | 'tori' | 'mom' | 'becca' | 'claire' | 'jade' | 'kendra' | 'paige' | 'janelle' | 'sister' | 'marcus';

export type Expression =
  | 'neutral'
  | 'thoughtful'
  | 'firm'
  | 'worried'
  | 'sweet'
  | 'tired'
  | 'shock'
  | 'beet'
  | 'laugh'
  | 'sideeye'
  | 'smirk'
  | 'stung'
  | 'unimpressed'
  | 'confident'
  | 'glare'
  | 'shy-smile'
  | 'flustered'
  | 'eyeroll';

export type GlowState = 'day1' | 'day3' | 'day5' | 'day30';

export type ForegroundId =
  | 'none'
  | 'classroom-desk'
  | 'cafeteria-table'
  | 'cafeteria-two-tables'
  | 'front-door-trim'
  | 'library-table'
  | 'boba-counter'
  | 'diner-booth'
  | 'arcade-hockey';

export type MomoOutfit =
  | 'plaid'
  | 'prep'
  | 'hoodie'
  | 'cardigan'
  | 'pajamas'
  | 'coral-tee'
  | 'sage-sweat'
  | 'butter-knit'
  | 'lavender-knit'
  | 'strawberry-hoodie'
  | 'cream-bow'
  | 'yellow-sundress'
  | 'berry-tee'
  | 'cat-sweater'
  | 'pink-cardigan'
  | 'cream-cardigan'
  | 'boba-street'
  | 'rink-neon'
  | 'stage-dance'
  | 'diner-chic'
  | 'courtyard-preppy'
  | 'cafeteria-cool'
  | 'sunset-cozy';

export type ToriOutfit =
  | 'day1-vest'
  | 'day4-yellow'
  | 'day5-coral'
  | 'week2-mint'
  | 'week3-lavender'
  | 'day30-peach'
  | 'denim-tee'
  | 'mint-track'
  | 'tennis-blue'
  | 'olive-pinafore'
  | 'pink-zip'
  | 'peach-cardi'
  | 'boba-tori'
  | 'rink-tori'
  | 'stage-tori'
  | 'diner-tori'
  | 'courtyard-tori'
  | 'cafeteria-tori';

export type MomOutfit =
  | 'sage-cardi'
  | 'cream-knit'
  | 'terracotta'
  | 'navy-blouse';

export type BeccaOutfit =
  | 'becca-lavender'
  | 'becca-coquette'
  | 'becca-burgundy';

export type ClaireOutfit =
  | 'claire-yellow'
  | 'claire-blonde';

export type KendraOutfit =
  | 'kendra-boba'
  | 'kendra-rink'
  | 'kendra-stage'
  | 'kendra-diner'
  | 'kendra-courtyard'
  | 'kendra-cafeteria';

export type PaigeOutfit =
  | 'paige-cafeteria'
  | 'paige-cafe';

export type JanelleOutfit =
  | 'janelle-thrift'
  | 'janelle-boba'
  | 'janelle-rink'
  | 'janelle-stage';

export type MarcusOutfit =
  | 'marcus-courtyard'
  | 'marcus-casual';

export type SisterOutfit =
  | 'sister-cozy';

export type CharProp =
  | 'none'
  | 'phone'
  | 'lipgloss'
  | 'spoons'
  | 'oatbowl'
  | 'toothbrush'
  | 'vaseline'
  | 'washcloth'
  | 'beet'
  | 'scarf'
  | 'lotion'
  | 'hanger'
  | 'pencil'
  | 'notebook'
  | 'mug'
  | 'lunchbag'
  | 'tissue'
  | 'icecube'
  | 'shoe'
  | 'crumpled-sheet'
  | 'iced-coffee'
  | 'iced-coffee-duo'
  | 'sketchbook'
  | 'heavy-bag'
  | 'umbrella'
  | 'folder'
  | 'boba-cup'
  | 'crossbody-bag'
  | 'pizza-slice'
  | 'napkin'
  | 'lunch-tray'
  | 'journal-pen'
  | 'tripod-phone';

export type ActionPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'wave'
  | 'celebrate'
  | 'rub-eyes'
  | 'spoon-eyes'
  | 'brush-brows'
  | 'press-lashes'
  | 'washcloth-lips'
  | 'mix-oat'
  | 'reach-out'
  | 'drag-lead'
  | 'drag-pull'
  | 'tap-elbow'
  | 'scrub-cheeks'
  | 'rub-mask'
  | 'dab-lips'
  | 'smooth-hair'
  | 'splash-water'
  | 'shrug'
  | 'point-right'
  | 'hold-up'
  | 'panic'
  | 'chin-rest'
  | 'drop-pencil'
  | 'apply-lotion'
  | 'wrap-hair'
  | 'eat-pizza'
  | 'eyeroll'
  | 'cross-arms';

export type BackgroundId =
  | 'front-door'
  | 'classroom-harsh'
  | 'classroom-glow'
  | 'classroom-angle'
  | 'lunch-table'
  | 'hallway-lockers'
  | 'hallway-perspective'
  | 'hallway-angle-left'
  | 'hallway-angle-right'
  | 'kitchen'
  | 'kitchen-angle'
  | 'bathroom-vanity'
  | 'bedroom-desk'
  | 'bedroom-closet'
  | 'dream-confetti'
  | 'scrapbook-card'
  | 'starburst-pink'
  | 'starburst-blue'
  | 'starburst-gold'
  | 'starburst-mint'
  | 'library'
  | 'school-doors-rain'
  | 'school-steps-sunlit'
  | 'boba-cafe'
  | 'roller-rink'
  | 'auditorium-stage'
  | 'pizza-diner'
  | 'school-courtyard'
  | 'cafeteria-busy'
  | 'bedroom-desk-sunset'
  | 'flashback-crowd';

export type LofiTrackId =
  | 'morning-haze'
  | 'bet-bounce'
  | 'kitchen-chill'
  | 'glow-groove'
  | 'chaos-comedy'
  | 'day30-triumph';

export type SfxId =
  | 'door-latch'
  | 'chime'
  | 'sparkle'
  | 'bell-ring'
  | 'school-bell'
  | 'pop'
  | 'whoosh'
  | 'swoosh-soft'
  | 'freezer-chill'
  | 'spoon-clink'
  | 'buzz-no'
  | 'ding-yes'
  | 'tap-desk'
  | 'camera-shutter'
  | 'splat-beet'
  | 'scrub'
  | 'pencil-drop'
  | 'page-flip'
  | 'footstep'
  | 'record-scratch'
  | 'bubble-pop'
  | 'notify'
  | 'boing'
  | 'giggle'
  | 'victory-chord';

export type TransitionType =
  | 'cut'
  | 'fade'
  | 'wipe'
  | 'wave-wipe'
  | 'iris'
  | 'slide'
  | 'push-left'
  | 'push-right'
  | 'flash'
  | 'zoom'
  | 'diag-wipe';

export interface CharacterPlacement {
  id: SpeakerId;
  x: number;
  endX?: number; // If set, character walks/runs smoothly from x to endX!
  y: number;
  endY?: number;
  scale: number;
  expr: Expression;
  glowState?: GlowState;
  seated?: boolean;
  seatStyle?: 'chair' | 'bed';
  outfit?: MomoOutfit;
  toriOutfit?: ToriOutfit;
  momOutfit?: MomOutfit;
  beccaOutfit?: BeccaOutfit;
  claireOutfit?: ClaireOutfit;
  kendraOutfit?: KendraOutfit;
  paigeOutfit?: PaigeOutfit;
  janelleOutfit?: JanelleOutfit;
  sisterOutfit?: SisterOutfit;
  marcusOutfit?: MarcusOutfit;
  prop?: CharProp;
  pose?: ActionPose;
  flipX?: boolean;
  gesture?: number;
  bob?: boolean;
  enterFrom?: 'left' | 'right' | 'bottom' | 'none';
  sweatDrops?: boolean;
  blushGlow?: boolean;
  floatingStars?: boolean;
  motionLines?: boolean;
  talking?: boolean;
  lookX?: number; // world-space gaze override: -1 = left, +1 = right
  lookY?: number; // -1 = up, +1 = down
  headTilt?: number; // subtle directed head tilt angle in radians
  glanceSweep?: 'crowd'; // animated side-to-side eye sweep checking everyone else's faces
}

export type IconId =
  | 'lipgloss'
  | 'serum-30'
  | 'dollar'
  | 'dollar-zero'
  | 'wallet-empty'
  | 'eye-puff'
  | 'zzz'
  | 'water-drops'
  | 'backpack'
  | 'book'
  | 'bulb-harsh'
  | 'messy-hair'
  | 'battery-low'
  | 'calendar-30'
  | 'highlighter'
  | 'spoon-ice'
  | 'ice-cube'
  | 'oat-bowl'
  | 'honey-dipper'
  | 'lemon'
  | 'baking-soda'
  | 'toothpaste'
  | 'germ-hand'
  | 'tissue'
  | 'toothbrush'
  | 'vaseline'
  | 'washcloth'
  | 'sugar-jar'
  | 'beet'
  | 'strawberry'
  | 'scarf'
  | 'pillow'
  | 'lotion'
  | 'vanilla'
  | 'conditioner'
  | 'perfume'
  | 'hanger'
  | 'sun-window'
  | 'clock'
  | 'bell'
  | 'shoe'
  | 'camera'
  | 'trophy'
  | 'sparkles'
  | 'heart'
  | 'question'
  | 'check-circle'
  | 'gold-lock'
  | 'crown-cool'
  | 'calm-shield'
  | 'zip-lips'
  | 'stopwatch-calm'
  | 'mirror-bounce'
  | 'eye-detect';

export interface PopSticker {
  text?: string;
  sub?: string;
  icon?: IconId;
  crossed?: boolean;
  size?: number;
  x: number;
  y: number;
  at: number; // seconds after shot start
  color?: string;
  angle?: number;
  value?: number; // 0..100 for meter & dial gauges
  kind?: 'icon' | 'badge' | 'toast' | 'bubble' | 'stamp' | 'emoji' | 'money-zero' | 'rule-ban' | 'meter' | 'check' | 'dial';
}

export type MacroDemoId =
  | 'alarm-snooze'
  | 'spoons-freezer'
  | 'spoon-wrist'
  | 'spoons-glide'
  | 'ice-burn'
  | 'oat-crush'
  | 'oat-soak'
  | 'honey-stir'
  | 'oat-mix'
  | 'desk-germs'
  | 'brow-tissue'
  | 'lash-press'
  | 'lip-steam'
  | 'beet-drop'
  | 'beet-scrub'
  | 'hair-part'
  | 'satin-sleep'
  | 'lotion-mist'
  | 'window-rack'
  | 'pencil-clatter'
  | 'highlighter-sus'
  | 'glow-meter';

export type OverlaySpec =
  | { type: 'none' }
  | { type: 'title-card'; kicker: string; title: string; subtitle?: string; accent?: string }
  | { type: 'stamp'; text: string; sub?: string; color?: string; angle?: number; x?: number; y?: number }
  | { type: 'habit-badge'; number: number; total: number; title: string; subtitle: string; color?: string }
  | {
      type: 'dont-do';
      title: string;
      dontTitle: string;
      dontBullets: string[];
      doTitle: string;
      doBullets: string[];
      dontIcon?: 'ice' | 'lemon' | 'sugar';
      doIcon?: 'spoons' | 'oats' | 'washcloth';
    }
  | {
      type: 'trio-split';
      panels: {
        label: string;
        sub: string;
        bg: string;
        charId?: SpeakerId;
        expr?: Expression;
        outfit?: MomoOutfit;
        prop?: CharProp;
        pose?: ActionPose;
        icon?: string;
      }[];
    }
  | {
      type: 'diag-split';
      leftBg: string;
      rightBg: string;
      leftLabel: string;
      rightLabel: string;
      leftTitle: string;
      rightTitle: string;
      leftChar?: CharacterPlacement;
      rightChar?: CharacterPlacement;
      rightSub?: string;
    }
  | {
      type: 'torn-split';
      leftBg: string;
      rightBg: string;
      leftLabel: string;
      rightLabel: string;
      leftTitle: string;
      rightTitle: string;
      leftChar?: CharacterPlacement;
      rightChar?: CharacterPlacement;
      leftBadge?: string;
      rightBadge?: string;
      leftDemo?: MacroDemoId;
      rightDemo?: MacroDemoId;
    }
  | {
      type: 'phone-insert';
      header: string;
      handle?: string;
      accent?: string;
      items: { user: string; text: string; tag?: string; color?: string }[];
      footer?: string;
    }
  | {
      type: 'macro-demo';
      demo: MacroDemoId;
      kicker?: string;
      title?: string;
      accent?: string;
    }
  | {
      type: 'recipe-card';
      kicker: string;
      title: string;
      steps: { label: string; detail: string; badge?: string }[];
      note?: string;
      accent?: string;
    }
  | {
      type: 'polaroid-compare';
      leftLabel: string;
      leftSub: string;
      rightLabel: string;
      rightSub: string;
      title?: string;
    }
  | {
      type: 'countdown';
      secondsLabel: string;
      caption: string;
      accent?: string;
      startVal?: number;
      endVal?: number;
    }
  | {
      type: 'poll-card';
      question: string;
      optionA: string;
      optionB: string;
      cta: string;
    }
  | {
      type: 'hair-trio';
      activeIdx: number;
    }
  | {
      type: 'capsule-grid';
      tops: number;
      bottoms: number;
      days: string[];
      tweak: string;
    }
  | {
      type: 'checklist-card';
      title: string;
      items: string[];
      accent?: string;
    }
  | {
      type: 'cheat-sheet';
      highlightStep?: number;
    }
  | {
      type: 'outro-cta';
      keyword: string;
      line1: string;
      line2: string;
    }
  | {
      type: 'counter-pill';
      label: string;
      value: string;
      color?: string;
    }
  | { type: 'serum-no' }
  | { type: 'calendar-flip' }
  | { type: 'highlighter-thought' }
  | { type: 'hair-diversity' }
  | { type: 'three-reasons-strip' }
  | { type: 'jade-text'; stage?: number }
  | { type: 'one-second-trick'; highlight?: 'warm' | 'cold' | 'both' }
  | { type: 'story-preview-fan'; title?: string }
  | { type: 'compare-cards'; leftTag?: string; rightTag?: string }
  | { type: 'sneaky-meter'; side?: 'left' | 'right'; title?: string }
  | { type: 'polaroid-peek'; snapId: 'day1' | 'day3' | 'day6' | 'day8' | 'day10' | 'day12' | 'day14'; badge: string; side?: 'left' | 'right' }
  | { type: 'mean-girl-title'; kicker?: string; title?: string; subtitle?: string }
  | { type: 'journal-page'; stage: 'plant' | 'payoff' }
  | { type: 'trick-badge'; number: number; title: string; color?: string }
  | { type: 'fake-praise-warn' }
  | { type: 'calm-pause-timer'; seconds?: number }
  | { type: 'glance-highlight'; fromX: number; fromY: number; toX: number; toY: number; toX2?: number; toY2?: number; label?: string; label2?: string }
  | { type: 'six-rules-recap'; highlightStep?: number }
  | { type: 'comment-poll-2v4' };

export interface CalloutCardSpec {
  badge: string;
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  accent?: string;
  icon?: IconId;
  crossed?: boolean;
  tilt?: number;
  at?: number;
  until?: number;
  variant?: 'polaroid' | 'stamp-card' | 'recap';
}

export interface BrollFrameSpec {
  id:
    | 'rink-takeover'
    | 'stage-push-out'
    | 'kissing-up'
    | 'calm-lead'
    | 'spotlight-plan'
    | 'three-takes-dance'
    | 'diner-sting'
    | 'diner-walkout'
    | 'courtyard-curious'
    | 'cafeteria-standup'
    | 'roast-backfire'
    | 'ruined-week'
    | 'soft-pillow'
    | 'not-talking-to-me'
    | 'unbothered-bounce'
    | 'lazy-jab-deflate'
    | 'ninety-percent-lose'
    | 'scramble-comeback'
    | 'orange-fake-tan'
    | 'nerve-alarm'
    | 'awkward-stare-statue'
    | 'mic-drop-calm'
    | 'not-my-house'
    | 'chased-out-imagination'
    | 'table-off'
    | 'admit-stress'
    | 'spotlight-interrogation'
    | 'zero-reason-clipboard'
    | 'her-problem-mirror'
    | 'respect-crown'
    // 41 Comedy B-Roll Sheet Gags
    | 'doomed-week-calendar'
    | 'human-marshmallow'
    | 'pressed-panini'
    | 'floor-eviction'
    | 'welcome-mat-momo'
    | 'hostile-takeover-map'
    | 'crown-repo'
    | 'periscope-eyes'
    | 'reaction-vending-machine'
    | 'joke-flatline'
    | 'tomato-cannon-bounce'
    | 'bigger-stage-villain'
    | 'comeback-dumpster-dive'
    | 'comeback-boomerang'
    | 'nerve-jackpot'
    | 'face-control-panel'
    | 'laugh-balloon-leak'
    | 'tiny-mic-drop'
    | 'baby-kendra'
    | 'two-bad-doors'
    | 'boxing-the-conductor'
    | 'desperate-fan-momo'
    | 'detective-strength-hunt'
    | 'three-take-clapper'
    | 'victory-banner-collapse'
    | 'eviction-denied'
    | 'brain-courtroom-chase'
    | 'lift-myself-off-menu'
    | 'doorstep-parcel'
    | 'lonely-queen-booth'
    | 'secret-third-button'
    | 'armor-zipper'
    | 'slot-machine-eyeroll'
    | 'empty-reason-box'
    | 'insult-card-declined'
    | 'lunch-scholars'
    | 'shield-to-umbrella'
    | 'bubble-force-field'
    | 'mood-remote'
    | 'recap-sticker-slam'
    | 'momo-balance-poll';
  side?: 'left' | 'right';
  label?: string;
  accent?: string;
  stamp?: string;
  stampAt?: number;
  crossed?: boolean;
  fullScreen?: boolean;
  at?: number;
}

export interface SelfiePreviewSpec {
  side?: 'left' | 'right';
  caption?: string;
  highlightMomo?: boolean;
  highlightAt?: number;
  at?: number;
}

export interface Shot {
  id: string;
  start: number;
  end: number;
  bg: BackgroundId;
  transition?: TransitionType;
  shotFocus?: 'wide' | 'medium' | 'closeup' | 'extreme';
  focusX?: number;
  focusY?: number;
  bgBlur?: boolean;
  filmstrip?: boolean;
  camera?: {
    zoom?: number;
    zoomEnd?: number;
    panX?: number;
    panY?: number;
    shake?: number;
  };
  chars: CharacterPlacement[];
  overlay?: OverlaySpec;
  calloutCard?: CalloutCardSpec;
  broll?: BrollFrameSpec;
  selfieOverlay?: SelfiePreviewSpec;
  popups?: PopSticker[];
  sfx?: { at: number; id: SfxId; volume?: number }[];
  moodSparkles?: boolean;
  vignette?: 'soft' | 'warm' | 'cool' | 'dramatic' | 'glow';
  foreground?: ForegroundId;
  timeTag?: string;
  propShowcase?: 'none' | 'spoons-eye' | 'ice-drip' | 'oat-pour' | 'tissue-brow' | 'vaseline-lash' | 'steam-lip' | 'beet-run' | 'scrub-bubbles' | 'hair-edges' | 'scent-mist' | 'pencil-fall' | 'window-tops';
}

export interface SubtitleCue {
  start: number;
  end: number;
  speaker: SpeakerId;
  text: string;
  isDialogue?: boolean;
}

export interface ClipSpec {
  id: string;
  index: number;
  code: string;
  title: string;
  actLabel: string;
  audioUrl: string;
  duration: number;
  trackId: LofiTrackId;
  shots: Shot[];
  subtitles: SubtitleCue[];
}

export interface ChapterMark {
  id: string;
  label: string;
  shortLabel: string;
  clipIndex: number;
  offsetSec: number;
  globalSec: number;
  accent: string;
}

export interface LofiTrackMeta {
  id: LofiTrackId;
  title: string;
  mood: string;
  bpm: number;
  accent: string;
}
