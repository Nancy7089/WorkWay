import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { authApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import './Profile.css';

function parseCommaList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function Profile() {
  const { user } = useAuth();

  const [targetRoles, setTargetRoles] = useState('');
  const [skills, setSkills] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry-level');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [bio, setBio] = useState('');

  const [isLoading, setIsLoading] = useState(() => Boolean(user));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      return;
    }

    let isCancelled = false;

    async function fetchProfile() {
      try {
        const data = await authApi.getProfile();
        if (isCancelled) return;

        const profile = data.user?.profile;

        if (profile) {
          setTargetRoles((profile.targetRoles || []).join(', '));
          setSkills((profile.skills || []).join(', '));
          setExperienceLevel(profile.experienceLevel || 'Entry-level');
          setMinSalary(profile.minSalary ?? '');
          setMaxSalary(profile.maxSalary ?? '');
          setBio(profile.bio || '');
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Failed to load profile');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      isCancelled = true;
    };
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setIsSaving(true);

    try {
      const payload = {
        targetRoles: parseCommaList(targetRoles),
        skills: parseCommaList(skills),
        experienceLevel,
        minSalary,
        maxSalary,
        bio,
      };

      const data = await authApi.updateProfile(payload);
      setMessage(data.message || 'Profile saved successfully');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="profile-container">
        <div className="profile-card">
          <p className="profile-loading">Loading your career profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <h2>Career Profile</h2>
          <p className="profile-subtitle">
            Tell WorkWay about your goals so we can match you with the right roles.
          </p>
          <div className="profile-account-pill">
            <span>{user.name || 'User'}</span>
            <span>•</span>
            <span>{user.email}</span>
          </div>
        </div>

        {message && <div className="profile-alert profile-alert-success">{message}</div>}
        {error && <div className="profile-alert profile-alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="profile-field">
            <label htmlFor="targetRoles">Target Roles</label>
            <input
              id="targetRoles"
              type="text"
              placeholder="e.g. Frontend Developer, Full Stack Engineer"
              value={targetRoles}
              onChange={(e) => setTargetRoles(e.target.value)}
            />
            <span className="profile-hint">Separate multiple roles with commas.</span>
          </div>

          <div className="profile-field">
            <label htmlFor="skills">Skills</label>
            <input
              id="skills"
              type="text"
              placeholder="e.g. React, Node.js, PostgreSQL, JavaScript"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            <span className="profile-hint">Separate multiple skills with commas.</span>
          </div>

          <div className="profile-field">
            <label htmlFor="experienceLevel">Experience Level</label>
            <select
              id="experienceLevel"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="Entry-level">Entry-level</option>
              <option value="Internship">Internship</option>
              <option value="Mid-level">Mid-level</option>
              <option value="Senior">Senior</option>
            </select>
          </div>

          <div className="profile-row">
            <div className="profile-field">
              <label htmlFor="minSalary">Min Salary</label>
              <input
                id="minSalary"
                type="number"
                min="0"
                placeholder="e.g. 60000"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="maxSalary">Max Salary</label>
              <input
                id="maxSalary"
                type="number"
                min="0"
                placeholder="e.g. 120000"
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
              />
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="bio">Career Bio</label>
            <textarea
              id="bio"
              rows="4"
              placeholder="Share a short summary about your background and what you're looking for..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <button type="submit" className="profile-submit-btn" disabled={isSaving}>
            {isSaving ? 'Saving Profile...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
