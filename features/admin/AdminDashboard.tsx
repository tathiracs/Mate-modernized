
import { AlertCircle, CheckCircle, FileText, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { deleteReportedContent, getAdminStats, getReports, updateReportStatus } from '../../services/adminService';
import { Report, User } from '../../types';

interface AdminDashboardProps {
    currentUser: User;
    onClose: () => void;
}

export const AdminDashboard = ({ currentUser, onClose }: AdminDashboardProps) => {
    const [reports, setReports] = useState<Report[]>([]);
    const [stats, setStats] = useState({ users: 0, materials: 0, questions: 0, reports: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('pending');
    const [debugError, setDebugError] = useState<string | null>(null); // Debug state

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        setDebugError(null);
        try {
            const fetchedReports = await getReports();
            if (fetchedReports.length === 0) console.log("No reports found or permission denied.");

            const fetchedStats = await getAdminStats();
            setReports(fetchedReports);
            setStats(fetchedStats);
        } catch (error: any) {
            console.error("Failed to load admin data", error);
            setDebugError(error.message || "Unknown error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDismiss = async (reportId: string) => {
        if (confirm("Dismiss this report?")) {
            await updateReportStatus(reportId, 'reviewed');
            setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'reviewed' } : r));
        }
    };

    const handleDelete = async (report: Report) => {
        if (confirm(`Are you sure you want to delete this ${report.targetType}? This cannot be undone.`)) {
            try {
                await deleteReportedContent(report);
                // Update local state: remove report or mark resolved
                setReports(prev => prev.map(r => r.id === report.id ? { ...r, status: 'resolved' } : r));
                // Optional: Refresh stats
                getAdminStats().then(setStats);
            } catch (error: any) {
                alert(`Failed to delete content: ${error.message}`);
            }
        }
    };

    // Note: Deletion requires more complex logic to handle subcollections (answers)
    // For MVP, we'll just show the reports and allow status updates.

    const filteredReports = reports.filter(r => {
        if (filter === 'all') return true;
        if (filter === 'pending') return r.status === 'pending';
        return r.status === 'resolved' || r.status === 'reviewed';
    });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#050505] p-6 lg:p-10 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                        <p className="text-gray-500">Welcome back, {currentUser.name}</p>
                        {/* Debug Info */}
                        <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs text-yellow-800 dark:text-yellow-200 font-mono">
                            Debug: Role=[{currentUser.role}] UID=[{currentUser.id}]
                            {debugError && <span className="block text-red-500 font-bold">Error: {debugError}</span>}
                        </div>
                    </div>
                    <Button variant="outline" onClick={onClose}>Exit Dashboard</Button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard icon={<Users />} label="Total Users" value={stats.users} color="blue" />
                    <StatCard icon={<FileText />} label="Study Materials" value={stats.materials} color="purple" />
                    <StatCard icon={<AlertCircle />} label="Questions" value={stats.questions} color="orange" />
                    <StatCard icon={<CheckCircle />} label="Total Reports" value={stats.reports} color="red" />
                </div>

                {/* Reports Section */}
                <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <AlertCircle className="text-red-500" /> Reported Content
                        </h2>
                        <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-lg">
                            {(['pending', 'resolved', 'all'] as const).map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filter === f
                                        ? 'bg-white dark:bg-[#222] text-gray-900 dark:text-white shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                                        }`}
                                >
                                    {f.charAt(0).toUpperCase() + f.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 dark:bg-white/5 text-xs uppercase text-gray-500">
                                    <th className="p-4 font-semibold">Reported Item</th>
                                    <th className="p-4 font-semibold">Reason</th>
                                    <th className="p-4 font-semibold">Reporter</th>
                                    <th className="p-4 font-semibold">Date</th>
                                    <th className="p-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-500">Loading reports...</td>
                                    </tr>
                                ) : filteredReports.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-500">No reports found.</td>
                                    </tr>
                                ) : (
                                    filteredReports.map((report) => (
                                        <tr key={report.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    {report.targetContent || 'No content preview'}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    Type: <span className="uppercase">{report.targetType}</span> • ID: {report.targetId}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-lg">
                                                    {report.reason}
                                                </span>
                                                {report.description && (
                                                    <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                                                        {report.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className="text-sm text-gray-900 dark:text-white">{report.reporterName}</div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-500">
                                                {new Date(report.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 text-right">
                                                {report.status === 'pending' ? (
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleDismiss(report.id)}
                                                        >
                                                            Dismiss
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            className="bg-red-500 hover:bg-red-600 text-white border-none"
                                                            onClick={() => handleDelete(report)}
                                                        >
                                                            Delete Content
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <span className={`text-sm font-medium ${report.status === 'resolved' ? 'text-green-500' : 'text-gray-400'
                                                        }`}>
                                                        {report.status === 'resolved' ? 'Resolved' : 'Dismissed'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, color }: { icon: any, label: string, value: number, color: string }) => {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
        purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
        orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
        red: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    };

    return (
        <div className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 flex items-center gap-4">
            <div className={`p-4 rounded-xl ${colorClasses[color]}`}>
                {icon}
            </div>
            <div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</div>
                <div className="text-sm text-gray-500 font-medium">{label}</div>
            </div>
        </div>
    );
};
