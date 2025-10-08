import React, { useState, useEffect } from "react";

const API_URL = "http://localhost:1337/api";

const StrapiExample = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newArticle, setNewArticle] = useState({
    title: "",
    description: "",
    cover: "",
  });

  // Fetch articles from Strapi
  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/articles?populate=*`);
      const data = await response.json();
      setArticles(data.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching articles:", err);
      setError("Failed to fetch articles. Make sure Strapi is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let coverId = null;

      // Upload image if provided
      if (newArticle.cover) {
        const formData = new FormData();
        formData.append("files", newArticle.cover);

        const uploadRes = await fetch(`${API_URL.replace("/api", "")}/api/upload`, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          console.error("Upload failed:", err);
          return;
        }

        const uploaded = await uploadRes.json();
        console.log("Uploaded:", uploaded);
        coverId = uploaded[0]?.id;
      }

      // Create article
      const response = await fetch(`${API_URL}/articles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: {
            title: newArticle.title,
            description: newArticle.description,
            cover: coverId,
          },
        }),
      });

      if (response.ok) {
        setNewArticle({ title: "", description: "", cover: "" });
        fetchArticles();
      } else {
        console.error("Failed to create article:", await response.json());
      }
    } catch (err) {
      console.error("Error creating article:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/articles/${id}`, { method: "DELETE" });
      fetchArticles();
    } catch (err) {
      console.error("Error deleting article:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-xl text-gray-600">Loading articles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          Strapi CMS + React Integration
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Create Article Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Create New Article</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={newArticle.title}
                onChange={(e) =>
                  setNewArticle({ ...newArticle, title: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={newArticle.description}
                onChange={(e) =>
                  setNewArticle({ ...newArticle, description: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="4"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cover Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewArticle({ ...newArticle, cover: e.target.files[0] })
                }
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Article
            </button>
          </form>
        </div>

        {/* Articles List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Articles</h2>

          {articles.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              No articles found. Create your first article above!
            </div>
          ) : (
            articles.map((article) => {
              const a = article; // no .attributes needed
              const imageUrl = a.cover?.url
                ? `http://localhost:1337${a.cover.url}`
                : null;

              return (
                <div
                  key={a.id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={a.cover?.alternativeText || a.title}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}

                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {a.title || "Untitled"}
                  </h3>

                  <p className="text-gray-600">
                    {a.description || "No description"}
                  </p>

                  <p className="text-sm text-gray-400 mt-2">ID: {a.id}</p>

                  <button
                    onClick={() => handleDelete(a.id)}
                    className="mt-3 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default StrapiExample;
