import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

type AnyMap = Record<string, any>;

const writeAndShare = async (workbook: XLSX.WorkBook, fileName: string) => {
  const safeFileName = String(fileName || "attendance_report.xlsx").replace(/[\\/]/g, "_");
  const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "base64" });

  const cachePath = `${FileSystem.cacheDirectory}${safeFileName}`;
  const localDirectory = `${FileSystem.documentDirectory}reports/`;
  const localPath = `${localDirectory}${safeFileName}`;

  await FileSystem.makeDirectoryAsync(localDirectory, { intermediates: true });
  await FileSystem.writeAsStringAsync(cachePath, wbout, {
    encoding: FileSystem.EncodingType.Base64,
  });
  await FileSystem.writeAsStringAsync(localPath, wbout, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(localPath, {
      mimeType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }
  return localPath;
};

export async function exportSessionXLSX(
  course: AnyMap,
  session: AnyMap,
  roster: AnyMap[],
  attendanceLogs: AnyMap[],
  fileName?: string,
) {
  const sheetData: any[] = [];
  sheetData.push(["Student ID", "Name", "Profile Cohort", "Present", "Time"]);

  roster.forEach((student) => {
    const attended = attendanceLogs.find(
      (l) =>
        String(l.student_id) === String(student.id) &&
        String(l.schedule_id) === String(session.id),
    );
    sheetData.push([
      student.id,
      student.name,
      student.cohort || "",
      attended ? "1" : "0",
      attended ? attended.time || "" : "",
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Session Attendance");

  const fname =
    fileName ||
    `${course.course.replace(/[^a-z0-9]/gi, "_")}_session_${session.date}_${session.start}.xlsx`;
  return writeAndShare(wb, fname);
}

export async function exportStudentAttendanceWorkbook(
  student: AnyMap,
  report: AnyMap,
  courseReports: AnyMap[],
  fileName?: string,
) {

  const wb = XLSX.utils.book_new();



  /*
    STUDENT SUMMARY
  */

  const summaryRows = [

    [
      "Student ID",
      "Student Name",
      "Cohort",
      "Total Sessions",
      "Attended",
      "Upcoming",
      "Missed",
      "Attendance %"
    ],


    [
      student?.id || "",
      student?.name || "",
      student?.cohort || "",
      report?.totalSessions || 0,
      report?.attended || 0,
      report?.upcoming || 0,
      report?.missed || report?.absent || 0,
      `${report?.percentage || 0}%`
    ]

  ];



  /*
    MORNING / EVENING BREAKDOWN
  */

  const periodRows = [

    [
      "Period",
      "Sessions",
      "Attended",
      "Upcoming",
      "Missed",
      "Attendance %"
    ],


    [
      "Morning",
      report?.morning?.total || 0,
      report?.morning?.attended || 0,
      report?.morning?.upcoming || 0,
      report?.morning?.missed || 0,
      `${report?.morning?.percentage || 0}%`
    ],



    [
      "Evening",
      report?.evening?.total || 0,
      report?.evening?.attended || 0,
      report?.evening?.upcoming || 0,
      report?.evening?.missed || 0,
      `${report?.evening?.percentage || 0}%`
    ]

  ];





  /*
    COURSE REPORT
  */

  const courseRows = [

    [
      "Course",
      "Sessions Scheduled",
      "Attended",
      "Upcoming",
      "Missed",
      "Completed",
      "Attendance %"
    ],


    ...(Array.isArray(courseReports)

      ?

      courseReports.map((course:any)=>[

        course.course ||
        course.name ||
        "Unknown",


        course.total ||
        course.totalSessions ||
        0,


        course.attended || 0,


        course.upcoming || 0,


        course.absent || course.missed || 0,


        course.completed ? "Yes" : "No",


        `${course.percentage || 0}%`

      ])

      :

      []

    )

  ];






  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(summaryRows),
    "Student Summary"
  );



  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(periodRows),
    "Period Breakdown"
  );



  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(courseRows),
    "Course Attendance"
  );





  const safeName =
    `${student?.name || "student"}`
    .replace(/[^a-z0-9]/gi,"_")
    .substring(0,30);



  return writeAndShare(
    wb,
    fileName ||
    `${safeName}_attendance_report.xlsx`
  );

}
export async function exportCourseXLSX(
  course: AnyMap,
  roster: AnyMap[],
  sessions: AnyMap[],
  attendanceLogs: AnyMap[],
  fileName?: string,
) {
  // Summary sheet: student + total sessions + attended + percent
  const summaryHeader = [
    "Student ID",
    "Name",
    "Profile Cohort",
    "Sessions Scheduled",
    "Sessions Attended",
    "Attendance %",
  ];
  const summaryData: any[] = [summaryHeader];

  roster.forEach((student) => {
    const scheduled = sessions.length;
    let attendedCount = 0;
    sessions.forEach((s) => {
      if (
        attendanceLogs.some(
          (l) =>
            String(l.student_id) === String(student.id) &&
            String(l.schedule_id) === String(s.id),
        )
      )
        attendedCount++;
    });
    const pct =
      scheduled === 0 ? 0 : Math.round((attendedCount / scheduled) * 100);
    summaryData.push([
      student.id,
      student.name,
      student.cohort || "",
      scheduled,
      attendedCount,
      pct,
    ]);
  });

  const wb = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  // Detailed per-session matrix
  const sessionHeader = [
    "Student ID",
    "Name",
    "Profile Cohort",
    ...sessions.map((s) => `${s.date} ${s.start}-${s.end}`),
  ];
  const matrixData: any[] = [sessionHeader];
  roster.forEach((student) => {
    const row = [student.id, student.name, student.cohort || ""];
    sessions.forEach((s) => {
      const attended = attendanceLogs.some(
        (l) =>
          String(l.student_id) === String(student.id) &&
          String(l.schedule_id) === String(s.id),
      );
      row.push(attended ? 1 : 0);
    });
    matrixData.push(row);
  });

  const wsMatrix = XLSX.utils.aoa_to_sheet(matrixData);
  XLSX.utils.book_append_sheet(wb, wsMatrix, "By Session");

  const fname =
    fileName ||
    `${course.course.replace(/[^a-z0-9]/gi, "_")}_course_report.xlsx`;
  return writeAndShare(wb, fname);
}

export async function exportAllCoursesWorkbook(
  schedule: AnyMap[],
  courseEnrollments: Record<string, string[]>,
  studentsMap: Record<string, AnyMap>,
  attendanceLogs: AnyMap[],
  fileName = "Master_Attendance_Registry.xlsx",
) {
  const wb = XLSX.utils.book_new();

  for (const course of schedule) {
    const rosterIds = courseEnrollments[course.id] || [];
    const roster = rosterIds.map((id) => ({
      id,
      ...(studentsMap[id] || { name: "Unknown", cohort: "" }),
    }));
    const sessions = course.sessions || [];

    const sessionHeader = [
      "Student ID",
      "Name",
      "Profile Cohort",
      ...sessions.map((s: any) => `${s.date} ${s.start}-${s.end}`),
    ];
    const matrixData: any[] = [sessionHeader];

    roster.forEach((student) => {
      const row = [student.id, student.name, student.cohort || ""];
      sessions.forEach((s: any) => {
        const attended = attendanceLogs.some(
          (l) =>
            String(l.student_id) === String(student.id) &&
            String(l.schedule_id) === String(s.id),
        );
        row.push(attended ? 1 : 0);
      });
      matrixData.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(matrixData);
    const safeName = (course.course || "Course").substring(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, safeName);
  }

  return writeAndShare(wb, fileName);
}

export async function exportCohortAbsenceReportXLSX(
  schedule: AnyMap[],
  studentsMap: Record<string, AnyMap>,
  attendanceLogs: AnyMap[],
  fileName = "Cohort_Absence_Report.xlsx",
) {
  const wb = XLSX.utils.book_new();


  for (const course of schedule) {

    const cohortName = course.cohort_name || course.cohort;


    // students belonging to this course cohort
    const cohortStudents = Object.entries(studentsMap)
      .filter(([_, student]) => {
        return (
          String(student.class) === String(course.cohort) ||
          String(student.class) === String(cohortName)
        );
      })
      .map(([id, student]) => ({
        id,
        ...student,
      }))
      .sort((a,b)=>a.name.localeCompare(b.name));


    if(cohortStudents.length === 0) continue;


    const sessions = course.sessions || [];


    const rows:any[] = [];


    rows.push([
      "Student ID",
      "Student Name",
      "Course",
      "Cohort",
      "Sessions Scheduled",
      "Sessions Attended",
      "Sessions Missed",
      "Attendance %",
      "Missed Dates"
    ]);



    cohortStudents.forEach(student=>{

      let attended = 0;
      let missedDates:string[]=[];


      sessions.forEach((session:any)=>{

        const present = attendanceLogs.some(log=>

          String(log.student_id) === String(student.id) &&

          String(log.schedule_id) === String(session.id)

        );


        if(present){
          attended++;
        }
        else{
          missedDates.push(
            session.date
          );
        }

      });



      const scheduled=sessions.length;

      const missed = scheduled-attended;


      const percentage =
        scheduled === 0
        ? 0
        : Math.round(
          (attended/scheduled)*100
        );



      rows.push([
        student.id,
        student.name,
        course.course,
        cohortName,
        scheduled,
        attended,
        missed,
        `${percentage}%`,
        missedDates.join(", ")
      ]);

    });



    const ws=XLSX.utils.aoa_to_sheet(rows);


    XLSX.utils.book_append_sheet(
      wb,
      ws,
      `${course.course}`.substring(0,31)
    );

  }


  return writeAndShare(
    wb,
    fileName
  );

}

export default {
  exportSessionXLSX,
  exportCourseXLSX,
  exportAllCoursesWorkbook,
  exportCohortAbsenceReportXLSX,
  exportStudentAttendanceWorkbook,
};
