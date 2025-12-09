

/**
 * Simulates utils/constants.py
 * centralized definitions for the application.
 */

export const API_VERSION = 'v2.1';
export const APP_ENV = 'production'; // 'development' | 'production'

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

export const FILE_UPLOAD_CONFIG = {
  MAX_SIZE_BYTES: 10 * 1024 * 1024, // 10MB
  ALLOWED_EXTENSIONS: ['pdf', 'docx', 'txt', 'md'],
};

export const ML_CONSTANTS = {
  EMBEDDING_DIMENSION: 768,
  SIMILARITY_THRESHOLD: 0.75,
  MAX_TOKENS_OUTPUT: 4096,
};

export const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

export const LANGUAGES = [
  "English", "Spanish", "Mandarin Chinese", "Hindi", "Arabic", "Portuguese", "Bengali", "Russian", "Japanese", "Punjabi", "German", "Javanese", "Wu Chinese", "Malay", "Telugu", "Vietnamese", "Korean", "French", "Marathi", "Tamil", "Urdu", "Turkish", "Italian", "Yue Chinese", "Thai", "Gujarati", "Jin Chinese", "Southern Min", "Persian", "Polish", "Pashto", "Kannada", "Xiang Chinese", "Malayalam", "Sundanese", "Hausa", "Odia", "Burmese", "Hakka Chinese", "Ukrainian", "Bhojpuri", "Tagalog", "Yoruba", "Maithili", "Uzbek", "Sindhi", "Amharic", "Fula", "Romanian", "Oromo", "Igbo", "Azerbaijani", "Awadhi", "Gan Chinese", "Cebuano", "Dutch", "Kurdish", "Serbo-Croatian", "Malagasy", "Saraiki", "Nepali", "Sinhalese", "Chittagonian", "Zhuang", "Khmer", "Turkmen", "Assamese", "Madurese", "Somali", "Marwari", "Magahi", "Haryanvi", "Hungarian", "Chhattisgarhi", "Greek", "Chewa", "Deccan", "Akan", "Kazakh", "Sylheti", "Zulu", "Czech", "Kinyarwanda", "Dhundhari", "Haitian Creole", "Eastern Min", "Ilocano", "Quechua", "Kirundi", "Swedish", "Hmong", "Shona", "Uyghur", "Hiligaynon", "Mossi", "Xhosa", "Belarusian", "Balochi", "Konkani"
];

export const DEGREES = [
  "B.Tech (Bachelor of Technology)",
  "B.E (Bachelor of Engineering)",
  "BCA (Bachelor of Computer Applications)",
  "B.Sc (Bachelor of Science)",
  "B.Com (Bachelor of Commerce)",
  "B.A (Bachelor of Arts)",
  "MCA (Master of Computer Applications)",
  "M.Tech (Master of Technology)",
  "M.Sc (Master of Science)",
  "MBA (Master of Business Administration)",
  "Diploma",
  "PhD",
  "High School / 12th",
  "Secondary School / 10th",
  "Other"
];

export const IT_SKILLS = [
  "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust", "Swift", "Kotlin", "PHP", "Ruby",
  "React", "Angular", "Vue.js", "Next.js", "Node.js", "Django", "Flask", "Spring Boot", ".NET Core",
  "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "SASS",
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Cassandra", "Elasticsearch",
  "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform", "Jenkins", "Git", "CI/CD",
  "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "NLP", "Computer Vision",
  "Data Analysis", "Pandas", "NumPy", "Tableau", "Power BI",
  "Cybersecurity", "Ethical Hacking", "Network Security",
  "Blockchain", "Solidity", "Smart Contracts",
  "Agile", "Scrum", "Jira"
];

export const GLOBAL_JOB_ROLES = [
  // Technology
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Mobile App Developer",
  "DevOps Engineer", "Cloud Architect", "Data Scientist", "Machine Learning Engineer", "Cybersecurity Analyst",
  "Systems Administrator", "QA Engineer", "Product Manager", "UI/UX Designer", "Game Developer", "Blockchain Developer",
  
  // Business & Finance
  "Accountant", "Financial Analyst", "Investment Banker", "Auditor", "Business Analyst", "Project Manager",
  "Management Consultant", "Human Resources Manager", "Talent Acquisition Specialist", "Marketing Manager",
  "Sales Representative", "Account Executive", "Customer Success Manager", "Operations Manager",
  
  // Healthcare
  "Registered Nurse", "Physician / Doctor", "Pharmacist", "Medical Assistant", "Physical Therapist",
  "Dentist", "Surgeon", "Veterinarian", "Psychologist", "Paramedic",
  
  // Engineering & Construction
  "Civil Engineer", "Mechanical Engineer", "Electrical Engineer", "Architect", "Construction Manager",
  "Electrician", "Plumber", "Carpenter", "Welder", "Site Supervisor",
  
  // Education
  "Teacher (K-12)", "University Professor", "Tutor", "School Counselor", "Librarian", "Special Education Teacher",
  
  // Creative & Arts
  "Graphic Designer", "Copywriter", "Content Strategist", "Video Editor", "Photographer", "Art Director",
  "Fashion Designer", "Journalist", "Musician",
  
  // Service & Hospitality
  "Chef", "Restaurant Manager", "Hotel Manager", "Flight Attendant", "Travel Agent", "Event Planner",
  
  // Legal
  "Lawyer", "Paralegal", "Legal Secretary", "Judge",
  
  // Logistics
  "Supply Chain Manager", "Warehouse Manager", "Truck Driver", "Logistics Coordinator"
];