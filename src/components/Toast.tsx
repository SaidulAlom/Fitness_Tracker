"use client";

import { useEffect, useState } from 'react';

export default function Toast() {
  const [message, setMessage] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    // show any toast queued from a previous page (e.g. startPlan redirect)
    const pending = localStorage.getItem('forgefit_pending_toast');
    if (pending) {
      localStorage.removeItem('forgefit_pending_toast');
      setMessage(pending);
      setShow(true);
      setTimeout(() => setShow(false), 2600);
    }

    const handleToast = (e: any) => {
      setMessage(e.detail);
      setShow(true);
      setTimeout(() => setShow(false), 2600);
    };

    window.addEventListener('showToast', handleToast);
    return () => window.removeEventListener('showToast', handleToast);
  }, []);

  return (
    <div className={`toast ${show ? 'show' : ''}`}>
      {message}
    </div>
  );
}
