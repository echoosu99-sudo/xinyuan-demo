import { useEffect, useState } from 'react';

const key = 'xinyuan-v06-shared-demo-v1';
function valid(value) {
  return value && Array.isArray(value.appointments) && Array.isArray(value.invitations) && Array.isArray(value.counselors);
}

export function useDemoStore(initialAppointments, initialCounselors) {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (valid(saved)) return saved;
    } catch {}
    return { appointments: initialAppointments, invitations: [], counselors: initialCounselors };
  });

  useEffect(() => { localStorage.setItem(key, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    const listener = event => {
      if (event.key !== key || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue);
        if (valid(next)) setData(next);
      } catch {}
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }, []);

  const setAppointments = updater => setData(current => ({
    ...current,
    appointments: typeof updater === 'function' ? updater(current.appointments) : updater
  }));
  const setInvitations = updater => setData(current => ({
    ...current,
    invitations: typeof updater === 'function' ? updater(current.invitations) : updater
  }));
  const setCounselors = updater => setData(current => ({
    ...current,
    counselors: typeof updater === 'function' ? updater(current.counselors) : updater
  }));

  return [data.appointments, setAppointments, data.invitations, setInvitations, data.counselors, setCounselors];
}
