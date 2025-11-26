
export default function ProjectDetailPage() {
  return (
    <div className="flex gap-6">
      <aside className="w-80 h-screen sticky top-0 bg-white/20 backdrop-blur-xl p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold">Project Overview</h2>
        <p>Sticky overview sidebar placeholder.</p>
      </aside>

      <main className="flex-1 space-y-6">
        <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold">Tasks</h2>
          <p>Tasks section placeholder.</p>
        </div>

        <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold">Notes</h2>
          <p>Notes section placeholder.</p>
        </div>

        <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold">Activity</h2>
          <p>Activity timeline placeholder.</p>
        </div>
      </main>
    </div>
  );
}
