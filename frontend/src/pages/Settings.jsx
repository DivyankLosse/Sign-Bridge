import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { User, Settings as SettingsIcon, Globe, Save } from 'lucide-react';
import Button from '../components/ui/Button';

const inputClass =
    'w-full rounded-lg border border-outline bg-surface px-4 py-3 text-ink placeholder:text-subtle focus:border-primary focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary';

const Settings = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState({ full_name: user?.full_name || '' });
    const [preferences, setPreferences] = useState({
        language: 'en-US',
        sign_language: 'asl',
        theme: 'dark'
    });
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetchPrefs = async () => {
            try {
                const prefs = await userService.getPreferences();
                if (prefs) setPreferences(prefs);
            } catch {
                // Keep defaults if preferences cannot be loaded.
            }
        };
        fetchPrefs();
    }, []);

    const handleSave = async () => {
        setLoading(true);
        try {
            await userService.updateProfile(profile);
            await userService.updatePreferences(preferences);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch {
            setSaved(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl animate-fade-in p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                    <h1 className="flex items-center gap-3 font-headline text-3xl tracking-tight text-ink md:text-4xl">
                        <SettingsIcon aria-hidden="true" className="h-7 w-7 text-primary" />
                        Account settings
                    </h1>
                    <p className="text-muted">Change your display name and translation language.</p>
                </div>
                <Button onClick={handleSave} disabled={loading} className="self-start md:self-auto">
                    {loading
                        ? <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-background/40 border-t-background" />
                        : <Save aria-hidden="true" className="h-4 w-4" />}
                    {saved ? "Saved" : "Save changes"}
                </Button>
            </header>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <section className="surface-panel rounded-xl p-6">
                    <h2 className="mb-6 flex items-center gap-2 font-headline text-xl text-ink">
                        <User aria-hidden="true" className="h-5 w-5 text-primary" /> Profile
                    </h2>

                    <div className="space-y-5">
                        <div>
                            <label htmlFor="settings-email" className="mb-2 block text-sm font-medium text-ink">Email address</label>
                            <input
                                id="settings-email"
                                type="email"
                                value={user?.email || ''}
                                disabled
                                className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-soft px-4 py-3 text-muted"
                            />
                        </div>
                        <div>
                            <label htmlFor="settings-name" className="mb-2 block text-sm font-medium text-ink">Display name</label>
                            <input
                                id="settings-name"
                                type="text"
                                autoComplete="name"
                                value={profile.full_name}
                                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                                className={inputClass}
                            />
                        </div>
                    </div>
                </section>

                <section className="surface-panel rounded-xl p-6">
                    <h2 className="mb-6 flex items-center gap-2 font-headline text-xl text-ink">
                        <Globe aria-hidden="true" className="h-5 w-5 text-primary" /> Translation
                    </h2>
                    <div>
                        <label htmlFor="settings-sign-language" className="mb-2 block text-sm font-medium text-ink">Sign language</label>
                        <select
                            id="settings-sign-language"
                            value={preferences.sign_language}
                            onChange={(e) => setPreferences({ ...preferences, sign_language: e.target.value })}
                            className={inputClass}
                        >
                            <option value="asl">American Sign Language (ASL)</option>
                        </select>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Settings;
