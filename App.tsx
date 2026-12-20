
import React, { useState } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  ChevronRight,
  School,
  Award,
  UserPlus,
  FileSpreadsheet,
} from "lucide-react";

const subjects: Record<string, string[]> = {
  "Grade 1": ["English", "Mathematics", "Kiswahili", "Environmental Science", "CRE"],
  "Grade 2": ["English", "Mathematics", "Kiswahili", "Environmental Science", "CRE"],
  "Grade 3": ["English", "Mathematics", "Kiswahili", "Environmental Science", "CRE"],
  "Grade 4": ["Mathematics", "English", "Kiswahili", "Science and Technology", "Creative Arts", "Social Studies", "Agriculture", "CRE"],
  "Grade 5": ["Mathematics", "English", "Kiswahili", "Science and Technology", "Creative Arts", "Social Studies", "Agriculture", "CRE"],
  "Grade 6": ["Mathematics", "English", "Kiswahili", "Science and Technology", "Creative Arts", "Social Studies", "Agriculture", "CRE"],
  "Grade 7": ["Mathematics", "Kiswahili", "English", "Integrated Science", "Agriculture", "Creative Arts", "Pre-Technical Studies", "CRE"],
  "Grade 8": ["Mathematics", "Kiswahili", "English", "Integrated Science", "Agriculture", "Creative Arts", "Pre-Technical Studies", "CRE"],
  "Grade 9": ["Mathematics", "Kiswahili", "English", "Integrated Science", "Agriculture", "Creative Arts", "Pre-Technical Studies", "CRE"],
};

type Section = "Primary School" | "Junior Secondary";

type Tab =
  | "Dashboard"
  | "Students"
  | "Teachers"
  | "Subjects"
  | "Marks"
  | "Reports"
  | "Settings";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [section, setSection] = useState<Section>("Primary School");
  const [grade, setGrade] = useState("Grade 1");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [students, setStudents] = useState([
    { id: "KCS001", name: "Sample Student One", grade: "Grade 1", section: "Primary School" },
    { id: "KCS002", name: "Sample Student Two", grade: "Grade 4", section: "Primary School" },
    { id: "KCS003", name: "Sample Student Three", grade: "Grade 7", section: "Junior Secondary" },
  ]);

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAdmission, setNewAdmission] = useState("");

  const grades =
    section === "Primary School"
      ? ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"]
      : ["Grade 7", "Grade 8", "Grade 9"];

  const filteredStudents = students.filter(
    (s) =>
      s.section === section &&
      s.grade === grade &&
      `${s.name} ${s.id}`.toLowerCase().includes(search.toLowerCase())
  );

  const navigation: { name: Tab; icon: any }[] = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: GraduationCap },
    { name: "Teachers", icon: Users },
    { name: "Subjects", icon: BookOpen },
    { name: "Marks", icon: ClipboardList },
    { name: "Reports", icon: FileSpreadsheet },
    { name: "Settings", icon: Settings },
  ];

  function addStudent() {
    if (!newName.trim() || !newAdmission.trim()) return;

    setStudents([
      ...students,
      {
        id: newAdmission,
        name: newName,
        grade,
        section,
      },
    ]);

    setNewName("");
    setNewAdmission("");
    setShowAddStudent(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#102c25] text-white transition-transform lg:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-[#102c25]">
            <School size={25} />
          </div>
          <div>
            <h1 className="font-bold">KISEUNI</h1>
            <p className="text-xs text-emerald-200">COMPREHENSIVE SCHOOL</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setActiveTab(name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  activeTab === name
                    ? "bg-amber-400 font-semibold text-[#102c25]"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <Icon size={19} />
                {name}
                {activeTab === name && <ChevronRight className="ml-auto" size={16} />}
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-5 left-4 right-4 rounded-xl bg-white/10 p-4">
          <p className="text-sm font-semibold">School Administrator</p>
          <p className="mt-1 text-xs text-emerald-200">Kiseuni School Portal</p>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-white px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div>
              <h2 className="text-lg font-bold">{activeTab}</h2>
              <p className="text-xs text-slate-500">Kiseuni Comprehensive School</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-full bg-slate-100 p-2.5">
              <Bell size={19} />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#102c25] font-bold text-white">
              A
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8">

          {/* WELCOME SECTION */}
          <div className="mb-7 rounded-2xl bg-[#153d32] p-6 text-white md:p-8">
            <p className="text-sm text-emerald-200">
              WELCOME TO YOUR SCHOOL PORTAL
            </p>
            <h1 className="mt-2 text-2xl font-bold md:text-3xl">
              Kiseuni Comprehensive School
            </h1>
            <p className="mt-2 max-w-xl text-sm text-emerald-100">
              Manage students, teachers, academic performance and school
              records from one central platform.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("Students")}
                className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-[#102c25]"
              >
                Manage Students
              </button>

              <button
                onClick={() => setActiveTab("Reports")}
                className="rounded-lg border border-white/30 px-5 py-2.5 text-sm"
              >
                View Reports
              </button>
            </div>
          </div>

          {/* DASHBOARD */}
          {activeTab === "Dashboard" && (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Students", value: students.length, icon: GraduationCap },
                  { label: "Teachers", value: "0", icon: Users },
                  { label: "Classes", value: "9", icon: School },
                  { label: "Subjects", value: "11", icon: BookOpen },
                ].map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-xl border bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <h3 className="mt-2 text-3xl font-bold">{value}</h3>
                      </div>
                      <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                        <Icon size={24} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <h2 className="mb-4 text-lg font-bold">School Sections</h2>

              <div className="grid gap-5 md:grid-cols-2">
                <button
                  onClick={() => {
                    setSection("Primary School");
                    setGrade("Grade 1");
                    setActiveTab("Students");
                  }}
                  className="rounded-2xl border bg-white p-6 text-left shadow-sm transition hover:shadow-md"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <GraduationCap size={30} />
                  </div>
                  <h3 className="text-xl font-bold">Primary School</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Manage learners from Grade 1 to Grade 6.
                  </p>
                  <p className="mt-5 font-semibold text-emerald-700">
                    Open Primary Section →
                  </p>
                </button>

                <button
                  onClick={() => {
                    setSection("Junior Secondary");
                    setGrade("Grade 7");
                    setActiveTab("Students");
                  }}
                  className="rounded-2xl border bg-white p-6 text-left shadow-sm transition hover:shadow-md"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <Award size={30} />
                  </div>
                  <h3 className="text-xl font-bold">Junior Secondary</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Manage learners from Grade 7 to Grade 9.
                  </p>
                  <p className="mt-5 font-semibold text-emerald-700">
                    Open JSS Section →
                  </p>
                </button>
              </div>
            </>
          )}

          {/* SECTION AND GRADE SELECTOR */}
          {["Students", "Subjects", "Marks", "Reports"].includes(activeTab) && (
            <div className="mb-6 rounded-xl border bg-white p-5">
              <h3 className="mb-4 font-bold">Select School Section</h3>

              <div className="flex flex-wrap gap-3">
                {(["Primary School", "Junior Secondary"] as Section[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSection(s);
                      setGrade(
                        s === "Primary School" ? "Grade 1" : "Grade 7"
                      );
                    }}
                    className={`rounded-lg px-5 py-3 text-sm font-semibold ${
                      section === s
                        ? "bg-[#153d32] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold">
                  Select Grade
                </label>

                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full max-w-xs rounded-lg border bg-white p-3 outline-none"
                >
                  {grades.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STUDENT MANAGEMENT */}
          {activeTab === "Students" && (
            <div className="rounded-xl border bg-white p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Student Management</h2>
                  <p className="text-sm text-slate-500">
                    {grade} student records
                  </p>
                </div>

                <button
                  onClick={() => setShowAddStudent(true)}
                  className="flex items-center gap-2 rounded-lg bg-[#153d32] px-4 py-3 text-sm font-semibold text-white"
                >
                  <Plus size={17} />
                  Register Student
                </button>
              </div>

              <div className="mb-5 flex items-center gap-2 rounded-lg border px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student name or admission number..."
                  className="w-full py-3 outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="p-3">Admission No.</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Section</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="border-b">
                        <td className="p-3 font-semibold">{student.id}</td>
                        <td className="p-3">{student.name}</td>
                        <td className="p-3">{student.grade}</td>
                        <td className="p-3">{student.section}</td>
                      </tr>
                    ))}

                    {filteredStudents.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="p-8 text-center text-slate-400"
                        >
                          No students found in this grade.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUBJECT MANAGEMENT */}
          {activeTab === "Subjects" && (
            <div className="rounded-xl border bg-white p-5">
              <h2 className="text-lg font-bold">Subject Management</h2>
              <p className="mb-5 text-sm text-slate-500">
                {grade} subjects
              </p>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {subjects[grade]?.map((subject, i) => (
                  <div
                    key={subject}
                    className="flex items-center gap-3 rounded-xl border p-4"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 font-bold text-emerald-700">
                      {i + 1}
                    </div>
                    <span className="font-medium">{subject}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MARKS MANAGEMENT */}
          {activeTab === "Marks" && (
            <div className="rounded-xl border bg-white p-6">
              <ClipboardList size={35} className="mb-3 text-emerald-700" />
              <h2 className="text-xl font-bold">
                Academic Marks Management
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Manage learner assessment results for {grade}.
              </p>

              <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
                Marks entry and assessment calculations will be connected to
                the school's database.
              </div>
            </div>
          )}

          {/* TEACHER MANAGEMENT */}
          {activeTab === "Teachers" && (
            <div className="rounded-xl border bg-white p-6">
              <UserPlus size={35} className="mb-3 text-emerald-700" />
              <h2 className="text-xl font-bold">Teacher Management</h2>
              <p className="mt-2 text-sm text-slate-500">
                Register teachers and assign them to classes and subjects.
              </p>

              <button className="mt-5 rounded-lg bg-[#153d32] px-5 py-3 text-sm font-semibold text-white">
                <Plus size={16} className="mr-2 inline" />
                Register Teacher
              </button>
            </div>
          )}

          {/* SCHOOL REPORTS */}
          {activeTab === "Reports" && (
            <div className="rounded-xl border bg-white p-6">
              <FileSpreadsheet size={35} className="mb-3 text-emerald-700" />
              <h2 className="text-xl font-bold">School Reports</h2>
              <p className="mt-2 text-sm text-slate-500">
                Academic reports, class performance and student records.
              </p>

              <p className="mt-5 text-sm text-slate-400">
                Reports will become available once assessment records are entered.
              </p>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === "Settings" && (
            <div className="rounded-xl border bg-white p-6">
              <Settings size={35} className="mb-3 text-emerald-700" />
              <h2 className="text-xl font-bold">School Settings</h2>
              <p className="mt-2 text-sm text-slate-500">
                Configure academic years, administrator accounts and school details.
              </p>
            </div>
          )}

          {/* FOOTER */}
          <footer className="mt-10 border-t py-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Kiseuni Comprehensive School.
            All Rights Reserved.
          </footer>

        </div>
      </main>

      {/* REGISTER STUDENT MODAL */}
      {showAddStudent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Register Student</h2>

              <button onClick={() => setShowAddStudent(false)}>
                <X />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold">
              Student Name
            </label>

            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="mb-4 w-full rounded-lg border p-3 outline-none"
              placeholder="Enter full name"
            />

            <label className="mb-2 block text-sm font-semibold">
              Admission Number
            </label>

            <input
              value={newAdmission}
              onChange={(e) => setNewAdmission(e.target.value)}
              className="mb-4 w-full rounded-lg border p-3 outline-none"
              placeholder="e.g. KCS004"
            />

            <p className="mb-4 text-xs text-slate-500">
              {section} · {grade}
            </p>

            <button
              onClick={addStudent}
              className="w-full rounded-lg bg-[#153d32] p-3 font-semibold text-white"
            >
              Save Student
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
