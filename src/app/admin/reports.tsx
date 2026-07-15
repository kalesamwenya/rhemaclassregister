import { useRouter } from "expo-router";
import {
    ArrowUpDown,
    ArrowLeft,
    ChevronRight,
    UserRound
} from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Theme";
import { useAppContext } from "../../context/AppContext";

const ITEMS_PER_PAGE = 15;

export default function ReportsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [cohortFilter, setCohortFilter] = useState("all");
  const [sortKey, setSortKey] = useState<"name" | "id" | "cohort">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const { students, schedule, sysConfig } = useAppContext();

  const studentList = useMemo(() => {
    return Object.entries(students).map(([id, student]: any) => {
      const cohortId = String(student.cohort ?? student.class ?? "1");
      const cohortLabel = sysConfig.cohorts?.[cohortId] || cohortId;
      return {
        id: String(id),
        name: student.name || "Unnamed Student",
        cohort: cohortId,
        cohortLabel,
        ...student,
      };
    });
  }, [students, sysConfig.cohorts]);

  const filteredStudents = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = studentList
      .filter((student) => {
        const matchesSearch =
          !normalizedQuery ||
          student.name.toLowerCase().includes(normalizedQuery) ||
          student.id.toLowerCase().includes(normalizedQuery) ||
          student.cohortLabel.toLowerCase().includes(normalizedQuery);

        const matchesCohort =
          cohortFilter === "all" ||
          String(student.cohort) === String(cohortFilter) ||
          String(student.cohortLabel) === String(cohortFilter) ||
          String(student.cohort) === String(sysConfig.cohorts?.[cohortFilter] || "");

        return matchesSearch && matchesCohort;
      });

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "id") return dir * a.id.localeCompare(b.id);
      if (sortKey === "cohort") return dir * a.cohort.localeCompare(b.cohort);
      return dir * a.name.localeCompare(b.name);
    });

    return sorted;
  }, [cohortFilter, searchQuery, sortDir, sortKey, studentList]);

  const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
  const paginatedStudents = useMemo(() => {
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredStudents.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [currentPage, filteredStudents]);

  const courses = useMemo(() => [...new Set(schedule.map((s: any) => s.course))], [schedule]);
  const cohorts = Object.entries(sysConfig.cohorts || {});
  const cohortOptions = useMemo(
    () => [
      { id: "all", label: "All cohorts" },
      ...cohorts.map(([id, label]) => ({ id, label }))
    ],
    [cohorts],
  );

  // Reset to page 1 when filters/search change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, cohortFilter, sortKey, sortDir]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
                          <ArrowLeft size={22} color="#0f172a" />
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.title}>Reports</Text>
                          <Text style={styles.subtitle}>Student & Course Attendance</Text>
                        </View>
                      </View>


        {/* Search Card */}
        <View style={styles.searchCard}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, ID, or cohort..."
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Text style={{ color: "#94a3b8", fontWeight: "600" }}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Section */}
          <View style={styles.controlSection}>
            <Text style={styles.controlLabel}>Filter by Cohort</Text>
            <View style={styles.chipRow}>
              {cohortOptions.map((option) => {
                const active = cohortFilter === option.id;
                return (
                  <TouchableOpacity
                    key={option.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setCohortFilter(option.id)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Sort Section */}
          <View style={styles.controlSection}>
            <Text style={styles.controlLabel}>Sort By</Text>
            <View style={styles.sortRow}>
              {[
                { key: "name", label: "Name" },
                { key: "id", label: "ID" },
                { key: "cohort", label: "Cohort" },
              ].map((option) => {
                const active = sortKey === option.key;
                return (
                  <TouchableOpacity
                    key={option.key}
                    style={[styles.sortButton, active && styles.sortButtonActive]}
                    onPress={() => setSortKey(option.key as "name" | "id" | "cohort")}
                  >
                    <Text style={[styles.sortButtonText, active && styles.sortButtonTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                style={styles.sortToggle}
                onPress={() => setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))}
              >
                <ArrowUpDown size={16} color={Colors.primary} />
                <Text style={styles.sortToggleText}>{sortDir === "asc" ? "↑" : "↓"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Results Header */}
        <View style={styles.resultsHeader}>
          <Text style={styles.section}>Student Reports</Text>
          <Text style={styles.resultsSummary}>
            {filteredStudents.length === 0 ? "No matches" : `${filteredStudents.length} total`}
          </Text>
        </View>

        {/* Student List */}
        {paginatedStudents.length > 0 ? (
          <>
            {paginatedStudents.map((student: any) => (
              <TouchableOpacity
                key={student.id}
                style={styles.reportCard}
                onPress={() => router.push(`/admin/reports/student/${student.id}`)}
              >
                <View style={styles.studentRow}>
                  <UserRound size={20} color={Colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.course}>{student.name}</Text>
                    <Text style={styles.small}>ID: {student.id} • {student.cohortLabel}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color="#94a3b8" />
              </TouchableOpacity>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <View style={styles.paginationContainer}>
                <TouchableOpacity
                  style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
                  onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <Text style={[styles.paginationText, currentPage === 1 && styles.paginationTextDisabled]}>← Previous</Text>
                </TouchableOpacity>

                <View style={styles.pageIndicator}>
                  <Text style={styles.pageText}>Page {currentPage} of {totalPages}</Text>
                </View>

                <TouchableOpacity
                  style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
                  onPress={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <Text style={[styles.paginationText, currentPage === totalPages && styles.paginationTextDisabled]}>Next →</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No students match the current filters.</Text>
          </View>
        )}


        <View/>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
   header: { flexDirection: "row", alignItems: "center", padding: 20, gap: 15 },
    back: { width: 44, height: 44, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#f1f5f9" },
  title: { fontSize: 28, fontWeight: "900", color: "#0f172a" },
  subtitle: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  searchCard: {
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 12,
    borderRadius: 20,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    borderRadius: 16,
    height: 52,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
  },
  controlSection: { marginTop: 12 },
  controlLabel: { fontSize: 13, fontWeight: "700", color: "#475569", marginBottom: 8 },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  chipActive: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },
  chipText: { fontSize: 12, fontWeight: "600", color: "#64748b" },
  chipTextActive: { color: Colors.primary },
  sortRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sortButtonActive: {
    backgroundColor: Colors.primary + "20",
    borderColor: Colors.primary,
  },
  sortButtonText: { fontSize: 12, fontWeight: "600", color: "#64748b" },
  sortButtonTextActive: { color: Colors.primary, fontWeight: "700" },
  sortToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  sortToggleText: { fontSize: 12, fontWeight: "700", color: Colors.primary },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
  },
  section: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  resultsSummary: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94a3b8",
  },
  reportCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  studentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  course: { fontSize: 15, fontWeight: "600", color: "#0f172a" },
  small: { fontSize: 12, fontWeight: "500", color: "#94a3b8", marginTop: 4 },
  emptyState: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    alignItems: "center",
  },
  emptyText: { fontSize: 14, fontWeight: "500", color: "#64748b" },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
    marginVertical: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  paginationButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  paginationButtonDisabled: {
    backgroundColor: "#e2e8f0",
  },
  paginationText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  paginationTextDisabled: {
    color: "#94a3b8",
  },
  pageIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
  },
  pageText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
  },
 headerTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12, // Slightly wider gap for airiness
    },
});
