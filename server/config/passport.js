const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
const callbackURL = `${serverUrl}/api/auth/google/callback`;

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'mock',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock',
    callbackURL,
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails[0].value;
      const selectedRole = req.session?.oauthRole;

      if (selectedRole !== 'Manager' && selectedRole !== 'Engineer') {
        return done(new Error('Role selection required before OAuth'), false);
      }

      let user = await User.findOne({ googleId: profile.id });
      const profileData = {
        displayName: profile.displayName,
        email,
        avatar: profile.photos?.[0]?.value || '',
        role: selectedRole
      };

      if (!user) {
        user = await User.create({
          googleId: profile.id,
          ...profileData
        });
      } else {
        const updates = {};
        if (user.role !== selectedRole) updates.role = selectedRole;
        if (user.displayName !== profileData.displayName) updates.displayName = profileData.displayName;
        if (user.email !== profileData.email) updates.email = profileData.email;
        if (user.avatar !== profileData.avatar) updates.avatar = profileData.avatar;

        if (Object.keys(updates).length > 0) {
          user = await User.findByIdAndUpdate(user._id, updates, { new: true });
        }
      }

      if (req.session) {
        delete req.session.oauthRole;
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, false);
  }
});
