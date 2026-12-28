import React from 'react';
import {
  Screen01Splash,
  Screen02GoalSlider,
  Screen03DistractionPicker,
  Screen04BaselineQuiz,
  Screen05LifetimeProjection,
  Screen06PermissionGrant,
  Screen07DetoxPlan,
} from './OnboardingScreens';
import {
  Screen08HomeActive,
  Screen09HomeEvening,
  Screen10FocusLauncher,
  Screen11FocusTimerLight,
  Screen12FocusTimerDark,
  Screen13PauseConfirm,
  Screen14SessionComplete,
} from './FocusScreens';
import {
  Screen15ShieldedApps,
  Screen16CategoryGroups,
  Screen17HardVsSoftMode,
  Screen18StrictLock,
  Screen19ActiveIntercept,
  Screen20EmergencyPin,
  Screen21WebsiteBlocker,
} from './ShieldScreens';
import {
  Screen22OpeningDelay,
  Screen23Breathing478,
  Screen24IntentionCheck,
  Screen25UrgeSurfing,
  Screen26GrayscaleMode,
  Screen27AlternativeActivities,
} from './MindfulScreens';
import {
  Screen28WeeklyCalendar,
  Screen29MorningRoutine,
  Screen30WorkSchedule,
  Screen31BedtimeSunset,
  Screen32LocationShield,
  Screen33CalendarSync,
} from './ScheduleScreens';
import {
  Screen34DailyUsage,
  Screen35WeeklyTrend,
  Screen36PickupLog,
  Screen37TimeReclaimed,
  Screen38DistractionHeatmap,
  Screen39MoodCorrelation,
  Screen40MonthlyReport,
} from './AnalyticsScreens';
import {
  Screen41FocusStreak,
  Screen42BotanicalShelf,
  Screen43Milestones,
  Screen44AccountabilityPartner,
  Screen45QuietCircle,
  Screen46SharedStudyRoom,
} from './SocialScreens';
import {
  Screen47WidgetsPreview,
  Screen48CalmPaywall,
  Screen49NotificationSettings,
  Screen50ProfilePreferences,
} from './SettingsScreens';

const SCREEN_COMPONENTS: Record<number, React.ComponentType> = {
  1: Screen01Splash,
  2: Screen02GoalSlider,
  3: Screen03DistractionPicker,
  4: Screen04BaselineQuiz,
  5: Screen05LifetimeProjection,
  6: Screen06PermissionGrant,
  7: Screen07DetoxPlan,
  8: Screen08HomeActive,
  9: Screen09HomeEvening,
  10: Screen10FocusLauncher,
  11: Screen11FocusTimerLight,
  12: Screen12FocusTimerDark,
  13: Screen13PauseConfirm,
  14: Screen14SessionComplete,
  15: Screen15ShieldedApps,
  16: Screen16CategoryGroups,
  17: Screen17HardVsSoftMode,
  18: Screen18StrictLock,
  19: Screen19ActiveIntercept,
  20: Screen20EmergencyPin,
  21: Screen21WebsiteBlocker,
  22: Screen22OpeningDelay,
  23: Screen23Breathing478,
  24: Screen24IntentionCheck,
  25: Screen25UrgeSurfing,
  26: Screen26GrayscaleMode,
  27: Screen27AlternativeActivities,
  28: Screen28WeeklyCalendar,
  29: Screen29MorningRoutine,
  30: Screen30WorkSchedule,
  31: Screen31BedtimeSunset,
  32: Screen32LocationShield,
  33: Screen33CalendarSync,
  34: Screen34DailyUsage,
  35: Screen35WeeklyTrend,
  36: Screen36PickupLog,
  37: Screen37TimeReclaimed,
  38: Screen38DistractionHeatmap,
  39: Screen39MoodCorrelation,
  40: Screen40MonthlyReport,
  41: Screen41FocusStreak,
  42: Screen42BotanicalShelf,
  43: Screen43Milestones,
  44: Screen44AccountabilityPartner,
  45: Screen45QuietCircle,
  46: Screen46SharedStudyRoom,
  47: Screen47WidgetsPreview,
  48: Screen48CalmPaywall,
  49: Screen49NotificationSettings,
  50: Screen50ProfilePreferences,
};

export function ScreenRenderer({ screenId }: { screenId: number }) {
  const Component = SCREEN_COMPONENTS[screenId] ?? Screen01Splash;
  return <Component />;
}
