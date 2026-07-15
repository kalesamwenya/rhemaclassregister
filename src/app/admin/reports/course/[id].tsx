import { Colors } from "@/constants/Theme";
import { useAppContext } from "@/context/AppContext";
import * as exportService from "@/services/exportService";
import { calculateCourseAttendance, getCourseSessions } from "@/utils/attendanceReport";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ChevronRight, Clock, Download, TrendingUp, Users } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CourseReport() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { schedule, students, attendanceLogs, courseEnrollments, sysConfig } = useAppContext();

  // Search and Pagination State
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const routeCourseId = useMemo(() => {
    const value = Array.isArray(id) ? id[0] : id;
    return String(value ?? "").trim();
  }, [id]);

  const course = useMemo(() => {
    if (!Array.isArray(schedule) || !routeCourseId) return null;

    return (
      schedule.find((item: any) => {
        const candidateIds = [item?.id, item?.course_id, item?.courseId, item?.courseID]
          .map((value) => String(value ?? "").trim())
          .filter(Boolean);
        return candidateIds.includes(routeCourseId);
      }) || null
    );
  }, [routeCourseId, schedule]);

  const courseSessions = useMemo(() => {
    if (!course) return [];
    const directSessions = Array.isArray(course.sessions) ? course.sessions : [];
    if (directSessions.length > 0) return directSessions;
    return getCourseSessions(schedule, String(course.id || routeCourseId));
  }, [course, routeCourseId, schedule]);

  const report = useMemo(() => {
    if (!course) return [];

    const candidateKeys = [
      routeCourseId,
      String(course?.id || ""),
      String(course?.course_id || ""),
      String(course?.courseId || ""),
      String(course?.courseID || ""),
    ].filter(Boolean);

    const enrolledIds = candidateKeys.flatMap((key) => {
      const list = courseEnrollments?.[key];
      return Array.isArray(list) ? list.map((studentId) => String(studentId)) : [];
    });

    const fallbackRoster = [course?.enrollments, course?.roster, course?.studentIds, course?.students]
      .flatMap((value) => {
        if (Array.isArray(value)) return value.map((studentId) => String(studentId));
        if (typeof value === "object" && value) {
          return Object.keys(value as Record<string, unknown>).map((studentId) => String(studentId));
        }
        return [];
      });

    const resolvedEnrolledIds = enrolledIds.length > 0 ? enrolledIds : fallbackRoster;
    const courseCohortId = String(course?.cohort ?? course?.cohort_id ?? course?.cohortId ?? "").trim();
    const courseCohortLabel = String(
      course?.cohortName || course?.cohort_name || sysConfig?.cohorts?.[courseCohortId] || courseCohortId || "",
    ).trim().toLowerCase();

    const studentsById = students as Record<string, any>;
    const courseStudents = Object.entries(studentsById)
      .filter(([studentId]) => {
        const normalizedId = String(studentId);
        if (resolvedEnrolledIds.length > 0 && !resolvedEnrolledIds.includes(normalizedId)) {
          return false;
        }

        const student = studentsById[studentId] || {};
        const studentCohortValues = [student?.cohort, student?.class, student?.cohortName, student?.cohort_name, student?.cohort_id, student?.cohortId, student?.class_id, student?.classId]
          .map((value) => String(value ?? "").trim().toLowerCase())
          .filter(Boolean);

        if (!courseCohortLabel) return true;
        return studentCohortValues.includes(courseCohortLabel) || studentCohortValues.includes(String(courseCohortId).trim().toLowerCase());
      })
      .map(([studentId, student]) => ({ id: studentId, ...student }));

    return calculateCourseAttendance(courseStudents, schedule, attendanceLogs, String(course.id || routeCourseId));
  }, [attendanceLogs, course, courseEnrollments, routeCourseId, schedule, students, sysConfig?.cohorts]);

  // Logic for filtered and paginated data
  const filteredReport = useMemo(() => {
    const query = String(searchQuery || "").trim().toLowerCase();
    return report
      .filter((s) => {
        const studentName = String(s.name || "").toLowerCase();
        const studentId = String(s.id || "").toLowerCase();
        return studentName.includes(query) || studentId.includes(query);
      })
      .sort((a, b) => b.percentage - a.percentage);
  }, [report, searchQuery]);

  const totalPages = Math.ceil(filteredReport.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredReport.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredReport, currentPage]);

  // Reset page when search changes
  React.useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  const average = report.length === 0 ? 0 : (report.reduce((a, b) => a + b.percentage, 0) / report.length).toFixed(1);
  const totalSessions = courseSessions.length;
  const summaryStudentCount = report.length;
  const summaryAverage = report.length === 0 ? "0.0" : ((report.reduce((a, b) => a + b.percentage, 0) / report.length).toFixed(1));

  const handleExport = async () => {
    if (!course) return;
    try {
      await exportService.exportCourseXLSX(course, report, courseSessions, attendanceLogs, `${course.course}_course_report.xlsx`);
    } catch (error) {
      console.error("Course export failed", error);
      Alert.alert("Export failed", "Unable to export this course report right now.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={Colors.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{course?.course || "Course Report"}</Text>
          <Text style={styles.subtitle}>Attendance analytics</Text>
        </View>
        <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
          <Download size={18} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.cards}>
          <SummaryCard title="Students" value={String(summaryStudentCount)} icon={Users} />
          <SummaryCard title="Average" value={`${summaryAverage}%`} icon={TrendingUp} />
          <SummaryCard title="Sessions" value={String(courseSessions.length)} icon={Clock} />
        </View>

        <Text style={styles.section}>Student Performance</Text>

        <TextInput
          style={styles.searchBar}
          placeholder="Search by name or ID..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {paginatedData.map((student) => (
          <TouchableOpacity key={student.id} style={styles.studentCard} onPress={() => router.push(`/admin/reports/student/${student.id}`)}>
            <View>
              <Text style={styles.name}>{student.name}</Text>
              <Text style={styles.meta}>ID: {student.id}</Text>
            </View>
            <View style={styles.rightContent}>
              <View style={styles.scoreBox}>
                <Text style={styles.score}>{student.percentage}%</Text>
              </View>
              <ChevronRight size={16} color="#cbd5e1" />
            </View>
          </TouchableOpacity>
        ))}

        {totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity disabled={currentPage === 1} onPress={() => setCurrentPage(p => p - 1)}>
              <Text style={styles.pageButton}>Previous</Text>
            </TouchableOpacity>
            <Text style={styles.pageInfo}>Page {currentPage} of {totalPages}</Text>
            <TouchableOpacity disabled={currentPage === totalPages} onPress={() => setCurrentPage(p => p + 1)}>
              <Text style={styles.pageButton}>Next</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({ title, value, icon: Icon }: any) {
  return (
    <View style={styles.summaryCard}>
      <Icon size={20} color={Colors.primary} />
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fcfcfc" },
  scrollContent: { paddingBottom: 40 },
  header: { flexDirection: "row", alignItems: "center", padding: 20, gap: 15 },
  back: { width: 44, height: 44, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#f1f5f9" },
  exportButton: { width: 44, height: 44, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#f1f5f9" },
  title: { fontSize: 22, fontWeight: "800", color: "#0f172a" },
  subtitle: { fontSize: 13, color: "#64748b", fontWeight: "600" },
  cards: { flexDirection: "row", paddingHorizontal: 20, gap: 12 },
  summaryCard: { flex: 1, backgroundColor: "#fff", borderRadius: 20, padding: 16, alignItems: "center", borderWidth: 1, borderColor: "#f1f5f9" },
  summaryValue: { fontSize: 20, fontWeight: "900", color: "#0f172a", marginTop: 8 },
  summaryTitle: { fontSize: 10, fontWeight: "800", color: "#94a3b8", marginTop: 2, textTransform: "uppercase" },
  section: { fontSize: 18, fontWeight: "800", paddingHorizontal: 20, marginTop: 30, marginBottom: 10, color: "#0f172a" },
  searchBar: { marginHorizontal: 20, padding: 14, backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#f1f5f9", marginBottom: 10 },
  studentCard: { marginHorizontal: 20, marginBottom: 10, padding: 16, borderRadius: 20, backgroundColor: "#fff", flexDirection: "row", justifyContent: "space-between", alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  name: { fontSize: 15, fontWeight: "700", color: "#1e293b" },
  meta: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  rightContent: { flexDirection: "row", alignItems: "center", gap: 12 },
  scoreBox: { backgroundColor: Colors.blue50, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  score: { fontSize: 15, fontWeight: "900", color: Colors.primary },
  pagination: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 30, marginTop: 20 },
  pageButton: { fontWeight: "700", color: Colors.primary },
  pageInfo: { fontSize: 12, color: "#94a3b8" }
});