import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { ArrowLeft, User, Clock, Loader2, Lock } from "lucide-react";
import { storyService } from "../services/storyService";
import VoteButtons from "../components/VoteButtons";
import CommentSection from "../components/CommentSection";

/**
 * StoryDetailPage component displays full story with all panels and interactions
 * @param {Object} props
 * @param {string} props.storyId - Story ID from route parameter
 * @param {Function} props.onBack - Callback to navigate back
 */
export default function StoryDetailPage({ storyId, onBack }) {
    const { getAccessTokenSilently, isAuthenticated, user } = useAuth0();
    const [story, setStory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [accessDenied, setAccessDenied] = useState(false);

    // Fetch story details
    useEffect(() => {
        const fetchStory = async () => {
            try {
                setLoading(true);
                setError(null);
                setAccessDenied(false);

                const getToken = isAuthenticated ? getAccessTokenSilently : null;
                const response = await storyService.getStoryById(storyId, getToken);

                if (response.success) {
                    setStory(response.story);
                }
            } catch (err) {
                console.error("Error fetching story:", err);

                // Check if it's an access denied error
                if (err.message.includes("Access denied") || err.message.includes("403")) {
                    setAccessDenied(true);
                } else {
                    setError(err.message || "Failed to load story");
                }
            } finally {
                setLoading(false);
            }
        };

        if (storyId) {
            fetchStory();
        }
    }, [storyId, isAuthenticated, getAccessTokenSilently]);

    // Handle vote change
    const handleVoteChange = (voteData) => {
        if (story) {
            setStory({
                ...story,
                upvotes: voteData.upvotes,
                downvotes: voteData.downvotes,
                userVote: voteData.userVote,
            });
        }
    };

    // Format timestamp
    const formatTimestamp = (date) => {
        const storyDate = new Date(date);
        return storyDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Check if current user is the author
    const isAuthor = () => {
        if (!isAuthenticated || !user || !story) return false;
        return story.author?._id === user.sub || story.author?.id === user.sub;
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-400">Loading story...</p>
                </div>
            </div>
        );
    }

    // Access denied state
    if (accessDenied) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center max-w-md">
                    <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold text-white mb-2">
                        Access Denied
                    </h2>
                    <p className="text-gray-400 mb-6">
                        This story is private and you don't have permission to view it.
                    </p>
                    <button
                        onClick={onBack}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center max-w-md">
                    <div className="text-red-500 text-5xl mb-4">⚠️</div>
                    <h2 className="text-xl font-semibold text-white mb-2">
                        Oops! Something went wrong
                    </h2>
                    <p className="text-gray-400 mb-4">{error}</p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                            Try Again
                        </button>
                        <button
                            onClick={onBack}
                            className="px-6 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // No story found
    if (!story) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-400">Story not found</p>
                    <button
                        onClick={onBack}
                        className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Back Button */}
            <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
            >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Feed</span>
            </button>

            {/* Story Header */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
                {/* Author Info */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <p className="text-white font-medium">
                            {story.author?.username || story.author?.email || "Anonymous"}
                        </p>
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Clock className="w-4 h-4" />
                            <span>{formatTimestamp(story.createdAt)}</span>
                        </div>
                    </div>
                    {isAuthor() && (
                        <span className="ml-auto px-3 py-1 bg-blue-900/30 border border-blue-800 text-blue-400 text-sm rounded-full">
                            Your Story
                        </span>
                    )}
                    {story.visibility === "private" && (
                        <span className="ml-auto px-3 py-1 bg-zinc-800 border border-zinc-700 text-gray-400 text-sm rounded-full flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Private
                        </span>
                    )}
                </div>

                {/* Title and Description */}
                <h1 className="text-3xl font-bold text-white mb-2">{story.title}</h1>
                {story.description && (
                    <p className="text-gray-400 text-lg">{story.description}</p>
                )}
            </div>

            {/* Comic Panels */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-semibold text-white mb-4">Comic Panels</h2>
                <div className="space-y-4">
                    {story.images && story.images.length > 0 ? (
                        story.images.map((image, index) => (
                            <div
                                key={index}
                                className="bg-zinc-950 rounded-lg overflow-hidden"
                            >
                                <img
                                    src={image.url}
                                    alt={`Panel ${index + 1}`}
                                    className="w-full h-auto"
                                />
                                <div className="p-2 text-center">
                                    <span className="text-gray-500 text-sm">
                                        Panel {index + 1} of {story.images.length}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-400 text-center py-8">No images available</p>
                    )}
                </div>
            </div>

            {/* Engagement Section */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
                <VoteButtons
                    storyId={story._id}
                    initialUpvotes={story.upvotes || 0}
                    initialDownvotes={story.downvotes || 0}
                    initialUserVote={story.userVote || null}
                    onVoteChange={handleVoteChange}
                />
            </div>

            {/* Comments Section */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
                <CommentSection storyId={story._id} />
            </div>
        </div>
    );
}
