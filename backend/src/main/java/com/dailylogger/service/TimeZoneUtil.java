package com.dailylogger.service;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;

public final class TimeZoneUtil {

    private TimeZoneUtil() {
    }

    public static ZoneId resolveZone(String tz) {
        if (tz == null || tz.isBlank()) {
            return ZoneOffset.UTC;
        }
        try {
            return ZoneId.of(tz.trim());
        } catch (DateTimeException ex) {
            return ZoneOffset.UTC;
        }
    }

    public static OffsetDateTime startOfDay(LocalDate date, ZoneId zone) {
        return date.atStartOfDay(zone).toOffsetDateTime();
    }

    public static OffsetDateTime startOfNextDay(LocalDate date, ZoneId zone) {
        return date.plusDays(1).atStartOfDay(zone).toOffsetDateTime();
    }

    public static LocalDate toLocalDate(OffsetDateTime time, ZoneId zone) {
        return time.atZoneSameInstant(zone).toLocalDate();
    }
}
