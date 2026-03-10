const Documents = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900">Documents</h1>
        <button className="btn-primary">New Document</button>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr className="table-row">
              <th className="table-cell">Name</th>
              <th className="table-cell">Type</th>
              <th className="table-cell">Last Modified</th>
              <th className="table-cell">Size</th>
              <th className="table-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="table-row">
                <td className="table-cell">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-600 font-semibold">D{i}</span>
                    </div>
                    <span className="font-medium text-secondary-900">Document {i}.docx</span>
                  </div>
                </td>
                <td className="table-cell">
                  <span className="badge badge-primary">Document</span>
                </td>
                <td className="table-cell text-secondary-500">{i} hours ago</td>
                <td className="table-cell text-secondary-500">{i * 100} KB</td>
                <td className="table-cell">
                  <button className="text-secondary-400 hover:text-primary-500">Open</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Documents;
