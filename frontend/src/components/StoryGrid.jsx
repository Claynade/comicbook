import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Lock, Globe, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { storyService } from "../services/storyService";

/**
 * StoryGrid component displays user's stories in a grid layout
 * @param {Object} props
 * @param {Array} props.stories - Array of story objects
 * @param {Function} props.onStoryClick - Callback when story is clicked
 * @param {Function} props.onStoryDeleted - Callback when story is deleted
 * @param {Function} props.onVisibilityChanged - Callback when visibility is changed
 */
export default function StoryGrid({
    stories,
    onStoryClick,
    onStoryDeleted,
    onVisibilityChanged,
}) {
    const { getAccessTokenSilently } = useAuth0();
    const [deletingId, setDeletingId] = useState(null);
    const [togglingId, setTogglingId] = useState(null);

    // Handle delete story
    const handleDelete = async (e, storyId) => {
        e.stopPropagation();

        if (!window.confirm("Are you sure you want to delete this story? This action cannot be undone.")) {
            return;
        }

        try {
            setDeletingId(storyId);

            const response = await storyService.deleteStory(getAccessTokenSilently, storyId);

            if (response.success) {
                if (onStoryDeleted) {
                    onStoryDeleted(storyId);
                }
            }
        } catch (err) {
            console.error("Error deleting story:", err);
            alert(err.message || "Failed to delete story");
        } finally {
            setDeletingId(null);
        }
    };

    // Handle toggle visibility
    const handleToggleVisibility = async (e, story) => {
        e.stopPropagation();

        const newVisibility = story.visibility === "public" ? "private" : "public";

        try {
            setTogglingId(story._id);

            const response = await storyService.updateVisibility(
                getAccessTokenSilently,
                story._id,
                newVisibility
            );

            if (response.success) {
                if (onVisibilityChanged) {
                    onVisibilityChanged(story._id, newVisibility);
                }
            }
        } catch (err) {
            console.error("Error updating visibility:", err);
            alert(err.message || "Failed to update visibility");
        } finally {
            setTogglingId(null);
        }
    };

    if (!stories || stories.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No stories yet</p>
                <p className="text-gray-500 text-sm mt-2">
                    Create your first comic to see it here!
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story) => (
                <div
                    key={story._id}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-700 transition-all cursor-pointer group"
                    onClick={() => onStoryClick && onStoryClick(story._id)}
                >
                    {/* Story Preview Image */}
                    <div className="relative aspect-video bg-zinc-950">
                        {story.images && story.images.length > 0 ? (
                            <img
                                src={story.images[0].url}
                                alt={story.title}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                                No Image
                            </div>
                        )}

                        {/* Visibility Badge */}
                        <div className="absolute top-2 right-2">
                            {story.visibility === "private" ? (
                                <span className="px-2 py-1 bg-zinc-900/90 border border-zinc-700 text-gray-300 text-xs rounded-full flex items-center gap-1">
                                    <Lock className="w-3 h-3" />
                                    Private
                                </span>
                            ) : (
                                <span className="px-2 py-1 bg-zinc-900/90 border border-zinc-700 text-gray-300 text-xs rounded-full flex items-center gap-1">
                                    <Globe className="w-3 h-3" />
                                    Public
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Story Info */}
                    <div className="p-4">
                        <h3 className="text-white font-semibold mb-1 line-clamp-1">
                            {story.title}
                        </h3>
                        {story.description && (
                            <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                                {story.description}
                            </p>
                        )}

                        {/* Engagement Stats */}
                        <div className="flex items-center gap-4 text-gray-500 text-sm mb-3">
                            <span>👍 {story.upvotes || 0}</span>
                            <span>👎 {story.downvotes || 0}</span>
                            <span>💬 {story.commentCount || 0}</span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <button
                                onClick={(e) => handleToggleVisibility(e, story)}
                                disabled={togglingId === story._id}
                                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-800 disabled:opacity-50 text-white text-sm rounded transition-colors"
                                title={story.visibility === "public" ? "Make Private" : "Make Public"}
                            >
                                {togglingId === story._id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : story.visibility === "public" ? (
                                    <>
                                        <EyeOff className="w-4 h-4" />
                                        <span>Hide</span>
                                    </>
                                ) : (
                                    <>
                                        <Eye className="w-4 h-4" />
                                        <span>Show</span>
                                    </>
                                )}
                            </button>

                            <button
                                onClick={(e) => handleDelete(e, story._id)}
                                disabled={deletingId === story._id}
                                className="px-3 py-2 bg-red-900/30 hover:bg-red-900/50 disabled:bg-red-900/20 disabled:opacity-50 text-red-400 rounded transition-colors"
                                title="Delete Story"
                            >
                                {deletingId === story._id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Trash2 className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
