import React, { useEffect, useMemo, useState } from "react";

const API = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Crear
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [creating, setCreating] = useState(false);

  // Editar
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    // Leer datos al cargar el componente
    const fetchPosts = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API}?_limit=15`);
        if (!res.ok) throw new Error(`Fallo al leer: ${res.status}`);
        const data = await res.json();
        setPosts(data);
      } catch (err) {
        setError(err.message || "Error desconocido al leer posts");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const canCreate = useMemo(() => newTitle.trim() && newBody.trim(), [newTitle, newBody]);

  const handleCreate = async () => {
    if (!canCreate || creating) return;
    setCreating(true);
    setError("");
    try {
      const payload = { title: newTitle.trim(), body: newBody.trim(), userId: 1 };
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Fallo al crear: ${res.status}`);
      const created = await res.json();
      // JSONPlaceholder devuelve id 101; lo insertamos al inicio
      setPosts((prev) => [{ ...payload, id: created.id ?? Math.random() }, ...prev]);
      setNewTitle("");
      setNewBody("");
    } catch (err) {
      setError(err.message || "Error desconocido al crear post");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (post) => {
    setEditingId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditBody("");
  };

  const handleUpdate = async (id) => {
    if (!editTitle.trim() || !editBody.trim()) return;
    setUpdatingId(id);
    setError("");
    try {
      const original = posts.find((p) => p.id === id);
      const payload = { id, title: editTitle.trim(), body: editBody.trim(), userId: original?.userId ?? 1 };
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Fallo al actualizar: ${res.status}`);
      await res.json();
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, title: payload.title, body: payload.body } : p)));
      cancelEdit();
    } catch (err) {
      setError(err.message || "Error desconocido al actualizar post");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    const ok = window.confirm(`¿Seguro que quieres borrar el post #${id}?`);
    if (!ok) return;
    setDeletingId(id);
    setError("");
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Fallo al borrar: ${res.status}`);
      // JSONPlaceholder responde {}. Borramos localmente
      setPosts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) cancelEdit();
    } catch (err) {
      setError(err.message || "Error desconocido al borrar post");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-5xl mx-auto p-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">PROYECTO POST (CRUD + JSONPlaceholder)</h1>
          <span className="text-sm opacity-70">IronHack</span>
        </header>

        {/* Crear */}
        <section className="bg-white rounded-2xl shadow p-4 md:p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Crear nuevo post</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Título</label>
              <input
                className="w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2"
                placeholder="Escribe un título bonito"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={creating}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Contenido</label>
              <textarea
                className="w-full rounded-xl border px-3 py-2 h-28 resize-vertical focus:outline-none focus:ring-2"
                placeholder="¿Qué quieres contar?"
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                disabled={creating}
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-3">
              <button
                onClick={handleCreate}
                disabled={!canCreate || creating}
                className="rounded-2xl px-4 py-2 bg-black text-white disabled:opacity-40"
                title="crear"
              >
                {creating ? "Creando..." : "crear"}
              </button>
              <span className="text-sm opacity-70"></span>
            </div>
          </div>
        </section>

        {/* Estado global */}
        {error && (
          <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-red-900">{error}</div>
        )}
        {loading ? (
          <div className="text-center opacity-70">Cargando posts...</div>
        ) : (
          <section className="bg-white rounded-2xl shadow overflow-hidden">
            <div className="p-4 md:p-6 border-b">
              <h2 className="text-xl font-semibold">Listado de posts</h2>
              <p className="text-sm opacity-70"></p>
            </div>

            <ul className="divide-y">
              {posts.map((post) => (
                <li key={post.id} className="p-4 md:p-6">
                  {editingId === post.id ? (
                    <div className="grid gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Título</label>
                        <input
                          className="w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          disabled={updatingId === post.id}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Contenido</label>
                        <textarea
                          className="w-full rounded-xl border px-3 py-2 h-24 resize-vertical focus:outline-none focus:ring-2"
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          disabled={updatingId === post.id}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(post.id)}
                          className="rounded-2xl px-4 py-2 bg-emerald-600 text-white disabled:opacity-40"
                          disabled={updatingId === post.id || !editTitle.trim() || !editBody.trim()}
                          title="actualizar"
                        >
                          {updatingId === post.id ? "Actualizando..." : "actualizar"}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="rounded-2xl px-4 py-2 border"
                          disabled={updatingId === post.id}
                        >
                          cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-lg font-semibold leading-snug">
                          #{post.id} · {post.title}
                        </h3>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => startEdit(post)}
                            className="rounded-2xl px-3 py-1.5 border"
                            title="editar"
                          >
                            editar
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="rounded-2xl px-3 py-1.5 bg-rose-600 text-white disabled:opacity-40"
                            disabled={deletingId === post.id}
                            title="borrar"
                          >
                            {deletingId === post.id ? "Borrando..." : "borrar"}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm opacity-80 whitespace-pre-wrap">{post.body}</p>
                    </div>
                  )}
                </li>
              ))}

              {posts.length === 0 && !loading && (
                <li className="p-6 text-center opacity-70">No hay posts para mostrar.</li>
              )}
            </ul>
          </section>
        )}

        <footer className="text-xs text-center opacity-60 mt-8">
          Hecho con ❤ 
        </footer>
      </div>
    </div>
  );
}
