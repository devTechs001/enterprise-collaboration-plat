const Projects = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900">Projects</h1>
        <button className="btn-primary">New Project</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card card-clickable">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500 to-emerald-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">P{i}</span>
              </div>
              <span className="badge badge-success">Active</span>
            </div>
            <h3 className="font-semibold text-secondary-900 mb-2">Project {i}</h3>
            <p className="text-sm text-secondary-500 mb-4">Project description goes here</p>
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-secondary-600">Progress</span>
                <span className="font-medium">{i * 20}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${i * 20}%` }} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="w-8 h-8 rounded-full bg-secondary-200 border-2 border-white" />
                ))}
              </div>
              <span className="text-sm text-secondary-500">Due in {i} weeks</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Projects;
