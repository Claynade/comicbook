import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { User, Loader2, Settings } from "lucide-react";
import { userService } from "../services/userService";
import StoryGrid from "../components/StoryGrid";

/**
 * ProfilePage component displays user profile and their stories
 * @param {Object} props
 * @param {Function} props.onStoryClick - Callback when a story is clicked
 */
export default function ProfilePage({ onStoryClick }) {
    const { user: auth0User, getAccessTokenSilently } = useAuth0();
    const [activeTab, setActiveTab] = useState("stories");
    const [userProfile, setUserProfile] = useState(null);
    const [stories, setStories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch user profile and stories
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch user stories
                const storiesResponse = await userService.getUserStories(getAccessTokenSilently);
                if (storiesResponse.success) {
                    setStories(storiesResponse.stories || []);
                }

                // Try to fetch user profile (may not exist yet)
                try {
                    const profileResponse = await userService.getCurrentUser(getAccessTokenSilently);
                    if (profileResponse.success) {
                        setUserProfile(profileResponse.user);
                    }
                } catch (profileErr) {
                    // Profile might not exist yet, use Auth0 data
                    console.log("Using Auth0 profile data");
                }
            } catch (err) {
                console.error("Error fetching profile data:", err);
                setError(err.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [getAccessTokenSilently]);

    // Handle story deleted
    const handleStoryDeleted = (storyId) => {
        setStories((prev) => prev.filter((s) => s._id !== storyId));
    };

    // Handle visibility changed
    const handleVisibilityChanged = (storyId, newVisibility) => {
        setStories((prev) =>
            prev.map((s) =>
                s._id === storyId ? { ...s, visibility: newVisibility } : s
            )
        );
    };

    // Get display name
    const displayName = userProfile?.username || auth0User?.name || auth0User?.email || "User";
    const displayEmail = userProfile?.email || auth0User?.email || "";

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-400">Loading profile...</p>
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
                        Failed to Load Profile
                    </h2>
                    <p className="text-gray-400 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Profile Header */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                        {auth0User?.picture ? (
                            <img
                                src={auth0User.picture}
                                alt={displayName}
                                className="w-full h-full rounded-full object-cover"
                            />
                        ) : (
                            <User className="w-12 h-12 text-white" />
                        )}
                    </div>

                    {/* Profile Info */}
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-white mb-2">{displayName}</h1>
                        <p className="text-gray-400 mb-4">{displayEmail}</p>

                        {/* Stats */}
                        <div className="flex gap-6 text-sm">
                            <div>
                                <span className="text-white font-semibold">{stories.length}</span>
                                <span className="text-gray-400 ml-1">
                                    {stories.length === 1 ? "Story" : "Stories"}
                                </span>
                            </div>
                            <div>
                                <span className="text-white font-semibold">
                                    {stories.filter((s) => s.visibility === "public").length}
                                </span>
                                <span className="text-gray-400 ml-1">Public</span>
                            </div>
                            <div>
                                <span className="text-white font-semibold">
                                    {stories.filter((s) => s.visibility === "private").length}
                                </span>
                                <span className="text-gray-400 ml-1">Private</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg mb-6">
                <div className="flex border-b border-zinc-800">
                    <button
                        onClick={() => setActiveTab("stories")}
                        className={`flex-1 px-6 py-4 font-medium transition-colors ${activeTab === "stories"
                                ? "text-white border-b-2 border-blue-500"
                                : "text-gray-400 hover:text-white"
                            }`}
                    >
                        My Stories
                    </button>
                    <button
                        onClick={() => setActiveTab("settings")}
                        className={`flex-1 px-6 py-4 font-medium transition-colors flex items-center justify-center gap-2 ${activeTab === "settings"
                                ? "text-white border-b-2 border-blue-500"
                                : "text-gray-400 hover:text-white"
                            }`}
                    >
                        <Settings className="w-4 h-4" />
                        Settings
                    </button>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                    {activeTab === "stories" ? (
                        <StoryGrid
                            stories={stories}
                            onStoryClick={onStoryClick}
                            onStoryDeleted={handleStoryDeleted}
                            onVisibilityChanged={handleVisibilityChanged}
                        />
                    ) : (
                        <div className="text-center py-12">
                            <Settings className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Settings Coming Soon
                            </h3>
                            <p className="text-gray-400">
                                Profile editing and preferences will be available here.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
