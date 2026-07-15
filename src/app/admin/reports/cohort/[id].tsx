import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Download, TrendingUp, Users } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../../../constants/Theme";
import { useAppContext } from "../../../../context/AppContext";
import { calculateCohortAttendance } from "../../../../utils/attendanceReport";
import { exportCohortAttendanceReportXLSX } from "../../../../utils/exportAttendanceReport";

export default function CohortReport() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [attendanceRange, setAttendanceRange] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  const { students, schedule, attendanceLogs, sysConfig } = useAppContext();
  const cohortName = sysConfig.cohorts[String(id)];

  const cohortStudents = useMemo(() => {
    const cohortLabel = String(cohortName || "").trim();
    const cohortId = String(id || "").trim();
    const normalizedCohortValues = [cohortId, cohortLabel].map((value) => String(value || "").trim().toLowerCase());
    const membersById = new Map<string, any>();

    Object.entries(students).forEach(([studentKey, student]: any) => {
      const studentId = String(student.id || studentKey || "").trim();
      if (!studentId) {
        return;
      }

      const studentCohort = String(student.cohort || student.class || "").trim().toLowerCase();
      const directMatch = normalizedCohortValues.includes(studentCohort);
      const attendanceMatch = attendanceLogs.some((log: any) => {
        const logStudentId = String(log.student_id || log.studentId || "").trim();
        if (logStudentId !== studentId) {
          return false;
        }

        const cohortValues = [
          log.profile_cohort,
          log.session_cohort,
          log.profileCohort,
          log.sessionCohort,
        ];

        return cohortValues.some((value: any) => {
          const normalized = String(value || "").trim().toLowerCase();
          return normalizedCohortValues.includes(normalized);
        });
      });

      if (directMatch || attendanceMatch) {
        membersById.set(studentId, {
          id: studentId,
          ...student,
        });
      }
    });

    attendanceLogs.forEach((log: any) => {
      const studentId = String(log.student_id || log.studentId || "").trim();
      if (!studentId || membersById.has(studentId)) {
        return;
      }

      const cohortValues = [
        log.profile_cohort,
        log.session_cohort,
        log.profileCohort,
        log.sessionCohort,
      ];
      const matchesCohort = cohortValues.some((value: any) => {
        const normalized = String(value || "").trim().toLowerCase();
        return normalizedCohortValues.includes(normalized);
      });

      if (matchesCohort) {
        membersById.set(studentId, {
          id: studentId,
          name: log.name || "Unknown",
          cohort: log.profile_cohort || log.session_cohort || cohortLabel || String(id),
          class: log.profile_cohort || log.session_cohort || cohortLabel || String(id),
        });
      }
    });

    return Array.from(membersById.values());
  }, [students, cohortName, id, attendanceLogs]);

  const report = useMemo(() => {
    const result = calculateCohortAttendance(cohortStudents, schedule, attendanceLogs);
    const updatedStudents = cohortStudents.map((student: any) => {
      const attendance = result.students.find((item: any) => String(item.studentId || item.id) === String(student.id)) || {
        totalSessions: 0, attended: 0, absent: 0, percentage: 0, missed: 0, upcoming: 0, completed: false,
      };
      return {
        id: String(student.id),
        name: student.name || "Unknown",
        cohort: student.cohort || student.class || String(id),
        percentage: attendance.percentage || 0,
        attended: attendance.attended || 0,
        totalSessions: attendance.totalSessions || 0,
        missed: attendance.missed || attendance.absent || 0,
        upcoming: attendance.upcoming || 0,
        completed: attendance.completed || false,
      };
    });

    const sorted = [...updatedStudents].sort((a: any, b: any) => b.percentage - a.percentage);
    return { ...result, students: sorted, highest: sorted[0] || null, lowest: sorted[sorted.length - 1] || null };
  }, [cohortStudents, schedule, attendanceLogs]);

  const filteredStudents = useMemo(() => {
    let filtered = report?.students?.slice() || [];
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (normalizedQuery) {
      filtered = filtered.filter((s: any) => s.name.toLowerCase().includes(normalizedQuery) || s.id.toLowerCase().includes(normalizedQuery));
    }
    return filtered;
  }, [report?.students, searchQuery]);

  const averageAttendancePercentage = useMemo(() => {
    if (!report?.students?.length) {
      return 0;
    }

    const average = report.students.reduce((sum: number, student: any) => {
      return sum + Number(student.percentage || 0);
    }, 0) / report.students.length;

    return Number(average.toFixed(1));
  }, [report?.students]);

  const averageMissedPercentage = useMemo(() => {
    if (!report?.students?.length) {
      return 0;
    }

    const average = report.students.reduce((sum: number, student: any) => {
      const totalSessions = Number(student.totalSessions || 0);
      const missed = Number(student.missed || 0);
      if (!totalSessions) {
        return sum;
      }
      return sum + (missed / totalSessions) * 100;
    }, 0) / report.students.length;

    return Number(average.toFixed(1));
  }, [report?.students]);

  const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
  const paginatedStudents = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredStudents.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [currentPage, filteredStudents]);

  React.useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  const handleExport = async () => {
    try { await exportCohortAttendanceReportXLSX(cohortName || "Class", report.students); }
    catch (error) { Alert.alert("Export failed", "Unable to create attendance Excel report."); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}><ArrowLeft size={22} color={Colors.primary} /></TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>{cohortName || "Class"}</Text>
          <Text style={styles.subtitle}>Class Attendance Report</Text>
        </View>
        <TouchableOpacity style={styles.exportButton} onPress={handleExport}><Download size={18} color={Colors.primary} /></TouchableOpacity>
      </View>

      <ScrollView>
        <View style={styles.cards}>
          <Card icon={Users} title="Students" value={String(cohortStudents.length)} />
          <Card icon={TrendingUp} title="Attendance %" value={`${averageAttendancePercentage}%`} />
          <Card icon={TrendingUp} title="Missed %" value={`${averageMissedPercentage}%`} />
        </View>

        <Text style={styles.section}>Student Ranking</Text>

        <TextInput
          style={styles.searchBar}
          placeholder="Search by name or ID..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {paginatedStudents.map((student: any, index: number) => {
          const rank = filteredStudents.findIndex((item: any) => String(item.id) === String(student.id)) + 1;
          return (
            <TouchableOpacity key={student.id} style={styles.student} onPress={() => router.push(`/admin/reports/student/${student.id}`)}>
              <View style={styles.studentInfo}>
                <Text style={styles.rank}>#{rank}</Text>
                <Text style={styles.name}>{student.name}</Text>
                <Text style={styles.studentId}>ID: {student.id}</Text>
              </View>
              <View style={styles.attendanceBox}>
                <Text style={styles.percent}>{student.percentage ?? 0}%</Text>
                <Text style={styles.meta}>{student.attended ?? 0}/{student.totalSessions ?? 0} attended</Text>
                <Text style={styles.meta}>Up {student.upcoming ?? 0} • Miss {student.missed ?? 0}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity disabled={currentPage === 1} onPress={() => setCurrentPage(p => p - 1)}><Text>Previous</Text></TouchableOpacity>
            <Text>Page {currentPage} of {totalPages}</Text>
            <TouchableOpacity disabled={currentPage === totalPages} onPress={() => setCurrentPage(p => p + 1)}><Text>Next</Text></TouchableOpacity>
          </View>
        )}
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Card({ title, value, icon: Icon }: any) {
  return (
    <View style={styles.card}>
      <Icon size={22} color={Colors.primary} />
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 20, flexDirection: "row", alignItems: "center", gap: 15 },
  headerText: { flex: 1 },
  back: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center" },
  exportButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "900", color: "#0f172a" },
  subtitle: { fontSize: 12, fontWeight: "700", color: "#64748b" },
  cards: { flexDirection: "row", padding: 20, gap: 10, flexWrap: "wrap" },
  card: { flexBasis: "22%", minWidth: 110, flexGrow: 1, backgroundColor: "#f8fafc", padding: 20, borderRadius: 20, alignItems: "center" },
  value: { fontSize: 24, fontWeight: "900", marginTop: 8 },
  label: { fontSize: 10, fontWeight: "900", color: "#64748b", textTransform: "uppercase" },
  section: { fontSize: 17, fontWeight: "900", padding: 20, color: "#0f172a" },
  searchBar: { marginHorizontal: 20, padding: 15, backgroundColor: "#f1f5f9", borderRadius: 14, marginBottom: 15 },
  student: { marginHorizontal: 20, marginBottom: 10, padding: 18, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f1f5f9", borderRadius: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  studentInfo: { flex: 1 },
  name: { fontSize: 15, fontWeight: "900" },
  studentId: { fontSize: 12, color: "#64748b" },
  rank: { fontSize: 12, fontWeight: "900", color: Colors.primary },
  attendanceBox: { alignItems: "flex-end" },
  percent: { fontSize: 18, fontWeight: "900", color: Colors.primary },
  meta: { fontSize: 11, color: "#64748b", marginTop: 2 },
  pagination: { flexDirection: "row", justifyContent: "space-around", padding: 20 }
});