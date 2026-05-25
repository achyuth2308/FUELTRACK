import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export function useSocket(vehicleId) {
  const socketRef = useRef(null);
  const [latestPoint, setLatestPoint] = useState(null);

  useEffect(() => {
    setLatestPoint(null);
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000');
    socketRef.current = socket;

    if (vehicleId) {
      socket.emit('subscribe:vehicle', vehicleId);
    }

    socket.on('telemetry:update', (payload) => {
      setLatestPoint(payload);
    });

    return () => {
      if (vehicleId) {
        socket.emit('unsubscribe:vehicle', vehicleId);
      }
      socket.disconnect();
    };
  }, [vehicleId]);

  return latestPoint;
}