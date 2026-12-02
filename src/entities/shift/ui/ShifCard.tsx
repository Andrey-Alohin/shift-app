import { ShiftType } from "@/shared/api";
import { NormalizedShift } from "@/shared/utils/normalizeAndGroupWeekSchedule";
import { ShiftStatusBadge } from "./ShiftStatusBadge";
import { ShiftRangeBar } from "./ShiftRangeBar";
import Avatar from "@/shared/ui/Avatar";
import { getShiftCardStyles } from "@/shared/lib/styles/shift-styles";

interface ShiftCardProps {
  shift: NormalizedShift;
  actions?: React.ReactNode;
}
import {
  MergedShifts,
  Operation,
} from "@/widgets/schedule-editor/model/schedule-merge";
import { Group, PopulatedUser, ShiftType, User } from "../api";
import { canManageShift } from "../lib/range/persmissions";

interface NormalizeArguments {
  schedule: MergedShifts[];
  weekBounds: {
    start: string;
    end: string;
  };
  currentUser: PopulatedUser;
}

export interface NormalizedShift {
  _id: string;
  user: User;
  type: ShiftType;
  isOutstaffIn: boolean;
  isOutstaffOut: boolean;
  isMe: boolean;
  timelineBounds: {
    startHour: string;
    endHour: string;
  };
  originGroup: Group;
  canEdit: boolean;
  date: string;
  startAt: string;
  endAt: string;
  version: number;
  relatedGroup?: Group;
  status?: Operation;
}

export interface NormalizedDay {
  uiDate: string;
  isToday: boolean;
  shifts: NormalizedShift[];
}

const formatterToKiyvDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Kyiv",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const formatterToKiyvTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Kyiv",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const formatToKyivDate = (isoString: string | Date): string =>
  formatterToKiyvDate.format(new Date(isoString));

const formatToKyivTime = (isoString: string | Date): string =>
  formatterToKiyvTime.format(new Date(isoString));

const isToday = (dateIso: string | Date): boolean => {
  const today = new Date();
  const dateIn = new Date(dateIso);

  return (
    formatterToKiyvDate.format(today) === formatterToKiyvDate.format(dateIn)
  );
};

const generateSkeletonWeekSchedule = (
  startISO: string,
  endISO: string,
): Record<string, NormalizedDay> => {
  const skeletonWeek: Record<string, NormalizedDay> = {};
  const current = new Date(startISO);
  const end = new Date(endISO);
  while (current <= end) {
    const formatedDate = formatToKyivDate(current.toISOString());
    skeletonWeek[formatedDate] = {
      uiDate: formatedDate,
      isToday: isToday(current),
      shifts: [],
    };
    current.setDate(current.getDate() + 1);
  }
  return skeletonWeek;
};

export default function normalizeAndGroupWeekSchedule({
  schedule,
  weekBounds,
  currentUser,
}: NormalizeArguments) {
  const currentGroup = currentUser.groupId;
  const normalizedWeekSchedule: Record<string, NormalizedDay> =
    generateSkeletonWeekSchedule(weekBounds.start, weekBounds.end);

  schedule.forEach((rawShift) => {
    const userObj = rawShift.user;
    const originGroup = rawShift.originGroupId;
    const actualGroup = rawShift.actualGroupId;
    const dateKey = formatToKyivDate(rawShift.startAt);

    const isOutstaffIn =
      currentGroup._id === actualGroup._id &&
      currentGroup._id !== originGroup._id;

    const isOutstaffOut =
      currentGroup._id === originGroup._id &&
      currentGroup._id !== actualGroup._id;

    const dayIndex = new Date(rawShift.startAt).getDay();

    const { openTime: startHour, closeTime: endHour } =
      actualGroup.schedule[dayIndex === 0 ? 6 : dayIndex - 1];

    const normalizedShift: NormalizedShift = {
      _id: rawShift._id,
      user: userObj,
      type: rawShift.type,
      isOutstaffIn,
      isOutstaffOut,
      originGroup,
      timelineBounds: {
        startHour,
        endHour,
      },
      canEdit: false,
      isMe: userObj._id === currentUser._id,
      date: dateKey,
      startAt: formatToKyivTime(rawShift.startAt),
      endAt: formatToKyivTime(rawShift.endAt),
      version: rawShift.version,

      ...((isOutstaffIn || isOutstaffOut) && {
        relatedGroup: isOutstaffIn ? originGroup : actualGroup,
      }),
      ...(rawShift.status && { status: rawShift.status }),
    };

    normalizedShift.canEdit = canManageShift(currentUser, normalizedShift);

    if (normalizedWeekSchedule[dateKey]) {
      normalizedWeekSchedule[dateKey].shifts.push(normalizedShift);
    }
  });

  Object.values(normalizedWeekSchedule).forEach((day) => {
    day.shifts.sort((a, b) => {
      if (a.isMe !== b.isMe) {
        return Number(b.isMe) - Number(a.isMe);
      }
      return a.startAt.localeCompare(b.startAt);
    });
  });

  return normalizedWeekSchedule;
}

export type NormalizedWeekSchedule = Record<string, NormalizedDay>;

export default function ShiftCard({ shift, actions }: ShiftCardProps) {
  const {
    startAt,
    endAt,
    user,
    type,
    timelineBounds,
    isOutstaffIn,
    isOutstaffOut,
    relatedGroup,
  } = shift;

  return (
    <li className={getShiftCardStyles(shift)}>
      <div className="flex flex-wrap relative items-center gap-2 truncate">
        <Avatar
          src={user.avatarUrl}
          name={user.lastName + " " + user.firstName}
          className="size-6 text-xs shrink-0 text-stone-800"
        />
        <p className="text-sm font-medium text-foreground truncate">
          {user.lastName}
        </p>
        <ShiftStatusBadge
          type={type}
          isOutIn={isOutstaffIn}
          isOutOut={isOutstaffOut}
          groupName={relatedGroup?.name}
        />
        {shift.canEdit && actions && <>{actions}</>}
      </div>
      {type === ShiftType.Work && (
        <ShiftRangeBar
          startAt={startAt}
          endAt={endAt}
          bounds={timelineBounds}
        />
      )}
    </li>
  );
}
