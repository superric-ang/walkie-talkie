import { useStore } from '../store/useStore';
import { User as UserIcon, Phone } from 'lucide-react';

interface UsersListProps {
  onPrivateCall: (identity: string) => void;
}

export default function UsersList({ onPrivateCall }: UsersListProps) {
  const username = useStore((state) => state.username);
  const onlineUsers = useStore((state) => state.onlineUsers);

  const otherUsers = onlineUsers.filter((u) => u.identity !== username);

  return (
    <div className="bg-walkie-dark rounded-lg p-4">
      <h2 className="text-lg font-bold text-walkie-green mb-3 flex items-center">
        <UserIcon className="w-5 h-5 mr-2" />
        Online Users ({otherUsers.length})
      </h2>

      {otherUsers.length === 0 ? (
        <p className="text-gray-500 text-sm">No other users online</p>
      ) : (
        <ul className="space-y-2">
          {otherUsers.map((user) => {
            return (
              <li
                key={user.identity}
                className="flex items-center justify-between bg-gray-800 p-3 rounded-lg"
              >
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3" />
                  <span className="text-white">{user.name || user.identity}</span>
                </div>
                <button
                  onClick={() => onPrivateCall(user.identity)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
                  title="Start private call"
                >
                  <Phone className="w-4 h-4 text-walkie-green" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
