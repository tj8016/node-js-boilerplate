const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SessionSchema = new Schema(
  {
    user: {type: Schema.Types.ObjectId, ref: 'users', required: true},
    device_id: {type: String, required: true, trim: true}, // unique per browser/device
    device_name: {type: String, trim: true}, // optional, human-readable (Chrome, iPhone Safari)
    user_agent: {type: String}, // optional, for security/analytics
    ip_address: {type: String}, // optional, for security/analytics
    city: {type: String}, // optional, geolocation
    country: {type: String},
    timezone: {type: String},
    refresh_token_hash: {type: String, required: true}, // hashed refresh token
    refresh_token_expiry: {type: Date, required: true}, // refresh token expiry date
    is_revoked: {type: Boolean, default: false}, // allow session revocation
    last_used_at: {type: Date, default: Date.now}, // last activity for this session
  },
  {timestamps: true},
);

// Auto-delete expired sessions
SessionSchema.index({refresh_token_expiry: 1}, {expireAfterSeconds: 0});

// Ensure one session per device per user
SessionSchema.index({user: 1, device_id: 1}, {unique: true});

const SessionModel = mongoose.model('sessions', SessionSchema);
module.exports = SessionModel;
