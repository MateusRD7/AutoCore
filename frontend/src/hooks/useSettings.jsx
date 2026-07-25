import { useState, useEffect, useCallback } from 'react';
import { settingsAPI } from '../services/api';

export function useSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const response = await settingsAPI.getAll();
      const data = response.data;
      setSettings(data);


      if (data.workshop_name) {
        localStorage.setItem('workshop_name', data.workshop_name);
      }
      if (data.workshop_type) {
        localStorage.setItem('workshop_type', data.workshop_type);
      }


      document.title = data.workshop_name || 'Oficina Mecânica';
    } catch {

      const name = localStorage.getItem('workshop_name');
      if (name) {
        document.title = name;
        setSettings({ workshop_name: name, workshop_type: localStorage.getItem('workshop_type') });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return { settings, loading, reload: loadSettings };
}
