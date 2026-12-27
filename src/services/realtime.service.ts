import { io, Socket } from 'socket.io-client';
import auth from '@react-native-firebase/auth';
import { BASE_URL } from '../config/env';

let socket: Socket | undefined;
let room: string | undefined;

/** اتصال واحد مشترك بين الدردشة والإشعارات وتحديثات المحتوى */
export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(BASE_URL, {
      transports: ['websocket'],
      auth: cb => {
        const user = auth().currentUser;
        if (!user) return cb({});
        user.getIdToken().then(token => cb({ token }), () => cb({}));
      },
    });
    // إعادة الانضمام للغرفة بعد انقطاع الاتصال
    socket.on('connect', () => room && socket?.emit('join_chat', room));
  }
  return socket;
};

export const joinUserRoom = (uid: string | undefined) => {
  if (room === uid) return;
  room = uid;
  const current = getSocket();
  if (current.connected) {
    // اتصال جديد حتى تُرسل هوية المستخدم الحالي ويخرج من غرفة المستخدم السابق
    current.disconnect();
  }
  current.connect();
};
