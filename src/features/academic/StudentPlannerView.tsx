import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  GraduationCap,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  Modal,
  ProgressBar,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { AssignmentItem } from '../../types/transformation';

const fieldCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-sm text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';

export function StudentPlannerView() {
  const { state, setState, notify } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'timetable' | 'assignments' | 'exams' | 'courses' | 'reading'>('overview');

  const [studySeconds, setStudySeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [aTitle, setATitle] = useState('');
  const [aCourse, setACourse] = useState(state.courses[0]?.code || 'RES 402');
  const [aDue, setADue] = useState(new Date().toISOString().split('T')[0]);
  const [aPriority, setAPriority] = useState<AssignmentItem['priority']>('High');

  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseInstructor, setCourseInstructor] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setStudySeconds((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          setState((prev) => ({ ...prev, studyMinutesTotal: prev.studyMinutesTotal + 25 }));
          notify('25-minute study session logged to Academic Progress');
          return 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, setState, notify]);

  const mins = String(Math.floor(studySeconds / 60)).padStart(2, '0');
  const secs = String(studySeconds % 60).padStart(2, '0');

  const daysUntil = (dateStr: string) => {
    const diff = new Date(dateStr + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0);
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const addAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aTitle.trim()) return;
    const item: AssignmentItem = {
      id: `as-${Date.now()}`,
      title: aTitle.trim(),
      courseCode: aCourse,
      dueDate: aDue,
      priority: aPriority,
      status: 'Pending',
    };
    setState((prev) => ({ ...prev, assignments: [item, ...prev.assignments] }));
    setATitle('');
    setAssignOpen(false);
    notify('Assignment created');
  };

  const cycleAssignmentStatus = (id: string) => {
    const order: AssignmentItem['status'][] = ['Pending', 'In Progress', 'Submitted'];
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== id) return a;
        const next = order[(order.indexOf(a.status) + 1) % order.length];
        return { ...a, status: next };
      }),
    }));
  };

  const addCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseName.trim()) return;
    setState((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        {
          id: `cr-${Date.now()}`,
          code: courseCode.trim().toUpperCase(),
          name: courseName.trim(),
          instructor: courseInstructor.trim() || 'Faculty Instructor',
          credits: 3,
          grade: 'In Progress',
        },
      ],
    }));
    setCourseCode('');
    setCourseName('');
    setCourseInstructor('');
    notify('Course added to Student Planner');
  };

  const updateReadingPages = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      studyReadings: prev.studyReadings.map((r) =>
        r.id === id
          ? { ...r, pagesRead: Math.min(r.totalPages, Math.max(0, r.pagesRead + delta)) }
          : r
      ),
    }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Student Planner — Academic Development"
        subtitle="Manage your class timetable, assignments, exam countdowns, reading tracker, courses, grades, and focused study sessions."
        action={
          <ActionButton size="sm" onClick={() => setAssignOpen(true)}>
            <Plus className="w-4 h-4" />
            New Assignment
          </ActionButton>
        }
      />

      <div className="flex items-center gap-1.5 t-tab-strip pb-1">
        {[
          { id: 'overview', label: 'Student Dashboard' },
          { id: 'timetable', label: 'Class Timetable' },
          { id: 'assignments', label: 'Assignments' },
          { id: 'exams', label: 'Exams & Countdown' },
          { id: 'courses', label: 'Courses & Grades' },
          { id: 'reading', label: 'Reading Tracker' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                : 'bg-white dark:bg-[#223027] border border-[#263229]/10 dark:border-[#354439] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <SurfaceCard padding="p-4">
                <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Active Courses</div>
                <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">{state.courses.length}</div>
              </SurfaceCard>
              <SurfaceCard padding="p-4">
                <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Open Assignments</div>
                <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">
                  {state.assignments.filter((a) => a.status !== 'Submitted').length}
                </div>
              </SurfaceCard>
              <SurfaceCard padding="p-4">
                <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Next Exam</div>
                <div className="text-2xl font-semibold text-[#398B18] dark:text-[#A5D977] font-mono-num mt-1">
                  {state.exams[0] ? `${daysUntil(state.exams[0].date)}d` : '—'}
                </div>
              </SurfaceCard>
              <SurfaceCard padding="p-4">
                <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">Study Logged</div>
                <div className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2] font-mono-num mt-1">
                  {state.studyMinutesTotal}m
                </div>
              </SurfaceCard>
            </div>

            <SurfaceCard>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Upcoming Assignments & Deadlines</h3>
              {state.assignments.length === 0 ? (
                <EmptyState
                  icon={<GraduationCap className="w-5 h-5" />}
                  title="No assignments scheduled"
                  description="Add an academic assignment to track due dates and submission status."
                  action={<ActionButton size="sm" onClick={() => setAssignOpen(true)}>New Assignment</ActionButton>}
                />
              ) : (
                <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                  {state.assignments.map((a) => (
                    <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{a.title}</div>
                        <div className="text-xs text-[#263229]/65 dark:text-[#89988B] font-mono-num">
                          {a.courseCode} · Due {a.dueDate} · {a.priority}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleAssignmentStatus(a.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          a.status === 'Submitted'
                            ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#A5D977]'
                            : a.status === 'In Progress'
                            ? 'bg-[#F7F2DF] dark:bg-[#19251C] text-[#174B24] dark:text-[#F5F7F2]'
                            : 'bg-white dark:bg-[#19251C] border border-[#263229]/15 dark:border-[#354439] text-[#263229]/80 dark:text-[#B5C1B5]'
                        }`}
                      >
                        {a.status}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <SurfaceCard tone="sage">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">Study Session Timer</h3>
                <Clock className="w-4 h-4 text-[#398B18] dark:text-[#A5D977]" />
              </div>
              <div className="text-4xl font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2] my-4 text-center">
                {mins}:{secs}
              </div>
              <div className="flex items-center justify-center gap-2">
                <ActionButton size="sm" onClick={() => setTimerRunning((r) => !r)}>
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {timerRunning ? 'Pause' : 'Start'}
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  size="sm"
                  className="bg-white dark:bg-[#19251C]"
                  onClick={() => {
                    setTimerRunning(false);
                    setStudySeconds(25 * 60);
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </ActionButton>
              </div>
              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, studyMinutesTotal: prev.studyMinutesTotal + 25 }));
                  notify('+25 study minutes recorded');
                }}
                className="mt-3 w-full text-center text-xs font-medium text-[#398B18] dark:text-[#A5D977] hover:underline cursor-pointer"
              >
                Log Completed 25m Block
              </button>
            </SurfaceCard>

            <SurfaceCard>
              <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Academic Calendar Highlights</h3>
              <div className="space-y-2 text-xs">
                {state.exams.map((ex) => (
                  <div key={ex.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
                    <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">{ex.title}</div>
                    <div className="text-[#263229]/65 dark:text-[#89988B] font-mono-num mt-0.5">
                      {ex.date} · {ex.time} · In {daysUntil(ex.date)} days
                    </div>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {activeTab === 'timetable' && (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const).map((day) => {
            const slots = state.timetable.filter((s) => s.day === day);
            return (
              <SurfaceCard key={day} padding="p-4">
                <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">{day}</h3>
                <div className="space-y-2.5">
                  {slots.length === 0 ? (
                    <p className="text-xs text-[#263229]/50 dark:text-[#89988B]">No classes</p>
                  ) : (
                    slots.map((s) => (
                      <div key={s.id} className="rounded-xl bg-[#EEF5E7]/75 dark:bg-[#2B3A30] p-3 text-xs">
                        <div className="font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">{s.courseCode}</div>
                        <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">{s.courseName}</div>
                        <div className="text-[#263229]/65 dark:text-[#B5C1B5] font-mono-num mt-1">
                          {s.startTime}–{s.endTime} · {s.room}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {activeTab === 'assignments' && (
        <SurfaceCard>
          {state.assignments.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="w-5 h-5" />}
              title="No assignments added yet"
              description="Create an assignment to manage due dates, priorities, and submission progress."
              action={<ActionButton size="sm" onClick={() => setAssignOpen(true)}>New Assignment</ActionButton>}
            />
          ) : (
            <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
              {state.assignments.map((a) => (
                <div key={a.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{a.title}</div>
                    <div className="text-xs text-[#263229]/65 dark:text-[#89988B] font-mono-num">
                      {a.courseCode} · Due {a.dueDate} · {a.priority} Priority
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cycleAssignmentStatus(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2] text-xs font-medium cursor-pointer"
                    >
                      {a.status}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete assignment ${a.title}`}
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          assignments: prev.assignments.filter((item) => item.id !== a.id),
                        }));
                        notify('Assignment deleted');
                      }}
                      className="p-2 text-[#263229]/50 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}

      {activeTab === 'exams' && (
        state.exams.length === 0 ? (
          <SurfaceCard>
            <EmptyState
              icon={<Clock className="w-5 h-5" />}
              title="No upcoming exams listed"
              description="Exam schedules and countdown cards will appear here once added."
            />
          </SurfaceCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.exams.map((ex) => (
              <SurfaceCard key={ex.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono-num font-semibold text-[#398B18] dark:text-[#A5D977]">{ex.courseCode}</span>
                    <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">{ex.title}</h3>
                    <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1 font-mono-num">
                      {ex.date} at {ex.time} · {ex.venue}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] px-3 py-2 text-center shrink-0">
                    <div className="text-lg font-semibold font-mono-num text-[#174B24] dark:text-[#F5F7F2]">
                      {daysUntil(ex.date)}
                    </div>
                    <div className="text-[10px] text-[#263229]/65 dark:text-[#89988B]">days left</div>
                  </div>
                </div>
              </SurfaceCard>
            ))}
          </div>
        )
      )}

      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-7">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Courses, Grade Records & Resources</h3>
            {state.courses.length === 0 ? (
              <EmptyState
                icon={<GraduationCap className="w-5 h-5" />}
                title="No courses enrolled"
                description="Add your subjects on the right to organise credits, grades, and resources."
              />
            ) : (
              <div className="divide-y divide-[#263229]/10 dark:divide-[#354439]">
                {state.courses.map((c) => (
                  <div key={c.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                        <span className="font-mono-num text-[#398B18] dark:text-[#A5D977] mr-2">{c.code}</span>
                        {c.name}
                      </div>
                      <div className="text-xs text-[#263229]/65 dark:text-[#89988B] mt-0.5">
                        {c.instructor} · {c.credits} credits
                      </div>
                      {c.resourceNote && (
                        <div className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] mt-1">Resource: {c.resourceNote}</div>
                      )}
                    </div>
                    <div className="px-3 py-1 rounded-lg bg-[#EEF5E7] dark:bg-[#2B3A30] text-xs font-mono-num font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                      {c.grade || '—'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Add Course / Subject</h3>
            <form onSubmit={addCourse} className="space-y-3">
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="Course Code (e.g., BIO 201)"
                aria-label="Course code"
                className={fieldCls}
                required
              />
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="Course Name"
                aria-label="Course name"
                className={fieldCls}
                required
              />
              <input
                type="text"
                value={courseInstructor}
                onChange={(e) => setCourseInstructor(e.target.value)}
                placeholder="Instructor Name"
                aria-label="Instructor name"
                className={fieldCls}
              />
              <ActionButton type="submit" className="w-full">
                <GraduationCap className="w-4 h-4" />
                Add Course
              </ActionButton>
            </form>
          </SurfaceCard>
        </div>
      )}

      {activeTab === 'reading' && (
        state.studyReadings.length === 0 ? (
          <SurfaceCard>
            <EmptyState
              icon={<BookOpen className="w-5 h-5" />}
              title="No course readings added"
              description="Course textbooks and reading logs will display here."
            />
          </SurfaceCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.studyReadings.map((r) => {
              const pct = Math.round((r.pagesRead / r.totalPages) * 100);
              return (
                <SurfaceCard key={r.id}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="text-xs font-mono-num text-[#398B18] dark:text-[#A5D977] font-semibold">{r.courseCode}</div>
                      <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{r.title}</h3>
                    </div>
                    <BookOpen className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono-num text-[#263229]/75 dark:text-[#B5C1B5] mb-1.5">
                    <span>{r.pagesRead} / {r.totalPages} pages</span>
                    <span>{pct}%</span>
                  </div>
                  <ProgressBar value={r.pagesRead} max={r.totalPages} />
                  <div className="mt-3 flex items-center gap-2">
                    <ActionButton size="sm" variant="secondary" onClick={() => updateReadingPages(r.id, 10)}>
                      +10 pages
                    </ActionButton>
                    <ActionButton size="sm" variant="ghost" onClick={() => updateReadingPages(r.id, -5)}>
                      -5 pages
                    </ActionButton>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>
        )
      )}

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="New Academic Assignment">
        <form onSubmit={addAssignment} className="space-y-4">
          <div>
            <label htmlFor="as-title" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Assignment Title</label>
            <input
              id="as-title"
              type="text"
              value={aTitle}
              onChange={(e) => setATitle(e.target.value)}
              className={fieldCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="as-course" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Course</label>
              <select
                id="as-course"
                value={aCourse}
                onChange={(e) => setACourse(e.target.value)}
                className={fieldCls}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.code}>{c.code}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="as-priority" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Priority</label>
              <select
                id="as-priority"
                value={aPriority}
                onChange={(e) => setAPriority(e.target.value as AssignmentItem['priority'])}
                className={fieldCls}
              >
                {['High', 'Medium', 'Low'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="as-due" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Due Date</label>
            <input
              id="as-due"
              type="date"
              value={aDue}
              onChange={(e) => setADue(e.target.value)}
              className={`${fieldCls} font-mono-num`}
            />
          </div>
          <ActionButton type="submit" className="w-full">Add Assignment</ActionButton>
        </form>
      </Modal>
    </div>
  );
}
