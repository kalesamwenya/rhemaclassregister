import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

export async function exportCohortAttendanceReportXLSX(
  cohortName: string,
  students: any[],
) {
  const safeName = String(cohortName || "cohort")
    .replace(/[^a-z0-9]/gi, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .substring(0, 40) || "cohort";

  const excelData = students.map((student, index) => ({
    Rank: index + 1,
    "Student ID": student.id || "",
    "Student Name": student.name || "",
    Cohort: student.cohort || student.class || "",
    "Sessions Scheduled": student.totalSessions ?? student.total ?? 0,
    "Sessions Attended": student.attended ?? 0,
    "Sessions Upcoming": student.upcoming ?? 0,
    "Sessions Missed": student.missed ?? student.absent ?? 0,
    "Attendance %": `${student.percentage ?? 0}%`,
    Completed: student.completed ? "Yes" : "No",
  }));



  const worksheet =
    XLSX.utils.json_to_sheet(
      excelData
    );


  const workbook =
    XLSX.utils.book_new();



  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Attendance Report"
  );



  const fileName = `${safeName}_attendance_report.xlsx`;



  const fileUri = `${FileSystem.documentDirectory}${fileName}`;



  const excelBuffer =
    XLSX.write(
      workbook,
      {
        type:"base64",
        bookType:"xlsx"
      }
    );



  await FileSystem.writeAsStringAsync(
    fileUri,
    excelBuffer,
    {
      encoding:
      FileSystem.EncodingType.Base64
    }
  );



  await Sharing.shareAsync(fileUri, {
    mimeType: "application/vnd.openxmlformats-officedocument/spreadsheetml.sheet",
  });

  return fileUri;
}