import { WeekView } from "@/features/Week/types";
import { redirect } from "next/navigation";
import {
  formatToKiyvDate,
  getMondayFromDay,
  isDayInWeek,
} from "@/shared/lib/date";
import { ScheduleViewer } from "@/widgets/schedule-viewer/ui/ScheduleViewer";
import { parseISO } from "date-fns";
import { getServerUser } from "@/entities/user/api/getServerUser";
import { getServerSchedule } from "@/entities/shift/api/getServerSchedule";
import { ScheduleEditor } from "@/widgets/schedule-editor/ui/ScheduleEditor";
import { Role } from "@/shared/api";
import ScheduleToolBar from "@/widgets/schedule-toolbar/ui/ScheduleToolBar";
import { ViewModeSwitcher } from "@/features/Week/ViewModeSwitcher";
import { getServerUsersByGroup } from "@/entities/user/api/getServerUsersByGroup";
import { mockRawSchedule, mockWeekBounds } from "../mockData";

interface PageProps {
  params: Promise<{ currentMonday: string }>;
  searchParams: Promise<{ view?: WeekView }>;
}

export default async function Schedule({ params, searchParams }: PageProps) {
  const { currentMonday: mondayStr } = await params;
  const day = parseISO(mondayStr);

  if (day.getDay() !== 1) {
    const monday = formatToKiyvDate(getMondayFromDay(day));

    return redirect(`/schedule/${monday}`);
  }
  const { view = WeekView.Week } = await searchParams;
  const todayStr = formatToKiyvDate(new Date());
  let activeDay;
  if (isDayInWeek(todayStr, mondayStr)) {
    activeDay = todayStr;
  } else {
    activeDay = formatToKiyvDate(mondayStr);
  }
  const [currentUser, backendData] = await Promise.all([
    getServerUser(),
    getServerSchedule(mondayStr),
  ]);
  const isManager = currentUser.role === Role.Manager;
  const [groupUsers] = await Promise.all([getServerUsersByGroup()]);
  const shifts = mockRawSchedule;
  return (
    <main>
      <header>
        <ScheduleToolBar activeMonday={mondayStr} />
        <ViewModeSwitcher value={view} />
      </header>
      {isManager ? (
        <ScheduleEditor
          mondayStr={mondayStr}
          view={view}
          activeDay={activeDay}
          currentUser={currentUser}
          backendData={{ shifts, weekBounds: mockWeekBounds }}
        />
      ) : (
        <ScheduleViewer
          currentUser={currentUser}
          shifts={shifts}
          weekBounds={mockweekBounds}
          view={view}
          activeDay={activeDay}
        />
      )}
    </main>
  );
}
