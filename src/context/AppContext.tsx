import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { Alert, Platform, Share, useColorScheme } from "react-native";
import { getColors } from "../constants/Theme";
import { getRemoteConfig, saveRemoteConfig } from "../services/configService";
import {
    deleteAttendanceLog,
    getLogs,
    getPaymentAlerts,
    markAlertRead,
    markAllAlertsRead,
    purgeAlerts,
    purgeLogs,
} from "../services/logService";
import {
    addSession as addSessionToApi,
    deleteSchedule as deleteScheduleFromApi,
    deleteSession as deleteSessionFromApi,
    getScheduleData,
    syncScheduleData,
    updateSession as updateSessionOnApi,
} from "../services/scheduleService";
import {
    bulkCreateStudents,
    bulkDeleteStudents,
    createStudent,
    deleteStudent,
    getApiHealth,
    getStudents as getStudentsFromApi,
    updateStudent,
} from "../services/studentService";

interface AppContextType {
  students: Record<string, any>;
  schedule: any[];
  courseEnrollments: Record<string, string[]>;
  attendanceLogs: any[];
  paymentAlerts: any[];
  sysConfig: any;
  colors: any;
  paymentStatus: Record<string, string>;
  apiStatus: "checking" | "online" | "offline";
  isLoading: boolean;
  adminPassword: string;
  saveAllStudents: (data: Record<string, any>) => Promise<void>;
  registerStudent: (student: any) => Promise<void>;
  bulkRegisterStudents: (studentsList: any[]) => Promise<void>;
  removeStudent: (id: string) => Promise<void>;
  bulkRemoveStudents: (ids: string[]) => Promise<void>;
  saveAllSchedule: (
    data: any[],
    enrollmentsOverride?: Record<string, string[]>,
  ) => Promise<void>;
  removeSchedule: (id: string) => Promise<void>;
  saveAllEnrollments: (
    data: Record<string, string[]>,
    scheduleOverride?: any[],
  ) => Promise<void>;
  addCourseSession: (
    courseId: string,
    session: { date: string; start: string; end: string; notes?: string },
  ) => Promise<any>;
  updateCourseSession: (
    courseId: string,
    sessionId: string,
    updates: Partial<{
      date: string;
      start: string;
      end: string;
      notes: string;
    }>,
  ) => Promise<void>;
  removeCourseSession: (courseId: string, sessionId: string) => Promise<void>;
  saveAllLogs: (data: any[]) => Promise<void>;
  removeLog: (id: string | number) => Promise<void>;
  saveAllAlerts: (data: any[]) => Promise<void>;
  markAlertAsRead: (id: number | string) => Promise<void>;
  markAllAlertsAsRead: () => Promise<void>;
  saveAllConfig: (data: any) => Promise<void>;
  updateStudentPaymentStatus: (
    studentId: string,
    status: string,
  ) => Promise<void>;
  persistAdminPassword: (pwd: string) => Promise<void>;
  toggleTheme: () => void;
  loadAlertsFromApi: (isBackground?: boolean) => Promise<void>;
  // Helpers
  getYearGroupFromCohort: (value: any) => "F" | "S" | null;
  getYearLabelFromCohort: (value: any) => string;
  isYearCompatible: (studentCohort: any, courseCohort: any) => boolean;
  getPaymentSummary: (value: string | undefined) => {
    status: string;
    label: string;
  };
  hasFullTermPayment: (studentId: string) => boolean;
  isPaymentCurrent: (studentId: string) => boolean;
  getCurrentTerm: () => string | null;
  downloadBackup: () => Promise<void>;
  alertModalVisible: boolean;
  activeAlert: any | null;
  setAlertModalVisible: (visible: boolean) => void;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  resolvedTheme: "light" | "dark";
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [activeAlert, setActiveAlert] = useState<any>(null);
  const systemColorScheme = useColorScheme();
  const [students, setStudents] = useState<Record<string, any>>({});
  const [schedule, setSchedule] = useState<any[]>([]);
  const [courseEnrollments, setCourseEnrollments] = useState<
    Record<string, string[]>
  >({});
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [paymentAlerts, setPaymentAlerts] = useState<any[]>([]);
  const [adminPassword, setAdminPassword] = useState("admin123");
  const [paymentStatus, setPaymentStatus] = useState<Record<string, string>>(
    {},
  );
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline">(
    "checking",
  );
  const [isLoading, setIsLoading] = useState(true);

  const [sysConfig, setSysConfig] = useState({
    themeMode: "light" as "light" | "dark" | "system",
    primaryColor: "#f6513b",
    textCustoms: {
      "lbl-gate-title": "Rhema Class Attendance",
      "lbl-gate-subtitle":
        "Secure checkpoint management console & kiosk logger",
      "lbl-gate-student-card-title": "Student Check-In Kiosk",
      "lbl-gate-admin-card-title": "System Administrator",
      "lbl-sidebar-brand-title": "Rhema Console",
      "lbl-terminal-title": "Rhema Check-In Terminal",
    },
    cohorts: { "1": "FYM", "2": "FYE", "3": "SYM", "4": "SYE" },
    terms: {
      "1": { start: "", end: "" },
      "2": { start: "", end: "" },
      "3": { start: "", end: "" },
      "4": { start: "", end: "" },
    },
  });

  const resolvedTheme = useMemo(() => {
    if (sysConfig.themeMode === "system") return systemColorScheme || "light";
    return sysConfig.themeMode;
  }, [sysConfig.themeMode, systemColorScheme]);

  const colors = useMemo(() => {
    return getColors(resolvedTheme as any, sysConfig.primaryColor);
  }, [resolvedTheme, sysConfig.primaryColor]);
  // Inside AppProvider
  const [isAdmin, setIsAdmin] = useState(false); // Add this

  useEffect(() => {
    const load = async () => {
      const startTime = Date.now();
      const keys = [
        "rhema_admin_pwd",
        "rhema_students",
        "rhema_schedule",
        "rhema_enrollments",
        "rhema_sys_config",
        "rhema_attendance_records",
        "rhema_payment_status",
        "rhema_payment_alerts",
      ];
      const results = await AsyncStorage.multiGet(keys);

      results.forEach(([key, value]) => {
        if (!value) return;

        if (key === "rhema_admin_pwd") {
          setAdminPassword(value);
          return;
        }

        try {
          const parsed = JSON.parse(value);
          if (key === "rhema_students") setStudents(parsed);
          if (key === "rhema_schedule") setSchedule(parsed);
          if (key === "rhema_enrollments") setCourseEnrollments(parsed);
          if (key === "rhema_sys_config") setSysConfig(parsed);
          if (key === "rhema_attendance_records") setAttendanceLogs(parsed);
          if (key === "rhema_payment_status") setPaymentStatus(parsed);
          if (key === "rhema_payment_alerts") setPaymentAlerts(parsed);
        } catch (e) {
          console.warn(`Unable to hydrate cached value for ${key}`, e);
        }
      });

      try {
        await loadApiStudents();
      } catch (e) {
        console.warn("Initial students refresh failed; using cached data", e);
      }
      try {
        await loadLogsFromApi();
      } catch (e) {
        console.warn("Initial logs refresh failed; using cached data", e);
      }
      try {
        await loadScheduleFromApi();
      } catch (e) {
        console.warn("Initial schedule refresh failed; using cached data", e);
      }
      try {
        await loadConfigFromApi();
      } catch (e) {
        console.warn("Initial config refresh failed; using cached data", e);
      }
      try {
        await loadAlertsFromApi();
      } catch (e) {
        console.warn("Initial alerts refresh failed; using cached data", e);
      }

      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 3500 - elapsedTime);

      setTimeout(() => {
        setIsLoading(false);
      }, remainingTime);
    };
    load();

    const interval = setInterval(() => {
      loadAlertsFromApi(true);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadApiStudents = async () => {
    try {
      console.log("Checking API health...");
      let healthOk = false;
      try {
        const health = await getApiHealth();
        console.log("API health result:", health);
        healthOk = health?.success === true || health?.status === "online";
      } catch (healthErr) {
        console.warn("API health check unavailable, using cached data", healthErr);
      }

      const res = await getStudentsFromApi();
      if (res?.success && Array.isArray(res.data)) {
        const normalized: Record<string, any> = {};
        const pStatus: Record<string, string> = {};
        (res.data || []).forEach((s: any) => {
          normalized[s.id] = s;
          pStatus[s.id] = s.payment_status || "Pending";
        });
        setStudents(normalized);
        setPaymentStatus(pStatus);
        await AsyncStorage.setItem(
          "rhema_students",
          JSON.stringify(normalized),
        );
        await AsyncStorage.setItem(
          "rhema_payment_status",
          JSON.stringify(pStatus),
        );
        setApiStatus("online");
      } else if (healthOk) {
        setApiStatus("online");
      } else {
        setApiStatus("offline");
      }
    } catch (err: any) {
      setApiStatus("offline");
      console.error("API student refresh failed; keeping cached data", err.message);
    }
  };

  const loadLogsFromApi = async () => {
    try {
      const res = await getLogs();
      if (res?.success && Array.isArray(res.data)) {
        const nextLogs = res.data || [];
        setAttendanceLogs(nextLogs);
        await AsyncStorage.setItem(
          "rhema_attendance_records",
          JSON.stringify(nextLogs),
        );
        setApiStatus("online");
      }
    } catch (err: any) {
      console.warn("Logs refresh failed; using cached data", err.message);
    }
  };

  const loadScheduleFromApi = async () => {
    try {
      const res = await getScheduleData();
      if (res?.success && res.data) {
        const nextSchedule = res.data.schedules || [];
        const nextEnrollments = res.data.enrollments || {};
        setSchedule(nextSchedule);
        setCourseEnrollments(nextEnrollments);
        await AsyncStorage.setItem(
          "rhema_schedule",
          JSON.stringify(nextSchedule),
        );
        await AsyncStorage.setItem(
          "rhema_enrollments",
          JSON.stringify(nextEnrollments),
        );
        setApiStatus("online");
      }
    } catch (err: any) {
      console.warn("Schedule refresh failed; using cached data", err.message);
    }
  };

  const loadConfigFromApi = async () => {
    try {
      const res = await getRemoteConfig();
      if (res?.success && res.data) {
        const nextConfig = res.data;
        setSysConfig(nextConfig);
        await AsyncStorage.setItem(
          "rhema_sys_config",
          JSON.stringify(nextConfig),
        );
        setApiStatus("online");
      }
    } catch (err: any) {
      console.warn("Config refresh failed; using cached data", err.message);
    }
  };

  const loadAlertsFromApi = async (isBackground = false) => {
    try {
      const res = await getPaymentAlerts();
      if (res?.success) {
        const newData = res.data || [];

        if (isBackground) {
          setPaymentAlerts((prev) => {
            const prevUnreadIds = new Set(
              prev.filter((a) => !a.is_read).map((a) => String(a.id)),
            );
            const newUnreads = newData.filter(
              (a: any) => !a.is_read && !prevUnreadIds.has(String(a.id)),
            );

            if (newUnreads.length > 0 && Platform.OS !== "web" && isAdmin) {
              setActiveAlert(newUnreads[0]);
              setAlertModalVisible(true);
            }
            return newData;
          });
        } else {
          setPaymentAlerts(newData);
        }
        await AsyncStorage.setItem(
          "rhema_payment_alerts",
          JSON.stringify(newData),
        );
        setApiStatus("online");
      }
    } catch (err: any) {
      console.warn("Alerts refresh failed; using cached data", err.message);
    }
  };

  // Logic Helpers
  const getYearGroupFromCohort = (val: any) => {
    const n = Number(val);
    if (n === 1 || n === 2) return "F";
    if (n === 3 || n === 4) return "S";
    return null;
  };

  const getYearLabelFromCohort = (val: any) => {
    const g = getYearGroupFromCohort(val);
    return g === "F" ? "First Year" : g === "S" ? "Second Year" : "Unknown";
  };

  const isYearCompatible = (sC: any, cC: any) => {
    const sY = getYearGroupFromCohort(sC);
    const cY = getYearGroupFromCohort(cC);
    return sY === null || cY === null || sY === cY;
  };

  const getPaymentSummary = (val: string | undefined) => {
    const n = String(val || "Pending").toLowerCase();
    if (n === "paid") return { status: "all-paid", label: "All 4 terms paid" };
    if (n === "term 1") return { status: "partial", label: "Term 1 paid" };
    if (n === "term 2") return { status: "partial", label: "Term 2 paid" };
    if (n === "term 3") return { status: "partial", label: "Term 3 paid" };
    if (n === "term 4") return { status: "partial", label: "Term 4 paid" };
    if (n === "balance")
      return { status: "partial", label: "Partial terms paid" };
    return { status: "pending", label: "No payment recorded" };
  };

  const hasFullTermPayment = (id: string) =>
    getPaymentSummary(paymentStatus[id]).status === "all-paid";

  const getCurrentTerm = () => {
    const now = new Date();
    const isoDate = now.toISOString().split("T")[0];
    const term = Object.entries(sysConfig.terms || {}).find(
      ([id, dates]: [string, any]) => {
        return (
          dates.start &&
          dates.end &&
          isoDate >= dates.start &&
          isoDate <= dates.end
        );
      },
    );
    return term ? term[0] : null;
  };

  const isPaymentCurrent = (id: string) => {
    const status = String(paymentStatus[id] || "Pending").toLowerCase();
    if (status === "paid") return true;
    const currentTerm = getCurrentTerm();
    if (!currentTerm) return true; // Default to true if no active term window is defined

    // Logic: if current term is 2, they are current if status is 'paid', 'term 2', 'term 3', or 'term 4'
    // But usually it's cumulative. Let's see how they enter it.
    // If they have 'Term 2' in their status, it should mean they've paid for at least Term 2.

    if (status.includes(`term ${currentTerm}`)) return true;

    // Check if they paid for a LATER term (which implies they paid for earlier ones?)
    for (let t = Number(currentTerm) + 1; t <= 4; t++) {
      if (status.includes(`term ${t}`)) return true;
    }

    return false;
  };

  // Persistence
  const saveAllStudents = async (data: Record<string, any>) => {
    setStudents(data);
    await AsyncStorage.setItem("rhema_students", JSON.stringify(data));
  };

  const registerStudent = async (student: any) => {
    const idStr = String(student.id);
    const pStatus = paymentStatus[idStr] || "Pending";
    const nextStudents = {
      ...students,
      [idStr]: { ...student, payment_status: pStatus },
    };
    setStudents(nextStudents);
    await AsyncStorage.setItem("rhema_students", JSON.stringify(nextStudents));

    try {
      const payload = { ...student, payment_status: pStatus };
      // We use addStudent.php which now handles upsert
      await createStudent(payload);
    } catch (err) {
      console.error("Failed to register student on API", err);
    }
  };
  // Ensure this is inside your Functional Component body
  const bulkRegisterStudents = async (studentsList: any[]) => {
    // 1. Prepare local state updates
    const nextStudents = { ...students };
    const nextPaymentStatus = { ...paymentStatus };

    studentsList.forEach((s) => {
      const idStr = String(s.id);
      const pStatus = paymentStatus[idStr] || "Pending";
      nextStudents[idStr] = { ...s, payment_status: pStatus };
      nextPaymentStatus[idStr] = pStatus;
    });

    // 2. Perform React State updates (These MUST be called in a component)
    setStudents(nextStudents);
    setPaymentStatus(nextPaymentStatus);

    // 3. Perform asynchronous side effects
    await AsyncStorage.setItem("rhema_students", JSON.stringify(nextStudents));
    await AsyncStorage.setItem(
      "rhema_payment_status",
      JSON.stringify(nextPaymentStatus),
    );

    // 4. API call (Decoupled from state)
    try {
      const studentsWithPayment = studentsList.map((s) => ({
        student_id: String(s.id),
        name: s.name,
        class: s.cohort,
        payment_status: nextPaymentStatus[String(s.id)] || "Pending",
      })) as any[];

      // Call the external service function
      await bulkCreateStudents(studentsWithPayment);
    } catch (e) {
      console.error("Bulk registration failed on API", e);
    }
  };

  const removeStudent = async (id: string) => {
    const idStr = String(id);
    console.log(`Removing student locally: ${idStr}`);
    const nextStudents = { ...students };
    delete nextStudents[idStr];
    setStudents(nextStudents);

    const nextPaymentStatus = { ...paymentStatus };
    delete nextPaymentStatus[idStr];
    setPaymentStatus(nextPaymentStatus);

    const nextEnrollments = { ...courseEnrollments };
    Object.keys(nextEnrollments).forEach((slotId) => {
      if (Array.isArray(nextEnrollments[slotId])) {
        nextEnrollments[slotId] = nextEnrollments[slotId].filter(
          (sid) => sid !== idStr,
        );
      }
    });
    setCourseEnrollments(nextEnrollments);

    await AsyncStorage.setItem("rhema_students", JSON.stringify(nextStudents));
    await AsyncStorage.setItem(
      "rhema_payment_status",
      JSON.stringify(nextPaymentStatus),
    );
    await AsyncStorage.setItem(
      "rhema_enrollments",
      JSON.stringify(nextEnrollments),
    );

    // Try to delete from API
    try {
      console.log(`[SYNC] Attempting API deletion for student: ${idStr}`);
      const res = await deleteStudent(idStr);
      if (res?.success) {
        console.log(`[SYNC] Successfully deleted student ${idStr} from server`);
      }
    } catch (e: any) {
      console.error(
        `[SYNC] Network/Server error deleting student ${idStr}:`,
        e.message,
      );
    }
  };

  const bulkRemoveStudents = async (ids: string[]) => {
    const nextStudents = { ...students };
    const nextPaymentStatus = { ...paymentStatus };
    const nextEnrollments = { ...courseEnrollments };

    ids.forEach((id) => {
      const idStr = String(id);
      delete nextStudents[idStr];
      delete nextPaymentStatus[idStr];
      Object.keys(nextEnrollments).forEach((slotId) => {
        if (Array.isArray(nextEnrollments[slotId])) {
          nextEnrollments[slotId] = nextEnrollments[slotId].filter(
            (sid) => sid !== idStr,
          );
        }
      });
    });

    setStudents(nextStudents);
    setPaymentStatus(nextPaymentStatus);
    setCourseEnrollments(nextEnrollments);

    await AsyncStorage.setItem("rhema_students", JSON.stringify(nextStudents));
    await AsyncStorage.setItem(
      "rhema_payment_status",
      JSON.stringify(nextPaymentStatus),
    );
    await AsyncStorage.setItem(
      "rhema_enrollments",
      JSON.stringify(nextEnrollments),
    );

    if (apiStatus !== "offline") {
      try {
        await bulkDeleteStudents(ids);
      } catch (e) {
        console.error("Bulk deletion failed on API", e);
      }
    }
  };

  const saveAllSchedule = async (
    data: any[],
    enrollmentsOverride?: Record<string, string[]>,
  ) => {
    setSchedule(data);
    const nextEnrollments = enrollmentsOverride ?? courseEnrollments;
    setCourseEnrollments(nextEnrollments);
    await AsyncStorage.setItem("rhema_schedule", JSON.stringify(data));
    await AsyncStorage.setItem(
      "rhema_enrollments",
      JSON.stringify(nextEnrollments),
    );

    try {
      const res = await syncScheduleData({
        schedules: data,
        enrollments: nextEnrollments,
      });
      if (!res?.success) {
        console.warn(
          "Sync Warning",
          res?.message || "Failed to sync schedule with server",
        );
      }
    } catch (err) {
      console.error("Schedule sync error:", err);
    }
  };

  const removeSchedule = async (id: string) => {
    const nextSchedule = schedule.filter((s) => s.id !== id);
    const nextEnrollments = { ...courseEnrollments };
    delete nextEnrollments[id];

    setSchedule(nextSchedule);
    setCourseEnrollments(nextEnrollments);

    await AsyncStorage.setItem("rhema_schedule", JSON.stringify(nextSchedule));
    await AsyncStorage.setItem(
      "rhema_enrollments",
      JSON.stringify(nextEnrollments),
    );

    try {
      await deleteScheduleFromApi(id);
    } catch (e) {
      console.error("Failed to delete schedule from API", e);
      // Fallback to full sync if specialized delete fails
      try {
        await syncScheduleData({
          schedules: nextSchedule,
          enrollments: nextEnrollments,
        });
      } catch (syncErr) {}
    }
  };

  const saveAllEnrollments = async (
    data: Record<string, string[]>,
    scheduleOverride = schedule,
  ) => {
    setCourseEnrollments(data);
    setSchedule(scheduleOverride);
    await AsyncStorage.setItem("rhema_enrollments", JSON.stringify(data));
    await AsyncStorage.setItem(
      "rhema_schedule",
      JSON.stringify(scheduleOverride),
    );

    try {
      const res = await syncScheduleData({
        schedules: scheduleOverride,
        enrollments: data,
      });
      if (!res?.success) {
        console.warn(
          "Sync Warning",
          res?.message || "Failed to sync enrollments with server",
        );
      }
    } catch (err) {
      console.error("Enrollment sync error:", err);
    }
  };

  // ---- Session-level CRUD: a course holds many independently
  // editable/deletable sessions (individual class meetings). ----

  const addCourseSession = async (
    courseId: string,
    session: { date: string; start: string; end: string; notes?: string },
  ) => {
    let newSession = {
      id: "s_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      ...session,
    };

    try {
      const res = await addSessionToApi(courseId, session);
      if (res?.success && res.data?.id) {
        newSession = { ...newSession, id: res.data.id };
      } else if (!res?.success) {
        console.warn(
          "Sync Warning",
          res?.message || "Failed to add session on server",
        );
      }
    } catch (e) {
      console.error("Failed to add session on API", e);
    }

    const nextSchedule = schedule.map((c) =>
      c.id === courseId
        ? { ...c, sessions: [...(c.sessions || []), newSession] }
        : c,
    );
    setSchedule(nextSchedule);
    await AsyncStorage.setItem("rhema_schedule", JSON.stringify(nextSchedule));

    return newSession;
  };

  const updateCourseSession = async (
    courseId: string,
    sessionId: string,
    updates: Partial<{
      date: string;
      start: string;
      end: string;
      notes: string;
    }>,
  ) => {
    const nextSchedule = schedule.map((c) =>
      c.id === courseId
        ? {
            ...c,
            sessions: (c.sessions || []).map((s: any) =>
              s.id === sessionId ? { ...s, ...updates } : s,
            ),
          }
        : c,
    );
    setSchedule(nextSchedule);
    await AsyncStorage.setItem("rhema_schedule", JSON.stringify(nextSchedule));

    try {
      const res = await updateSessionOnApi(sessionId, updates);
      if (!res?.success) {
        console.warn(
          "Sync Warning",
          res?.message || "Failed to update session on server",
        );
      }
    } catch (e) {
      console.error("Failed to update session on API", e);
    }
  };

  const removeCourseSession = async (courseId: string, sessionId: string) => {
    const nextSchedule = schedule.map((c) =>
      c.id === courseId
        ? {
            ...c,
            sessions: (c.sessions || []).filter((s: any) => s.id !== sessionId),
          }
        : c,
    );
    setSchedule(nextSchedule);
    await AsyncStorage.setItem("rhema_schedule", JSON.stringify(nextSchedule));

    try {
      const res = await deleteSessionFromApi(sessionId);
      if (!res?.success) {
        console.warn(
          "Sync Warning",
          res?.message || "Failed to delete session on server",
        );
      }
    } catch (e) {
      console.error("Failed to delete session on API", e);
    }
  };

  const saveAllLogs = async (data: any[]) => {
    setAttendanceLogs(data);
    await AsyncStorage.setItem(
      "rhema_attendance_records",
      JSON.stringify(data),
    );
    if (data.length === 0) {
      try {
        const res = await purgeLogs();
        if (!res?.success) {
          console.warn("Sync Warning", "Failed to purge logs on server");
        }
      } catch (err) {
        console.error("Purge logs error:", err);
      }
    }
  };

  const removeLog = async (id: string | number) => {
    const nextLogs = attendanceLogs.filter((l) => String(l.id) !== String(id));
    setAttendanceLogs(nextLogs);
    await AsyncStorage.setItem(
      "rhema_attendance_records",
      JSON.stringify(nextLogs),
    );

    try {
      await deleteAttendanceLog(id);
    } catch (e) {
      console.error("Delete log error:", e);
    }
  };

  const saveAllAlerts = async (data: any[]) => {
    setPaymentAlerts(data);
    await AsyncStorage.setItem("rhema_payment_alerts", JSON.stringify(data));
    if (data.length === 0) {
      try {
        await purgeAlerts();
      } catch (err) {
        console.error("Purge alerts error:", err);
      }
    }
  };

  const markAlertAsRead = async (id: number | string) => {
    const next = paymentAlerts.map((a) =>
      String(a.id) === String(id) ? { ...a, is_read: 1 } : a,
    );
    setPaymentAlerts(next);
    await AsyncStorage.setItem("rhema_payment_alerts", JSON.stringify(next));

    try {
      await markAlertRead(id);
    } catch (e) {
      console.error("Failed to mark alert as read on API", e);
    }
  };

  const markAllAlertsAsRead = async () => {
    const next = paymentAlerts.map((a) => ({ ...a, is_read: 1 }));
    setPaymentAlerts(next);
    await AsyncStorage.setItem("rhema_payment_alerts", JSON.stringify(next));

    try {
      await markAllAlertsRead();
    } catch (e) {
      console.error("Failed to mark all alerts as read on API", e);
    }
  };

  const saveAllConfig = async (data: any) => {
    setSysConfig(data);
    await AsyncStorage.setItem("rhema_sys_config", JSON.stringify(data));
    try {
      const res = await saveRemoteConfig(data);
      if (!res?.success) {
        console.warn(
          "Remote Save Warning",
          res?.message || "Failed to sync config with server",
        );
      }
    } catch (err: any) {
      console.error("Save config error:", err);
    }
  };

  const updateStudentPaymentStatus = async (id: string, status: string) => {
    const idStr = String(id);
    const nextStatus = { ...paymentStatus, [idStr]: status };
    setPaymentStatus(nextStatus);
    await AsyncStorage.setItem(
      "rhema_payment_status",
      JSON.stringify(nextStatus),
    );

    // Also update the student object if it exists
    if (students[idStr]) {
      const updatedStudent = { ...students[idStr], payment_status: status };
      const nextStudents = { ...students, [idStr]: updatedStudent };
      setStudents(nextStudents);
      await AsyncStorage.setItem(
        "rhema_students",
        JSON.stringify(nextStudents),
      );

      try {
        await updateStudent(updatedStudent);
      } catch (e) {
        console.error("Failed to update payment status on API", e);
      }
    }
  };

  const persistAdminPassword = async (pwd: string) => {
    setAdminPassword(pwd);
    await AsyncStorage.setItem("rhema_admin_pwd", pwd);
  };

  const toggleTheme = () => {
    const modes: ("light" | "dark" | "system")[] = ["light", "dark", "system"];
    const nextIndex = (modes.indexOf(sysConfig.themeMode) + 1) % modes.length;
    saveAllConfig({ ...sysConfig, themeMode: modes[nextIndex] });
  };

  const downloadBackup = async () => {
    const state = {
      students,
      schedule,
      enrollments: courseEnrollments,
      sysConfig,
      attendanceLogs,
      paymentStatus,
    };
    const json = JSON.stringify(state, null, 2);
    try {
      await Share.share({ message: json, title: "Rhema Backup" });
    } catch (e) {
      Alert.alert("Error", "Could not create backup share");
    }
  };

  return (
    <AppContext.Provider
      value={{
        students,
        schedule,
        courseEnrollments,
        attendanceLogs,
        paymentAlerts,
        sysConfig,
        paymentStatus,
        colors,
        apiStatus,
        isLoading,
        adminPassword,
        saveAllStudents,
        registerStudent,
        bulkRegisterStudents,
        removeStudent,
        bulkRemoveStudents,
        saveAllSchedule,
        removeSchedule,
        saveAllEnrollments,
        addCourseSession,
        updateCourseSession,
        removeCourseSession,
        saveAllLogs,
        removeLog,
        saveAllAlerts,
        markAlertAsRead,
        markAllAlertsAsRead,
        saveAllConfig,
        updateStudentPaymentStatus,
        persistAdminPassword,
        getYearGroupFromCohort,
        getYearLabelFromCohort,
        isYearCompatible,
        getPaymentSummary,
        hasFullTermPayment,
        isPaymentCurrent,
        getCurrentTerm,
        downloadBackup,
        toggleTheme,
        loadAlertsFromApi,
        alertModalVisible,
        activeAlert,
        setAlertModalVisible,
        isAdmin,
        setIsAdmin,
        resolvedTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context)
    throw new Error("useAppContext must be used within AppProvider");
  return context;
};
