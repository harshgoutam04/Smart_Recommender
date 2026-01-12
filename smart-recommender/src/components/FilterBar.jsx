const FilterBar = ({ moods, activeMood, onMoodSelect }) => {
  return (
    <div className="grid grid-cols-2 gap-3 mt-6">
      {moods.map((m) => (
        <button
          key={m.id}
          onClick={() => onMoodSelect(m.id)}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all active:scale-95 ${
            activeMood === m.id
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          {m.icon} {m.label}
        </button>
      ))}
    </div>
  );
};

export default FilterBar;
