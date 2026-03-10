const Files = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900">Files</h1>
        <button className="btn-primary">Upload File</button>
      </div>
      <div className="upload-zone">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <p className="text-lg font-medium text-secondary-900 mb-1">
          Drop files here or click to upload
        </p>
        <p className="text-sm text-secondary-500">
          Support for images, documents, videos, and more (max 50MB)
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
          <div key={i} className="card p-3 text-center hover-lift">
            <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-secondary-100 flex items-center justify-center">
              <span className="text-secondary-600 font-semibold text-sm">F{i}</span>
            </div>
            <p className="text-xs font-medium text-secondary-900 truncate">File {i}.jpg</p>
            <p className="text-xs text-secondary-500">{i * 50} KB</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Files;
