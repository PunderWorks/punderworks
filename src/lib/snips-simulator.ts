export type PowerMode = 'off' | 'booting' | 'on' | 'shutting_down';

export type StatusLayoutKey = 'status_bars' | 'throttle_first' | 'side_gauges' | 'logo';

export type LiveStatusKey =
  | 'connected'
  | 'searching'
  | 'estop'
  | 'motors_disabled'
  | 'sequence'
  | 'charging'
  | 'low_battery'
  | 'low_battery_countdown'
  | 'battery_empty'
  | 'charging_fault';

export type MenuNodeKey =
  | 'main'
  | 'switch_droid'
  | 'manage_droids'
  | 'device_info'
  | 'diagnostics'
  | 'power_menu'
  | 'battery_status'
  | 'power_config'
  | 'forget_cell'
  | 'display_menu'
  | 'brightness'
  | 'display_config'
  | 'calibration_menu'
  | 'calibrate_stick'
  | 'stick_deadzone'
  | 'calibrate_trigger'
  | 'tests_menu'
  | 'button_test'
  | 'stick_test'
  | 'trigger_test'
  | 'motion_test'
  | 'factory_reset';

export interface TimedFrame {
  durationMs: number;
  frame: string;
}

export interface CountdownFrame {
  seconds: number;
  frame: string;
}

export interface SnipsFrameBundle {
  width: number;
  height: number;
  firmwareVersion: string;
  boot: readonly TimedFrame[];
  shutdown: readonly TimedFrame[];
  status: Record<StatusLayoutKey, Record<string, string>>;
  alerts: {
    low_battery_countdown: readonly CountdownFrame[];
    battery_empty: string;
    charging_fault: string;
  };
  menu: Record<string, string>;
}

export interface SimulatorState {
  power: PowerMode;
  animIndex: number;
  layout: StatusLayoutKey;
  liveState: LiveStatusKey;
  menuOpen: boolean;
  menuNode: MenuNodeKey;
  menuIndex: number;
  phase: 0 | 1;
  countdownSeconds: number;
}

export type LedColor = 'off' | 'green' | 'yellow' | 'red' | 'orange';

export interface StatusLedOutput {
  color: LedColor;
  blinking: boolean;
  label: string;
}

export interface ResolvedFrame {
  lit: boolean;
  frame?: string;
  description: string;
}

export const STATUS_LAYOUT_OPTIONS: readonly { key: StatusLayoutKey; label: string }[] = [
  { key: 'status_bars', label: 'Status bars' },
  { key: 'throttle_first', label: 'Throttle first' },
  { key: 'side_gauges', label: 'Side gauges' },
  { key: 'logo', label: 'Snips logo' },
];

export const LIVE_STATUS_OPTIONS: readonly { key: LiveStatusKey; label: string }[] = [
  { key: 'connected', label: 'Connected' },
  { key: 'searching', label: 'Searching' },
  { key: 'estop', label: 'E-Stop' },
  { key: 'motors_disabled', label: 'Motors locked' },
  { key: 'sequence', label: 'Sequence' },
  { key: 'charging', label: 'Charging' },
  { key: 'low_battery', label: 'Low batt (≤10%)' },
  { key: 'low_battery_countdown', label: 'Critical (≤5%)' },
  { key: 'battery_empty', label: 'Boot empty' },
  { key: 'charging_fault', label: 'Charger fault' },
];

interface MenuSpec {
  count: number;
  parent: MenuNodeKey | null;
  children?: readonly MenuNodeKey[];
  framePrefix?: string;
  staticFrame?: string;
  label: string;
}

const MENU_TREE: Record<MenuNodeKey, MenuSpec> = {
  main: {
    count: 9,
    parent: null,
    children: [
      'switch_droid',
      'manage_droids',
      'device_info',
      'diagnostics',
      'power_menu',
      'display_menu',
      'calibration_menu',
      'tests_menu',
      'factory_reset',
    ],
    framePrefix: 'main',
    label: 'Main menu',
  },
  switch_droid: { count: 3, parent: 'main', framePrefix: 'switch_droid', label: 'Switch Droid' },
  manage_droids: { count: 4, parent: 'main', framePrefix: 'manage_droids', label: 'Manage Droids' },
  device_info: { count: 1, parent: 'main', staticFrame: 'device_info', label: 'Device Info' },
  diagnostics: { count: 4, parent: 'main', framePrefix: 'diagnostics', label: 'Diagnostics' },
  power_menu: {
    count: 3,
    parent: 'main',
    children: ['battery_status', 'power_config', 'forget_cell'],
    framePrefix: 'power_menu',
    label: 'Power menu',
  },
  battery_status: { count: 1, parent: 'power_menu', staticFrame: 'battery_status', label: 'Battery telemetry' },
  power_config: { count: 3, parent: 'power_menu', framePrefix: 'power_config', label: 'Power management' },
  forget_cell: { count: 1, parent: 'power_menu', staticFrame: 'forget_cell', label: 'Forget learned cell' },
  display_menu: {
    count: 2,
    parent: 'main',
    children: ['brightness', 'display_config'],
    framePrefix: 'display_menu',
    label: 'Display menu',
  },
  brightness: { count: 2, parent: 'display_menu', framePrefix: 'brightness', label: 'Brightness' },
  display_config: { count: 4, parent: 'display_menu', framePrefix: 'display_config', label: 'Display configuration' },
  calibration_menu: {
    count: 3,
    parent: 'main',
    children: ['calibrate_stick', 'stick_deadzone', 'calibrate_trigger'],
    framePrefix: 'calibration_menu',
    label: 'Calibration menu',
  },
  calibrate_stick: { count: 1, parent: 'calibration_menu', staticFrame: 'calibrate_stick', label: 'Stick calibration' },
  stick_deadzone: { count: 1, parent: 'calibration_menu', staticFrame: 'stick_deadzone', label: 'Stick deadzone' },
  calibrate_trigger: { count: 1, parent: 'calibration_menu', staticFrame: 'calibrate_trigger', label: 'Trigger calibration' },
  tests_menu: {
    count: 4,
    parent: 'main',
    children: ['button_test', 'stick_test', 'trigger_test', 'motion_test'],
    framePrefix: 'tests_menu',
    label: 'Tests menu',
  },
  button_test: { count: 1, parent: 'tests_menu', staticFrame: 'button_test', label: 'Button test' },
  stick_test: { count: 1, parent: 'tests_menu', staticFrame: 'stick_test', label: 'Stick test' },
  trigger_test: { count: 1, parent: 'tests_menu', staticFrame: 'trigger_test', label: 'Trigger test' },
  motion_test: { count: 1, parent: 'tests_menu', staticFrame: 'motion_test', label: 'Motion test' },
  factory_reset: { count: 1, parent: 'main', staticFrame: 'factory_reset', label: 'Factory reset' },
};

export function createInitialState(): SimulatorState {
  return {
    power: 'on',
    animIndex: 0,
    layout: 'status_bars',
    liveState: 'connected',
    menuOpen: false,
    menuNode: 'main',
    menuIndex: 0,
    phase: 0,
    countdownSeconds: 30,
  };
}

export function powerOn(state: SimulatorState): SimulatorState {
  return {
    ...state,
    power: 'booting',
    animIndex: 0,
    menuOpen: false,
    menuNode: 'main',
    menuIndex: 0,
    countdownSeconds: 30,
  };
}

export function powerOff(state: SimulatorState): SimulatorState {
  if (state.power !== 'on') return state;
  return {
    ...state,
    power: 'shutting_down',
    animIndex: 0,
    menuOpen: false,
  };
}

export function advanceAnimation(
  state: SimulatorState,
  bootLength: number,
  shutdownLength: number,
): SimulatorState {
  if (state.power === 'booting') {
    const next = state.animIndex + 1;
    if (next >= bootLength) {
      return { ...state, power: 'on', animIndex: 0 };
    }
    return { ...state, animIndex: next };
  }
  if (state.power === 'shutting_down') {
    const next = state.animIndex + 1;
    if (next >= shutdownLength) {
      return { ...state, power: 'off', animIndex: 0, menuOpen: false };
    }
    return { ...state, animIndex: next };
  }
  return state;
}

export function toggleMenu(state: SimulatorState): SimulatorState {
  if (state.power !== 'on') return state;
  if (state.menuOpen) {
    return { ...state, menuOpen: false, menuNode: 'main', menuIndex: 0 };
  }
  return { ...state, menuOpen: true, menuNode: 'main', menuIndex: 0 };
}

export function menuUp(state: SimulatorState): SimulatorState {
  if (state.power !== 'on' || !state.menuOpen) return state;
  const spec = MENU_TREE[state.menuNode];
  if (spec.count <= 1) return state;
  return { ...state, menuIndex: (state.menuIndex - 1 + spec.count) % spec.count };
}

export function menuDown(state: SimulatorState): SimulatorState {
  if (state.power !== 'on' || !state.menuOpen) return state;
  const spec = MENU_TREE[state.menuNode];
  if (spec.count <= 1) return state;
  return { ...state, menuIndex: (state.menuIndex + 1) % spec.count };
}

export function menuSelect(state: SimulatorState): SimulatorState {
  if (state.power !== 'on' || !state.menuOpen) return state;
  const spec = MENU_TREE[state.menuNode];
  if (spec.children) {
    const child = spec.children[state.menuIndex];
    if (!child) return state;
    return { ...state, menuNode: child, menuIndex: 0 };
  }
  if (state.menuNode === 'display_config') {
    const picked = STATUS_LAYOUT_OPTIONS[state.menuIndex]?.key ?? state.layout;
    return { ...state, layout: picked };
  }
  if (state.menuNode === 'switch_droid') {
    return { ...state, menuOpen: false, menuNode: 'main', menuIndex: 0, liveState: 'connected' };
  }
  return state;
}

export function menuBack(state: SimulatorState): SimulatorState {
  if (state.power !== 'on' || !state.menuOpen) return state;
  const parent = MENU_TREE[state.menuNode].parent;
  if (parent === null) {
    return { ...state, menuOpen: false, menuNode: 'main', menuIndex: 0 };
  }
  const parentChildren = MENU_TREE[parent].children;
  const parentIdx = parentChildren ? Math.max(0, parentChildren.indexOf(state.menuNode)) : 0;
  return { ...state, menuNode: parent, menuIndex: parentIdx };
}

export function setLayout(state: SimulatorState, layout: StatusLayoutKey): SimulatorState {
  return { ...state, layout };
}

export function setLiveState(state: SimulatorState, liveState: LiveStatusKey): SimulatorState {
  return {
    ...state,
    liveState,
    countdownSeconds: liveState === 'low_battery_countdown' ? 30 : state.countdownSeconds,
  };
}

export function tickPhase(state: SimulatorState, stepCountdown = false): SimulatorState {
  const phase: 0 | 1 = state.phase === 0 ? 1 : 0;
  if (
    stepCountdown &&
    state.power === 'on' &&
    !state.menuOpen &&
    state.liveState === 'low_battery_countdown'
  ) {
    const nextSec = state.countdownSeconds - 1;
    if (nextSec <= 0) {
      return { ...state, phase, power: 'shutting_down', animIndex: 0, menuOpen: false };
    }
    return { ...state, phase, countdownSeconds: nextSec };
  }
  return { ...state, phase };
}

/** True whenever droid inputs are held at neutral by the firmware safety gate. */
export function controlsLocked(state: SimulatorState): boolean {
  return state.power !== 'on' || state.menuOpen;
}

export function resolveStatusLed(state: SimulatorState): StatusLedOutput {
  if (state.power !== 'on') {
    return { color: 'off', blinking: false, label: 'Off' };
  }
  switch (state.liveState) {
    case 'charging_fault':
      return { color: 'red', blinking: false, label: 'Steady red — latched charger fault' };
    case 'charging':
      return { color: 'orange', blinking: false, label: 'Steady orange — charging via USB-C' };
    case 'low_battery':
      return { color: 'red', blinking: true, label: 'Blinking red — low battery warning (≤10%)' };
    case 'low_battery_countdown':
    case 'battery_empty':
      return { color: 'red', blinking: true, label: 'Blinking red — critical battery shutdown (≤5%)' };
    case 'searching':
      return { color: 'green', blinking: true, label: 'Blinking green — searching for droid' };
    default:
      return { color: 'green', blinking: false, label: 'Steady green — battery ≥50%, droid connected' };
  }
}

export function resolveFrame(state: SimulatorState, bundle: SnipsFrameBundle): ResolvedFrame {
  if (state.power === 'off') {
    return { lit: false, description: 'Controller powered off' };
  }
  if (state.power === 'booting') {
    const entry = bundle.boot[state.animIndex] ?? bundle.boot[bundle.boot.length - 1];
    return entry
      ? { lit: true, frame: entry.frame, description: 'Boot animation (CRT open + scissor snip)' }
      : { lit: false, description: 'Boot' };
  }
  if (state.power === 'shutting_down') {
    const entry = bundle.shutdown[state.animIndex] ?? bundle.shutdown[bundle.shutdown.length - 1];
    return entry
      ? { lit: true, frame: entry.frame, description: 'Shutdown animation ("Bye!" + CRT collapse)' }
      : { lit: false, description: 'Shutting down' };
  }

  if (state.menuOpen) {
    const spec = MENU_TREE[state.menuNode];
    const key = spec.staticFrame ?? `${spec.framePrefix}_${state.menuIndex}`;
    const frame = bundle.menu[key];
    return frame
      ? { lit: true, frame, description: `Menu: ${spec.label} (droid controls locked)` }
      : { lit: false, description: spec.label };
  }

  if (state.liveState === 'low_battery_countdown') {
    const idx = Math.max(
      0,
      Math.min(bundle.alerts.low_battery_countdown.length - 1, 30 - state.countdownSeconds),
    );
    const entry = bundle.alerts.low_battery_countdown[idx];
    return entry
      ? { lit: true, frame: entry.frame, description: `Safe shutdown in ${entry.seconds}s` }
      : { lit: false, description: 'Low battery countdown' };
  }
  if (state.liveState === 'battery_empty') {
    return { lit: true, frame: bundle.alerts.battery_empty, description: 'Boot-time battery empty lockout' };
  }
  if (state.liveState === 'charging_fault') {
    return { lit: true, frame: bundle.alerts.charging_fault, description: 'Latched charger fault screen' };
  }

  const layoutFrames = bundle.status[state.layout];
  let statusKey: string = state.liveState;
  if (state.liveState === 'estop') {
    statusKey = state.phase === 0 ? 'estop_solid' : 'estop_outline';
  } else if (state.liveState === 'low_battery') {
    statusKey = state.phase === 0 ? 'low_battery_on' : 'low_battery_off';
  }

  const frame = layoutFrames[statusKey];
  return frame
    ? { lit: true, frame, description: `${state.layout} · ${state.liveState}` }
    : { lit: false, description: state.liveState };
}

/** Decode a base64 128x64 row-major 1-bit frame into 8192 bytes (0 or 1). */
export function decodeFrameBits(frameB64: string, width = 128, height = 64): Uint8Array {
  const binary = atob(frameB64);
  const out = new Uint8Array(width * height);
  const stride = width >> 3;
  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    for (let x = 0; x < width; x++) {
      const byte = binary.charCodeAt(rowOff + (x >> 3)) || 0;
      out[y * width + x] = (byte & (0x80 >> (x & 7))) !== 0 ? 1 : 0;
    }
  }
  return out;
}
