import { useStore, createGroupRoomName } from '../store/useStore';
import { Users, Plus } from 'lucide-react';

interface GroupsListProps {
  onJoinGroup: (groupId: string) => void;
  onCreateGroup: () => void;
}

export default function GroupsList({ onJoinGroup, onCreateGroup }: GroupsListProps) {
  const groups = useStore((state) => state.groups);
  const activeCall = useStore((state) => state.activeCall);

  return (
    <div className="bg-walkie-dark rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-walkie-green flex items-center">
          <Users className="w-5 h-5 mr-2" />
          Groups ({groups.length})
        </h2>
        <button
          onClick={onCreateGroup}
          className="p-2 bg-walkie-green hover:bg-green-400 rounded-full transition-colors"
          title="Create group"
        >
          <Plus className="w-4 h-4 text-black" />
        </button>
      </div>

      {groups.length === 0 ? (
        <p className="text-gray-500 text-sm mb-4">No groups yet. Create one!</p>
      ) : (
        <ul className="space-y-2 mb-4">
          {groups.map((group) => {
            const isActive = activeCall?.type === 'group' && activeCall?.roomName === createGroupRoomName(group.id);
            return (
              <li
                key={group.id}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  isActive ? 'bg-walkie-green bg-opacity-20' : 'bg-gray-800 hover:bg-gray-700'
                }`}
                onClick={() => onJoinGroup(group.id)}
              >
                <span className="text-white font-medium">{group.name}</span>
                {isActive && (
                  <span className="text-walkie-green text-sm flex items-center">
                    <span className="w-2 h-2 bg-walkie-green rounded-full mr-2 animate-pulse" />
                    Active
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
