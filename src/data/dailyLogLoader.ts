import { DailyLearningLog } from '../types';

const dailyLogModules = import.meta.glob('./dailyLogs/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, DailyLearningLog>;

export function getDailyLogs(): DailyLearningLog[] {
  return Object.values(dailyLogModules).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}
