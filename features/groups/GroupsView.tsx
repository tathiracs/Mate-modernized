import { Lock, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { CreateGroupModal } from '../../components/CreateGroupModal';
import { GroupChat } from '../../components/GroupChat';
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

    const handleCreateGroup = (groupData: { name: string; description: string; isPrivate: boolean; themeColor: string }) => {
        onCreateGroup(groupData);
        setShowCreateModal(false);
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {groups.map(group => (
                    <div key={group.id} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl p-6 hover:border-[#0052FF]/50 transition-all cursor-pointer group-card">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg`} style={{ backgroundColor: group.themeColor }}>
                                {group.name.charAt(0)}
                            </div>
                            {group.isPrivate && <Lock size={16} className="text-gray-400" />}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{group.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 h-10 line-clamp-2">{group.description}</p>

                        <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/5 pt-4">
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Users size={16} /> {group.memberCount} members
                            </div>
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-[#111]" />
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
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
        </div>
    );
};
