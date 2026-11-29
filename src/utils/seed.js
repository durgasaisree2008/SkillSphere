import { uid } from './helpers.js';

export const SKILL_CATEGORIES = ['Programming', 'Web Development', 'Database', 'AI & Machine Learning', 'Cybersecurity', 'Design', 'Soft Skills', 'Other'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics & Communication', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'AI & Data Science', 'Other'];
export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
export const INTEREST_SUGGESTIONS = ['Web Development', 'Artificial Intelligence', 'Open Source', 'Data Science', 'Cybersecurity', 'Cloud Computing', 'Game Development', 'UI/UX Design', 'Competitive Programming', 'Robotics', 'Embedded Systems', 'Public Speaking'];

const DEFAULT_SKILLS = [
  { name: 'Java', category: 'Programming', level: 'Intermediate', progress: 70 },
  { name: 'Python', category: 'Programming', level: 'Intermediate', progress: 65 },
  { name: 'C++', category: 'Programming', level: 'Beginner', progress: 40 },
  { name: 'HTML', category: 'Web Development', level: 'Advanced', progress: 90 },
  { name: 'CSS', category: 'Web Development', level: 'Intermediate', progress: 75 },
  { name: 'JavaScript', category: 'Web Development', level: 'Intermediate', progress: 60 },
  { name: 'Communication', category: 'Soft Skills', level: 'Intermediate', progress: 70 },
  { name: 'Problem Solving', category: 'Soft Skills', level: 'Intermediate', progress: 65 },
];

export const CLASSMATES = [
  { id: 'c1', name: 'Aarav Mehta', department: 'Computer Science', year: '2nd Year', cgpa: 8.7, hue: 262, bio: 'Loves algorithms and late-night coding sessions.', skills: ['Java', 'Python', 'Problem Solving', 'Data Structures'], interests: ['Artificial Intelligence', 'Competitive Programming', 'Open Source'] },
  { id: 'c2', name: 'Priya Nair', department: 'Information Technology', year: '3rd Year', cgpa: 9.1, hue: 330, bio: 'Front-end enthusiast who enjoys making things pretty.', skills: ['Python', 'JavaScript', 'HTML', 'CSS', 'Communication'], interests: ['Web Development', 'UI/UX Design', 'Open Source'] },
  { id: 'c3', name: 'Rohan Verma', department: 'Computer Science', year: '2nd Year', cgpa: 8.2, hue: 28, bio: 'Building small games in C++ on weekends.', skills: ['C++', 'Java', 'Problem Solving'], interests: ['Competitive Programming', 'Game Development', 'Cybersecurity'] },
  { id: 'c4', name: 'Sneha Kulkarni', department: 'Electronics & Communication', year: '3rd Year', cgpa: 8.9, hue: 190, bio: 'Curious about how hardware and AI meet.', skills: ['Python', 'C++', 'Communication'], interests: ['Embedded Systems', 'Artificial Intelligence', 'Robotics'] },
  { id: 'c5', name: 'Karthik Reddy', department: 'Computer Science', year: '4th Year', cgpa: 8.5, hue: 95, bio: 'Preparing for placements, happy to mentor juniors.', skills: ['JavaScript', 'HTML', 'CSS', 'Java'], interests: ['Web Development', 'Cloud Computing', 'Open Source'] },
  { id: 'c6', name: 'Ananya Iyer', department: 'AI & Data Science', year: '2nd Year', cgpa: 9.3, hue: 290, bio: 'Data nerd. Ask me about pandas and plots.', skills: ['Python', 'Problem Solving', 'Communication'], interests: ['Artificial Intelligence', 'Data Science', 'Public Speaking'] },
  { id: 'c7', name: 'Vikram Singh', department: 'Information Technology', year: '1st Year', cgpa: 8.0, hue: 210, bio: 'Fresh to college and eager to build projects.', skills: ['HTML', 'CSS', 'JavaScript', 'C++'], interests: ['Web Development', 'Game Development', 'UI/UX Design'] },
  { id: 'c8', name: 'Meera Joshi', department: 'Computer Science', year: '3rd Year', cgpa: 8.8, hue: 150, bio: 'Interested in secure systems and cloud tooling.', skills: ['Java', 'Python', 'JavaScript', 'Communication'], interests: ['Cybersecurity', 'Cloud Computing', 'Data Science'] },
];

export function createInitialData({ name, email, college, department, year }) {
  return {
    profile: { name, email, college, department, year, cgpa: '', bio: '', interests: ['Web Development', 'Artificial Intelligence', 'Open Source'] },
    skills: DEFAULT_SKILLS.map((s) => ({ ...s, id: uid() })),
    certificates: [],
    activity: [{ id: uid(), text: 'Welcome to SkillSphere! Your account is ready.', time: Date.now() }],
    buddy: { sent: [], incoming: ['c2', 'c6'], buddies: [] },
    prefs: { reduceMotion: false, showStars: true },
  };
}
