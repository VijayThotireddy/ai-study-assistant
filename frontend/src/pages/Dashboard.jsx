import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  FileText,
  BookOpen,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

import api from "../services/api";
import Sidebar from "../components/Sidebar";
import ChatMessage from "../components/ChatMessage";

export default function Dashboard({ onLogout }) {
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  const busy =
    loading || asking || uploading || historyLoading || deleting;

  function showError(err) {
    const data = err.response?.data;

    setError(
      data?.error ||
        data?.detail ||
        (data
          ? Object.values(data).flat().join(" ")
          : "Request failed. Please try again.")
    );
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, asking]);

  async function loadDocuments() {
    setLoading(true);

    try {
      const response = await api.get("/documents/");
      setDocuments(response.data);

      if (response.data.length > 0) {
        await selectDocument(response.data[0]);
      }
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  async function selectDocument(doc) {
    setSelected(doc);
    setMessages([]);
    setQuestion("");
    setError("");
    setHistoryLoading(true);

    try {
      const response = await api.get(
        `/documents/${doc.id}/history/`
      );

      setMessages(response.data);
    } catch (err) {
      showError(err);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function uploadDocument(file) {
    if (file.size > 10 * 1024 * 1024) {
      setError("PDF must be smaller than 10 MB.");
      return;
    }

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post(
        "/documents/upload/",
        formData
      );

      const doc = response.data.document;

      setDocuments((prev) => [doc, ...prev]);

      await selectDocument(doc);
    } catch (err) {
      showError(err);
    } finally {
      setUploading(false);
    }
  }

  async function deleteDocument(doc) {
    const confirmed = window.confirm(
      `Delete "${doc.title}" and its chat history?`
    );

    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await api.delete(
        `/documents/${doc.id}/delete/`
      );

      const remaining = documents.filter(
        (item) => item.id !== doc.id
      );

      setDocuments(remaining);

      if (selected?.id === doc.id) {
        setSelected(null);
        setMessages([]);
        setQuestion("");

        if (remaining.length > 0) {
          await selectDocument(remaining[0]);
        }
      }
    } catch (err) {
      showError(err);
    } finally {
      setDeleting(false);
    }
  }

  async function askQuestion(e) {
    e.preventDefault();

    if (!selected || !question.trim() || busy) return;

    const currentQuestion = question.trim();

    setAsking(true);
    setError("");
    setQuestion("");

    try {
      const response = await api.post(
        `/documents/${selected.id}/ask/`,
        { question: currentQuestion }
      );

      setMessages((prev) => [
        ...prev,
        response.data,
      ]);
    } catch (err) {
      showError(err);
      setQuestion(currentQuestion);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="min-h-screen md:h-screen flex
      flex-col md:flex-row bg-[#0b1120] md:overflow-hidden">

      <Sidebar
        documents={documents}
        selected={selected}
        onSelect={selectDocument}
        onUpload={uploadDocument}
        onDelete={deleteDocument}
        onLogout={onLogout}
        uploading={uploading}
        busy={busy}
      />

      <main className="flex-1 min-w-0
        flex flex-col">

        <header className="border-b border-slate-800
          px-6 py-5 flex items-center gap-3">

          <div className="p-3 bg-indigo-500/10
            text-indigo-400 rounded-xl">

            <FileText size={22} />
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold truncate">
              {selected?.title || "Study Workspace"}
            </h2>

            {selected && (
              <p className="flex items-center gap-1.5
                text-xs text-emerald-400 mt-1">

                <CheckCircle size={13} />
                Document selected
              </p>
            )}
          </div>
        </header>

        {error && (
          <div className="mx-5 mt-4 p-3
            bg-red-500/10 border border-red-500/20
            text-red-400 text-sm rounded-xl">

            {error}

            <button
              onClick={() => setError("")}
              className="float-right font-bold"
            >
              ×
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto
          min-h-80 px-5 py-8">

          <div className="max-w-4xl mx-auto">

            {(loading || historyLoading) ? (
              <div className="flex justify-center py-16">
                <LoaderCircle
                  className="animate-spin text-indigo-400"
                  size={30}
                />
              </div>
            ) : !selected ? (
              <div className="text-center py-24">

                <div className="w-20 h-20 mx-auto
                  rounded-3xl bg-indigo-500/10 flex
                  items-center justify-center mb-6">

                  <BookOpen
                    size={36}
                    className="text-indigo-400"
                  />
                </div>

                <h2 className="text-2xl font-bold">
                  Welcome to StudyAI
                </h2>

                <p className="text-slate-400 mt-3">
                  Upload a PDF to start learning with AI.
                </p>
              </div>
            ) : messages.length === 0 && !asking ? (
              <div className="text-center py-16">

                <Sparkles
                  size={40}
                  className="mx-auto text-indigo-400 mb-5"
                />

                <h2 className="text-2xl font-semibold">
                  What would you like to learn?
                </h2>

                <p className="text-slate-400 mt-2">
                  Ask questions about your uploaded notes.
                </p>

                <div className="grid sm:grid-cols-2
                  gap-3 mt-8 max-w-xl mx-auto">

                  {[
                    "Explain the main concepts.",
                    "Summarize the key points.",
                    "Explain an important topic.",
                    "What should I focus on?",
                  ].map((item) => (
                    <button
                      key={item}
                      disabled={busy}
                      onClick={() => setQuestion(item)}
                      className="bg-slate-900 border
                        border-slate-800 rounded-xl
                        p-4 text-sm text-left
                        hover:border-indigo-500"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                />
              ))
            )}

            {asking && (
              <div className="flex items-center gap-3
                text-indigo-400 bg-slate-900
                border border-slate-800
                rounded-xl p-4 w-fit">

                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />

                Searching your notes and generating an answer...
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        <div className="p-5 border-t border-slate-800">
          <form
            onSubmit={askQuestion}
            className="max-w-4xl mx-auto flex
              items-center gap-3 bg-slate-900
              border border-slate-700 rounded-2xl
              p-3 focus-within:border-indigo-500"
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={!selected || busy}
              maxLength={2000}
              placeholder="Ask anything about your notes..."
              aria-label="Ask your document"
              className="flex-1 min-w-0 bg-transparent
                outline-none px-2 py-2 text-sm"
            />

            <button
              type="submit"
              disabled={
                !selected || busy || !question.trim()
              }
              aria-label="Send question"
              className="bg-indigo-600 hover:bg-indigo-500
                p-3 rounded-xl"
            >
              {asking ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <Send size={20} />
              )}
            </button>
          </form>

          <p className="text-center text-xs
            text-slate-500 mt-3">

            Powered by Gemini · ChromaDB · RAG
          </p>
        </div>
      </main>
    </div>
  );
}