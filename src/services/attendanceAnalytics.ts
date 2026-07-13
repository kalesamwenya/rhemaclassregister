// services/attendanceAnalytics.ts

type AttendanceLog = {
  id?: string;
  student_id?: string;
  studentId?: string;
  course?: string;
  course_id?: string;
  schedule_id?: string;
  scheduleId?: string;
  session_type?: string;
  sessionType?: string;
  date?: string;
  time?: string;
  status?: string;
};

type Student = {
  id?: string;
  name: string;
  cohort?: string;
};

type Schedule = {
  id: string;
  course: string;
  cohort: string | number;
  session?: string;
  session_type?: string;
  sessionType?: string;
};


const getField = (
  obj: any,
  ...keys: string[]
) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined) {
      return obj[key];
    }
  }

  return undefined;
};


const normalizeSession = (value: any) => {
  const session = String(value || "")
    .toLowerCase()
    .trim();

  if (
    session.includes("morning") ||
    session.includes("am")
  ) {
    return "Morning";
  }

  if (
    session.includes("evening") ||
    session.includes("pm")
  ) {
    return "Evening";
  }

  return "Unknown";
};


const calculatePercentage = (
  attended:number,
  scheduled:number
) => {

  if (!scheduled) return 0;

  return Number(
    ((attended / scheduled) * 100).toFixed(2)
  );
};



export function buildSessionReport(
  sessionType:string,
  students:any[],
  schedules:Schedule[],
  logs:AttendanceLog[],
  course:string
){

  const sessionSchedules =
    schedules.filter(
      s =>
        s.course === course &&
        normalizeSession(
          s.session ||
          s.session_type ||
          s.sessionType
        ) === sessionType
    );


  const sessionLogs =
    logs.filter(
      l =>
        l.course === course &&
        normalizeSession(
          getField(
            l,
            "session_type",
            "sessionType"
          )
        ) === sessionType
    );


  const sessionsScheduled =
    sessionSchedules.length;


  const studentsReport =
    students.map(student=>{

      const studentId =
        student.id;


      const attended =
        sessionLogs.filter(log=>
          String(
            getField(
              log,
              "student_id",
              "studentId"
            )
          )
          === String(studentId)
        ).length;


      return {

        studentId,

        name:student.name,

        sessionsScheduled,

        sessionsAttended:attended,

        sessionsMissed:
          Math.max(
            sessionsScheduled-attended,
            0
          ),

        attendancePercentage:
          calculatePercentage(
            attended,
            sessionsScheduled
          )
      };

    });


  return {

    sessionType,

    sessionsScheduled,

    totalStudents:
      students.length,

    students:
      studentsReport,


    averageAttendance:

      calculatePercentage(

        studentsReport.reduce(
          (sum,s)=>
            sum+s.sessionsAttended,
          0
        ),

        students.length *
        sessionsScheduled

      )

  };

}





export function getCourseReport(
{
 course,
 students,
 schedules,
 logs
}:{
 course:string;
 students:any[];
 schedules:Schedule[];
 logs:AttendanceLog[];
}){


 return {

   course,


   morning:
     buildSessionReport(
       "Morning",
       students,
       schedules,
       logs,
       course
     ),


   evening:
     buildSessionReport(
       "Evening",
       students,
       schedules,
       logs,
       course
     )

 };

}





export function getStudentReport(
{
 studentId,
 student,
 schedules,
 logs
}:{
 studentId:string;
 student:any;
 schedules:Schedule[];
 logs:AttendanceLog[];
}){


 const studentLogs =
   logs.filter(log =>
      String(
        getField(
          log,
          "student_id",
          "studentId"
        )
      )
      === String(studentId)
   );



 const courses =
   [
     ...new Set(
       schedules.map(
         s=>s.course
       )
     )
   ];



 return {

   studentId,

   name:
     student.name,


   courses:

    courses.map(course=>{

      const courseLogs =
        studentLogs.filter(
          l =>
          l.course===course
        );


      const scheduled =
        schedules.filter(
          s =>
          s.course===course
        ).length;



      const attended =
        courseLogs.length;


      return {

        course,

        sessionsScheduled:
          scheduled,


        sessionsAttended:
          attended,


        sessionsMissed:
          Math.max(
            scheduled-attended,
            0
          ),


        percentage:
          calculatePercentage(
            attended,
            scheduled
          )

      };

    })

 };

}





export function getDashboardStats(
{
students,
schedule,
logs
}:{
students:any;
schedule:Schedule[];
logs:AttendanceLog[];
}){


const totalStudents =
 Object.keys(students).length;


const totalCourses =
 [
  ...new Set(
    schedule.map(
      s=>s.course
    )
 )
].length;


const totalSessions =
 schedule.length;



const attended =
 logs.length;


return {

 totalStudents,

 totalCourses,

 totalSessions,


 averageAttendance:

 calculatePercentage(
   attended,
   totalSessions *
   totalStudents
 )

};


}