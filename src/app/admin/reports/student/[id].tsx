import React, { useMemo } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";


import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle,
  Download,
  Moon,
  Sun,
  User,
  XCircle,
} from "lucide-react-native";


import {
  SafeAreaView,
} from "react-native-safe-area-context";


import {
  Colors,
} from "../../../../constants/Theme";


import {
  useAppContext,
} from "../../../../context/AppContext";


import {
  calculateStudentAttendance,
  calculateStudentCourseAttendance,
} from "../../../../utils/attendanceReport";

import exportService from "../../../../services/exportService";





export default function StudentReport(){


const router = useRouter();


const { id } = useLocalSearchParams();



const {
 students,
 schedule,
 attendanceLogs,
 sysConfig,

}=useAppContext();





const student =
students[String(id)];





const report =

useMemo(()=>{

if(!student)
return null;


return calculateStudentAttendance(

String(id),

schedule,

attendanceLogs

);


},[
id,
student,
schedule,
attendanceLogs
]);







const relevantSchedule = useMemo(() => {
  if (!student) return [];

  const cohortMap = sysConfig?.cohorts || {};
  const buildAliases = (value: any) => {
    const aliases = new Set<string>();
    const raw = String(value ?? "").trim();
    if (!raw) return aliases;

    const normalized = raw.toLowerCase();
    aliases.add(normalized);

    const mappedLabel = cohortMap[raw] || cohortMap[normalized] || cohortMap[String(raw).toLowerCase()];
    if (mappedLabel) {
      aliases.add(String(mappedLabel).trim().toLowerCase());
      aliases.add(String(raw).trim().toLowerCase());
    }

    Object.entries(cohortMap).forEach(([id, label]: [string, any]) => {
      const labelText = String(label || "").trim().toLowerCase();
      if (labelText === normalized || String(id).trim().toLowerCase() === normalized) {
        aliases.add(labelText);
        aliases.add(String(id).trim().toLowerCase());
      }
    });

    return aliases;
  };

  const studentAliases = Array.from(
    new Set<string>([
      student.cohort,
      student.class,
      student.cohortName,
      student.cohort_id,
      student.cohortId,
      student.class_id,
      student.classId,
    ].flatMap((value) => Array.from(buildAliases(value))))
  );

  return (Array.isArray(schedule) ? schedule : []).filter((item: any) => {
    const courseAliases = Array.from(
      new Set<string>([
        item?.cohort,
        item?.cohortName,
        item?.cohort_name,
        item?.class,
        item?.className,
        item?.courseCohort,
        item?.courseCohortName,
      ].flatMap((value) => Array.from(buildAliases(value))))
    );

    return studentAliases.some((alias) => courseAliases.includes(alias));
  });
}, [schedule, student, sysConfig?.cohorts]);

const courseReports =

useMemo(()=>{


return calculateStudentCourseAttendance(

String(id),

relevantSchedule,

attendanceLogs

);


},[
id,
relevantSchedule,
attendanceLogs
]);







const handleExport = async () => {
  if (!student || !report) {
    Alert.alert("Error", "Missing student or report data");
    return;
  }

  if (!courseReports) {
    Alert.alert("Error", "Course reports not available");
    return;
  }

  try {
    await exportService.exportStudentAttendanceWorkbook(
      student,
      report,
      courseReports,
      `${student.name || "student"}_attendance_report.xlsx`,
    );
    Alert.alert("Success", "Report exported successfully");
  } catch (error) {
    console.error("Student export failed", error);
    Alert.alert("Export failed", "Unable to export this student report right now.");
  }
};

if(!student || !report)
return null;







return (

<SafeAreaView
style={styles.container}
>



<View style={styles.header}>


<TouchableOpacity

style={styles.back}

onPress={()=>router.back()}

>


<ArrowLeft

size={22}

color={Colors.primary}

/>


</TouchableOpacity>




<View style={styles.headerText}>

<Text style={styles.title}>
{student.name}
</Text>


<Text style={styles.subtitle}>
Student Attendance Profile
</Text>


</View>

<TouchableOpacity style={styles.exportButton} onPress={handleExport}>
  <Download size={18} color={Colors.primary} />
</TouchableOpacity>


</View>









<ScrollView

contentContainerStyle={styles.scrollContent}

>






<View style={styles.profileCard}>


<View style={styles.avatar}>


<User

size={30}

color={Colors.primary}

/>


</View>




<Text style={styles.studentName}>
{student.name}
</Text>



<Text style={styles.studentMeta}>

ID: {id} • {student.cohort}

</Text>



</View>









<View style={styles.grid}>


<Card

title="Attendance"

value={`${report.percentage}%`}

icon={CheckCircle}

color={Colors.primary}

/>



<Card

title="Upcoming"

value={String(report.upcoming)}

icon={Calendar}

color="#0f766e"

/>



<Card

title="Missed"

value={String(report.missed)}

icon={XCircle}

color="#ef4444"

/>



</View>











<Text style={styles.sectionTitle}>
Period Breakdown
</Text>



<View style={styles.periodRow}>


<PeriodCard

title="Morning"

value={`${report.morning.percentage}%`}

count={`${report.morning.attended}/${report.morning.total}`}

icon={Sun}

/>





<PeriodCard

title="Evening"

value={`${report.evening.percentage}%`}

count={`${report.evening.attended}/${report.evening.total}`}

icon={Moon}

/>



</View>












<Text style={styles.sectionTitle}>
Course Attendance
</Text>





{
courseReports.map((course:any)=>(


<View

key={course.course}

style={styles.courseCard}

>




<View style={styles.courseHeader}>


<View style={styles.courseTitleRow}>


<BookOpen

size={20}

color={Colors.primary}

/>


<Text style={styles.courseName}>
{course.course}
</Text>


</View>


<View style={styles.courseHeaderRight}>
  {course.upcoming > 0 ? (
    <View style={styles.upcomingBadge}>
      <Calendar size={14} color="#0f766e" />
      <Text style={styles.upcomingText}>{course.upcoming} upcoming</Text>
    </View>
  ) : null}
  <Text style={styles.coursePercentage}>
    {course.percentage}%
  </Text>
</View>


</View>







<View style={styles.courseStats}>


<View style={styles.courseStatItem}>

<Text style={styles.smallLabel}>
Attended
</Text>


<Text style={styles.attended}>
{course.attended}
</Text>


</View>


<View style={styles.courseStatItem}>

<Text style={styles.smallLabel}>
Upcoming
</Text>


<Text style={styles.statValue}>
{course.upcoming}
</Text>


</View>


<View style={styles.courseStatItem}>

<Text style={styles.smallLabel}>
Total Sessions
</Text>


<Text style={styles.statValue}>
{course.total}
</Text>


</View>


<View style={styles.courseStatItem}>

<Text style={styles.smallLabel}>
Missed
</Text>


<Text style={styles.absent}>
{course.absent}
</Text>


</View>


</View>



</View>


))


}









<View

style={[

styles.statusCard,

report.percentage < 75

?

styles.statusWarning

:

styles.statusSuccess

]}

>


<Text style={styles.statusLabel}>
Overall Standing
</Text>



<Text style={styles.statusText}>

{

report.percentage >=75

?

"GOOD STANDING"

:

"ATTENTION REQUIRED"

}

</Text>



</View>







</ScrollView>





</SafeAreaView>

);


}











function Card({
title,
value,
icon:Icon,
color="#64748b"

}:any){


return (

<View style={styles.card}>


<Icon

size={20}

color={color}

/>



<Text style={styles.cardValue}>
{value}
</Text>



<Text style={styles.cardLabel}>
{title}
</Text>



</View>


);

}









function PeriodCard({
title,
value,
count,
icon:Icon

}:any){


return (

<View style={styles.period}>


<Icon

size={22}

color={Colors.primary}

/>



<Text style={styles.periodTitle}>
{title}
</Text>



<Text style={styles.periodValue}>
{value}
</Text>



<Text style={styles.periodCount}>
{count} sessions
</Text>



</View>

);


}









const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#fcfcfc"
},


scrollContent:{
padding:20,
paddingBottom:50
},


header:{
flexDirection:"row",
alignItems:"center",
paddingHorizontal:20,
paddingBottom:10,
paddingTop:15,
gap:15
},

headerText:{
flex:1,
},

back:{
width:44,
height:44,
borderRadius:16,
backgroundColor:"#fff",
alignItems:"center",
justifyContent:"center",
borderWidth:1,
borderColor:"#f1f5f9"
},


exportButton:{
width:44,
height:44,
borderRadius:16,
backgroundColor:"#fff",
alignItems:"center",
justifyContent:"center",
borderWidth:1,
borderColor:"#f1f5f9"
},

title:{
fontSize:20,
fontWeight:"800",
color:"#0f172a"
},


subtitle:{
fontSize:12,
fontWeight:"600",
color:"#64748b"
},


profileCard:{
backgroundColor:"#fff",
borderRadius:24,
padding:24,
alignItems:"center",
marginBottom:20
},


avatar:{
width:64,
height:64,
borderRadius:32,
backgroundColor:Colors.blue50,
alignItems:"center",
justifyContent:"center",
marginBottom:12
},


studentName:{
fontSize:18,
fontWeight:"800"
},


studentMeta:{
fontSize:12,
color:"#94a3b8"
},


grid:{
flexDirection:"row",
gap:12,
marginBottom:20
},


card:{
flex:1,
backgroundColor:"#fff",
padding:16,
borderRadius:20,
alignItems:"center"
},


cardValue:{
fontSize:18,
fontWeight:"900"
},


cardLabel:{
fontSize:9,
fontWeight:"800",
color:"#94a3b8"
},


sectionTitle:{
fontSize:16,
fontWeight:"900",
marginBottom:12
},


periodRow:{
flexDirection:"row",
gap:12,
marginBottom:20
},


period:{
flex:1,
backgroundColor:"#fff",
borderRadius:20,
padding:20,
alignItems:"center"
},


periodTitle:{
fontSize:12,
fontWeight:"700"
},


periodValue:{
fontSize:22,
fontWeight:"900",
color:Colors.primary
},


periodCount:{
fontSize:10,
color:"#94a3b8"
},





courseCard:{
backgroundColor:"#fff",
borderRadius:20,
padding:18,
marginBottom:12
},


courseHeader:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center"
},

courseHeaderRight:{
flexDirection:"row",
alignItems:"center",
gap:10,
flexWrap:"wrap"
},

courseTitleRow:{
flexDirection:"row",
alignItems:"center",
gap:8
},


courseName:{
fontSize:15,
fontWeight:"900"
},

completedBadge:{
flexDirection:"row",
alignItems:"center",
gap:6,
backgroundColor:"#dcfce7",
paddingHorizontal:10,
paddingVertical:6,
borderRadius:999
},

completedText:{
fontSize:11,
fontWeight:"700",
color:"#166534"
},

upcomingBadge:{
flexDirection:"row",
alignItems:"center",
gap:6,
backgroundColor:"#ecfeff",
paddingHorizontal:10,
paddingVertical:6,
borderRadius:999
},

upcomingText:{
fontSize:11,
fontWeight:"700",
color:"#0f766e"
},

coursePercentage:{
fontSize:22,
fontWeight:"900",
color:Colors.primary
},


courseStats:{
flexDirection:"row",
justifyContent:"space-between",
marginTop:15,
flexWrap:"wrap",
gap:12
},

courseStatItem:{
minWidth:70,
alignItems:"flex-start"
},

smallLabel:{
fontSize:10,
color:"#94a3b8"
},


attended:{
fontSize:18,
fontWeight:"900",
color:"#16a34a"
},


absent:{
fontSize:18,
fontWeight:"900",
color:"#ef4444"
},


statValue:{
fontSize:18,
fontWeight:"900"
},


statusCard:{
padding:20,
borderRadius:20,
alignItems:"center",
marginTop:10
},


statusSuccess:{
backgroundColor:"#dcfce7"
},


statusWarning:{
backgroundColor:"#fee2e2"
},


statusLabel:{
fontSize:10,
fontWeight:"800"
},


statusText:{
fontSize:16,
fontWeight:"900"
}

});