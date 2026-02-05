import { Lock, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { CreateGroupModal } from '../../components/CreateGroupModal';
import { GroupChat } from '../../components/GroupChat';
import { JoinGroupModal } from '../../components/JoinGroupModal';
import { StudyRoadmap } from '../../components/StudyRoadmap';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { Group, User } from '../../types';

interface GroupsViewProps {
    groups: Group[];
    currentUser: User;
    lang: Language;
    onCreateGroup: (groupData: { name: string; description: string; isPrivate: boolean; themeColor: string }) => void;
}

export const GroupsView = ({ groups, currentUser, lang, onCreateGroup }: GroupsViewProps) => {
    const t = TRANSLATIONS[lang];
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
    const [joinModalOpen, setJoinModalOpen] = useState(false);
    const [roadmapOpen, setRoadmapOpen] = useState(false);

    // State to track joined groups and their exam dates
    // In a real app, this would be in the user object or backend
    const [joinedGroups, setJoinedGroups] = useState<Record<string, string>>({});

    const handleCreateGroup = (groupData: { name: string; description: string; isPrivate: boolean; themeColor: string }) => {
        onCreateGroup(groupData);
        setShowCreateModal(false);
    };

    const openJoinModal = (group: Group) => {
        if (joinedGroups[group.id]) {
            // Already joined, open roadmap
            setSelectedGroup(group);
            setRoadmapOpen(true);
        } else {
            // Not joined, open join modal
            setSelectedGroup(group);
            setJoinModalOpen(true);
        }
    };

    const handleJoinGroup = (examDate: string) => {
        if (selectedGroup) {
            setJoinedGroups({
                ...joinedGroups,
                [selectedGroup.id]: examDate
            });
            setJoinModalOpen(false);
            // Optional: Immediately open roadmap after joining
            setRoadmapOpen(true);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto animate-fade-in">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t.groups.title}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{t.groups.subtitle}</p>
                </div>
                <Button onClick={() => setShowCreateModal(true)}>
                    <Plus size={18} className="mr-2" /> {t.groups.create}
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map(group => {
                    const isJoined = !!joinedGroups[group.id];
                    return (
                        <div key={group.id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl p-6 hover:border-[#0052FF]/50 transition-all cursor-pointer group-card hover:-translate-y-1 hover:shadow-xl relative overflow-hidden group">
                            {/* Hover Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-[#0052FF]/0 to-[#00FF85]/0 group-hover:from-[#0052FF]/5 group-hover:to-[#00FF85]/5 transition-all duration-300 pointer-events-none"></div>

                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div className="relative">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg transform group-hover:scale-110 transition-transform duration-300`} style={{ backgroundColor: group.themeColor }}>
                                        {group.name.charAt(0)}
                                    </div>
                                    {group.isPrivate && (
                                        <div className="absolute -bottom-2 -right-2 bg-white dark:bg-[#222] p-1 rounded-full shadow-sm border border-gray-100 dark:border-white/10">
                                            <Lock size={12} className="text-gray-400" />
                                        </div>
                                    )}
                                </div>
                                <Button
                                    variant={isJoined ? "secondary" : "outline"}
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent card click
                                        openJoinModal(group);
                                    }}
                                    className={isJoined ? "" : "opacity-0 group-hover:opacity-100 transition-opacity"}
                                >
                                    {isJoined ? "Roadmap" : "Join"}
                                </Button>
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#0052FF] transition-colors">{group.name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 h-10 line-clamp-2 leading-relaxed">{group.description}</p>

                                <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/5 pt-4">
                                    <div className="flex items-center gap-1.5 text-sm font-medium text-gray-500 bg-gray-50 dark:bg-white/5 px-2 py-1 rounded-lg">
                                        <Users size={14} /> {group.memberCount} members
                                    </div>
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-[#111] shadow-sm transform transition-transform hover:-translate-y-1" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Demo Chat for first group */}
            <div className="mt-12">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Active Discussions</h3>
                <GroupChat groupName={groups[0].name} currentUser={currentUser} />
            </div>

            {/* Create Group Modal */}
            {showCreateModal && (
                <CreateGroupModal
                    onClose={() => setShowCreateModal(false)}
                    onCreateGroup={handleCreateGroup}
                />
            )}

            {/* Join Group Modal */}
            {joinModalOpen && selectedGroup && (
                <JoinGroupModal
                    group={selectedGroup}
                    onClose={() => setJoinModalOpen(false)}
                    onJoin={handleJoinGroup}
                />
            )}

            {/* Study Roadmap Modal */}
            {roadmapOpen && selectedGroup && joinedGroups[selectedGroup.id] && (
                <StudyRoadmap
                    group={selectedGroup}
                    examDate={joinedGroups[selectedGroup.id]}
                    onClose={() => setRoadmapOpen(false)}
                />
            )}
        </div>
    );
};
