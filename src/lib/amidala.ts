/**
 * Copy and helpers for the Amidala feature page (/amidala/). The page loops
 * over this data, so a feature is added or reworded here, not in markup.
 * Screenshots are named by file: `<shot>-dark.png` and `<shot>-light.png` in
 * src/assets/amidala/.
 */

export const AMIDALA_DESCRIPTION =
  'Open-source droid control firmware and the board built to run it. Set up and drive your droid from your phone, with no app or account.';

export const AMIDALA_SHARE_ALT =
  'Jessica’s PunderWorks Amidala share card: the Amidala V2 controller PCB and phone-first Droid Control web interface next to “Why not let your droid be run by the Queen?”';

export const SHOT_NAMES = [
  'backup',
  'commands',
  'controllers',
  'droid-control-phone',
  'network',
  'power',
  'power-graph',
  'safety',
  'sequences',
  'sounds',
] as const;
export type ShotName = (typeof SHOT_NAMES)[number];

interface Shot {
  shot: ShotName;
  /** Alt text for both the dark and light screenshots. */
  alt: string;
  /** Path inside the live demo, e.g. "sequences/". */
  demoPath: string;
}

/** A feature with a large screenshot, in the page's tour. */
export interface Showcase extends Shot {
  /** Anchor on the page, e.g. "controllers". */
  id: string;
  kicker: string;
  title: string;
  text: string;
  /** Up to three short points. */
  points: string[];
  /** An optional link after the points. */
  more?: { label: string; href: string };
}

/** A smaller feature: a screenshot thumbnail and a line of text. */
export interface Tile extends Shot {
  title: string;
  text: string;
}

export interface Group {
  title: string;
  items: string[];
}

/** The hero's screenshot: Droid Control on a phone. */
export const HERO_SHOT: Shot = {
  shot: 'droid-control-phone',
  alt: 'Droid Control on a phone: a volume slider, a grid of favorite actions, tabs for the dome, sequences, and gadgets, and an e-stop button',
  demoPath: 'droid-control/',
};

export const SHOWCASES: Showcase[] = [
  {
    id: 'controllers',
    kicker: 'Controller mapping',
    title: 'Every button does multiple things',
    text: 'Click a button on a diagram of your controller and pick what it does on a press, a double press, a long press, and an alt press.',
    points: [
      'Snips, Stealth, Bluetooth gamepads, and RC receivers (PPM)',
      'Analog triggers that map to almost anything, or send their position as a percent',
      'One-button toggles: open and close a panel group, or swap between two sequences',
    ],
    shot: 'controllers',
    alt: 'The Controllers page: a top-down diagram of a Snips controller beside the actions assigned to the selected button',
    demoPath: 'config/controllers/',
  },
  {
    id: 'sequences',
    kicker: 'Sequence Builder',
    title: 'Choreograph a show on a timeline',
    text: 'Drag sounds, dome moves, servo panels, and commands onto a multi-track timeline, right in the browser.',
    points: [
      'An audio track plus up to 29 animation tracks',
      'Loop a section, or flutter panels at random so no two runs look the same',
      'Preview on screen, or arm Live on Droid to run it for real',
    ],
    shot: 'sequences',
    alt: 'The Sequence Builder: an asset bin, a playhead toolbar, and audio, dome panel, lights, and dome motion tracks',
    demoPath: 'sequences/',
  },
  {
    id: 'capabilities',
    kicker: 'Capabilities API',
    title: 'Plug in a board, and Amidala learns its commands',
    text: 'Boards that speak the Capabilities API introduce themselves. Their servos and commands appear in Amidala’s pickers, and commands find their way to the right board.',
    points: [
      'Over the CAN bus, a WCB mesh, or serial',
      'Live node health for everything on the CAN bus',
      'Serial, I2C, and Maestro devices still work alongside',
    ],
    more: { label: 'About the Capabilities API', href: 'https://github.com/PunderWorks/CapabilitiesAPI' },
    shot: 'network',
    alt: 'The Network page: AstroPixels Plus, Body Controller, and Periscope Lifter boards, CAN bus node status, and command routes',
    demoPath: 'network/',
  },
  {
    id: 'power',
    kicker: 'Power telemetry',
    title: 'See what drains your batteries',
    text: 'With Droid Power Sense, Amidala graphs voltage and current on up to two circuits, and notes what was running at every peak.',
    points: [
      'Parks the motors before a pack runs flat',
      'Presets for Li-ion, LiPo, and LiFePO4 packs',
      'Logs to the SD card for later',
    ],
    more: { label: 'Droid Power Sense', href: '/boards/droid-power-sense/' },
    shot: 'power-graph',
    alt: 'A power circuit’s detail page: a current graph with voltage, and a table of session peaks with the command sent before each',
    demoPath: 'power/circuit?c=1',
  },
  {
    id: 'safety',
    kicker: 'Safety',
    title: 'Built for crowded convention floors',
    text: 'The motors stop the moment a controller drops out, and an e-stop is a button combination or a tap away.',
    points: [
      'The dome cuts out if it’s blocked',
      'Drive stays off until the sticks are centered',
      'An e-stop reaches boards on the CAN bus and WCB mesh too',
    ],
    shot: 'safety',
    alt: 'The Safety page: failsafe timeouts, dome motor protection, and e-stop commands',
    demoPath: 'safety/',
  },
];

export const TILES: Tile[] = [
  {
    title: 'Command library',
    text: 'Build commands with pickers for AstroPixels, MarcDuino, Maestro, and more, and test them in place.',
    shot: 'commands',
    alt: 'The Commands page: commands sorted into categories, with test buttons and the controller buttons each is used on',
    demoPath: 'config/serial-strings/',
  },
  {
    title: 'Sound library',
    text: 'Upload MP3 and WAV files from the browser and play them on the board, or drive an HCR vocalizer.',
    shot: 'sounds',
    alt: 'The Sounds page: happy, mad, and sad folders, loose clips, and upload controls',
    demoPath: 'sounds/',
  },
  {
    title: 'Two circuits at a glance',
    text: 'Charge, voltage, and current for each battery, and a switch to cut the load.',
    shot: 'power',
    alt: 'The Power page: two circuits with voltage, current, and charge, and the SD card power logs',
    demoPath: 'power/',
  },
  {
    title: 'Backups and updates',
    text: 'Download and restore your settings, and update the firmware over Wi-Fi.',
    shot: 'backup',
    alt: 'The Backup page: download, upload, and roll back config.txt, servos.txt, and sequences.txt',
    demoPath: 'backup/',
  },
];

/** What Amidala works with, by kind. */
export const GEAR: Group[] = [
  { title: 'Controllers', items: ['Snips', 'Stealth', 'Bluetooth gamepads', 'RC receivers (PPM)'] },
  { title: 'Foot drive', items: ['PWM', 'Sabertooth', 'RoboteQ'] },
  { title: 'Dome', items: ['RoboClaw with an encoder', 'Syren 10 or PWM', 'Roam-a-dome'] },
  { title: 'Sound', items: ['Built-in player (Amidala)', 'HCR vocalizer'] },
  { title: 'Networking', items: ['CAN bus', 'WCB (ESP-NOW)', 'Serial', 'I2C'] },
];

/** The full reference list, collapsed at the bottom of the page. */
export const FEATURE_LIST: Group[] = [
  {
    title: 'Controllers and inputs',
    items: [
      'Snips dual handheld controllers over XBee 3, with L/R pairing, OLED status, haptics, and battery and signal alerts',
      'Classic Stealth and XBee pocket controllers',
      'Bluetooth gamepads, with pairing from the web page and automatic reconnect',
      'RC receivers (PPM, 6–12 channels), with a live channel monitor and 2-position, 3-position, and momentary switches',
      'Press, double press, long press, and alt press actions on every button',
      'Toggle actions that open and close a servo group, or alternate between two sequences',
      'Analog triggers for throttle, dome speed, dome position, servo position, dome flick, and more, or sent on as a percent',
      'Custom stick gestures, recorded from the stick',
      'Snips battery levels and charging status on the Droid Status page',
      'A diagram of each controller, with warnings when two actions clash',
    ],
  },
  {
    title: 'Drive and dome',
    items: [
      'Foot drive with PWM ESCs, Sabertooth serial, and RoboteQ (PWM, serial, or hybrid)',
      'Speed profiles, tank or arcade mixing, ramp limits, and deadbands',
      'Dome drive with a RoboClaw and encoder, Syren 10 or PWM, or Roam-a-dome',
      'Homing on boot, turn to a heading, face front, and random dome motion',
      'Idle drive disable, a centered-stick check at startup, and a dome stall cutout',
    ],
  },
  {
    title: 'Sequences, servos, and commands',
    items: [
      'Up to 100 sequences, each with an audio track and up to 29 animation tracks',
      'Clips for sounds, HCR controls, servos, servo groups, dome moves, board commands, and raw serial',
      'Loop regions that repeat part of a sequence up to 50 times',
      'Random subset and random flutter for servo groups, so routines never look canned',
      'Cleanup when a sequence stops: home the servos, resume the dome, or run a cleanup sequence',
      'Servo easing, snapping, and undo and redo',
      'A Live on Droid switch, so previews don’t move the hardware',
      'One servo list for Amidala’s outputs, Capabilities API boards, and Maestro and WCB channels',
      'Named servo groups that move together or in a wave, with easing done on the board',
      'A searchable command library with pickers for AstroPixels, MarcDuino, Maestro, FlthyHP, and I2C',
      'Named gadgets (periscope, pie panels, and so on) on Droid Control',
    ],
  },
  {
    title: 'Sound',
    items: [
      'Built-in MP3 and WAV player on Amidala, with a 3.5 mm line out',
      'A sound library in the browser: folders, upload, and preview',
      'HCR vocalizers over serial or a WCB, including emotes and Muse mode',
      'Random sounds from a folder, timed random chatter, and volume limits',
      'Random chatter pauses while a sequence runs, then resumes after a random delay',
    ],
  },
  {
    title: 'Networking',
    items: [
      'Capabilities API discovery over serial, WCB, and CAN',
      'Commands routed to the right board automatically',
      'CAN bus with live node discovery and health',
      'Joins a WCB ESP-NOW mesh directly',
      'Its own Wi-Fi network, at amidala.local',
      'A live serial, WCB, and CAN monitor that can send commands, with a built-in command cheat sheet',
      'XBee 3 setup from the web page',
    ],
  },
  {
    title: 'Safety, power, and upkeep',
    items: [
      'Controller-loss failsafe, low-battery cutoff, and e-stop on every motor',
      'A Droid Status page that raises errors and alerts: e-stop, power, dome faults, and CAN bus problems',
      'Droid Power Sense telemetry: voltage, current, charge, and a load cutoff',
      'Power graphs, peaks with the command behind them, and SD card logs',
      'Download, check, and restore config.txt, servos.txt, and sequences.txt, with rollback',
      'Firmware updates over Wi-Fi, with a check that the firmware matches the board',
      'A USB firmware installer and a converter for Stealth and original Amidala configs',
    ],
  },
];

/** "https://…/demo/" + "sequences/" → "https://…/demo/sequences/". */
export function demoLink(demoUrl: string, path: string): string {
  if (/^[a-z]+:|^\//i.test(path)) {
    throw new Error(`Demo paths are relative to the demo, got "${path}"`);
  }
  return new URL(path, demoUrl).href;
}

/** Picks the screenshot URL matching the active theme, with fallback. */
export function pickThemedSrc(
  activeTheme: string | undefined,
  darkSrc: string | null,
  lightSrc: string | null,
): string | null {
  if (activeTheme === 'light') return lightSrc ?? darkSrc;
  return darkSrc ?? lightSrc;
}
