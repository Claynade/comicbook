import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Send, Loader2 } from "lucide-react";
import { commentService } from "../services/commentService";

/**
 * CommentInput component provides a textarea for submitting comments
 * @param {Object} props
 * @param {string} props.storyId - Story ID to comment on
 * @param {Function} props.onCommentAdded - Callback when comment is successfully added
 */
export default function CommentInput({ storyId, onCommentAdded }) {
    const { isAuthenticated, getAccessTokenSilently, loginWithRedirect } = useAuth0();
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Require authentication
        if (!isAuthenticated) {
            loginWithRedirect();
            return;
        }

        // Validate content
        const trimmedContent = content.trim();
        if (!trimmedContent) {
            setError("Comment cannot be empty");
            return;
        }

        if (trimmedContent.length > 500) {
            setError("Comment must be 500 characters or less");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await commentService.createComment(
                getAccessTokenSilently,
                storyId,
                trimmedContent
            );

            if (response.success) {
                // Clear input
                setContent("");

                // Notify parent component
                if (onCommentAdded) {
                    onCommentAdded(response.comment);
                }
            }
        } catch (err) {
            console.error("Error creating comment:", err);
            setError(err.message || "Failed to post comment");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        // Submit on Ctrl+Enter or Cmd+Enter
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            handleSubmit(e);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-center">
                <p className="text-gray-400 mb-3">Sign in to leave a comment</p>
                <button
                    onClick={() => loginWithRedirect()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                    Sign In
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="mb-3">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Write a comment... (Ctrl+Enter to submit)"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                    rows={3}
                    maxLength={500}
                    disabled={loading}
                />
                <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">
                        {content.length}/500 characters
                    </span>
                    {error && <span className="text-xs text-red-400">{error}</span>}
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading || !content.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Posting...</span>
                        </>
                    ) : (
                        <>
                            <Send className="w-4 h-4" />
                            <span>Post Comment</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
