import React, { useState, useMemo, useEffect } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  School,
  Users,
  BookOpen,
  ClipboardCheck,
  Printer,
  LogOut,
  Plus,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Search,
  Database,
  Save,
  Send,
  ShieldCheck,
  Menu,
  X,
  Upload,
} from 'lucide-react';

// ---------------- TYPES ----------------
type Role = 'admin' | 'teacher';
type MarkStatus = 'draft' | 'submitted' | 'approved';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

interface SchoolClass {
  id: string;
  name: string;
  grade: number;
  level: 'Lower Primary' | 'Upper Primary' | 'JSS';
}

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface Student {
  id: string;
  admission_number: string;
  full_name: string;
  class_id: string;
  gender: string;
}

interface TeacherAssignment {
  id: string;
  teacher_id: string;
  class_id: string;
  subject_id: string;
}

interface MarkRecord {
  id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  term: string;
  academic_year: string;
  exam_name: string;
  score: number;
  status: MarkStatus;
  teacher_comment?: string;
}

// ---------------- KENYAN CBC & JSS CURRICULUM ----------------
const INITIAL_CLASSES: SchoolClass[] = [
  { id: 'c1', name: 'Grade 1', grade: 1, level: 'Lower Primary' },
  { id: 'c2', name: 'Grade 2', grade: 2, level: 'Lower Primary' },
  { id: 'c3', name: 'Grade 3', grade: 3, level: 'Lower Primary' },
  { id: 'c4', name: 'Grade 4', grade: 4, level: 'Upper Primary' },
  { id: 'c5', name: 'Grade 5', grade: 5, level: 'Upper Primary' },
  { id: 'c6', name: 'Grade 6', grade: 6, level: 'Upper Primary' },
  { id: 'c7', name: 'Grade 7', grade: 7, level: 'JSS' },
  { id: 'c8', name: 'Grade 8', grade: 8, level: 'JSS' },
  { id: 'c9', name: 'Grade 9', grade: 9, level: 'JSS' },
];

const INITIAL_SUBJECTS: Subject[] = [
  { id: 's_eng', name: 'English', code: 'ENG' },
  { id: 's_math', name: 'Mathematics', code: 'MAT' },
  { id: 's_kis', name: 'Kiswahili', code: 'KIS' },
  { id: 's_env', name: 'Environmental Science', code: 'ENV' },
  { id: 's_cre', name: 'CRE', code: 'CRE' },
  { id: 's_sci_tech', name: 'Science and Technology', code: 'SCI' },
  { id: 's_art', name: 'Creative Arts', code: 'ART' },
  { id: 's_sst', name: 'Social Studies', code: 'SST' },
  { id: 's_agri', name: 'Agriculture', code: 'AGR' },
  { id: 's_int_sci', name: 'Integrated Science', code: 'ISC' },
  { id: 's_pre_tech', name: 'Pre-Technical Studies', code: 'PTS' },
];

const CLASS_SUBJECT_MAP: Record<string, string[]> = {
  c1: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c2: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c3: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c4: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c5: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c6: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c7: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
  c8: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
  c9: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
};

const INITIAL_TEACHERS: Profile[] = [
  { id: 'admin1', full_name: 'Dr. Grace Mwangi (Headteacher)', email: 'admin@kiseuni.ac.ke', role: 'admin' },
  { id: 't1', full_name: 'Mr. Brian Otieno', email: 'b.otieno@kiseuni.ac.ke', role: 'teacher' },
  { id: 't2', full_name: 'Ms. Faith Wanjiku', email: 'f.wanjiku@kiseuni.ac.ke', role: 'teacher' },
];

const INITIAL_STUDENTS: Student[] = [
  { id: 'st1', admission_number: 'KCS/2026/001', full_name: 'Amina Hassan', class_id: 'c7', gender: 'Female' },
  { id: 'st2', admission_number: 'KCS/2026/002', full_name: 'Kelvin Kamau', class_id: 'c7', gender: 'Male' },
  { id: 'st3', admission_number: 'KCS/2026/003', full_name: 'Mercy Chebet', class_id: 'c7', gender: 'Female' },
  { id: 'st4', admission_number: 'KCS/2026/004', full_name: 'Daniel Mutua', class_id: 'c4', gender: 'Male' },
  { id: 'st5', admission_number: 'KCS/2026/005', full_name: 'Zawadi Juma', class_id: 'c1', gender: 'Female' },
];

const INITIAL_ASSIGNMENTS: TeacherAssignment[] = [
  { id: 'a1', teacher_id: 't1', class_id: 'c7', subject_id: 's_math' },
  { id: 'a2', teacher_id: 't1', class_id: 'c7', subject_id: 's_int_sci' },
  { id: 'a3', teacher_id: 't2', class_id: 'c4', subject_id: 's_eng' },
  { id: 'a4', teacher_id: 't2', class_id: 'c1', subject_id: 's_env' },
];

const INITIAL_MARKS: MarkRecord[] = [
  { id: 'm1', student_id: 'st1', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 86, status: 'approved' },
  { id: 'm2', student_id: 'st2', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 74, status: 'submitted' },
  { id: 'm3', student_id: 'st3', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 61, status: 'submitted' },
  { id: 'm4', student_id: 'st1', class_id: 'c7', subject_id: 's_int_sci', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 81, status: 'approved' },
];

function getCBCGrade(score: number): { code: string; label: string; color: string } {
  if (score >= 80) return { code: 'EE', label: 'Exceeding Expectation', color: 'bg-emerald-100 text-emerald-800' };
  if (score >= 65) return { code: 'ME', label: 'Meeting Expectation', color: 'bg-blue-100 text-blue-800' };
  if (score >= 50) return { code: 'AE', label: 'Approaching Expectation', color: 'bg
