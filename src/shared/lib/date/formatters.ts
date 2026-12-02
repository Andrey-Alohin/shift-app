import { TZDate } from "@date-fns/tz";

const APP_TIMEZONE = "Europe/Kyiv";

const formatterToKiyvDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const formatterToKiyvTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const formatterToKiyvDateShort = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
});

export const formatToKiyvDate = (isoString: Date | string) =>
  formatterToKiyvDate.format(new Date(isoString));

export const formatToKiyvTime = (isoString: Date | string) =>
  formatterToKiyvTime.format(new Date(isoString));

export const formatToKiyvDateShort = (isoString: Date | string) =>
  formatterToKiyvDateShort.format(new Date(isoString));

const createSetTimeZoneDate =
  (timezone: string) => (date: string, time: string) =>
    new TZDate(`${date}T${time}`, timezone);

export const createKiyvTimeZoneDate = createSetTimeZoneDate(APP_TIMEZONE);
