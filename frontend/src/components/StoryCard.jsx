import { MessageCircle, User } from "lucide-react";
import VoteButtons from "./VoteButtons";

/**
 * StoryCard component displays a comic strip preview with engagement metrics
 * @param {Object} props
 * @param {Object} props.story - Story object with images, author, engagement data
 * @param {Function} props.onClick - Handler for card click to navigate to detail
 * @param {Function} props.onVoteChange - Optional callback when vote changes
 */
export default function StoryCard({ story, onClick, onVoteChange }) {
    // Format timestamp to relative time
    const formatTimestamp = (date) => {
        const now = new Date();
        const storyDate = new Date(date);
        const diffMs = now - storyDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return storyDate.toLocaleDateString();
    };

    // Get first image as preview
    const previewImage = story.images?.[0]?.url;
    const authorName = story.author?.username || story.author?.email || "Anonymous";
    const commentCount = story.commentCount || 0;

    return (
        <div
            className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-700 transition-colors cursor-pointer"
            onClick={onClick}
        >
            {/* Author Header */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <p className="text-white font-medium">{authorName}</p>
                        <p className="text-gray-400 text-sm">{formatTimestamp(story.createdAt)}</p>
                    </div>
                </div>
            </div>

            {/* Comic Preview Image */}
            {previewImage && (
                <div className="w-full aspect-video bg-zinc-950">
                    <img
                        src={previewImage}
                        alt={story.title || "Comic strip"}
                        className="w-full h-full object-contain"
                    />
                </div>
            )}

            {/* Engagement Metrics */}
            <div className="p-4 border-t border-zinc-800">
                <div className="flex items-center gap-6 text-gray-400">
                    <div onClick={(e) => e.stopPropagation()}>
                        <VoteButtons
                            storyId={story._id}
                            initialUpvotes={story.upvotes || 0}
                            initialDownvotes={story.downvotes || 0}
                            initialUserVote={story.userVote || null}
                            onVoteChange={onVoteChange}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-sm font-medium">{commentCount}</span>
                    </div>
                </div>

                {/* Title and Description */}
                {story.title && (
                    <div className="mt-3">
                        <h3 className="text-white font-semibold">{story.title}</h3>
                        {story.description && (
                            <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                                {story.description}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
