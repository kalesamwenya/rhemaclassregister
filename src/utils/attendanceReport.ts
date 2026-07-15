export type AttendancePeriod = "morning" | "evening";

const getField = (obj: any, ...keys: string[]) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined) return obj[key];
  }

  return undefined;
};

const parseTimeHour = (value: any): number | null => {
  const time = String(value || "").trim();
  const match = time.match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?(\s*[ap]m)?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const ampm = match[4]?.trim().toLowerCase();
  if (ampm === "pm" && hour < 12) hour += 12;
  if (ampm === "am" && hour === 12) hour = 0;
  return hour;
};

const getPeriod = (item: any): AttendancePeriod => {
  const value = String(
    getField(item, "period", "session", "time", "attendance_period") || "",
  ).toLowerCase();

  if (value.includes("evening") || value.includes("pm") || value.includes("afternoon")) {
    return "evening";
  }

  if (value.includes("morning") || value.includes("am")) {
    return "morning";
  }

  const start = getField(item, "start", "start_time", "session_start");
  const hour = parseTimeHour(start);
  if (hour !== null) {
    return hour >= 12 ? "evening" : "morning";
  }

  return "morning";
};

const getDateOnlyKey = (value: any): string | null => {
  if (value === null || value === undefined) return null;

  const raw = String(value).trim();
  if (!raw) return null;

  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;

  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

const getTodayDateKey = (now = new Date()) => {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getTimeMinutes = (value: any): number | null => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const match = raw.match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?(\s*[ap]m)?$/i);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2] || "0");
  const ampm = match[4]?.trim().toLowerCase();

  if (ampm === "pm" && hour < 12) hour += 12;
  if (ampm === "am" && hour === 12) hour = 0;

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return hour * 60 + minute;
};

const getSessionStatus = (session: any, now = new Date()) => {
  const sessionDate = getDateOnlyKey(getField(session, "date", "session_date", "sessionDate", "schedule_date"));
  if (!sessionDate) return "upcoming";

  const today = getTodayDateKey(now);
  if (sessionDate > today) return "upcoming";
  if (sessionDate < today) return "past";

  const sessionStart = getField(session, "start", "start_time", "session_start", "time", "session_time");
  const sessionMinutes = getTimeMinutes(sessionStart);
  if (sessionMinutes === null) return "past";

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return sessionMinutes > nowMinutes ? "upcoming" : "past";
};

const isCourseWithSessions = (item: any): boolean => {
  return item && Array.isArray(item.sessions);
};

const isSessionObject = (item: any): boolean => {
  if (!item || typeof item !== "object") return false;
  if (Array.isArray(item.sessions)) return false;
  return (
    item.id !== undefined &&
    (item.session_date !== undefined || item.date !== undefined || item.start !== undefined || item.end !== undefined || item.course_id !== undefined || item.courseId !== undefined || item.course !== undefined)
  );
};

const flattenSchedule = (schedule: any[]): any[] => {
  if (!Array.isArray(schedule)) return [];

  return schedule.flatMap((item) => {
    if (!item) return [];

    if (isCourseWithSessions(item)) {
      return item.sessions.map((session: any) => ({
        ...session,
        courseId: session.courseId || session.course_id || item.id,
        course: session.course || item.course,
      }));
    }

    if (isSessionObject(item)) {
      return [item];
    }

    return [];
  });
};

export function getCourseSessions(schedule: any[], courseId: string) {
  const sessions = flattenSchedule(schedule);
  return sessions.filter((session) => {
    return (
      String(getField(session, "courseId", "course_id", "course")).trim() === String(courseId).trim()
    );
  });
}

export function calculateStudentAttendance(
  studentId: string,
  schedule: any[],
  attendanceLogs: any[],
  courseId?: string,
) {
  const sessions = courseId ? getCourseSessions(schedule, courseId) : flattenSchedule(schedule);

  let totalSessions = 0;
  let attended = 0;
  let missed = 0;
  let upcoming = 0;
  let morningTotal = 0;
  let morningPresent = 0;
  let morningMissed = 0;
  let eveningTotal = 0;
  let eveningPresent = 0;
  let eveningMissed = 0;

  sessions.forEach((session) => {
    const period = getPeriod(session);
    const status = getSessionStatus(session);
    totalSessions += 1;

    if (status === "upcoming") {
      upcoming += 1;
      return;
    }

    if (period === "morning") {
      morningTotal += 1;
    } else {
      eveningTotal += 1;
    }

    const hasAttendanceLog = attendanceLogs.some((log) => {
      const logStudentId = String(getField(log, "student_id", "studentId")).trim();
      const logScheduleId = String(getField(log, "schedule_id", "scheduleId", "session_id", "sessionId")).trim();
      return logStudentId === String(studentId).trim() && logScheduleId === String(session.id).trim();
    });

    if (hasAttendanceLog) {
      attended += 1;
      if (period === "morning") {
        morningPresent += 1;
      } else {
        eveningPresent += 1;
      }
    } else if (status === "past") {
      missed += 1;
      if (period === "morning") {
        morningMissed += 1;
      } else {
        eveningMissed += 1;
      }
    }
  });

  const completedSessions = attended + missed;
  const percentage = completedSessions === 0 ? 0 : Number(((attended / completedSessions) * 100).toFixed(1));
  const morningCompleted = morningPresent + morningMissed;
  const morningPercentage = morningCompleted === 0 ? 0 : Number(((morningPresent / morningCompleted) * 100).toFixed(1));
  const eveningCompleted = eveningPresent + eveningMissed;
  const eveningPercentage = eveningCompleted === 0 ? 0 : Number(((eveningPresent / eveningCompleted) * 100).toFixed(1));

  return {
    totalSessions,
    attended,
    absent: missed,
    missed,
    upcoming,
    completed: upcoming === 0,
    percentage,
    morning: {
      total: morningTotal,
      attended: morningPresent,
      missed: morningMissed,
      percentage: morningPercentage,
    },
    evening: {
      total: eveningTotal,
      attended: eveningPresent,
      missed: eveningMissed,
      percentage: eveningPercentage,
    },
  };
}

export function calculateCourseAttendance(
  students: any[],
  schedule: any[],
  attendanceLogs: any[],
  courseId: string,
) {
  return students.map((student) => {
    const report = calculateStudentAttendance(String(student.id), schedule, attendanceLogs, courseId);
    return {
      ...student,
      ...report,
    };
  });
}

export function calculateCohortAttendance(
  cohortStudents: any[],
  schedule: any[],
  attendanceLogs: any[],
) {
  const reports = cohortStudents.map((student) => ({
    ...calculateStudentAttendance(String(student.id), schedule, attendanceLogs),
    studentId: String(student.id),
    id: String(student.id),
  }));

  const average = reports.length === 0
    ? 0
    : Number(
      (
        reports.reduce((a, b) => a + b.percentage, 0) /
        reports.length
      ).toFixed(1),
    );

  const sortedReports = [...reports].sort((a, b) => b.percentage - a.percentage);

  return {
    students: reports,
    averageAttendance: average,
    highest: sortedReports[0] || null,
    lowest: sortedReports[sortedReports.length - 1] || null,
  };
}

export function calculateStudentCourseAttendance(
  studentId: string,
  schedule: any[],
  attendanceLogs: any[],
) {
  const sessions = flattenSchedule(schedule);
  const courses = Array.from(new Set(sessions.map((item) => String(getField(item, "course", "courseName", "course_id", "courseId") || "")).filter(Boolean)));

  return courses.map((course) => {
    const courseSessions = sessions.filter((session) => String(getField(session, "course", "courseName", "courseId", "course_id")).trim() === String(course).trim());

    let attended = 0;
    let missed = 0;
    let upcoming = 0;
    let morningTotal = 0;
    let morningPresent = 0;
    let morningMissed = 0;
    let eveningTotal = 0;
    let eveningPresent = 0;
    let eveningMissed = 0;

    courseSessions.forEach((session) => {
      const period = getPeriod(session);
      const status = getSessionStatus(session);

      if (status === "upcoming") {
        upcoming += 1;
        return;
      }

      if (period === "morning") {
        morningTotal += 1;
      } else {
        eveningTotal += 1;
      }

      const logExists = attendanceLogs.some((log) => {
        const logStudentId = String(getField(log, "student_id", "studentId")).trim();
        const logScheduleId = String(getField(log, "schedule_id", "scheduleId", "session_id", "sessionId")).trim();
        return logStudentId === String(studentId).trim() && logScheduleId === String(session.id).trim();
      });

      if (logExists) {
        attended += 1;
        if (period === "morning") {
          morningPresent += 1;
        } else {
          eveningPresent += 1;
        }
      } else {
        missed += 1;
        if (period === "morning") {
          morningMissed += 1;
        } else {
          eveningMissed += 1;
        }
      }
    });

    const total = courseSessions.length;
    const completedSessions = attended + missed;
    const percentage = completedSessions === 0 ? 0 : Number(((attended / completedSessions) * 100).toFixed(1));
    const morningPercent = morningPresent + morningMissed === 0 ? 0 : Number(((morningPresent / (morningPresent + morningMissed)) * 100).toFixed(1));
    const eveningPercent = eveningPresent + eveningMissed === 0 ? 0 : Number(((eveningPresent / (eveningPresent + eveningMissed)) * 100).toFixed(1));

    return {
      course,
      total,
      attended,
      absent: missed,
      missed,
      upcoming,
      completed: upcoming === 0,
      percentage,
      morning: {
        total: morningTotal,
        attended: morningPresent,
        missed: morningMissed,
        percentage: morningPercent,
      },
      evening: {
        total: eveningTotal,
        attended: eveningPresent,
        missed: eveningMissed,
        percentage: eveningPercent,
      },
    };
  });
}
