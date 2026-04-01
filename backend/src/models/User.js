import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    // Use Auth0 user id (string) as the primary _id for the user document
    _id: {
        type: String
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    stories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Story'
    }]
}, {
    timestamps: true,
    // expose virtuals (like `id`) when converting to JSON/object
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Provide an `id` virtual that maps to `_id` so consumers can use `user.id`
userSchema.virtual('id').get(function() {
    return this._id;
});

const User = mongoose.model('User', userSchema);

export default User;
