// FILE: scheduleService.ts

import api from "./api";

export type SchedulePayload = {
  schedules: any[]; // Course[]  -- each course has a nested `sessions: Session[]`
  enrollments: Record<string, string[]>;
};

export type SessionInput = {
  id?: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  end: string; // HH:MM
  notes?: string;
};

export async function getScheduleData() {
  try {
    const response = await api.get("/schedules/getSchedules.php");

    console.log("Schedules loaded:", JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (err: any) {
    console.error(
      "Get schedules error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

// Bulk sync of the whole course list (each with its nested sessions) plus
// enrollments. Use this for course-level saves (create/rename/re-cohort a
// course). For editing/deleting a single session, prefer addSession /
// updateSession / deleteSession below -- they're lighter and safer.
export async function syncScheduleData(payload: SchedulePayload) {
  try {
    const response = await api.post("/schedules/syncSchedules.php", payload);

    console.log("Sync success:", JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (err: any) {
    console.error(
      "Sync schedules error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

// Deletes an entire course (all of its sessions and its roster go with it).
export async function deleteSchedule(id: string) {
  try {
    const response = await api.post("/schedules/deleteSchedule.php", { id });

    console.log("Delete success:", JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (err: any) {
    console.error(
      "Delete schedule error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

// ---- Session-level CRUD (a course can have many of these) ----

export async function addSession(courseId: string, session: SessionInput) {
  try {
    const response = await api.post("/schedules/addSession.php", {
      courseId,
      ...session,
    });

    console.log("Add session success:", JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (err: any) {
    console.error(
      "Add session error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

export async function updateSession(
  sessionId: string,
  updates: Partial<Omit<SessionInput, "id">>,
) {
  try {
    const response = await api.post("/schedules/updateSession.php", {
      id: sessionId,
      ...updates,
    });

    console.log(
      "Update session success:",
      JSON.stringify(response.data, null, 2),
    );

    return response.data;
  } catch (err: any) {
    console.error(
      "Update session error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

export async function deleteSession(sessionId: string) {
  try {
    const response = await api.post("/schedules/deleteSession.php", {
      id: sessionId,
    });

    console.log(
      "Delete session success:",
      JSON.stringify(response.data, null, 2),
    );

    return response.data;
  } catch (err: any) {
    console.error(
      "Delete session error:",
      err.response?.data || err.response?.status || err.message,
    );

    throw err;
  }
}

// -----------------
// Helper utilities
// -----------------

export function isSessionActive(session: SessionInput, now = new Date()) {
  if (!session || !session.date || !session.start || !session.end) return false;
  const today = now.toISOString().split("T")[0];
  if (session.date !== today) return false;
  const nowTime = now.toTimeString().split(" ")[0].substring(0, 5);
  return nowTime >= session.start && nowTime <= session.end;
}

export function getActiveSessionForCourse(course: any, now = new Date()) {
  if (!course || !Array.isArray(course.sessions)) return null;
  return course.sessions.find((s: any) => isSessionActive(s, now)) || null;
}

export function getActiveCourse(
  schedule: any[],
  cohortId?: string,
  now = new Date(),
) {
  if (!Array.isArray(schedule)) return null;
  return (
    schedule.find((c: any) => {
      if (cohortId != null && String(c.cohort) !== String(cohortId))
        return false;
      return getActiveSessionForCourse(c, now) !== null;
    }) || null
  );
}
