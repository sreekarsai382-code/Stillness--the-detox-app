import { FrictionConfig, FrictionMode } from '../types/detox';

export interface AppTeardown {
  id: string;
  name: string;
  tagline: string;
  platforms: string;
  coreApproach: string;
  antiBypassLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
  blockingEngine: string;
  howItDetoxifies: string[];
  evidenceOrNote: string;
  limitation: string;
  bestFor: string;
  preset: Partial<FrictionConfig> & {
    defaultMode: FrictionMode;
    label: string;
  };
}

export const APP_TEARDOWNS: AppTeardown[] = [
  {
    id: 'one-sec',
    name: 'one sec',
    tagline: 'Physiological breathing pause before launching habit apps',
    platforms: 'iOS · Android · Browser',
    coreApproach: 'Mindful Delay & Conditioning',
    antiBypassLevel: 'Moderate',
    blockingEngine: 'iOS Shortcuts + Screen Time / Android Accessibility',
    howItDetoxifies: [
      'Intercepts autopilot muscle memory right after tapping a distracting icon.',
      'Forces a slow inhale–exhale breathing ring that shifts the nervous system out of impulse reactivity.',
      'Displays how many times you already tried opening the app today before offering a deliberate Yes/No choice.',
    ],
    evidenceOrNote:
      'A peer-reviewed PNAS field study over 6 weeks found one sec cut target social app usage by 57% — 36% of launches were dismissed immediately, and users attempted to open apps 37% less often over time.',
    limitation: 'Users who push past the pause deliberately can still scroll once inside.',
    bestFor: 'Breaking unconscious reflex launches without harsh prison-style lockouts.',
    preset: {
      label: 'one sec — Breathing Pause',
      defaultMode: 'gentle',
      baseWaitSeconds: 6,
      incrementPerOpenSeconds: 2,
      cooldownMinutes: 10,
      maxMinutesPerOpen: 10,
      requireBreathingBeforeOpen: true,
      requireIntentionPrompt: true,
      customPromptMessage: 'Take one slow breath. Did you actually mean to open this right now?',
    },
  },
  {
    id: 'screenzen',
    name: 'ScreenZen',
    tagline: 'Progressive wait timers, daily open caps, and custom prompts',
    platforms: 'iOS · Android · Desktop',
    coreApproach: 'Escalating Friction & Caps',
    antiBypassLevel: 'High',
    blockingEngine: 'iOS Screen Time API / Android Accessibility Overlay',
    howItDetoxifies: [
      'Caps the exact number of daily opens per app (not just total minutes) to stop rapid micro-checking.',
      'Increases wait time progressively with each attempt — e.g. 5s first open, 15s third, 30s sixth.',
      'Enforces a cooldown gap between visits and displays your own personal intention message.',
    ],
    evidenceOrNote:
      'Separating distraction tracking from essential tools (Maps, Phone, Transit) keeps stats emotionally honest and actionable.',
    limitation: 'Configuration depth takes longer to dial in initially.',
    bestFor: 'Users who still need occasional app access but want strict limits on compulsive re-opening.',
    preset: {
      label: 'ScreenZen — Escalating Cap',
      defaultMode: 'timed',
      baseWaitSeconds: 8,
      incrementPerOpenSeconds: 5,
      cooldownMinutes: 15,
      maxMinutesPerOpen: 7,
      requireBreathingBeforeOpen: false,
      requireIntentionPrompt: true,
      customPromptMessage: 'Is this worth losing your calm momentum? What are you looking for?',
    },
  },
  {
    id: 'opal',
    name: 'Opal',
    tagline: 'System-level Screen Time focus blocks with Deep Focus locks',
    platforms: 'iOS · Desktop Extension',
    coreApproach: 'Time-Blocked Hard Shields',
    antiBypassLevel: 'Very High',
    blockingEngine: 'Apple FamilyControls & ManagedSettings (native OS shield)',
    howItDetoxifies: [
      'Creates smart recurring windows (Work Hours, Sleep, Family Time) that shield whole app categories natively.',
      'Deep Focus mode removes the cancel button completely until the countdown finishes.',
      'Pairs with Apple Shortcuts automations to guard the iOS Settings app itself against mid-session revocation.',
    ],
    evidenceOrNote:
      'Because Apple’s FamilyControls API blocks execution at the OS level, distracting apps never flash open and usage stays private on device.',
    limitation: 'Native Screen Time permissions can still be toggled off in Settings unless paired with extra safeguards.',
    bestFor: 'High-stakes deep work windows where zero impulsive peeking is non-negotiable.',
    preset: {
      label: 'Opal — Deep Focus Shield',
      defaultMode: 'hard',
      baseWaitSeconds: 15,
      incrementPerOpenSeconds: 10,
      cooldownMinutes: 30,
      maxMinutesPerOpen: 5,
      requireBreathingBeforeOpen: true,
      requireIntentionPrompt: true,
      customPromptMessage: 'Deep Focus is protecting this hour. Return to the work in front of you.',
    },
  },
  {
    id: 'jomo',
    name: 'Jomo',
    tagline: 'Granular rule engine with aggressive anti-cheat protection',
    platforms: 'iOS · Mac',
    coreApproach: 'Hard Rules & Anti-Bypass',
    antiBypassLevel: 'Very High',
    blockingEngine: 'Apple Screen Time API + Anti-Tampering Strict Mode',
    howItDetoxifies: [
      'Supports app hiding, strict schedules, and daily limits without draining battery.',
      'Anti-cheat strict mode blocks rule edits, app deletion, and device clock/date tampering loopholes.',
      'Lets users earn conscious screen-time unlocks by finishing real habits or physical tasks.',
    ],
    evidenceOrNote:
      'Highly favored by power users who understand how willpower erodes late at night and want bulletproof boundaries.',
    limitation: 'Heavily iOS-centered; full Android parity is more limited.',
    bestFor: 'People who routinely outsmart soft blockers and want serious anti-tampering locks.',
    preset: {
      label: 'Jomo — Strict Anti-Cheat',
      defaultMode: 'hard',
      baseWaitSeconds: 12,
      incrementPerOpenSeconds: 8,
      cooldownMinutes: 45,
      maxMinutesPerOpen: 5,
      requireBreathingBeforeOpen: false,
      requireIntentionPrompt: true,
      customPromptMessage: 'Strict protection is active. Rule edits are locked to protect your future self.',
    },
  },
  {
    id: 'freedom',
    name: 'Freedom',
    tagline: 'Cross-device app and website lockdown with Locked Mode',
    platforms: 'Mac · Windows · iOS · Android · ChromeOS',
    coreApproach: 'Cross-Platform Hard Block',
    antiBypassLevel: 'High',
    blockingEngine: 'Desktop extensions + local VPN / OS profiles',
    howItDetoxifies: [
      'Blocks distracting apps, websites, or even the entire internet simultaneously across laptop and phone.',
      'Locked Mode prevents deleting devices, editing blocklists, or stopping sessions early.',
      'Includes humane safety valves — Weekly Early Exit or a single 5-minute Daily Break — which can also be disabled.',
    ],
    evidenceOrNote:
      'Eliminates the classic loophole where blocking Instagram on your phone merely moves scrolling to your laptop browser.',
    limitation: 'VPN-based filtering on mobile requires occasional profile maintenance.',
    bestFor: 'Writers, engineers, and students needing synchronized desktop + phone focus.',
    preset: {
      label: 'Freedom — Locked Cross-Device',
      defaultMode: 'hard',
      baseWaitSeconds: 10,
      incrementPerOpenSeconds: 5,
      cooldownMinutes: 30,
      maxMinutesPerOpen: 5,
      requireBreathingBeforeOpen: false,
      requireIntentionPrompt: true,
      customPromptMessage: 'Session locked across devices. Stay with your current block until the timer ends.',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    tagline: 'Gamified Pomodoro timer built on gentle loss aversion',
    platforms: 'iOS · Android · Browser',
    coreApproach: 'Positive Visual Consequence',
    antiBypassLevel: 'Low',
    blockingEngine: 'Foreground focus timer + optional Strict Mode list',
    howItDetoxifies: [
      'Turns each focus block into a growing virtual tree, building a visual garden across the week.',
      'If Strict Mode is enabled and you leave for a blocked app, your tree withers — creating mild emotional friction.',
      'Uses intrinsic calm rewards instead of adversarial system lockouts.',
    ],
    evidenceOrNote:
      'Demonstrates that positive visual metaphors and gentle stakes often outperform harsh bans for sustaining daily study habits.',
    limitation: 'Does not enforce hard kernel-level anti-uninstall barriers.',
    bestFor: 'Students and visual learners motivated by progress, streaks, and gentle rewards.',
    preset: {
      label: 'Forest — Gentle Commitment',
      defaultMode: 'gentle',
      baseWaitSeconds: 5,
      incrementPerOpenSeconds: 2,
      cooldownMinutes: 5,
      maxMinutesPerOpen: 10,
      requireBreathingBeforeOpen: false,
      requireIntentionPrompt: true,
      customPromptMessage: 'Leaving now will interrupt your active focus block. Stay a little longer?',
    },
  },
  {
    id: 'clearspace',
    name: 'Clearspace',
    tagline: 'Intentional breathing and physical-effort opening friction',
    platforms: 'iOS · Android',
    coreApproach: 'Effort-Based Friction',
    antiBypassLevel: 'Moderate',
    blockingEngine: 'Screen Time / Accessibility interception prompts',
    howItDetoxifies: [
      'Breaks mindless doomscrolling by inserting a breath, short wait, or light movement check before entry.',
      'Asks you to consciously state your time budget before unlocking the target app.',
      'Focuses on restoring agency instead of relying on all-or-nothing abstinence.',
    ],
    evidenceOrNote:
      'Shows that adding small physical or reflective effort destroys the zero-cost reward loop of short-form video feeds.',
    limitation: 'No unbreakable lockdown if a user strongly chooses to push through.',
    bestFor: 'People who want mindful awareness while keeping functional access to messaging or feeds.',
    preset: {
      label: 'Clearspace — Mindful Budget',
      defaultMode: 'timed',
      baseWaitSeconds: 7,
      incrementPerOpenSeconds: 4,
      cooldownMinutes: 12,
      maxMinutesPerOpen: 8,
      requireBreathingBeforeOpen: true,
      requireIntentionPrompt: true,
      customPromptMessage: 'Pause and choose a time limit before entering this feed.',
    },
  },
];

export interface OsComparisonRow {
  dimension: string;
  ios: string;
  android: string;
}

export const OS_COMPARISON: OsComparisonRow[] = [
  {
    dimension: 'Core API / Mechanism',
    ios: 'FamilyControls + ManagedSettings (Screen Time API)',
    android: 'Accessibility Service + Display-Over-Other-Apps overlay',
  },
  {
    dimension: 'How Blocking Happens',
    ios: 'Pre-launch native interception — OS prevents execution directly',
    android: 'Post-launch overlay — detects foreground app and covers it fast',
  },
  {
    dimension: 'Anti-Uninstall Strength',
    ios: 'Native deletion shield during active profiles; remote passcode option',
    android: 'Friction-based only since Android 7; blocks Settings screen + cooldown delays',
  },
  {
    dimension: 'Common Bypass Loopholes',
    ios: 'Revoking Screen Time access in Settings unless guarded via Shortcuts',
    android: 'Safe Mode boot, clearing app data, or revoking Accessibility via ADB',
  },
  {
    dimension: 'Custom Friction Flexibility',
    ios: 'Moderate — tightly sandboxed around Apple shield templates',
    android: 'High — custom keyword filters, deep URL paths, math/essay gates',
  },
  {
    dimension: 'Battery & Stability',
    ios: 'Very low overhead; managed by SpringBoard natively',
    android: 'Slightly higher overhead from foreground window observation',
  },
];

// Pattern attribution for the 50-screen blueprint archive
export const SCREEN_REAL_SOURCES: Record<number, string> = {
  1: 'Opal · Calm Entry',
  2: 'Opal · Daily Budget',
  3: 'ScreenZen · Target Picker',
  4: 'Opal · Peak Vulnerability',
  5: 'Opal · Lifetime Projection',
  6: 'Opal · FamilyControls Consent',
  7: 'Jomo · Starter Plan',
  8: 'Opal · Today Canvas',
  9: 'Jomo · Evening State',
  10: 'Freedom · Session Config',
  11: 'Forest · Focus Timer',
  12: 'Opal · Dark Focus Mode',
  13: 'Freedom · Early Exit Friction',
  14: 'Clearspace · Mood Check',
  15: 'ScreenZen · App List',
  16: 'Opal · App Groups',
  17: 'Jomo · Friction Tiers',
  18: 'Jomo · Anti-Cheat Strict Lock',
  19: 'Opal · Shield Intercept',
  20: 'ScreenZen · Settings PIN',
  21: 'Freedom · Domain Blocker',
  22: 'one sec · 6s Delay Ring',
  23: 'one sec · Breathing Intervention',
  24: 'Clearspace · Intention Gate',
  25: 'Clinical · 90s Urge Surfing',
  26: 'iOS · Grayscale Calm Mode',
  27: 'one sec · Offline Replacement',
  28: 'Jomo · Weekly Routine',
  29: 'Opal · Morning Quiet',
  30: 'Freedom · Work Schedule',
  31: 'Opal · Digital Sunset',
  32: 'Jomo · Geofence Rule',
  33: 'Freedom · Calendar Sync',
  34: 'ScreenZen · Distraction Usage',
  35: 'Opal · Focus Trend',
  36: 'ScreenZen · Open Attempts',
  37: 'Opal · Time Reclaimed',
  38: 'Jomo · Peak Window Grid',
  39: 'Clearspace · Mood Correlation',
  40: 'Opal · Monthly Digest',
  41: 'ScreenZen · Streak & Grace',
  42: 'Forest · Growth Metaphor',
  43: 'Forest · Milestones',
  44: 'Jomo · Partner Approval',
  45: 'Opal · Leaderboard',
  46: 'Forest · Study Together',
  47: 'Opal · Home/Lock Widgets',
  48: 'one sec · Transparent Trial',
  49: 'ScreenZen · Quiet Alerts',
  50: 'Jomo · Local Privacy Vault',
};
