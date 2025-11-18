interface ActivityLogsProps {
    logs: string[];
    onClearLogs: () => void;
  }
  
  export default function ActivityLogs({ logs, onClearLogs }: ActivityLogsProps) {
    return (
      <div className="w-full bg-gray-900 text-green-400 p-4 rounded-lg shadow-inner">
        <div className="flex justify-between mb-2">
          <h3 className="font-semibold">Activity Log</h3>
          <button
            onClick={onClearLogs}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs transition"
          >
            Clear Logs
          </button>
        </div>
        <div className="h-40 overflow-y-auto text-sm font-mono">
          {logs.length === 0 ? (
            <p className="text-gray-500">No events yet...</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="border-b border-gray-700 py-1">
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }