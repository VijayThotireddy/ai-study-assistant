import {
  BookOpen,
  FileText,
  Upload,
  Trash2,
  LogOut,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

export default function Sidebar({
  documents,
  selected,
  onSelect,
  onUpload,
  onDelete,
  onLogout,
  uploading,
  busy,
}) {
  return (
    <aside className="w-full md:w-72 bg-slate-950
      border-r border-slate-800 flex flex-col
      shrink-0 md:h-screen">

      <div className="p-5 flex items-center gap-3">
        <div className="bg-indigo-600 p-3 rounded-xl">
          <BookOpen size={23} />
        </div>

        <div>
          <h1 className="font-bold text-xl">StudyAI</h1>
          <p className="text-xs text-slate-500">
            AI Study Assistant
          </p>
        </div>
      </div>

      <div className="px-4 py-3">
        <label
          className={`flex items-center justify-center
            gap-2 bg-indigo-600 hover:bg-indigo-500
            p-3 rounded-xl font-medium
            ${busy
              ? "opacity-50 cursor-not-allowed"
              : "cursor-pointer"}`}
        >
          {uploading ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Upload size={18} />
          )}

          {uploading ? "Processing PDF..." : "Upload PDF"}

          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              if (e.target.files[0]) {
                onUpload(e.target.files[0]);
              }
              e.target.value = "";
            }}
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto
        max-h-60 md:max-h-none px-4 py-4">

        <p className="text-xs font-semibold
          text-slate-500 tracking-wider mb-4">
          MY DOCUMENTS ({documents.length})
        </p>

        {documents.length === 0 && (
          <p className="text-sm text-slate-500">
            No documents uploaded yet.
          </p>
        )}

        {documents.map((doc) => (
          <div
            key={doc.id}
            className={`flex items-center gap-2
              rounded-xl mb-2 p-2 border
              ${
                selected?.id === doc.id
                  ? "bg-indigo-500/10 border-indigo-500/40"
                  : "border-transparent hover:bg-slate-900"
              }`}
          >
            <button
              disabled={busy}
              className="flex items-center gap-3
                flex-1 min-w-0 text-left p-2"
              onClick={() => onSelect(doc)}
            >
              <FileText
                size={20}
                className="shrink-0 text-indigo-400"
              />

              <div className="min-w-0">
                <p className="text-sm truncate">
                  {doc.title}
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  {new Date(
                    doc.uploaded_at
                  ).toLocaleDateString()}
                </p>
              </div>
            </button>

            <button
              title="Delete document"
              aria-label={`Delete ${doc.title}`}
              disabled={busy}
              onClick={() => onDelete(doc)}
              className="text-slate-500 hover:text-red-400 p-1"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex gap-2 text-xs
          text-emerald-400 mb-4">
          <ShieldCheck size={16} />
          Document-grounded AI
        </div>

        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium">
              {sessionStorage.getItem("username")}
            </p>
            <p className="text-xs text-slate-500">
              Student account
            </p>
          </div>

          <button
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
            className="text-slate-400 hover:text-red-400"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </aside>
  );
}