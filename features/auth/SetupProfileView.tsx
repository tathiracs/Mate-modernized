import { ArrowRight, BookOpen, Calendar, School, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/Button';
import { createUserProfile } from '../../services/userService';
import { User } from '../../types';

interface SetupProfileViewProps {
    identity: { name: string; email: string };
    onComplete: (userProfile: User) => void;
}

const universities = [
    "Stanford University", "MIT", "Harvard University", "University of California, Berkeley",
    "University of Toronto", "Imperial College London", "ETH Zurich", "Oxford University",
    "Cambridge University", "Yale University"
];

const majors = [
    "Computer Science", "Engineering", "Mathematics", "Physics", "Chemistry",
    "Biology", "Business", "Economics", "Psychology", "Medicine"
];

export const SetupProfileView: React.FC<SetupProfileViewProps> = ({ identity, onComplete }) => {
    const [formData, setFormData] = useState({
        name: identity.name,
        university: '',
        major: '',
        year: '',
        interests: [] as string[]
    });
    const [uniSuggestions, setUniSuggestions] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleUniChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setFormData({ ...formData, university: val });
        if (val.length > 1) {
            setUniSuggestions(universities.filter(u => u.toLowerCase().includes(val.toLowerCase())));
        } else {
            setUniSuggestions([]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            const profileData = {
                name: formData.name.trim(),
                university: formData.university,
                major: formData.major,
                year: formData.year,
                interests: formData.interests
            };

            const newUser = await createUserProfile(profileData);
            await onComplete(newUser);
        } catch (error) {
            console.error("Failed to create profile:", error);
            setError(error instanceof Error ? error.message : 'Failed to create profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-[#050505] flex flex-col md:flex-row">
            {/* Left Side - Visuals */}
            <div className="hidden md:flex w-1/2 bg-[#050505] relative overflow-hidden flex-col justify-between p-12 text-white border-r border-white/10">
                <div className="absolute inset-0 bg-gradient-to-br from-[#0052FF]/20 via-transparent to-[#00FF85]/10 z-0"></div>
                <div className="relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#0052FF] to-[#00FF85] flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                        <span className="font-bold text-2xl text-white">M</span>
                    </div>
                    <h1 className="text-4xl font-bold leading-tight mb-4">
                        Welcome to Mate, <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0052FF] to-[#00FF85]">
                            {identity.name?.split(' ')[0] || 'Scholar'}!
                        </span>
                    </h1>
                    <p className="text-lg text-gray-400 max-w-md">
                        Let's set up your academic profile to personalize your learning experience.
                    </p>
                </div>

                <div className="relative z-10 grid gap-4">
                    <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#0052FF]/20 flex items-center justify-center text-[#0052FF]">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold">Personalized Feed</h3>
                            <p className="text-sm text-gray-400">Content tailored to your major</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                <div className="max-w-md w-full space-y-8 animate-fade-in-up">
                    <div className="text-center md:text-left">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Complete Your Profile</h2>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">Join your campus community</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name
                            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="mt-1 w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/10 px-4 py-3 rounded-xl" />
                        </label>
                        {error && <p role="alert" className="text-red-500 text-sm">{error}</p>}
                        <div className="space-y-1 relative">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">University</label>
                            <div className="relative">
                                <School className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    required
                                    value={formData.university}
                                    onChange={handleUniChange}
                                    placeholder="Search your school..."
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
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Major</label>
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

                        <fieldset className="space-y-3">
                            <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">Interests</legend>
                            <div className="flex flex-wrap gap-2">
                                {majors.map(interest => (
                                    <label key={interest} className="flex items-center gap-2 text-sm border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 cursor-pointer">
                                        <input type="checkbox" checked={formData.interests.includes(interest)} onChange={event => {
                                            setFormData(previous => ({ ...previous, interests: event.target.checked
                                                ? [...previous.interests, interest]
                                                : previous.interests.filter(value => value !== interest) }));
                                        }} />
                                        {interest}
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 text-lg font-bold shadow-xl shadow-blue-500/20"
                        >
                            {isLoading ? 'Creating Profile...' : 'Complete Profile'} <ArrowRight size={20} className="ml-2" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};
