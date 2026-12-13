import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  advanceAnimation,
  controlsLocked,
  createInitialState,
  decodeFrameBits,
  menuBack,
  menuDown,
  menuSelect,
  menuUp,
  powerOff,
  powerOn,
  resolveFrame,
  resolveStatusLed,
  setLayout,
  setLiveState,
  tickPhase,
  toggleMenu,
  type SnipsFrameBundle,
} from './snips-simulator';

const bundle: SnipsFrameBundle = JSON.parse(
  readFileSync(join(process.cwd(), 'src/data/snips-oled-frames.json'), 'utf8'),
);

describe('snips-simulator power & animations', () => {
  it('starts on with controls unlocked and replays boot & shutdown animations cleanly', () => {
    let s = createInitialState();
    expect(s.power).toBe('on');
    expect(controlsLocked(s)).toBe(false);

    s = powerOn(s);
    expect(s.power).toBe('booting');
    expect(controlsLocked(s)).toBe(true);
    for (let i = 0; i < bundle.boot.length; i++) {
      expect(resolveFrame(s, bundle).lit).toBe(true);
      s = advanceAnimation(s, bundle.boot.length, bundle.shutdown.length);
    }
    expect(s.power).toBe('on');
    expect(controlsLocked(s)).toBe(false);

    s = powerOff(s);
    expect(s.power).toBe('shutting_down');
    expect(controlsLocked(s)).toBe(true);
    for (let i = 0; i < bundle.shutdown.length; i++) {
      s = advanceAnimation(s, bundle.boot.length, bundle.shutdown.length);
    }
    expect(s.power).toBe('off');
    expect(resolveFrame(s, bundle).lit).toBe(false);
    expect(resolveStatusLed(s).color).toBe('off');
  });

  it('ignores powerOff and menu controls when already powered off', () => {
    let s = createInitialState();
    s = { ...s, power: 'off' };
    expect(powerOff(s)).toBe(s);
    expect(toggleMenu(s)).toBe(s);
    expect(menuDown(s)).toBe(s);
    expect(menuSelect(s)).toBe(s);
    expect(menuBack(s)).toBe(s);
    expect(advanceAnimation(s, bundle.boot.length, bundle.shutdown.length)).toBe(s);
  });
});

describe('snips-simulator menu navigation & safety lockout', () => {
  it('locks controls while menu is open and navigates submenus & back cleanly', () => {
    let s = createInitialState();
    s = toggleMenu(s);
    expect(s.menuOpen).toBe(true);
    expect(controlsLocked(s)).toBe(true);
    expect(resolveFrame(s, bundle).frame).toBe(bundle.menu.main_0);

    // Wrap up from 0 -> 8 (Factory Reset)
    s = menuUp(s);
    expect(s.menuIndex).toBe(8);
    expect(resolveFrame(s, bundle).frame).toBe(bundle.menu.main_8);

    // Wrap down to 0, then navigate to Display -> Configuration -> pick Throttle First
    s = menuDown(s);
    expect(s.menuIndex).toBe(0);
    for (let i = 0; i < 5; i++) s = menuDown(s);
    s = menuSelect(s);
    expect(s.menuNode).toBe('display_menu');
    s = menuDown(s);
    s = menuSelect(s);
    expect(s.menuNode).toBe('display_config');
    s = menuDown(s);
    s = menuSelect(s);
    expect(s.layout).toBe('throttle_first');

    // Back twice returns to main menu at Display index (5), then closes menu
    s = menuBack(s);
    expect(s.menuNode).toBe('display_menu');
    s = menuBack(s);
    expect(s.menuNode).toBe('main');
    expect(s.menuIndex).toBe(5);
    s = menuBack(s);
    expect(s.menuOpen).toBe(false);
    expect(controlsLocked(s)).toBe(false);
  });

  it('resolves every menu leaf frame in the exported bundle', () => {
    let s = toggleMenu(createInitialState());
    for (let mainIdx = 0; mainIdx < 9; mainIdx++) {
      const m = { ...s, menuNode: 'main' as const, menuIndex: mainIdx };
      const entered = menuSelect(m);
      expect(resolveFrame(entered, bundle).frame).toBeTruthy();
      if (
        entered.menuNode === 'power_menu' ||
        entered.menuNode === 'display_menu' ||
        entered.menuNode === 'calibration_menu' ||
        entered.menuNode === 'tests_menu'
      ) {
        const child = menuSelect(entered);
        expect(resolveFrame(child, bundle).frame).toBeTruthy();
        if (child.menuNode === 'brightness') {
          expect(menuDown(child).menuIndex).toBe(1);
        } else {
          // Single-item leaf ignores menuUp/menuDown and selects safely
          expect(menuUp(child)).toBe(child);
          expect(menuDown(child)).toBe(child);
        }
        expect(menuSelect(child)).toBe(child);
      }
    }

    // Selecting a droid in Switch Droid closes the menu and returns to connected
    let sd = menuSelect(toggleMenu(createInitialState()));
    expect(sd.menuNode).toBe('switch_droid');
    sd = menuSelect(sd);
    expect(sd.menuOpen).toBe(false);
    expect(sd.liveState).toBe('connected');
  });
});

describe('snips-simulator status layouts, LED & frame decoding', () => {
  it('renders all status layouts, blinking states, and synchronized Status LED', () => {
    let s = createInitialState();
    s = setLayout(s, 'side_gauges');
    expect(resolveFrame(s, bundle).frame).toBe(bundle.status.side_gauges.connected);
    expect(resolveStatusLed(s)).toMatchObject({ color: 'green', blinking: false });

    s = setLiveState(s, 'searching');
    expect(resolveStatusLed(s)).toMatchObject({ color: 'green', blinking: true });

    s = setLiveState(s, 'estop');
    const solid = resolveFrame(s, bundle).frame;
    s = tickPhase(s);
    const outline = resolveFrame(s, bundle).frame;
    expect(solid).not.toBe(outline);

    s = setLiveState(s, 'charging');
    expect(resolveStatusLed(s)).toMatchObject({ color: 'orange', blinking: false });

    s = setLiveState(s, 'charging_fault');
    expect(resolveStatusLed(s)).toMatchObject({ color: 'red', blinking: false });
    expect(resolveFrame(s, bundle).frame).toBe(bundle.alerts.charging_fault);

    s = setLiveState(s, 'battery_empty');
    expect(resolveStatusLed(s)).toMatchObject({ color: 'red', blinking: true });
    expect(resolveFrame(s, bundle).frame).toBe(bundle.alerts.battery_empty);

    s = setLiveState(s, 'low_battery');
    expect(resolveStatusLed(s)).toMatchObject({ color: 'red', blinking: true });
    const battOn = resolveFrame(s, bundle).frame;
    s = tickPhase(s);
    const battOff = resolveFrame(s, bundle).frame;
    expect(battOn).not.toBe(battOff);

    s = setLiveState(s, 'low_battery_countdown');
    expect(s.countdownSeconds).toBe(30);
    expect(resolveFrame(s, bundle).frame).toBe(bundle.alerts.low_battery_countdown[0]?.frame);
    for (let i = 0; i < 30; i++) s = tickPhase(s, true);
    expect(s.power).toBe('shutting_down');
  });

  it('decodes base64 1-bit frames into 8192-pixel buffers with lit pixels', () => {
    const frame = bundle.status.status_bars.connected;
    expect(frame).toBeTruthy();
    const bits = decodeFrameBits(frame!, bundle.width, bundle.height);
    expect(bits.length).toBe(128 * 64);
    const litCount = bits.reduce((acc, b) => acc + b, 0);
    expect(litCount).toBeGreaterThan(200);
  });
});
