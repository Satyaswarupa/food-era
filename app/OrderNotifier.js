'use client';

import { useEffect, useRef, useState } from 'react';
import { getSocket } from './lib/socketClient';
import { ORDER_STATUSES } from './lib/orderStatus';

function statusLabel(status) {
  return ORDER_STATUSES.find((item) => item.value === status)?.label || status;
}

function playBeep(repeat = 2) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const ctx = new AudioContextClass();
  const start = ctx.currentTime;

  for (let i = 0; i < repeat; i += 1) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    const t = start + i * 0.35;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.start(t);
    osc.stop(t + 0.22);
  }
}

export default function OrderNotifier({ role, userId }) {
  const [message, setMessage] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => null);
    }
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const notify = (text, beeps) => {
      setMessage(text);
      playBeep(beeps);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(text);
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setMessage(''), 3000);
    };

    const onNewOrder = () => {
      if (role === 'admin') {
        notify('New order received', 4);
      }
    };

    const onStatus = (payload) => {
      if (role !== 'user') return;
      if (!payload?.userId || payload.userId !== userId) return;
      notify(`Order #${payload.orderId.slice(-6)} is ${statusLabel(payload.status)}`, 2);
    };

    socket.on('order:new', onNewOrder);
    socket.on('order:status', onStatus);

    return () => {
      socket.off('order:new', onNewOrder);
      socket.off('order:status', onStatus);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [role, userId]);

  if (!message) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-xl shadow-lg text-sm">
      {message}
    </div>
  );
}
