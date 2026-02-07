import { ArrowLeft, GraduationCap, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Course {
    id: string;
    name: string;
    credits: number;
    grade: string;
}

const GRADE_POINTS: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'E': 0.0, 'F': 0.0
};

export const GpaCalculatorTool = ({ onBack }: { onBack: () => void }) => {
    const [courses, setCourses] = useState<Course[]>([
        { id: '1', name: '', credits: 3, grade: 'A' },
        { id: '2', name: '', credits: 3, grade: 'A' },
        { id: '3', name: '', credits: 3, grade: 'A' },
    ]);
    const [previousGpa, setPreviousGpa] = useState<number>(0);
    const [previousCredits, setPreviousCredits] = useState<number>(0);

    // Load from local storage on mount
    useEffect(() => {
        const savedData = localStorage.getItem('mate_gpa_data');
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                if (parsed.courses) setCourses(parsed.courses);
                if (parsed.previousGpa) setPreviousGpa(parsed.previousGpa);
                if (parsed.previousCredits) setPreviousCredits(parsed.previousCredits);
            } catch (e) {
                console.error("Failed to load saved GPA data", e);
            }
        }
    }, []);

    // Save to local storage on change
    useEffect(() => {
        localStorage.setItem('mate_gpa_data', JSON.stringify({
            courses,
            previousGpa,
            previousCredits
        }));
    }, [courses, previousGpa, previousCredits]);

    const addCourse = () => {
        setCourses([...courses, { id: Math.random().toString(36).substr(2, 9), name: '', credits: 3, grade: 'A' }]);
    };

    const removeCourse = (id: string) => {
        setCourses(courses.filter(c => c.id !== id));
    };

    const updateCourse = (id: string, field: keyof Course, value: any) => {
        setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const calculateSemesterStats = () => {
        let totalPoints = 0;
        let totalCredits = 0;

        courses.forEach(c => {
            const points = GRADE_POINTS[c.grade] || 0;
            totalPoints += points * c.credits;
            totalCredits += c.credits;
        });

        return {
            gpa: totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00',
            credits: totalCredits
        };
    };

    const calculateCumulativeStats = () => {
        const semesterStats = calculateSemesterStats();
        const semPoints = parseFloat(semesterStats.gpa) * semesterStats.credits;

        const prevPoints = previousGpa * previousCredits;
        const totalPoints = semPoints + prevPoints;
        const totalCredits = semesterStats.credits + previousCredits;

        return {
            gpa: totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00',
            credits: totalCredits
        };
    };

    const resetData = () => {
        if (confirm('Are you sure you want to clear all data?')) {
            setCourses([{ id: Math.random().toString(), name: '', credits: 3, grade: 'A' }]);
            setPreviousGpa(0);
            setPreviousCredits(0);
            localStorage.removeItem('mate_gpa_data');
        }
    };

    const semesterStats = calculateSemesterStats();
    const cumulativeStats = calculateCumulativeStats();

    return (
        <div className="p-6 max-w-5xl mx-auto animate-fade-in">
            <button
                onClick={onBack}
                className="flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} className="mr-2" /> Back to Tools
            </button>

            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">GPA Calculator</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Calculate your Semester and Cumulative GPA accurately.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Calculator (Left - 2/3) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-white/5 flex justify-between items-center">
                            <h2 className="font-bold text-lg text-gray-900 dark:text-white">Current Semester</h2>
                            <button onClick={resetData} className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1">
                                <RotateCcw size={14} /> Reset
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-12 gap-4 mb-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <div className="col-span-6 md:col-span-5">Course Name</div>
                                <div className="col-span-2 md:col-span-2 text-center">Credits</div>
                                <div className="col-span-3 md:col-span-3 text-center">Grade</div>
                                <div className="col-span-1 md:col-span-2"></div>
                            </div>

                            <div className="space-y-3">
                                {courses.map((course) => (
                                    <div key={course.id} className="grid grid-cols-12 gap-4 items-center animate-scale-in">
                                        <div className="col-span-6 md:col-span-5">
                                            <input
                                                type="text"
                                                value={course.name}
                                                onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                                                placeholder="Course Name (Optional)"
                                                className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm"
                                            />
                                        </div>
                                        <div className="col-span-2 md:col-span-2">
                                            <input
                                                type="number"
                                                min="0"
                                                max="20"
                                                value={course.credits}
                                                onChange={(e) => updateCourse(course.id, 'credits', parseFloat(e.target.value) || 0)}
                                                className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-center"
                                            />
                                        </div>
                                        <div className="col-span-3 md:col-span-3">
                                            <select
                                                value={course.grade}
                                                onChange={(e) => updateCourse(course.id, 'grade', e.target.value)}
                                                className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-center appearance-none cursor-pointer"
                                            >
                                                {Object.keys(GRADE_POINTS).map(g => (
                                                    <option key={g} value={g}>{g} ({GRADE_POINTS[g]})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-span-1 md:col-span-2 flex justify-center">
                                            <button
                                                onClick={() => removeCourse(course.id)}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={addCourse}
                                className="mt-6 flex items-center gap-2 text-primary-600 font-medium hover:bg-primary-50 dark:hover:bg-primary-900/20 px-4 py-2 rounded-lg transition-colors"
                            >
                                <Plus size={18} /> Add Course
                            </button>
                        </div>
                    </div>

                    {/* Previous GPA Section */}
                    <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm p-6">
                        <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Previous Semesters (Optional)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current CGPA</label>
                                <input
                                    type="number"
                                    min="0" max="4.0" step="0.01"
                                    value={previousGpa}
                                    onChange={(e) => setPreviousGpa(parseFloat(e.target.value) || 0)}
                                    placeholder="e.g. 3.5"
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Credits Earned</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={previousCredits}
                                    onChange={(e) => setPreviousCredits(parseFloat(e.target.value) || 0)}
                                    placeholder="e.g. 60"
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Card (Right - 1/3) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-6 space-y-6">
                        {/* Semester GPA Card */}
                        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>

                            <h3 className="text-primary-100 font-medium mb-1">Semester GPA</h3>
                            <div className="text-5xl font-bold mb-4">{semesterStats.gpa}</div>

                            <div className="flex items-center justify-between text-sm text-primary-100">
                                <span>Total Credits</span>
                                <span className="font-bold text-white">{semesterStats.credits}</span>
                            </div>
                        </div>

                        {/* Cumulative GPA Card */}
                        <div className="bg-white dark:bg-[#111] rounded-3xl p-6 border border-gray-200 dark:border-white/5 shadow-lg">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl">
                                    <GraduationCap size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white">Cumulative GPA</h3>
                                    <p className="text-xs text-gray-500">Overall Performance</p>
                                </div>
                            </div>

                            <div className="text-4xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                                {cumulativeStats.gpa}
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Total Credits Earned</span>
                                    <span className="font-medium text-gray-900 dark:text-white">{cumulativeStats.credits}</span>
                                </div>
                                <div className="w-full bg-gray-100 dark:bg-white/5 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 transition-all duration-1000"
                                        style={{ width: `${(parseFloat(cumulativeStats.gpa) / 4.0) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-center text-gray-400 pt-2">
                                    Based on 4.0 Scale
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
