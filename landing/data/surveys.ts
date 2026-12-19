// Generated from the CMUL Life questionnaire kit, version 1.0.
// Edit the source kit and regenerate when question wording changes.

export type SurveyAudience = 'students' | 'staff' | 'patients' | 'departments';
export type SurveyQuestionType = 'single' | 'multiple' | 'text' | 'matrix';

export interface SurveyQuestion {
  id: string;
  sourceId: string;
  label: string;
  type: SurveyQuestionType;
  options?: string[];
  note?: string;
  required?: boolean;
  matrixRows?: string[];
  matrixScale?: string[];
  short?: boolean;
  inputType?: string;
}

export interface SurveySection {
  id: string;
  title: string;
  questions: SurveyQuestion[];
}

export interface SurveyDefinition {
  label: string;
  path: string;
  heading: string;
  shortLabel: string;
  time: string;
  description: string;
  privacyMode: 'anonymous' | 'named';
  consentLabel: string;
  sections: SurveySection[];
}

export const SURVEYS: Record<SurveyAudience, SurveyDefinition> = {
  "students": {
    "label": "Students",
    "path": "/survey/students",
    "heading": "Student wayfinding survey",
    "shortLabel": "Students",
    "time": "10 to 12 minutes",
    "description": "Tell us where students get lost, how you learn about timetable changes, and what a new student needs to know.",
    "privacyMode": "anonymous",
    "consentLabel": "I have read the notice and I agree to take part. I understand that I do not need to give my name, student number, phone number or medical details.",
    "sections": [
      {
        "id": "students-s1",
        "title": "A1. About your programme",
        "questions": [
          {
            "id": "students-q1",
            "sourceId": "Q1",
            "label": "Which faculty, school or programme are you enrolled in? (Select one.)",
            "type": "single",
            "required": true,
            "options": [
              "Medicine and Surgery",
              "Nursing",
              "Pharmacy",
              "Dentistry",
              "Medical Laboratory Science",
              "Public Health",
              "Physiotherapy",
              "Radiography",
              "Basic Medical Sciences"
            ]
          },
          {
            "id": "students-q2",
            "sourceId": "Q2",
            "label": "Which level or year are you in? (Select one.)",
            "type": "single",
            "required": true,
            "options": [
              "100",
              "200",
              "300",
              "400",
              "500",
              "600",
              "Internship / house officer",
              "Postgraduate"
            ]
          },
          {
            "id": "students-q3",
            "sourceId": "Q3",
            "label": "Which site or sites do you attend most? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "CMUL Idi-Araba",
              "LUTH Idi-Araba",
              "Community or outreach site",
              "Another site: __________"
            ]
          },
          {
            "id": "students-q4",
            "sourceId": "Q4",
            "label": "How long have you been at CMUL or LUTH?",
            "type": "single",
            "required": false,
            "options": [
              "Less than 3 months",
              "3 to 12 months",
              "1 to 3 years",
              "More than 3 years",
              "Prefer not to say"
            ]
          },
          {
            "id": "students-q5",
            "sourceId": "Q5",
            "label": "What is your age band? (Optional, select one.)",
            "type": "single",
            "required": false,
            "options": [
              "Under 18",
              "18 to 24",
              "25 to 34",
              "35 or older",
              "Prefer not to say"
            ]
          },
          {
            "id": "students-q6",
            "sourceId": "Q6",
            "label": "What is your gender? (Optional, select one.)",
            "type": "single",
            "required": false,
            "options": [
              "Female",
              "Male",
              "Non-binary",
              "Prefer to self-describe: __________",
              "Prefer not to say"
            ]
          },
          {
            "id": "students-q7",
            "sourceId": "Q7",
            "label": "Do you have an access need that affects how you move around campus or use a phone? (Optional.)",
            "type": "single",
            "required": false,
            "options": [
              "No",
              "Yes. If you wish, describe the access need and the location: __________",
              "Prefer not to say"
            ]
          }
        ]
      },
      {
        "id": "students-s2",
        "title": "A2. Finding your way",
        "questions": [
          {
            "id": "students-q8",
            "sourceId": "Q8",
            "label": "Which places have you used on campus or in the hospital? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Lecture theatres",
              "Laboratories",
              "Library",
              "Administration or college office",
              "Records or registry",
              "Health centre",
              "Hostels",
              "Food or kiosks",
              "Exam or OSCE halls",
              "Clinical wards or clinics",
              "Skills or simulation lab",
              "Sports or recreation",
              "Transport or parking"
            ]
          },
          {
            "id": "students-q9",
            "sourceId": "Q9",
            "label": "How do you currently find a new place or service? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Ask senior students",
              "Ask staff",
              "Follow directions from a friend",
              "Use signs",
              "Use a campus map or poster",
              "Search online",
              "Use a class or department group chat",
              "Follow people who seem to know"
            ]
          },
          {
            "id": "students-q10",
            "sourceId": "Q10",
            "label": "In the last four weeks, how many times were you late or lost because you could not find a place?",
            "type": "single",
            "required": false,
            "options": [
              "None",
              "Once",
              "Two or three times",
              "Four or more times",
              "Not sure"
            ]
          },
          {
            "id": "students-q11",
            "sourceId": "Q11",
            "label": "Which two places are hardest for students to find? Write the place names and what makes each one confusing.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q12",
            "sourceId": "Q12",
            "label": "Think of one route you had to learn by asking someone. Describe the turns, floors or landmarks, and say where people usually get confused.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q13",
            "sourceId": "Q13",
            "label": "How confident are you about these routes? (Select one per row.)",
            "type": "matrix",
            "required": false,
            "note": "1 = not confident, 2 = slightly, 3 = neutral, 4 = confident, 5 = very confident.",
            "matrixRows": [
              "Main gate to OPD",
              "Main gate to Library",
              "Main gate to Records",
              "Main gate to Pharmacy",
              "Main gate to Food",
              "Main gate to your main lecture theatre",
              "Main gate to your main laboratory",
              "Main gate to your clinical posting site"
            ],
            "matrixScale": [
              "1",
              "2",
              "3",
              "4",
              "5",
              "Not used"
            ]
          },
          {
            "id": "students-q14",
            "sourceId": "Q14",
            "label": "Which signs, building names, room numbers or floor directions are missing or confusing? Give an example.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q15",
            "sourceId": "Q15",
            "label": "What did you not know in your first week? What would have helped you most?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "students-s3",
        "title": "A3. Timetable, fees and academic steps",
        "questions": [
          {
            "id": "students-q16",
            "sourceId": "Q16",
            "label": "Where do you get your official timetable? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Department noticeboard",
              "College or faculty portal",
              "Class representative",
              "Course lecturer",
              "Official WhatsApp or group chat",
              "Student handbook",
              "Notice from a friend"
            ]
          },
          {
            "id": "students-q17",
            "sourceId": "Q17",
            "label": "How do you usually learn about a timetable change? How reliable is that source?",
            "type": "single",
            "required": false,
            "options": [
              "Official portal",
              "Class group",
              "Noticeboard",
              "Lecturer announcement",
              "Word of mouth",
              "There is no reliable source"
            ]
          },
          {
            "id": "students-q18",
            "sourceId": "Q18",
            "label": "Describe the steps to complete registration and collect your student ID in your programme. Include the places, floors, documents and fees you remember.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q19",
            "sourceId": "Q19",
            "label": "Where do you pay fees or other required charges? How do you know where to pay, and what confuses students about payments or receipts?",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q20",
            "sourceId": "Q20",
            "label": "How do you find out the time and venue for exams, OSCE or assessments? What often changes?",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q21",
            "sourceId": "Q21",
            "label": "For a first clinical posting, what should a student know before arrival? Include the ward or clinic, reporting place, dress, permission, attendance, supervision and handover.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q22",
            "sourceId": "Q22",
            "label": "Which student support services should the guide list? Select all that apply.",
            "type": "multiple",
            "required": false,
            "options": [
              "Student health",
              "Counselling or mental health",
              "Financial aid",
              "Disability or access support",
              "Security",
              "Student affairs",
              "Library services",
              "Academic advising",
              "Chaplaincy or faith support"
            ]
          }
        ]
      },
      {
        "id": "students-s4",
        "title": "A4. Access, language and devices",
        "questions": [
          {
            "id": "students-q23",
            "sourceId": "Q23",
            "label": "How would you rate campus routes for anyone using a wheelchair, crutches or a walking aid? (Select one.)",
            "type": "single",
            "required": false,
            "options": [
              "1 Very difficult",
              "2 Difficult",
              "3 Neutral",
              "4 Easy",
              "5 Very easy",
              "Not sure"
            ]
          },
          {
            "id": "students-q24",
            "sourceId": "Q24",
            "label": "Where are the barriers, if any? For example: steps, narrow paths, no ramp, no lift, blocked walkways, toilets, lighting or gates.",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q25",
            "sourceId": "Q25",
            "label": "Which devices and connections do you use? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Personal smartphone",
              "Shared phone or family phone",
              "Laptop or desktop",
              "No smartphone",
              "Wi-Fi",
              "Mobile data",
              "Limited data",
              "Use offline when data runs out",
              "Prefer not to say"
            ]
          },
          {
            "id": "students-q26",
            "sourceId": "Q26",
            "label": "Which languages do you use for learning and wayfinding? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "English",
              "Nigerian Pidgin",
              "Yoruba",
              "Hausa",
              "Igbo"
            ]
          },
          {
            "id": "students-q27",
            "sourceId": "Q27",
            "label": "What information would make a navigation guide trustworthy? (Select up to three.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Official name and office",
              "Last review date",
              "Source document",
              "A person or department responsible",
              "Clear emergency instructions",
              "A simple map",
              "Written steps",
              "Pictures",
              "What to do when a service is closed"
            ]
          }
        ]
      },
      {
        "id": "students-s5",
        "title": "A5. The guide and its features",
        "questions": [
          {
            "id": "students-q28",
            "sourceId": "Q28",
            "label": "Which features would help you on a normal day? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Search for a place",
              "A map from the gate",
              "Step-by-step routes",
              "Indoor directions and floors",
              "Opening hours and days",
              "Timetable and changes",
              "Exam and lecture venues",
              "Fees and payment points",
              "Accessible routes",
              "Offline use",
              "Low-data mode",
              "Sharing a route",
              "Reporting an error"
            ]
          },
          {
            "id": "students-q29",
            "sourceId": "Q29",
            "label": "What should the guide never show or say? What would make you distrust it?",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q30",
            "sourceId": "Q30",
            "label": "What is the single most important thing the guide should get right?",
            "type": "text",
            "required": false
          },
          {
            "id": "students-q31",
            "sourceId": "Q31",
            "label": "If you want to take part in a follow-up interview or test a route, use the separate optional follow-up link. Do not put contact details here. (No answer needed.)",
            "type": "text",
            "required": false,
            "note": "Keep the follow-up list separate from the anonymous answers."
          },
          {
            "id": "students-q32",
            "sourceId": "Q32",
            "label": "If a student can review route wording for your programme later, say how you would like to be contacted. Use the separate contact link, not this form.",
            "type": "text",
            "required": false,
            "note": "Do not write your name, email, phone or student number here."
          }
        ]
      }
    ]
  },
  "staff": {
    "label": "Staff and clinicians",
    "path": "/survey/staff",
    "heading": "Staff and clinician survey",
    "shortLabel": "Staff",
    "time": "12 to 18 minutes",
    "description": "Share the questions patients and visitors ask you most, the steps that cause confusion, and the official owner for each type of information.",
    "privacyMode": "anonymous",
    "consentLabel": "I have read the notice and I agree to take part. I understand that my answers are personal and are not departmental approval.",
    "sections": [
      {
        "id": "staff-s1",
        "title": "B1. Your work",
        "questions": [
          {
            "id": "staff-q1",
            "sourceId": "Q1",
            "label": "Which department, unit or service do you work in? (Use the official name.)",
            "type": "text",
            "required": true
          },
          {
            "id": "staff-q2",
            "sourceId": "Q2",
            "label": "Which site or building do you mainly work in?",
            "type": "single",
            "required": true,
            "options": [
              "CMUL Idi-Araba",
              "LUTH Idi-Araba",
              "Community or outreach site",
              "More than one site"
            ]
          },
          {
            "id": "staff-q3",
            "sourceId": "Q3",
            "label": "Which description best fits your role? (Select one.)",
            "type": "single",
            "required": true,
            "options": [
              "Doctor or dentist",
              "Nurse or midwife",
              "Pharmacist or pharmacy technician",
              "Laboratory scientist or technician",
              "Radiographer or imaging staff",
              "Physiotherapist or rehabilitation staff",
              "Dietitian or nutrition staff",
              "Health records or information officer",
              "Finance or billing staff",
              "Front desk or patient relations",
              "Security or porters",
              "ICT or facilities",
              "Teaching or academic staff",
              "Administrator or manager"
            ]
          },
          {
            "id": "staff-q4",
            "sourceId": "Q4",
            "label": "How many years have you worked in this setting?",
            "type": "single",
            "required": false,
            "options": [
              "Less than 1",
              "1 to 3",
              "4 to 6",
              "7 to 10",
              "More than 10",
              "Prefer not to say"
            ]
          },
          {
            "id": "staff-q5",
            "sourceId": "Q5",
            "label": "Do you work directly with patients, students, caregivers or visitors? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Patients",
              "Caregivers or relatives",
              "Students",
              "Visitors",
              "No direct contact"
            ]
          },
          {
            "id": "staff-q6",
            "sourceId": "Q6",
            "label": "Which shifts do you work? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Day",
              "Evening",
              "Night",
              "Rotating",
              "On call"
            ]
          },
          {
            "id": "staff-q7",
            "sourceId": "Q7",
            "label": "What languages do you use at work? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "English",
              "Nigerian Pidgin",
              "Yoruba",
              "Hausa",
              "Igbo"
            ]
          },
          {
            "id": "staff-q8",
            "sourceId": "Q8",
            "label": "What device and connection do you usually use for work information? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Desktop computer",
              "Work laptop",
              "Personal phone",
              "Shared ward or unit phone",
              "Tablet",
              "Wi-Fi",
              "Mobile data",
              "Limited data",
              "No reliable answer about connection"
            ]
          }
        ]
      },
      {
        "id": "staff-s2",
        "title": "B2. What patients and visitors get lost on",
        "questions": [
          {
            "id": "staff-q9",
            "sourceId": "Q9",
            "label": "What are the top five questions patients, caregivers or visitors ask you about finding a place or completing a step? Write them as they are usually asked.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q10",
            "sourceId": "Q10",
            "label": "Where do people most often get lost or arrive at the wrong place? List the places and what they were trying to find.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q11",
            "sourceId": "Q11",
            "label": "Which signs, lettering, room numbers, floor labels or maps are missing, hidden or confusing?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q12",
            "sourceId": "Q12",
            "label": "What questions do you get at night, at weekends or when a service is closed? Where should people go then?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q13",
            "sourceId": "Q13",
            "label": "Describe two routes you explain most often. For each route, give the start, turns, floors, landmarks and a step-free alternative if one exists.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q14",
            "sourceId": "Q14",
            "label": "What makes a route hard to follow? Mark all that apply.",
            "type": "multiple",
            "required": false,
            "options": [
              "Crowding",
              "Poor lighting",
              "Long corridors",
              "Similar corridors",
              "No lift",
              "Stairs",
              "Construction",
              "Security checks",
              "Signs too small",
              "Names used differently from the official name",
              "Staff not sure",
              "No map",
              "Language"
            ],
            "note": "Select all that apply."
          }
        ]
      },
      {
        "id": "staff-s3",
        "title": "B3. Services and steps",
        "questions": [
          {
            "id": "staff-q15",
            "sourceId": "Q15",
            "label": "Choose one service you know well. What service is it? (Use the official name and the name people use.)",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q16",
            "sourceId": "Q16",
            "label": "Where is that service, and what are its opening days and hours?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q17",
            "sourceId": "Q17",
            "label": "Who may use it, what documents or referrals are needed, and what fees or payment points apply?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q18",
            "sourceId": "Q18",
            "label": "What are the steps a person must follow, in order? Include where to go after each step and where people usually go wrong.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q19",
            "sourceId": "Q19",
            "label": "What is a typical wait, and what should a person do if the service is closed, full or delayed?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q20",
            "sourceId": "Q20",
            "label": "Which services have the most complicated steps for patients? Name up to three and say why.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q21",
            "sourceId": "Q21",
            "label": "What is different for a first-time patient, an older person, a child, a person with a disability, a person who does not speak English, or a caregiver? Do not include patient-identifying details.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q22",
            "sourceId": "Q22",
            "label": "What are the official visiting rules for your ward or unit? Who may visit, on which days and hours, what identification or security check applies, and what exceptions or caregiver rules should the public know?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "staff-s4",
        "title": "B4. Safety, privacy and escalation",
        "questions": [
          {
            "id": "staff-q23",
            "sourceId": "Q23",
            "label": "When should the app tell a person to stop following the guide and speak to staff or go to the nearest emergency unit? Give example situations without patient details.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q24",
            "sourceId": "Q24",
            "label": "What approved public wording should the app use for urgent care, triage or escalation? Do not provide instructions that would make a patient delay care.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q25",
            "sourceId": "Q25",
            "label": "What patient privacy and consent messages should the app show? Are there places where signs, queues or screens expose private information?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q26",
            "sourceId": "Q26",
            "label": "What must never be shown to patients or the public? (For example: staff-only doors, protected areas, security arrangements, private staff numbers, restricted records.)",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q27",
            "sourceId": "Q27",
            "label": "What is the right escalation route when a patient is confused, distressed or at risk? Who should the app point to, and at what point?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q28",
            "sourceId": "Q28",
            "label": "What do staff need for a safe handover or referral? Include SBAR or your local handover steps.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q29",
            "sourceId": "Q29",
            "label": "What are the biggest delays or points of confusion in the patient journey that a guide could reduce without changing clinical decisions?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "staff-s5",
        "title": "B5. Official content and ownership",
        "questions": [
          {
            "id": "staff-q30",
            "sourceId": "Q30",
            "label": "For each of these, who is the official owner and who can approve publication? Places, routes, timetables, fees, patient processes, visitor rules, clinical education content.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q31",
            "sourceId": "Q31",
            "label": "Which official documents or data files exist that the team should use? (Examples: site map, floor plan, fee schedule, timetable, clinic hours, referral pathway, visiting policy.)",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q32",
            "sourceId": "Q32",
            "label": "How often should each kind of information be reviewed? Where can it change without notice?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q33",
            "sourceId": "Q33",
            "label": "Can you review a draft route, map or service description for your unit? If yes, use the separate optional contact link. Do not put your name, phone or staff number here.",
            "type": "text",
            "required": false,
            "note": "Keep review contacts separate from anonymous survey responses."
          },
          {
            "id": "staff-q34",
            "sourceId": "Q34",
            "label": "What would make this guide useful in your daily work? What would make it a burden or unsafe?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "staff-s6",
        "title": "B6. Students and clinical placements",
        "questions": [
          {
            "id": "staff-q35",
            "sourceId": "Q35",
            "label": "What should a student know before their first clinical posting in your unit? Include the reporting place, dress, permission, attendance, supervision, common mistakes and who to ask.",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q36",
            "sourceId": "Q36",
            "label": "What should students not do on a first posting? What safety, privacy or infection-control messages matter most?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q37",
            "sourceId": "Q37",
            "label": "Which roles supervise students, and where are the ward, clinic or handover points for students?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q38",
            "sourceId": "Q38",
            "label": "Should students appear in the public app, or only in a student-only view? What access rules should apply?",
            "type": "single",
            "required": false,
            "options": [
              "Public",
              "Student-only view",
              "Internal only",
              "Not sure"
            ]
          }
        ]
      },
      {
        "id": "staff-s7",
        "title": "B7. Working with the guide",
        "questions": [
          {
            "id": "staff-q39",
            "sourceId": "Q39",
            "label": "Which features would help staff? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Referral steps",
              "Patient instructions to share",
              "Ward and clinic directory",
              "Handover checklist",
              "Emergency escalation",
              "Opening hours",
              "Clinic and timetable changes",
              "Student posting information",
              "Accessible route",
              "Offline use",
              "Low-data mode",
              "Report an error"
            ]
          },
          {
            "id": "staff-q40",
            "sourceId": "Q40",
            "label": "What is the single most important thing the guide should get right in your area?",
            "type": "text",
            "required": false
          },
          {
            "id": "staff-q41",
            "sourceId": "Q41",
            "label": "What is the single biggest thing it should leave out?",
            "type": "text",
            "required": false
          }
        ]
      }
    ]
  },
  "patients": {
    "label": "Patients and caregivers",
    "path": "/survey/patients",
    "heading": "Patient and caregiver survey",
    "shortLabel": "Patients and caregivers",
    "time": "5 to 8 minutes",
    "description": "Help us understand how easy it is to find services, understand the next step and move around LUTH.",
    "privacyMode": "anonymous",
    "consentLabel": "I have read the notice and I agree to take part. I understand that I do not need to give my name, hospital number, diagnosis or medical history. Taking part does not change my care.",
    "sections": [
      {
        "id": "patients-s1",
        "title": "C1. About your visit",
        "questions": [
          {
            "id": "patients-q1",
            "sourceId": "Q1",
            "label": "Are you answering as a patient or as a caregiver, relative or friend?",
            "type": "single",
            "required": true,
            "options": [
              "Patient",
              "Caregiver, relative or friend",
              "Both",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q2",
            "sourceId": "Q2",
            "label": "Is this your first visit to LUTH for this purpose?",
            "type": "single",
            "required": true,
            "options": [
              "Yes, first visit",
              "No, I have visited before",
              "I have visited for a different reason",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q3",
            "sourceId": "Q3",
            "label": "What type of visit or service was this? (Select all that apply.)",
            "type": "multiple",
            "required": true,
            "options": [
              "Outpatient clinic",
              "Records or registration",
              "Billing or payment",
              "Pharmacy",
              "Laboratory",
              "Imaging or radiology",
              "Visiting a patient",
              "Admission or discharge",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q4",
            "sourceId": "Q4",
            "label": "Which general area or entrance did you use? (Optional.)",
            "type": "single",
            "required": false,
            "options": [
              "Main gate",
              "Outpatient area",
              "Records",
              "Pharmacy",
              "Laboratory or imaging",
              "A ward",
              "Another area",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q5",
            "sourceId": "Q5",
            "label": "Which age band applies to you? (Optional.)",
            "type": "single",
            "required": false,
            "options": [
              "Under 18",
              "18 to 24",
              "25 to 34",
              "35 to 44",
              "45 to 54",
              "55 to 64",
              "65 or older",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q6",
            "sourceId": "Q6",
            "label": "Do you have a disability or access need that affected this visit? (Optional.)",
            "type": "single",
            "required": false,
            "options": [
              "No",
              "Yes. If you wish, describe the access need and where it mattered: __________",
              "Prefer not to say"
            ]
          }
        ]
      },
      {
        "id": "patients-s2",
        "title": "C2. Finding your way",
        "questions": [
          {
            "id": "patients-q7",
            "sourceId": "Q7",
            "label": "How did you get to LUTH?",
            "type": "single",
            "required": false,
            "options": [
              "Walked",
              "Bus",
              "Car",
              "Taxi or ride-hailing",
              "Keke or tricycle",
              "Motorcycle",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q8",
            "sourceId": "Q8",
            "label": "How easy was it to find the place you needed today?",
            "type": "single",
            "required": false,
            "options": [
              "1 Very difficult",
              "2 Difficult",
              "3 Neutral",
              "4 Easy",
              "5 Very easy",
              "Not sure"
            ]
          },
          {
            "id": "patients-q9",
            "sourceId": "Q9",
            "label": "What helped you find your way? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Signs",
              "Staff",
              "Security",
              "Relatives or friends",
              "A map or poster",
              "Following other people",
              "A phone map",
              "Previous visit"
            ]
          },
          {
            "id": "patients-q10",
            "sourceId": "Q10",
            "label": "Where did you get confused or lost? Describe the place and what you were looking for. Do not include medical details.",
            "type": "text",
            "required": false
          },
          {
            "id": "patients-q11",
            "sourceId": "Q11",
            "label": "At that point, what would have helped you? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "A clearer sign",
              "A simple map",
              "A staff member at the entrance",
              "Written steps",
              "Pictures",
              "A person to ask",
              "Directions in my language",
              "A phone-friendly map"
            ]
          },
          {
            "id": "patients-q12",
            "sourceId": "Q12",
            "label": "Were the signs in words or pictures you understood?",
            "type": "single",
            "required": false,
            "options": [
              "Yes",
              "Mostly",
              "No",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q13",
            "sourceId": "Q13",
            "label": "Were signs and routes easy to see at the time of day you visited?",
            "type": "single",
            "required": false,
            "options": [
              "Yes",
              "Mostly",
              "No",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q14",
            "sourceId": "Q14",
            "label": "Could you move around with a wheelchair, crutches, walking aid or with a child? If not, what got in the way?",
            "type": "single",
            "required": false,
            "options": [
              "Yes, easily",
              "Yes, with difficulty",
              "No",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q15",
            "sourceId": "Q15",
            "label": "Did you need help to move between places? Who helped, and where did you need help most?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "patients-s3",
        "title": "C3. Payments, documents and waiting",
        "questions": [
          {
            "id": "patients-q16",
            "sourceId": "Q16",
            "label": "Did you know where to register, pay or collect results?",
            "type": "single",
            "required": false,
            "options": [
              "Yes, clearly",
              "Partly",
              "No",
              "Not applicable",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q17",
            "sourceId": "Q17",
            "label": "Did anyone explain the next step clearly?",
            "type": "single",
            "required": false,
            "options": [
              "Yes, clearly",
              "Partly",
              "No",
              "Not applicable",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q18",
            "sourceId": "Q18",
            "label": "Which of these was confusing? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Where to register",
              "Which documents to bring",
              "Where to pay",
              "How much to pay",
              "Where to collect a receipt",
              "Where to collect results or drugs",
              "Where to go after each step",
              "None of these",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q19",
            "sourceId": "Q19",
            "label": "Did you have to ask more than one person for the same direction?",
            "type": "single",
            "required": false,
            "options": [
              "No",
              "Once",
              "Twice",
              "Three or more times",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q20",
            "sourceId": "Q20",
            "label": "How did waiting feel to you today? (Select one.)",
            "type": "single",
            "required": false,
            "options": [
              "Short",
              "About what I expected",
              "Long",
              "Very long",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q21",
            "sourceId": "Q21",
            "label": "What could make the waiting area or the steps easier to understand?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "patients-s4",
        "title": "C4. Communication, privacy and access",
        "questions": [
          {
            "id": "patients-q22",
            "sourceId": "Q22",
            "label": "Did staff speak to you in a language you prefer?",
            "type": "single",
            "required": false,
            "options": [
              "Yes",
              "Partly",
              "No",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q23",
            "sourceId": "Q23",
            "label": "Which language do you prefer for written information? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "English",
              "Nigerian Pidgin",
              "Yoruba",
              "Hausa",
              "Igbo",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q24",
            "sourceId": "Q24",
            "label": "Was your privacy protected when staff discussed your visit?",
            "type": "single",
            "required": false,
            "options": [
              "Yes",
              "Partly",
              "No",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q25",
            "sourceId": "Q25",
            "label": "Did you receive instructions in a way you could understand and remember? For example: written, spoken, demonstrated or repeated back.",
            "type": "single",
            "required": false,
            "options": [
              "Yes",
              "Partly",
              "No",
              "Not sure",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q26",
            "sourceId": "Q26",
            "label": "Is there anything about the building, signs, toilets, stairs, lifts or waiting area that made the visit harder?",
            "type": "text",
            "required": false
          }
        ]
      },
      {
        "id": "patients-s5",
        "title": "C5. Information and devices",
        "questions": [
          {
            "id": "patients-q27",
            "sourceId": "Q27",
            "label": "Which of these do you have access to? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Smartphone",
              "Shared phone",
              "Laptop or computer",
              "No smartphone",
              "Mobile data",
              "Wi-Fi",
              "Limited data",
              "Prefer not to say"
            ]
          },
          {
            "id": "patients-q28",
            "sourceId": "Q28",
            "label": "Which formats would help you most? (Select up to three.)",
            "type": "multiple",
            "required": false,
            "options": [
              "A simple map",
              "Step-by-step directions",
              "Directions in my language",
              "Large print",
              "Pictures or symbols",
              "Audio",
              "A phone message or WhatsApp link",
              "A printed sheet",
              "A person at the entrance"
            ]
          },
          {
            "id": "patients-q29",
            "sourceId": "Q29",
            "label": "What would make you trust a guide to LUTH? (Select up to three.)",
            "type": "multiple",
            "required": false,
            "options": [
              "It says which office provided the information",
              "It shows a last review date",
              "It is from CMUL or LUTH",
              "It gives a contact for corrections",
              "It clearly says what to do in an emergency",
              "It is easy to read",
              "A staff member recommends it"
            ]
          },
          {
            "id": "patients-q30",
            "sourceId": "Q30",
            "label": "What should a first-time visitor know before coming to LUTH? Do not include personal medical details.",
            "type": "text",
            "required": false
          },
          {
            "id": "patients-q31",
            "sourceId": "Q31",
            "label": "What one thing should be fixed first to make the visit easier?",
            "type": "text",
            "required": false
          },
          {
            "id": "patients-q32",
            "sourceId": "Q32",
            "label": "If you want to help test a route later, use the separate optional contact link. Do not put your name, phone number, hospital number or address here.",
            "type": "text",
            "required": false,
            "note": "Never ask patients for contact details in the anonymous form."
          }
        ]
      }
    ]
  },
  "departments": {
    "label": "Department content owners",
    "path": "/survey/departments",
    "heading": "Department content owner form",
    "shortLabel": "Department content owners",
    "time": "5 to 8 minutes",
    "description": "Tell us which official content your office can verify and who can approve it. This is a contact and scope form, not final sign-off.",
    "privacyMode": "named",
    "consentLabel": "I understand that this form is not anonymous, that my name and official contact will be stored securely to follow up on content, and that submitting it is not final approval.",
    "sections": [
      {
        "id": "departments-s1",
        "title": "D1. Official contact",
        "questions": [
          {
            "id": "dept-q1",
            "sourceId": "D1",
            "label": "Department, unit or service",
            "type": "text",
            "required": true,
            "short": true
          },
          {
            "id": "dept-q2",
            "sourceId": "D2",
            "label": "Site and building",
            "type": "text",
            "required": true,
            "short": true
          },
          {
            "id": "dept-q3",
            "sourceId": "D3",
            "label": "Your name",
            "type": "text",
            "required": true,
            "short": true
          },
          {
            "id": "dept-q4",
            "sourceId": "D4",
            "label": "Your role or office",
            "type": "text",
            "required": true,
            "short": true
          },
          {
            "id": "dept-q5",
            "sourceId": "D5",
            "label": "Official email",
            "type": "text",
            "required": true,
            "short": true,
            "inputType": "email"
          },
          {
            "id": "dept-q6",
            "sourceId": "D6",
            "label": "Official phone number (optional)",
            "type": "text",
            "short": true,
            "inputType": "tel"
          }
        ]
      },
      {
        "id": "departments-s2",
        "title": "D2. Content scope",
        "questions": [
          {
            "id": "dept-q7",
            "sourceId": "D7",
            "label": "Which content can you help verify? (Select all that apply.)",
            "type": "multiple",
            "required": true,
            "options": [
              "Places and buildings",
              "Routes and entrances",
              "Timetables and clinic days",
              "Fees and payment points",
              "Patient journeys and processes",
              "Visiting and caregiver rules",
              "Student postings and orientation",
              "Clinical education cases",
              "Brand and logo permission",
            ],
            "note": "Select all that apply."
          },
          {
            "id": "dept-q8",
            "sourceId": "D8",
            "label": "What approval can you give at this stage? (Select one.)",
            "type": "single",
            "required": true,
            "options": [
              "I can confirm official facts for this scope",
              "I can nominate the final approver",
              "I can arrange a sign-off meeting",
              "I am only making an introduction",
            ],
            "note": "Select one."
          },
          {
            "id": "dept-q9",
            "sourceId": "D9",
            "label": "Which official sources can you provide? (Select all that apply.)",
            "type": "multiple",
            "required": false,
            "options": [
              "Site map",
              "Floor plan",
              "Timetable",
              "Fee schedule",
              "Policy or written instruction",
              "Approved patient instructions",
              "Brand or logo permission",
            ],
            "note": "Select all that apply."
          },
          {
            "id": "dept-q10",
            "sourceId": "D10",
            "label": "Who is the final approver for this content?",
            "type": "text",
            "required": false,
            "short": true
          },
          {
            "id": "dept-q11",
            "sourceId": "D11",
            "label": "How often should this content be reviewed?",
            "type": "text",
            "required": false,
            "short": true
          }
        ]
      },
      {
        "id": "departments-s3",
        "title": "D3. Notes and next step",
        "questions": [
          {
            "id": "dept-q12",
            "sourceId": "D12",
            "label": "Anything else we should know? Do not include patient-identifiable data.",
            "type": "text",
            "required": false
          },
          {
            "id": "dept-q13",
            "sourceId": "D13",
            "label": "Do you confirm that you are authorised to share this scope, or that you are making an introduction on behalf of the department?",
            "type": "single",
            "required": true,
            "options": [
              "Yes, I am authorised for this scope",
              "Yes, I am making an introduction",
              "No, I cannot confirm this",
            ],
            "note": "Select one."
          }
        ]
      }
    ]
  }
};

export const SURVEY_AUDIENCES: SurveyAudience[] = ['students', 'staff', 'patients', 'departments'];

export function surveyPath(audience: SurveyAudience): string {
  return SURVEYS[audience].path;
}

export function surveyQuestionCount(audience: SurveyAudience): number {
  return SURVEYS[audience].sections.reduce((total, section) => total + section.questions.length, 0);
}
