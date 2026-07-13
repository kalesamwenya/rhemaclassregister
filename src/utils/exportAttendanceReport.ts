import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";


export async function exportCohortAttendanceReportXLSX(
  cohortName:string,
  students:any[]
){

  const excelData = students.map(
    (student,index)=>({

      Rank:
        index + 1,


      "Student ID":
        student.id,


      "Student Name":
        student.name,


      Cohort:
        student.cohort,


      "Sessions Scheduled":
        student.totalSessions,


      "Sessions Attended":
        student.attended,


      "Sessions Absent":
        student.absent,


      "Attendance %":
        `${student.percentage}%`,


      "Morning Sessions":
        student.morning?.total || 0,


      "Morning Attended":
        student.morning?.attended || 0,


      "Morning %":
        `${student.morning?.percentage || 0}%`,


      "Evening Sessions":
        student.evening?.total || 0,


      "Evening Attended":
        student.evening?.attended || 0,


      "Evening %":
        `${student.evening?.percentage || 0}%`


    })
  );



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



  const fileName =
    `${cohortName}_attendance_report.xlsx`;



  const fileUri =
    FileSystem.documentDirectory +
    fileName;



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



  await Sharing.shareAsync(
    fileUri
  );

}