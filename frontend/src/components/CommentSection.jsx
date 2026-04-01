import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Trash2, User, Loader2 } from "lucide-react";
import { commentService } from "../services/commentService";
import CommentInput from "./CommentInput";

/**
 * CommentSection component displays comments with author info and delete functionality
 * @param {Object} props
 * @param {string} props.storyId - Story ID to fetch comments for
 */
export default function CommentSection({ storyId }) {
    const { user, isAuthenticated, getAccessTokenSilently } = useAuth0();
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    const COMMENTS_PER_PAGE = 10;

    // Fetch comments
    const fetchComments = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await commentService.getComments(storyId);

            if (response.success) {
                const allComments = response.comments || [];
                setComments(allComments);
                setHasMore(allComments.length > COMMENTS_PER_PAGE);
            }
        } catch (err) {
            console.error("Error fetching comments:", err);
            setError(err.message || "Failed to load comments");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComments();
    }, [storyId]);

    // Handle new comment added
    const handleCommentAdded = (newComment) => {
        setComments((prev) => [newComment, ...prev]);
    };

    // Handle delete comment
    const handleDelete = async (commentId) => {
        if (!window.confirm("Are you sure you want to delete this comment?")) {
            return;
        }

        try {
            setDeletingId(commentId);

            const response = await commentService.deleteComment(
                getAccessTokenSilently,
                storyId,
                commentId
            );

            if (response.success) {
                setComments((prev) => prev.filter((c) => c._id !== commentId));
            }
        } catch (err) {
            console.error("Error deleting comment:", err);
            alert(err.message || "Failed to delete comment");
        } finally {
            setDeletingId(null);
        }
    };

    // Format timestamp
    const formatTimestamp = (date) => {
        const now = new Date();
        const commentDate = new Date(date);
        const diffMs = now - commentDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return commentDate.toLocaleDateString();
    };

    // Check if user owns a comment
    const isCommentOwner = (comment) => {
        if (!isAuthenticated || !user) return false;
        return comment.author?._id === user.sub || comment.author?.id === user.sub;
    };

    // Get visible comments based on pagination
    const visibleComments = comments.slice(0, page * COMMENTS_PER_PAGE);
    const canLoadMore = comments.length > visibleComments.length;

    return (
        <div className="space-y-6">
            {/* Comment Input */}
            <CommentInput storyId={storyId} onCommentAdded={handleCommentAdded} />

            {/* Comments Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">
                    Comments ({comments.length})
                </h3>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-center">
                    <p className="text-red-400">{error}</p>
                    <button
                        onClick={fetchComments}
                        className="mt-2 text-sm text-red-300 underline hover:text-red-200"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && comments.length === 0 && (
                <div className="text-center py-8">
                    <p className="text-gray-400">No comments yet. Be the first to comment!</p>
                </div>
            )}

            {/* Comments List */}
            {!loading && !error && visibleComments.length > 0 && (
                <div className="space-y-4">
                    {visibleComments.map((comment) => (
                        <div
                            key={comment._id}
                            className="bg-zinc-900 border border-zinc-800 rounded-lg p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                {/* Author Info */}
                                <div className="flex items-start gap-3 flex-1">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                                        <User className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="text-white font-medium">
                                                {comment.author?.username ||
                                                    comment.author?.email ||
                                                    "Anonymous"}
                                            </p>
                                            <span className="text-gray-500 text-sm">•</span>
                                            <p className="text-gray-400 text-sm">
                                                {formatTimestamp(comment.createdAt)}
                                            </p>
                                        </div>
                                        <p className="text-gray-300 whitespace-pre-wrap break-words">
                                            {comment.content}
                                        </p>
                                    </div>
                                </div>

                                {/* Delete Button */}
                                {isCommentOwner(comment) && (
                                    <button
                                        onClick={() => handleDelete(comment._id)}
                                        disabled={deletingId === comment._id}
                                        className="text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Delete comment"
                                    >
                                        {deletingId === comment._id ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Trash2 className="w-5 h-5" />
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Load More Button */}
            {canLoadMore && (
                <div className="text-center">
                    <button
                        onClick={() => setPage((p) => p + 1)}
                        className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors"
                    >
                        Load More Comments
                    </button>
                </div>
            )}
        </div>
    );
}
