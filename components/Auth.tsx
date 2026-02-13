import { signInWithPopup } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  School,
  Sparkles,
  User,
  Zap
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { auth, googleProvider } from '../services/firebase';
import { Button } from './Button';

interface AuthProps {
  onSuccess: () => void;
  onSwitchMode: () => void;
}

const universities = [
  "APIIT",
  "NSBM",
  "SLIIT"
];

const schools = [
  "Ananda College",
  "Bandaranayake College",
  "Nalanda College",
  "Royal College"
];

const majors = [
  "Computer Science",
  "Engineering",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Business",
  "Economics",
  "Psychology",
  "Medicine"
];

export const RegisterView: React.FC<AuthProps> = React.memo(({ onSuccess, onSwitchMode }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    university: '',
    major: '',
    year: '',
    school: '',
    grade: '',
    password: '',
    interests: [] as string[]
  });
  const [studentType, setStudentType] = useState<'school' | 'university'>('university');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEduEmail, setIsEduEmail] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [uniSuggestions, setUniSuggestions] = useState<string[]>([]);
  const [schoolSuggestions, setSchoolSuggestions] = useState<string[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const interestOptions = [
    "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science",
    "Engineering", "Literature", "History", "Art", "Music", "Sports", "Business"
  ];

  // Email validation effect
  useEffect(() => {
    setIsEduEmail(formData.email.includes('@'));
  }, [formData.email]);

  // Password strength effect
  useEffect(() => {
    const pass = formData.password;
    let score = 0;
    if (pass.length > 6) score++;
    if (pass.length > 10) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    setPasswordStrength(score);
  }, [formData.password]);

  const handleUniChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData({ ...formData, university: val });
    if (val.length > 0) {
      setUniSuggestions(universities.filter(u => u.toLowerCase().includes(val.toLowerCase())));
    } else {
      setUniSuggestions([]);
    }
  };

  const handleSchoolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData({ ...formData, school: val });
    if (val.length > 0) {
      setSchoolSuggestions(schools.filter(s => s.toLowerCase().includes(val.toLowerCase())));
    } else {
      setSchoolSuggestions([]);
    }
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onSuccess();
      }, 1500);
    }
  };

  const canProceed = () => {
    if (step === 1) return formData.name && formData.email && isEduEmail;
    if (step === 2) {
      if (studentType === 'university') return formData.university && formData.major && formData.year;
      return formData.school && formData.grade;
    }
    if (step === 3) return formData.password && confirmPassword && formData.password === confirmPassword && passwordStrength >= 3 && agreedToTerms;
    return false;
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#050505]">
      {/* Left Side - Visuals (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-[#050505] flex-col justify-between p-12 text-white border-r border-white/10">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0052FF]/20 via-transparent to-[#00FF85]/10 z-0"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#0052FF] opacity-20 blur-[120px] rounded-full"></div>

        <div className="relative z-10">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#0052FF] to-[#00FF85] flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
            <span className="font-bold text-2xl text-white">M</span>
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Master your studies with <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0052FF] to-[#00FF85]">Mate</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-md">
            Join 12,000+ students sharing verified notes, flashcards, and AI-powered study guides.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="relative z-10 grid gap-4">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4 transform translate-x-8 hover:translate-x-4 transition-transform duration-500">
            <div className="w-10 h-10 rounded-full bg-[#00FF85]/20 flex items-center justify-center text-[#00FF85]">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold">AI Study Buddy</h3>
              <p className="text-sm text-gray-400">Instantly summarize PDFs & generate quizzes</p>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4 transform translate-x-16 hover:translate-x-12 transition-transform duration-500 delay-100">
            <div className="w-10 h-10 rounded-full bg-[#FF8A00]/20 flex items-center justify-center text-[#FF8A00]">
              <Zap size={20} />
            </div>
            <div>
              <h3 className="font-bold">Earn Karma & Badges</h3>
              <p className="text-sm text-gray-400">Get rewarded for helping your peers</p>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-[#00FF85]' : 'bg-white/20'}`}></div>
            ))}
          </div>
          <p className="text-sm text-gray-400">Step {step} of 3</p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              {step === 1 && "Let's get started"}
              {step === 2 && "Tell us about yourself"}
              {step === 3 && "Secure your account"}
            </h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {step === 1 && "Create your Mate account in 3 easy steps"}
              {step === 2 && "Help us personalize your experience"}
              {step === 3 && "Almost there! Set up your password"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Alex Chen"
                      className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex justify-between">
                    Student Email Address
                    {isEduEmail && (
                      <span className="text-[#00FF85] text-xs flex items-center gap-1 font-bold animate-pulse">
                        <Check size={12} /> Verified
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alex@example.com"
                      className={`w-full bg-gray-50 dark:bg-[#111] border text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all ${isEduEmail ? 'border-[#00FF85]/50 focus:ring-[#00FF85]/50' : 'border-gray-200 dark:border-white/10 focus:ring-[#0052FF]/50'}`}
                    />
                  </div>
                  {!isEduEmail && formData.email && (
                    <p className="text-xs text-[#FF8A00]">Please enter a valid email address</p>
                  )}
                </div>
              </>
            )}

            {/* Step 2: Academic Info */}
            {step === 2 && (
              <>
                {/* Student Type Toggle */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">I am a</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStudentType('school')}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-300 ${studentType === 'school'
                        ? 'bg-[#0052FF] text-white border-[#0052FF] shadow-lg shadow-blue-500/20'
                        : 'bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#0052FF]/50'
                        }`}
                    >
                      <School size={18} />
                      School Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentType('university')}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-300 ${studentType === 'university'
                        ? 'bg-[#0052FF] text-white border-[#0052FF] shadow-lg shadow-blue-500/20'
                        : 'bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#0052FF]/50'
                        }`}
                    >
                      <BookOpen size={18} />
                      University Student
                    </button>
                  </div>
                </div>

                {/* School Student Fields */}
                {studentType === 'school' && (
                  <>
                    <div className="space-y-1 relative">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">School Name</label>
                      <div className="relative">
                        <School className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="text"
                          required
                          value={formData.school}
                          onChange={handleSchoolChange}
                          placeholder="Search your school..."
                          className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                        />
                      </div>
                      {schoolSuggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto">
                          {schoolSuggestions.map(s => (
                            <div
                              key={s}
                              onClick={() => { setFormData({ ...formData, school: s }); setSchoolSuggestions([]); }}
                              className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-white/5 cursor-pointer text-sm text-gray-700 dark:text-gray-200"
                            >
                              {s}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Grade</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select
                          required
                          value={formData.grade}
                          onChange={e => setFormData({ ...formData, grade: e.target.value })}
                          className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all appearance-none"
                        >
                          <option value="">Select grade...</option>
                          <option value="grade-6">Grade 6</option>
                          <option value="grade-7">Grade 7</option>
                          <option value="grade-8">Grade 8</option>
                          <option value="grade-9">Grade 9</option>
                          <option value="grade-10">Grade 10</option>
                          <option value="grade-11">Grade 11</option>
                          <option value="grade-12">Grade 12</option>
                          <option value="grade-13">Grade 13</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {/* University Student Fields */}
                {studentType === 'university' && (
                  <>
                    <div className="space-y-1 relative">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">University / College</label>
                      <div className="relative">
                        <School className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                          type="text"
                          required
                          value={formData.university}
                          onChange={handleUniChange}
                          placeholder="Search your university..."
                          className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                        />
                      </div>
                      {uniSuggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto">
                          {uniSuggestions.map(uni => (
                            <div
                              key={uni}
                              onClick={() => { setFormData({ ...formData, university: uni }); setUniSuggestions([]); }}
                              className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-white/5 cursor-pointer text-sm text-gray-700 dark:text-gray-200"
                            >
                              {uni}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Major / Field of Study</label>
                      <div className="relative">
                        <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select
                          required
                          value={formData.major}
                          onChange={e => setFormData({ ...formData, major: e.target.value })}
                          className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all appearance-none"
                        >
                          <option value="">Select your major...</option>
                          {majors.map(major => (
                            <option key={major} value={major}>{major}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Academic Year</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select
                          required
                          value={formData.year}
                          onChange={e => setFormData({ ...formData, year: e.target.value })}
                          className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all appearance-none"
                        >
                          <option value="">Select year...</option>
                          <option value="freshman">Freshman (1st Year)</option>
                          <option value="sophomore">Sophomore (2nd Year)</option>
                          <option value="junior">Junior (3rd Year)</option>
                          <option value="senior">Senior (4th Year)</option>
                          <option value="graduate">Graduate Student</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Interests (Optional)</label>
                  <div className="flex flex-wrap gap-2">
                    {interestOptions.map(interest => (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.interests.includes(interest)
                          ? 'bg-[#0052FF] text-white'
                          : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                          }`}
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Step 3: Security */}
            {step === 3 && (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Create Password</label>
                  <div className="relative mb-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-12 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {/* Strength Meter */}
                  <div className="flex gap-1 h-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <div
                        key={s}
                        className={`h-full flex-1 rounded-full transition-all duration-500 ${passwordStrength >= s ? (passwordStrength > 3 ? 'bg-[#00FF85]' : 'bg-[#FF8A00]') : 'bg-gray-200 dark:bg-white/10'}`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-gray-500 text-right mt-1">
                    {passwordStrength === 0 && "Enter password"}
                    {passwordStrength > 0 && passwordStrength < 3 && "Weak"}
                    {passwordStrength >= 3 && passwordStrength < 5 && "Good"}
                    {passwordStrength === 5 && "Strong"}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Password must contain:</p>
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className={`flex items-center gap-2 ${formData.password.length > 6 ? 'text-[#00FF85]' : ''}`}>
                      <Check size={14} /> At least 7 characters
                    </div>
                    <div className={`flex items-center gap-2 ${/[A-Z]/.test(formData.password) ? 'text-[#00FF85]' : ''}`}>
                      <Check size={14} /> One uppercase letter
                    </div>
                    <div className={`flex items-center gap-2 ${/[0-9]/.test(formData.password) ? 'text-[#00FF85]' : ''}`}>
                      <Check size={14} /> One number
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className={`w-full bg-gray-50 dark:bg-[#111] border text-gray-900 dark:text-white pl-10 pr-12 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all ${confirmPassword && formData.password !== confirmPassword ? 'border-red-500 focus:ring-red-500/50' : confirmPassword && formData.password === confirmPassword ? 'border-[#00FF85]/50 focus:ring-[#00FF85]/50' : 'border-gray-200 dark:border-white/10 focus:ring-[#0052FF]/50'}`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {confirmPassword && formData.password !== confirmPassword && (
                    <p className="text-xs text-red-500">Passwords do not match</p>
                  )}
                  {confirmPassword && formData.password === confirmPassword && (
                    <p className="text-xs text-[#00FF85] flex items-center gap-1"><Check size={12} /> Passwords match</p>
                  )}
                </div>

                <div
                  onClick={() => setAgreedToTerms(!agreedToTerms)}
                  className="flex items-start gap-3 text-sm text-gray-500 dark:text-gray-400 cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${agreedToTerms ? 'bg-[#0052FF] border-[#0052FF]' : 'border-gray-300 dark:border-white/20'}`}>
                    {agreedToTerms && <Check size={14} className="text-white" />}
                  </div>
                  <span>I agree to the <a href="#" className="text-[#0052FF] hover:underline">Terms of Service</a> and <a href="#" className="text-[#0052FF] hover:underline">Privacy Policy</a></span>
                </div>
              </>
            )}

            <div className="flex gap-3">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                variant="primary"
                size="lg"
                className={`${step === 1 ? 'w-full' : 'flex-1'} py-4 text-lg shadow-xl shadow-blue-500/20 ${(!canProceed() || isLoading) ? 'opacity-50' : ''}`}
                disabled={!canProceed() || isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Account...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {step === 3 ? 'Create Account' : 'Continue'} <ArrowRight size={20} />
                  </span>
                )}
              </Button>
            </div>

            {step === 3 && (
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85] text-xs font-bold border border-[#00FF85]/20">
                  <Zap size={12} fill="currentColor" />
                  Sign up now to get +50 Karma Points bonus
                </div>
              </div>
            )}
          </form>

          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <button onClick={onSwitchMode} className="font-medium text-[#0052FF] hover:text-[#0040CC] transition-colors">
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export const LoginView: React.FC<AuthProps> = React.memo(({ onSuccess, onSwitchMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onSuccess();
    }, 1000);
  };


  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      await signInWithPopup(auth, googleProvider);
      onSuccess();
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#050505] items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs for Login */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-[#0052FF] opacity-[0.05] blur-[100px] rounded-full"></div>
        <div className="absolute bottom-[10%] -left-[10%] w-[400px] h-[400px] bg-[#00FF85] opacity-[0.05] blur-[100px] rounded-full"></div>
      </div>

      <div className="w-full max-w-md bg-white dark:bg-[#111] p-8 md:p-10 rounded-3xl shadow-2xl border border-gray-200 dark:border-white/5 relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-tr from-[#0052FF] to-[#00FF85] flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
            <span className="font-bold text-2xl text-white">M</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Sign in to continue learning</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
              />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
              <a href="#" className="text-xs text-[#0052FF] hover:underline">Forgot password?</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white pl-10 pr-12 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div
            onClick={() => setRememberMe(!rememberMe)}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer"
          >
            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${rememberMe ? 'bg-[#0052FF] border-[#0052FF]' : 'border-gray-300 dark:border-white/20'}`}>
              {rememberMe && <Check size={14} className="text-white" />}
            </div>
            <span>Remember me</span>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full py-3.5"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing In...
              </span>
            ) : (
              'Sign In'
            )}
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-[#111] text-gray-500">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full py-3.5 flex items-center justify-center gap-2"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          Don't have an account?{' '}
          <button onClick={onSwitchMode} className="font-bold text-[#0052FF] hover:text-[#0040CC] transition-colors">
            Create free account
          </button>
        </div>
      </div>
    </div>
  );
});