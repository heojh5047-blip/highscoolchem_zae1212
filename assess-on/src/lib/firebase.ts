import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, connectAuthEmulator, initializeAuth, type Auth } from 'firebase/auth';
import { connectDatabaseEmulator, getDatabase, type Database } from 'firebase/database';

/**
 * Firebase 연결(Authentication + Realtime Database만 사용).
 * 웹앱 구성값은 공개 식별값이다. 에뮬레이터 모드에서는 demo 프로젝트로만 연결한다.
 * 이 모듈은 처음 필요할 때 동적으로 불러온다(학기말 계산 화면은 Firebase 없이 동작).
 */
const env = import.meta.env;
export const USING_EMULATOR = env.VITE_USE_EMULATOR === '1';
const EMU_PROJECT = 'demo-assess-on';

const config = USING_EMULATOR
  ? {
      apiKey: 'demo-key',
      authDomain: `${EMU_PROJECT}.firebaseapp.com`,
      projectId: EMU_PROJECT,
      databaseURL: `http://127.0.0.1:9000?ns=${EMU_PROJECT}-default-rtdb`,
    }
  : {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: env.VITE_FIREBASE_DATABASE_URL,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    };

export const app = initializeApp(config);
// 같은 브라우저에서 다시 접속하면 로그인(익명 포함)이 이어지도록 로컬 지속성 사용
export const auth: Auth = initializeAuth(app, { persistence: browserLocalPersistence });
export const db: Database = getDatabase(app);
auth.languageCode = 'ko';

if (USING_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectDatabaseEmulator(db, '127.0.0.1', 9000);
}
