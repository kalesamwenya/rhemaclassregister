-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Jul 11, 2026 at 11:13 AM
-- Server version: 11.8.8-MariaDB-log
-- PHP Version: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `u164973018_rhema`
--

-- --------------------------------------------------------

--
-- Table structure for table `academic_terms`
--

CREATE TABLE `academic_terms` (
  `term_id` int(11) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `academic_terms`
--

INSERT INTO `academic_terms` (`term_id`, `start_date`, `end_date`, `updated_at`) VALUES
(1, '2026-01-12', '2026-03-27', '2026-06-28 11:52:06'),
(2, '2024-04-01', '2024-06-30', '2026-06-28 11:28:41'),
(3, '2026-06-22', '2026-07-23', '2026-06-28 11:55:14'),
(4, '2024-10-01', '2024-12-31', '2026-06-28 11:28:41');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_logs`
--

CREATE TABLE `attendance_logs` (
  `id` int(11) NOT NULL,
  `student_id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `course` varchar(255) NOT NULL,
  `schedule_id` varchar(100) DEFAULT NULL,
  `session_cohort` varchar(50) DEFAULT NULL,
  `profile_cohort` varchar(50) DEFAULT NULL,
  `date` varchar(20) NOT NULL,
  `time` varchar(20) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` varchar(64) NOT NULL,
  `course` varchar(255) NOT NULL,
  `cohort` int(11) NOT NULL,
  `cohort_name` varchar(255) DEFAULT '',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `course`, `cohort`, `cohort_name`, `created_at`) VALUES
('c_1783079150077', 'PMS', 3, 'SYM', '2026-07-11 11:05:48'),
('c_1783767942096', 'TAE', 3, 'SYM', '2026-07-11 11:05:48');

-- --------------------------------------------------------

--
-- Table structure for table `course_enrollments`
--

CREATE TABLE `course_enrollments` (
  `course_id` varchar(64) NOT NULL,
  `student_id` varchar(64) NOT NULL,
  `enrolled_at` timestamp NULL DEFAULT current_timestamp(),
  `status` enum('Active','Inactive') DEFAULT 'Active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `course_enrollments`
--

INSERT INTO `course_enrollments` (`course_id`, `student_id`, `enrolled_at`, `status`) VALUES
('c_1783767942096', '2169', '2026-06-29 15:33:23', 'Active'),
('c_1783079150077', '2141', '2026-06-29 15:33:23', 'Active');

-- --------------------------------------------------------

--
-- Table structure for table `course_schedules`
--

CREATE TABLE `course_schedules` (
  `id` varchar(100) NOT NULL,
  `course` varchar(255) NOT NULL,
  `cohort` int(11) NOT NULL,
  `cohort_name` varchar(100) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `days` varchar(50) NOT NULL,
  `total_sessions` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_sessions`
--

CREATE TABLE `course_sessions` (
  `id` varchar(64) NOT NULL,
  `course_id` varchar(64) NOT NULL,
  `cohort_name` varchar(50) NOT NULL,
  `session_date` date NOT NULL,
  `start_time` varchar(5) NOT NULL,
  `end_time` varchar(5) NOT NULL,
  `notes` varchar(255) DEFAULT '',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `course_sessions`
--

INSERT INTO `course_sessions` (`id`, `course_id`, `cohort_name`, `session_date`, `start_time`, `end_time`, `notes`, `created_at`) VALUES
('s_1783079150077_0', 'c_1783079150077', '', '2026-07-03', '09:00', '13:50', '', '2026-07-11 11:05:48'),
('s_1783079150077_1', 'c_1783079150077', '', '2026-07-03', '13:55', '14:45', '', '2026-07-11 11:05:48'),
('s_1783767942096_0', 'c_1783767942096', '', '2026-07-10', '09:00', '15:00', '', '2026-07-11 11:05:48'),
('s_1783767942096_1', 'c_1783767942096', '', '2026-07-11', '09:00', '15:00', '', '2026-07-11 11:05:48'),
('s_1783767942096_2', 'c_1783767942096', '', '2026-07-12', '09:00', '15:00', '', '2026-07-11 11:05:48'),
('s_1783767942096_3', 'c_1783767942096', '', '2026-07-13', '09:00', '15:00', '', '2026-07-11 11:05:48'),
('s_1783767942096_4', 'c_1783767942096', '', '2026-07-14', '09:00', '15:00', '', '2026-07-11 11:05:48'),
('s_1783767942096_5', 'c_1783767942096', '', '2026-07-15', '09:00', '15:00', '', '2026-07-11 11:05:48');

-- --------------------------------------------------------

--
-- Table structure for table `payment_alerts`
--

CREATE TABLE `payment_alerts` (
  `id` int(11) NOT NULL,
  `student_id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `course` varchar(255) NOT NULL,
  `date` varchar(20) NOT NULL,
  `time` varchar(20) NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payment_alerts`
--

INSERT INTO `payment_alerts` (`id`, `student_id`, `name`, `course`, `date`, `time`, `is_read`, `created_at`) VALUES
(1, '2174', 'Bright Mwandila', 'PMS', '2026-07-10', '13:59', 1, '2026-07-10 11:59:56');

-- --------------------------------------------------------

--
-- Table structure for table `rhema_attendance_records`
--

CREATE TABLE `rhema_attendance_records` (
  `id` bigint(20) NOT NULL,
  `student_id` varchar(50) NOT NULL,
  `schedule_id` varchar(64) NOT NULL,
  `course` varchar(255) NOT NULL,
  `session_cohort` varchar(100) NOT NULL,
  `profile_cohort` varchar(100) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `rhema_attendance_records`
--

INSERT INTO `rhema_attendance_records` (`id`, `student_id`, `schedule_id`, `course`, `session_cohort`, `profile_cohort`, `name`, `date`, `time`, `created_at`) VALUES
(2, '2169', 's_1783767942096_1', 'TAE', '3', '3', 'Godfrey Kangwa', '2026-07-11', '12:41:00', '2026-07-11 10:41:44'),
(3, '2169', 's_1783767942096_1', 'TAE', '3', NULL, 'Godfrey Kangwa', '2026-07-11', '13:07:00', '2026-07-11 11:07:44');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `student_id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `class` varchar(50) NOT NULL,
  `payment_status` varchar(50) DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`student_id`, `name`, `class`, `payment_status`, `created_at`) VALUES
('1681', 'Juliette Kazumba', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('1889', 'Emmanuel Serenje', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('1974', 'Mary Syamujaye', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('1984', 'James Tembo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2007', 'Allan Sikamba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2014', 'Christine Chiyesu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2141', 'Paula Ravenor', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2142', 'Innocent Mukosa Mwamba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2143', 'Christabel Kazumba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2144', 'Nathan Chikumbi', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2145', 'Alice Kalala', 'SYM', 'Paid', '2026-06-29 15:33:23'),
('2146', 'Victoria Silutongwe', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2147', 'Rachel Bunda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2148', 'Kanyanta Chileshe', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2149', 'Emmanuel Njobvu Kanegumbo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2150', 'Tawonga Manda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2151', 'Fiona Sikota', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2152', 'Johashphat Chilengi', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2155', 'Mailosi Kamuna', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2156', 'Beauty Lukwesa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2157', 'Nasishemo Nora Mubuyaeta', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2158', 'Martha Munthali', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2160', 'Prudence Mwitwa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2161', 'Kache Banda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2162', 'Chabala Mwelwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2164', 'Thando Kaunda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2165', 'Stella Goma', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2166', 'Mirriam Nalungwe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2167', 'Nicholas Chbwe', '3', 'Pending', '2026-07-08 08:59:07'),
('2168', 'Enos Malunga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2169', 'Godfrey Kangwa', 'SYM', 'Term 3', '2026-06-29 15:33:23'),
('2170', 'Madaliso Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2171', 'Annie Kalumbi Kalesha', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2172', 'Munalula Lukonga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2173', 'Angela Siame', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2174', 'Bright Mwandila', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2175', 'Moonga Kunda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2176', 'Linda Banji Siamuzyulu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2177', 'Chozi Nkhata', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2178', 'John Brown Harawa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2179', 'Ezinara Msiska', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2181', 'Stephen Simwanza', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2182', 'Japhet Mesa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2183', 'Niza Vhlahakis', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2184', 'Suzan Mukendi', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2185', 'Collins Kapoma', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2186', 'Herbert Sikanyika', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2187', 'Chileshe Musonda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2188', 'David Mulenga Chanda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2189', 'Grace Chiyesu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2190', 'Shezippie Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2191', 'Precious Mwila', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2192', 'Chloe Sibajene', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2193', 'Agness Sinkala', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2194', 'Linda Musana', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2195', 'Evelyn Diningu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2196', 'Saziso Nsingo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2198', 'Bwalya Chintu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2199', 'Stewart Chakumanika', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2200', 'Emelia Anababono Allan', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2201', 'Irene Avonsige', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2202', 'Sarah Kanguya', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2203', 'Jemimah Chilekwa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2204', 'Ethel Kapapa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2205', 'Dorothy Kasanda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2206', 'Kamkwamba Phiri', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2207', 'Akapelwa Akapelwa', 'SYM', 'Paid', '2026-06-29 15:33:23'),
('2208', 'Maxwell Sikwela', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2209', 'Keziah Lioko', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2210', 'Caroline Muyambango', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2211', 'Tionge Phiri', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2212', 'Ethel Mulenga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2214', 'Chilekwa Kasakula', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2215', 'Liyambila Chiwota', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2216', 'Sekai Phiri', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2217', 'Darius Kabwe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2218', 'Martha Kampinda Chansa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2219', 'Chisomo Chingaipe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2220', 'Mwajuma Sensenta', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2221', 'Eunice Jere', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2222', 'Elias Mbiliyawo Mwale', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2223', 'Chibwe Katapa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2224', 'Stacy Kaunda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2225', 'Nchimunya Hikachila', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2226', 'Musenga Chipalo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2227', 'Ruth Ndolo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2228', 'Nelia Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2229', 'Shelly Shachule', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2230', 'Madalitso Jere', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2231', 'Cynthia Likunde', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2232', 'Josephat Tembo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2233', 'Jonah Kondowe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2234', 'Martin Matabishi', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2235', 'Margaret Katungu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2236', 'Charity Neema Mwendwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2237', 'Erica Lengwe Mulenga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2239', 'Kingston Chikoka', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2241', 'Mwaba Chanda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2242', 'Gregory Bwalya', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2243', 'Angela Bwalya Gono', 'SYE', 'Paid', '2026-06-29 15:33:23'),
('2244', 'Carol Mweemba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2245', 'Jenala Sichali', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2247', 'Veronica Banda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2248', 'Theodore Shinondo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2251', 'Japhet Ngoma', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2253', 'Killion Lungu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2254', 'Nyambe Situtu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2255', 'Belinda Mwiinga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2256', 'David Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2257', 'Gilbert Chama', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2258', 'Alfred Mwanza', 'SYE', 'Term 3', '2026-06-29 15:33:23'),
('2259', 'Namakau Kalaluka', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2260', 'Timothy Kaluba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2261', 'Sylvia B Chilonga', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2262', 'Aubrey Kabwe', 'SYM', 'Paid', '2026-06-29 15:33:23'),
('2263', 'Annie Sitali Kakungu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2264', 'Lloyd Nyau', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2265', 'Cissy Kimera', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2266', 'Lowenji Nhlane', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2267', 'Martha Mumpuka', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2268', 'Priscilla Changwe', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2269', 'Bernard Chitulangoma', 'SYM', 'Term 3', '2026-06-29 15:33:23'),
('2270', 'Misozi Mapunga', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2271', 'Elijah Maina', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2273', 'Mary Khondowe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2275', 'Richard Katongo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2276', 'Susan Sampa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2277', 'Galina Ndzhobvu Kanegumbo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2278', 'Tarisayi Marebesa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2279', 'Eunice Moyo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2280', 'Emeldah Mbobela', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2281', 'Munsanje Mwanambiya', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2282', 'Genevieve Musokwa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2284', 'Emmanuel Chulu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2285', 'Judith Chirwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2286', 'Zondwayo Ngoma', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2288', 'Mampi Siame', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2289', 'Thelma Mwila', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2290', 'Priscilla Songwe Bwalya', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2291', 'Hellen Mkandawire', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2292', 'Prosper Mumbula', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2293', 'Mulambwa Manengu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2294', 'Navid Kabamba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2295', 'Manesi Sakala', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2296', 'Linda Kaira', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2297', 'Sarah Phiri', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2298', 'Momba Kalyabantu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2299', 'Tamara Lungu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2300', 'George Mwale', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2301', 'Musengu Lupenga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2302', 'Lwimba Kasongo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2303', 'Madaliso Masiye', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2304', 'Mirriam Nyirenda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2305', 'Richard Kubangu Kalaluka', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2306', 'Allen Polito', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2307', 'Grace Nyirenda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2310', 'Tobeli Kabaso', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2311', 'Peter Katembula', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2312', 'Kachana Mwenda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2313', 'Keith Namalongo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2315', 'Alinani Siame', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2316', 'Catrina Sakala', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2317', 'Mwila Lumbwe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2318', 'Sammie Malamba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2319', 'Kembe Mumba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2320', 'Camilla Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2321', 'Dennis Mubanga Kabwe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2322', 'Ella Zulu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2323', 'Thandiwe Mwanza', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2325', 'Nyakaulu Kyulabantu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2326', 'Memory Phiri', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2327', 'Lillian Hamangaba', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2328', 'Anthony Kandongo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2329', 'Faides Mwanza', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2330', 'Moffat Mtonga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2331', 'Baleke Kaluba', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2332', 'Dolika Nkhoma', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2333', 'Jessie Lungu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2334', 'Sue Ndovi', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2335', 'William Mutesa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2336', 'Nkaiko Nyirongo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2337', 'Obed Mulenga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2338', 'Michael Mwamba', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2339', 'Chilombo Sakuwaha', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2340', 'Annette Mudenda', 'SYM', 'Paid', '2026-06-29 15:33:23'),
('2341', 'Natasha Muwowo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2342', 'Chazingwa Daka Sakuwaha', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2343', 'Chitemwiko Pikiti', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2344', 'Kasongo Mwape', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2345', 'Duncan Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2346', 'Anthony Mwale', 'SYM', 'Paid', '2026-06-29 15:33:23'),
('2347', 'Stephanie Kabukwor Adjovu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2348', 'Kako Mvula', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2349', 'Musonda Chilambwe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2350', 'Stephen Phiri Tembo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2351', 'Constance Mwelwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2352', 'Seth Kapulu', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2353', 'Jeremiah Sambo', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2354', 'Threeza Sakala', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2355', 'Sitabile Mazila', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2356', 'Nchimunya Mhango', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2358', 'Chanda Mulenga', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2359', 'Jerry Chileshe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2360', 'Sherry Mwiya', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2361', 'Sam Musariri', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2362', 'Mwayinunewu Kabota', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2364', 'Paela Bwalya', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2365', 'Olusegun Wade', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2366', 'Caroline Nyirenda', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2367', 'Yvonne M\'hango', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2368', 'Catherine Chavula', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2369', 'Likonde Kambole', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2370', 'James Tendai Shambare', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2371', 'Chansa Shambuluma', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2372', 'Ezra Tikwiza Ngulube', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2373', 'Izukanji Nalwenga', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2374', 'Shalom Mulubwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2375', 'Bwalya Kumesa', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2378', 'Memory Hakobwa', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2379', 'Fizwell Nangwala', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2382', 'Seule Zyambo', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2383', 'Mary Salasini', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2384', 'Wendy Chibomba', 'SYM', 'Pending', '2026-06-29 15:33:23'),
('2385', 'Sean Kungeke', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2386', 'Graham Mbewe', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2387', 'Audrey Bwalya', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2388', 'Kelly Chisanga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2389', 'Monde Kalaluka', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2390', 'Chipo Mwiinga', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2391', 'Esnart Banda', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('2393', 'Chisanga Kashoki', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2394', 'Spiwe Zulu Koyi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2395', 'Victor Phiri', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2396', 'Mwangala Muyambango', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2397', 'Levison Chagwira', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2398', 'Antoinette Machiya', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2399', 'Hastings Zulu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2400', 'Hope Miyoba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2401', 'Sylvia Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2402', 'Grayford Musonda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2403', 'Chandiona Lungu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2404', 'Mwiche Kafula', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2405', 'Henrietta Chikampa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2406', 'Derrick Sakala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2407', 'Getrude Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2408', 'Tumbikani Nyirenda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2409', 'Kabungo Kachelo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2410', 'Victoria Zulu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2411', 'Mika Chundu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2412', 'Masai Kaluwa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2413', 'Sylvia Sumbukeni', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2414', 'Niven Kambobe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2415', 'Peggy Mwanza', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2416', 'Aaron Mando', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2417', 'Taonga Namachila', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2418', 'Loyce Munthali', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2419', 'Taonga Musongeli', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2420', 'Faith Muyendekwa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2421', 'Happy Sakala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2422', 'Matembo Lisimba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2423', 'Paul Musanya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2424', 'Nelly Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2426', 'Orient Hanene', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2427', 'Samuel Kapepa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2428', 'Masozi Mvula', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2429', 'Chomba Ng\'onga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2430', 'Kalumba Malama', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2431', 'Samson Phiri', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2432', 'Ishamuel Chinhanga', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2433', 'Cecilia Nalungwe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2434', 'Fredrick Mwila', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2435', 'Harrison Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2436', 'Nyakuyong\'a Ching\'embu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2437', 'Chipako Nsama', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2438', 'Joseph Nyeleti', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2439', 'Meya Mwikisa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2440', 'Mainza Mweemba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2441', 'Beauty Chilombo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2442', 'Kavuba Lundama', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2443', 'Neria Sakala', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2444', 'Tommider Zulu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2445', 'Nomsa Kanengoki', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2446', 'Nyuma Mbewe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2447', 'Mukundanji Siame', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2448', 'Moses MULENGA', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2449', 'Yvonne Muchenje', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2450', 'Tawanda Mwanza', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2451', 'Nelly Njovu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2452', 'Biuma Kapopo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2453', 'Tendai Chilima', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2454', 'Kapepula Mweemba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2455', 'Chanda Katongo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2456', 'Eudora Nambela', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2457', 'Inutu Mate', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2458', 'Mwape Kaite', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2459', 'Cliffton Nyimba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2460', 'Mutepa Mzyece', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2461', 'Tirzah Chakaba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2462', 'Mckelvin Kabaso', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2463', 'Namuye Mudenda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2465', 'Ireen Chinunka', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2466', 'Clement Bwalya', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2467', 'Tito Ndotolo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2468', 'Linda Soko', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2469', 'Andrew Tembo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2470', 'Maimbolwa Matale', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2471', 'Tina Nakalumbi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2472', 'Chenda Sichivula', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2473', 'Musakanya Ngosa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2474', 'Abraham Banda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2475', 'Mildred Mundashi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2476', 'Sylvia Simaanya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2477', 'Eunice Nshenda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2478', 'Happy Zulu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2479', 'Mwansa Hara', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2480', 'Ntemena Yikon\'a', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2481', 'Kawanu Kaponda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2482', 'Chilombo Chinyama', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2483', 'Larisa Vantra', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2484', 'Stanley Kamwendo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2485', 'Dominic Kunda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2486', 'Njavwa Simukwai', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2487', 'Debra Simukwai', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2488', 'Lukonde Kapambwe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2489', 'Joshua Sakala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2491', 'Benson Mwileli', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2493', 'Chanda Chakota', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2494', 'Grace Zulu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2495', 'Setfree Nhapi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2496', 'Melody Ndotolo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2497', 'Musenge Sakala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2498', 'Sitali Mulozi-Sakala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2501', 'Lucy Chabuka', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2502', 'Tozivepi Kasongo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2503', 'Martha Phiri', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2504', 'Emelia Bwalya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2505', 'Wilma Mukosa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2506', 'Daffil Makashini', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2507', 'Hannah Thompson', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2508', 'Tionge Mkandawire', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2509', 'Goodson Kyalusanza', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2510', 'Mary Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2511', 'Annie Kawandami', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2512', 'Joe Kamwendo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2513', 'Sakina Nanavat', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2514', 'Aaron Chisenga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2516', 'Lydia Pandala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2517', 'Mweniyani Nkhwekwe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2518', 'Natali Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2519', 'Paul Tembo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2520', 'Semba Mwewa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2521', 'Daniel Bwalya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2524', 'Elishama Simukonda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2525', 'Shadrick Mubanga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2526', 'Sakile Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2537', 'Paul Simbeye', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2538', 'Inonge Kapembwa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2539', 'Rachael Chama', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2540', 'Lindiwe Sokuni', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2541', 'Chisomo Banda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2542', 'Virginia Machawi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2543', 'Patricia Kalaba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2544', 'Weston Musonda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2545', 'Marifa Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2546', 'Tinashe Mwala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2547', 'Patrick Musole', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2548', 'Chitalu Mwansa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2549', 'Brian Mwanza', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2550', 'Richard Sikazwe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2551', 'Musonda Nachilima', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2552', 'Thomas Tembo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2553', 'Clarence Chilufya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2554', 'Muntanga Chilufya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2555', 'Joseph Chansa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2556', 'Nachili Boka', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2557', 'Florence Banda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2558', 'Chisha Mambwe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2559', 'Agness Sakala', 'FYE', 'Term 3', '2026-06-29 15:33:23'),
('2560', 'Nomsa Shakafuswa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2561', 'Joanna Namwinga', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2562', 'William Mwanza', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2563', 'Chisomo Puta', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2565', 'Luwase Banda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2566', 'Mpundu Bwalya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2568', 'Faisal Altagafey', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2570', 'Mable Musongole', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2571', 'Kelvin Shamizhinga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2572', 'Mwangala Sitali', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2573', 'Ndashi Kapembwa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2574', 'Mwape Machaya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2575', 'John Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2576', 'Patience Mwansa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2577', 'Francis Lungu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2578', 'Daniel Mutale', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2579', 'Fista Nkhoma', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2580', 'Chonde Chola', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2581', 'Elface Mwanza', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2582', 'Thandiwe Zulu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2583', 'Lydia Jere', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2584', 'Gabriella Malindi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2585', 'Kapesa Chanda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2586', 'Bridget Matakala', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2587', 'Vincent Chileshe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2588', 'Tikwa Kapapa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2589', 'Mweete Halwiindi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2590', 'Noah Chidyaka', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2591', 'Abigail Chifita', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2592', 'Elizabeth Chisanga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2593', 'Deodata Bweupe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2594', 'James Nyangu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2595', 'Justina Mbewe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2597', 'Henry Sakala', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2598', 'Joseph Sinkamba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2600', 'Michelle Kashikite', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2601', 'Mundia Dube', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2602', 'Wilson Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2603', 'Chikondi Mwanza', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2604', 'Shamoonga Mukale', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2605', 'John Nyendwa', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2606', 'James Chileshe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2607', 'Mulubwa Chola', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2608', 'Amos Chabooka', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2609', 'Placida Mulangu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2610', 'Betha Salome', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2611', 'Sandra Chilambwe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2612', 'Chimfwembe Mayuya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2613', 'Luyando Mwilu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2614', 'Harrison Kandenga', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2615', 'Blessings Ejimofor', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2616', 'Kambole Namuziya', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2617', 'Stanislans Bwalya', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2618', 'Naomi Sichinga', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2619', 'Jane Manda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2620', 'Mwila Kaluba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2621', 'Annette Sinkala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2622', 'Esther Kazumba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2623', 'Jennipher Mutesi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2624', 'Mwansa Ngulube', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2625', 'Caroline Mbewe', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2626', 'Perpetual Mwanza', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2627', 'Mukanyemba Mutema', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2628', 'Elmas Chulu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2629', 'Dryton Kabwe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2630', 'Raymond Chingala', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2631', 'Gertrude Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2632', 'Nathan Mubanga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2633', 'Aron Chisanga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2634', 'Robert Banda', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2635', 'Sandra Sakala', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2636', 'Mwila Kampata', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2637', 'John Tembo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2638', 'Sydney Ngaba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2639', 'Joseph Kashikite', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2640', 'Thomson Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2641', 'Vivian Namwayi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2642', 'Kilolo Mpundu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2643', 'Oscar Mubanga', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2644', 'Masheke Sichula', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2645', 'Chileshe Kungwa', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2646', 'Moses Mphande', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2647', 'Mildred Mbewe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2648', 'Majorie Mwiinde', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2649', 'Billy Maponga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2650', 'Sepiso Grillo', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2651', 'Jordan Siame', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2652', 'Christine Kabwe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2653', 'Jonathan Mazala', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2654', 'Kaunda Kaunda', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2655', 'Chazya Sinkamba', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2656', 'Moffat Ndhlazi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2657', 'Musonda Chitalu', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2658', 'Mathews Kaubo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2659', 'Jane Lialabi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2660', 'Elina Chandipo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2661', 'Alexander Kazule', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2662', 'Samuel Nasiboye', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2663', 'Drydah Chisenga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2664', 'Emmanuel Kilio', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2665', 'Namilanzi Phiri', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2666', 'Christopher Sibale', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2667', 'Christine Londoni', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2668', 'Rumbidzai Tangayi', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2669', 'Kenny Kafwanka', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2670', 'Elizabeth Chalwe', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2671', 'Nkosinathi Shinondo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2672', 'Brian Mitelo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2673', 'Cedric Fundi', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2674', 'Debora Chuma', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2675', 'Nelly Muswema', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2676', 'Michelle Siamatu', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2677', 'Esnala Tembo', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2678', 'Gordon Mulenga', 'FYE', 'Pending', '2026-06-29 15:33:23'),
('2679', 'Abuty Mutale', 'FYE', 'Paid', '2026-06-29 15:33:23'),
('2680', 'Bizzeck Makwelele', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2681', 'Joseph Mpukan', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('2682', 'Banister Hamangaba', 'FYM', 'Pending', '2026-06-29 15:33:23'),
('737', 'Shirley Jama Zulu', 'SYE', 'Pending', '2026-06-29 15:33:23'),
('803', 'Adiola Nhapi', 'SYM', 'Paid', '2026-06-29 15:33:23');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `academic_terms`
--
ALTER TABLE `academic_terms`
  ADD PRIMARY KEY (`term_id`);

--
-- Indexes for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `course_enrollments`
--
ALTER TABLE `course_enrollments`
  ADD PRIMARY KEY (`course_id`,`student_id`);

--
-- Indexes for table `course_schedules`
--
ALTER TABLE `course_schedules`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `course_sessions`
--
ALTER TABLE `course_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_course_sessions_course` (`course_id`),
  ADD KEY `idx_course_sessions_date` (`session_date`);

--
-- Indexes for table `payment_alerts`
--
ALTER TABLE `payment_alerts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `rhema_attendance_records`
--
ALTER TABLE `rhema_attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_student_id` (`student_id`),
  ADD KEY `idx_schedule_id` (`schedule_id`),
  ADD KEY `idx_course` (`course`),
  ADD KEY `idx_session_cohort` (`session_cohort`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`student_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attendance_logs`
--
ALTER TABLE `attendance_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `payment_alerts`
--
ALTER TABLE `payment_alerts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `rhema_attendance_records`
--
ALTER TABLE `rhema_attendance_records`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `course_enrollments`
--
ALTER TABLE `course_enrollments`
  ADD CONSTRAINT `fk_enrollment_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `course_sessions`
--
ALTER TABLE `course_sessions`
  ADD CONSTRAINT `fk_session_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
