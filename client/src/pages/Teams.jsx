const Teams = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900">Teams</h1>
        <button className="btn-primary">Create Team</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="card card-clickable">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-4">
              <span className="text-white font-bold text-lg">T{i}</span>
            </div>
            <h3 className="font-semibold text-secondary-900 mb-1">Team {i}</h3>
            <p className="text-sm text-secondary-500 mb-4">Description of team {i}</p>
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="w-8 h-8 rounded-full bg-secondary-200 border-2 border-white" />
                ))}
              </div>
              <span className="text-sm text-secondary-500">+5 members</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Teams;
