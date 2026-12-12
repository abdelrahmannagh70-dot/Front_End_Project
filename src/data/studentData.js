export const studentData = {
  '2026001': {
    sis: {
      gpa: 3.4,
      creditsDone: 60,
      creditsTotal: 132,
      semesters: [
        { term: 'Fall 24', gpa: 3.1 },
        { term: 'Spring 25', gpa: 3.3 },
        { term: 'Fall 25', gpa: 3.5 },
        { term: 'Spring 26', gpa: 3.7 },
      ],
      transcript: [
        { code: 'CS101', name: 'Introduction to Programming', term: 'Fall 24', credits: 3, grade: 'A-' },
        { code: 'MATH101', name: 'Calculus I', term: 'Fall 24', credits: 3, grade: 'B' },
        { code: 'PHY101', name: 'Physics I', term: 'Fall 24', credits: 3, grade: 'B-' },
        { code: 'ENG101', name: 'Academic Writing', term: 'Fall 24', credits: 3, grade: 'B+' },
        { code: 'CS102', name: 'Discrete Mathematics', term: 'Fall 24', credits: 3, grade: 'B' },

        { code: 'CS201', name: 'Data Structures', term: 'Spring 25', credits: 3, grade: 'B+' },
        { code: 'MATH201', name: 'Linear Algebra', term: 'Spring 25', credits: 3, grade: 'A-' },
        { code: 'CS202', name: 'Object-Oriented Programming', term: 'Spring 25', credits: 3, grade: 'B' },
        { code: 'STAT201', name: 'Probability and Statistics', term: 'Spring 25', credits: 3, grade: 'B+' },
        { code: 'CS203', name: 'Computer Organization', term: 'Spring 25', credits: 3, grade: 'B+' },

        { code: 'CS301', name: 'Algorithms', term: 'Fall 25', credits: 3, grade: 'A-' },
        { code: 'CS302', name: 'Computer Networks', term: 'Fall 25', credits: 3, grade: 'B+' },
        { code: 'CS303', name: 'Web Development', term: 'Fall 25', credits: 3, grade: 'A-' },
        { code: 'MATH301', name: 'Numerical Methods', term: 'Fall 25', credits: 3, grade: 'B+' },
        { code: 'ENG201', name: 'Technical Writing', term: 'Fall 25', credits: 3, grade: 'B+' },

        { code: 'CS311', name: 'Operating Systems', term: 'Spring 26', credits: 3, grade: 'A-' },
        { code: 'CS312', name: 'Software Design', term: 'Spring 26', credits: 3, grade: 'A' },
        { code: 'CS313', name: 'Mobile App Development', term: 'Spring 26', credits: 3, grade: 'A-' },
        { code: 'CS314', name: 'Theory of Computation', term: 'Spring 26', credits: 3, grade: 'B+' },
        { code: 'HUM201', name: 'Ethics in Computing', term: 'Spring 26', credits: 3, grade: 'A-' },
      ],
      availableCourses: [
  { code: 'CS401', name: 'Machine Learning', credits: 3, instructor: 'Dr. Mona Fathy', days: 'Sun / Tue', time: '10:00', seats: 12, prerequisites: ['MATH201', 'CS301'] },
  { code: 'CS402', name: 'Cloud Computing', credits: 3, instructor: 'Dr. Karim Adel', days: 'Mon / Wed', time: '12:00', seats: 8, prerequisites: ['CS302'] },
  { code: 'CS403', name: 'Computer Security', credits: 3, instructor: 'Dr. Hany Samir', days: 'Sun / Tue', time: '12:00', seats: 0, prerequisites: ['CS302'] },
  { code: 'CS404', name: 'Software Testing', credits: 3, instructor: 'Dr. Laila Nabil', days: 'Mon / Wed', time: '09:00', seats: 15, prerequisites: ['CS312'] },
  { code: 'CS405', name: 'Capstone Project I', credits: 4, instructor: 'Dr. Omar Rashed', days: 'Thu', time: '10:00', seats: 20, prerequisites: ['CS312', 'CS303'] },
  { code: 'CS406', name: 'Data Mining', credits: 3, instructor: 'Dr. Dina Mostafa', days: 'Sun / Tue', time: '14:00', seats: 5, prerequisites: ['CS401', 'STAT201'] },
  { code: 'BUS401', name: 'Entrepreneurship', credits: 3, instructor: 'Dr. Tarek Younis', days: 'Sun / Tue', time: '10:00', seats: 25, prerequisites: [] },
],
    },
        lms: {
      courses: [
        {
          id: 'database-systems',
          code: 'CS321',
          name: 'Database Systems',
          instructor: 'Dr. Mona Fathy',
          schedule: 'Sun / Tue · 10:00',
          progress: 72,
          assignments: [
            { id: 'db-1', title: 'ER Diagram Design', due: '2026-12-14', points: 20, status: 'pending' },
            { id: 'db-2', title: 'SQL Queries Lab', due: '2026-12-02', points: 15, status: 'graded', score: 14 },
            { id: 'db-3', title: 'Normalization Exercise', due: '2026-12-08', points: 10, status: 'submitted' },
          ],
          materials: [
            { id: 'db-m1', title: 'Week 8: Normalization', type: 'Slides' },
            { id: 'db-m2', title: 'SQL Joins Explained', type: 'Video' },
            { id: 'db-m3', title: 'Lab Manual', type: 'PDF' },
          ],
        },
        {
          id: 'software-engineering',
          code: 'CS322',
          name: 'Software Engineering',
          instructor: 'Dr. Karim Adel',
          schedule: 'Mon / Wed · 12:00',
          progress: 65,
          assignments: [
            { id: 'se-1', title: 'Requirements Document', due: '2026-12-16', points: 25, status: 'pending' },
            { id: 'se-2', title: 'Quiz 2', due: '2026-12-04', points: 10, status: 'graded', score: 8 },
            { id: 'se-3', title: 'UML Modeling', due: '2026-11-25', points: 20, status: 'graded', score: 18 },
          ],
          materials: [
            { id: 'se-m1', title: 'Agile and Scrum', type: 'Slides' },
            { id: 'se-m2', title: 'Writing User Stories', type: 'PDF' },
          ],
        },
        {
          id: 'artificial-intelligence',
          code: 'CS323',
          name: 'Artificial Intelligence',
          instructor: 'Dr. Hany Samir',
          schedule: 'Sun / Tue · 12:00',
          progress: 58,
          assignments: [
            { id: 'ai-1', title: 'Search Algorithms Report', due: '2026-12-20', points: 30, status: 'pending' },
            { id: 'ai-2', title: 'Python Warm-up', due: '2026-11-18', points: 10, status: 'graded', score: 10 },
          ],
          materials: [
            { id: 'ai-m1', title: 'A* Search Walkthrough', type: 'Video' },
            { id: 'ai-m2', title: 'Uninformed vs Informed Search', type: 'Slides' },
            { id: 'ai-m3', title: 'Assignment Guidelines', type: 'PDF' },
          ],
        },
        {
          id: 'human-computer-interaction',
          code: 'CS324',
          name: 'Human-Computer Interaction',
          instructor: 'Dr. Laila Nabil',
          schedule: 'Mon / Wed · 09:00',
          progress: 80,
          assignments: [
            { id: 'hci-1', title: 'Usability Study Plan', due: '2026-12-09', points: 15, status: 'submitted' },
            { id: 'hci-2', title: 'Wireframes', due: '2026-11-27', points: 10, status: 'graded', score: 9 },
          ],
          materials: [
            { id: 'hci-m1', title: 'Nielsen Heuristics', type: 'Slides' },
            { id: 'hci-m2', title: 'Prototyping Basics', type: 'Video' },
          ],
        },
        {
          id: 'applied-statistics',
          code: 'STAT301',
          name: 'Applied Statistics',
          instructor: 'Dr. Omar Rashed',
          schedule: 'Thu · 10:00',
          progress: 49,
          assignments: [
            { id: 'stat-1', title: 'Problem Set 3', due: '2026-12-07', points: 10, status: 'submitted' },
            { id: 'stat-2', title: 'Midterm Project', due: '2026-11-20', points: 20, status: 'graded', score: 16 },
          ],
          materials: [
            { id: 'stat-m1', title: 'Hypothesis Testing', type: 'PDF' },
            { id: 'stat-m2', title: 'Regression Lecture', type: 'Video' },
          ],
        },
      ],
    },
        admissions: {
      status: 'Enrolled',
      note: 'All documents verified',
      applications: [
        {
          id: 'APP-2024-0317',
          program: 'B.Sc. Computer Science',
          type: 'Undergraduate',
          intake: 'Fall 2024',
          stageDates: ['2024-06-12', '2024-06-20', '2024-07-05', '2024-07-15', '2024-09-01'],
        },
      ],
      documents: [
        { id: 'doc-1', name: 'National ID', status: 'verified' },
        { id: 'doc-2', name: 'High school certificate', status: 'verified' },
        { id: 'doc-3', name: 'Birth certificate', status: 'verified' },
        { id: 'doc-4', name: 'Personal photo', status: 'verified' },
        { id: 'doc-5', name: 'Medical fitness certificate', status: 'verified' },
      ],
    },
    activity: [
      { id: 1, platform: 'lms', title: 'New assignment posted in Database Systems', time: '2 hours ago' },
      { id: 2, platform: 'sis', title: 'Grade published: Operating Systems (A-)', time: 'Yesterday' },
      { id: 3, platform: 'admissions', title: 'Enrollment documents verified', time: '2 days ago' },
      { id: 4, platform: 'sis', title: 'Registration confirmed for next semester', time: '4 days ago' },
      { id: 5, platform: 'lms', title: 'Quiz 2 graded in Software Engineering', time: '5 days ago' },
    ],
  },
}

export function getStudentData(studentId) {
  return studentData[studentId] ?? null
}