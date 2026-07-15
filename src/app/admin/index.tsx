import { useRouter } from "expo-router";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Signal,
  TrendingUp,
  Users
} from "lucide-react-native";
import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Theme";
import { useAppContext } from "../../context/AppContext";

export default function AdminDashboard() {
  const router = useRouter();
  const { students, schedule, attendanceLogs, sysConfig } = useAppContext();


  // Helper to generate the last 7 days of attendance data
    const chartData = useMemo(() => {
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split("T")[0];
        const count = attendanceLogs.filter((log: any) => log.date === dateString).length;
        data.push({ timestamp: date.getTime(), value: count });
      }
      return data;
    }, [attendanceLogs]);

  const studentList = useMemo(() => {
    return Object.entries(students).map(([id]: any) => {
      return String(id);
    });
  }, [students]);

  const today = new Date().toISOString().split("T")[0];
  const todayLogs = attendanceLogs.filter((log: any) => log.date === today);

  const courses = useMemo(() => [...new Set(schedule.map((s: any) => s.course))], [schedule]);
  const cohorts = Object.entries(sysConfig.cohorts || {});
  const cohortOptions = useMemo(
    () => [{ id: "all", label: "All cohorts" }, ...cohorts],
    [cohorts],
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
       <View style={styles.header}>
               <TouchableOpacity style={styles.back} onPress={() => router.back()}>
                 <ArrowLeft size={22} color={Colors.primary} />
               </TouchableOpacity>
               <View style={{ flex: 1 }}>
               <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Signal size={22} color={Colors.primary} />
                  <View>
                    <Text style={styles.title}>Admin Dashboard</Text>
                 <Text style={styles.subtitle}>Command Center</Text>
                  </View>
               </View>
             </View>
             </View>


        <View style={styles.summaryGrid}>
          <SummaryCard icon={Users} title="Students" value={String(studentList.length)} />
          <SummaryCard icon={BookOpen} title="Courses" value={String(courses.length)} />
          <SummaryCard icon={CalendarCheck} title="Today" value={String(todayLogs.length)} />
          <SummaryCard icon={TrendingUp} title="Reports" value="Ready" />
        </View>




        {/* Course Reports Section */}
        <Text style={[styles.section, { marginTop: 30 }]}>Course Reports</Text>
        {courses.length > 0 ? (
          courses.map((course: any) => {
            const module = schedule.find((s: any) => s.course === course);
            return (
              <TouchableOpacity
                key={course}
                style={styles.reportCard}
                onPress={() => router.push(`/admin/reports/course/${module?.id}`)}
              >
                <View>
                  <Text style={styles.course}>{course}</Text>
                  <Text style={styles.small}>Attendance summary for this course</Text>
                </View>
                <ChevronRight size={20} color="#94a3b8" />
              </TouchableOpacity>
            );
          })
        ) : (
          <Text style={styles.small}>No courses available</Text>
        )}

        {/* Class Reports Section */}
        <Text style={[styles.section, { marginTop: 30 }]}>Class Reports</Text>
        {cohorts.length > 0 ? (
          cohorts.map(([id, label]: any) => (
            <TouchableOpacity
              key={id}
              style={styles.reportCard}
              onPress={() => router.push(`/admin/reports/cohort/${id}`)}
            >
              <View>
                <Text style={styles.course}>{label}</Text>
                <Text style={styles.small}>Class-level attendance report</Text>
              </View>
              <ChevronRight size={20} color="#94a3b8" />
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.small}>No classes available</Text>
        )}

        <Text style={styles.section}>Quick Alerts</Text>
        <TouchableOpacity style={styles.warning} onPress={() => router.push("/admin/notifications")}>
          <AlertTriangle size={22} color={Colors.danger} />
          <View>
            <Text style={styles.course}>Attendance Monitoring</Text>
            <Text style={styles.small}>Review students needing attention</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({ icon: Icon, title, value }: any) {
  return (
    <View style={styles.summaryCard}>
      <Icon size={22} color={Colors.primary} />
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 28, fontWeight: "900", color: "#0f172a" },
  subtitle: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, gap: 10 },
  summaryCard: { width: "47%", backgroundColor: "#f8fafc", borderRadius: 20, padding: 18 },
  value: { fontSize: 26, fontWeight: "900", marginTop: 8 },
  label: { fontSize: 10, fontWeight: "800", color: "#64748b", textTransform: "uppercase" },
  section: { fontSize: 17, fontWeight: "900", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  reportCard: { marginHorizontal: 20, marginBottom: 10, padding: 18, borderRadius: 18, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f1f5f9", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  course: { fontSize: 15, fontWeight: "900", color: "#1e293b" },
  small: { fontSize: 11, color: "#94a3b8", marginTop: 3 },
  warning: { marginHorizontal: 20, padding: 18, borderRadius: 18, backgroundColor: "#fff7ed", flexDirection: "row", alignItems: "center", gap: 12 },
   header: { flexDirection: "row", alignItems: "center", padding: 20, gap: 15 },
  back: { width: 44, height: 44, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#f1f5f9" },
});