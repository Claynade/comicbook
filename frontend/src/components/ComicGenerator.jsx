import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Loader2, Sparkles, Image as ImageIcon } from "lucide-react";
import { aiService } from "../services/aiService";
import { storyService } from "../services/storyService";

export default function ComicGenerator() {
  const { isAuthenticated, getAccessTokenSilently, loginWithRedirect } = useAuth0();

  // Form state
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [panels, setPanels] = useState(4);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("public");

  // Generation state
  const [generatedImages, setGeneratedImages] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Handle generate comic
  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      loginWithRedirect();
      return;
    }

    // Validate prompt
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    try {
      setGenerating(true);
      setError(null);
      setSuccess(false);

      const response = await aiService.generateComicImage(
        getAccessTokenSilently,
        prompt.trim(),
        provider,
        panels
      );

      if (response.success && response.images) {
        setGeneratedImages(response.images);
      } else {
        throw new Error("Failed to generate images");
      }
    } catch (err) {
      console.error("Error generating comic:", err);
      setError(err.message || "Failed to generate comic");
    } finally {
      setGenerating(false);
    }
  };

  // Handle publish story
  const handlePublish = async () => {
    if (!isAuthenticated) {
      loginWithRedirect();
      return;
    }

    // Validate
    if (!title.trim()) {
      setError("Please enter a title");
      return;
    }

    if (generatedImages.length === 0) {
      setError("Please generate a comic first");
      return;
    }

    try {
      setPublishing(true);
      setError(null);

      const storyData = {
        title: title.trim(),
        description: description.trim() || undefined,
        images: generatedImages,
        visibility,
      };

      const response = await storyService.createStory(
        getAccessTokenSilently,
        storyData
      );

      if (response.success) {
        setSuccess(true);
        // Reset form
        setPrompt("");
        setTitle("");
        setDescription("");
        setGeneratedImages([]);

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error publishing story:", err);
      setError(err.message || "Failed to publish story");
    } finally {
      setPublishing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 text-center">
        <h3 className="text-white text-2xl font-bold mb-4">Create Comics</h3>
        <p className="text-gray-400 mb-6">Sign in to start creating AI-generated comics</p>
        <button
          onClick={() => loginWithRedirect()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
      <h3 className="text-white text-2xl font-bold mb-6 flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-blue-500" />
        Create Comic Strip
      </h3>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} className="space-y-4 mb-6">
        {/* Prompt Input */}
        <div>
          <label className="block text-white font-medium mb-2">
            Comic Prompt *
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your comic story... (e.g., 'A cat and dog become best friends')"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
            rows={3}
            maxLength={500}
            disabled={generating}
          />
          <p className="text-xs text-gray-500 mt-1">{prompt.length}/500 characters</p>
        </div>

        {/* Provider Selection */}
        <div>
          <label className="block text-white font-medium mb-2">
            AI Provider
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            disabled={generating}
          >
            <option value="gemini">Gemini (Google)</option>
            <option value="openrouter">OpenRouter</option>
          </select>
        </div>

        {/* Panel Count */}
        <div>
          <label className="block text-white font-medium mb-2">
            Number of Panels: {panels}
          </label>
          <input
            type="range"
            min="1"
            max="6"
            value={panels}
            onChange={(e) => setPanels(parseInt(e.target.value))}
            className="w-full"
            disabled={generating}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1 panel</span>
            <span>6 panels</span>
          </div>
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          disabled={generating || !prompt.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5" />
              <span>Generate Comic</span>
            </>
          )}
        </button>
      </form>

      {/* Preview Area */}
      {generatedImages.length > 0 && (
        <div className="border-t border-zinc-800 pt-6 space-y-4">
          <h4 className="text-white text-xl font-semibold">Preview</h4>

          {/* Generated Images Grid */}
          <div className="grid grid-cols-2 gap-4">
            {generatedImages.map((image, index) => (
              <div key={index} className="bg-zinc-950 rounded-lg overflow-hidden">
                <img
                  src={image.url}
                  alt={`Panel ${index + 1}`}
                  className="w-full h-auto"
                />
              </div>
            ))}
          </div>

          {/* Publish Form */}
          <div className="space-y-4 mt-6">
            <div>
              <label className="block text-white font-medium mb-2">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your comic a title"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                maxLength={100}
                disabled={publishing}
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description for your comic"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                rows={2}
                maxLength={500}
                disabled={publishing}
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                disabled={publishing}
              >
                <option value="public">Public - Everyone can see</option>
                <option value="private">Private - Only you can see</option>
              </select>
            </div>

            {/* Publish Button */}
            <button
              onClick={handlePublish}
              disabled={publishing || !title.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
            >
              {publishing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <span>Publish Story</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-4 bg-red-900/20 border border-red-800 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mt-4 bg-green-900/20 border border-green-800 rounded-lg p-4">
          <p className="text-green-400">Story published successfully! 🎉</p>
        </div>
      )}
    </div>
  );
}
