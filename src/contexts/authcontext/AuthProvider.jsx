import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { auth } from "../../firebase/firebase.init";
import Loading from "../../components/common/Loading";
import apiClient from "../../services/apiClient";
import { AuthContext } from "./AuthContext";
import { normalizeRole } from "../../utils/utils";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const skipNextAutoProvisionRef = useRef(false);
  const syncPromiseRef = useRef({ key: null, promise: null });

  const syncUserFromBackend = useCallback(async (firebaseUser, allowAutoCreate = true) => {
    if (!firebaseUser) {
      setUser(null);
      return null;
    }

    const syncKey = `${firebaseUser.uid}:${allowAutoCreate}`;
    if (syncPromiseRef.current.key === syncKey && syncPromiseRef.current.promise) {
      return syncPromiseRef.current.promise;
    }

    const buildUserState = (dbUser = {}) => ({
      uid: firebaseUser.uid,
      _id: dbUser?._id || null,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName || dbUser?.name || "",
      photoURL: firebaseUser.photoURL || dbUser?.photoURL || null,
      role: normalizeRole(dbUser?.role),
    });

    const commitUser = (nextUser) => {
      // Ignore stale sync responses if auth state changed (e.g. user logged out)
      if (auth.currentUser?.uid !== firebaseUser.uid) {
        return null;
      }
      setUser(nextUser);
      return nextUser;
    };

    const runSync = async () => {
      try {
        const res = await apiClient.get(`/users/${encodeURIComponent(firebaseUser.email)}`);
        return commitUser(buildUserState(res.data));
      } catch (error) {
        if (error.response?.status === 404 && allowAutoCreate) {
          try {
            await apiClient.post("/users", {
              name: firebaseUser.displayName || "N/A",
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL || undefined,
            });
            const res = await apiClient.get(`/users/${encodeURIComponent(firebaseUser.email)}`);
            return commitUser(buildUserState(res.data));
          } catch {
            return commitUser(buildUserState());
          }
        }
        return commitUser(buildUserState());
      } finally {
        if (syncPromiseRef.current.key === syncKey) {
          syncPromiseRef.current = { key: null, promise: null };
        }
      }
    };

    const promise = runSync();
    syncPromiseRef.current = { key: syncKey, promise };
    return promise;
  }, []);

  const createUser = async (email, password) => {
    skipNextAutoProvisionRef.current = true;
    try {
      return await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      skipNextAutoProvisionRef.current = false;
      throw err;
    }
  };

  const signInUser = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await syncUserFromBackend(credential.user, true);
    return credential;
  };

  const googleLogin = async () => {
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    await syncUserFromBackend(credential.user, true);
    return credential;
  };

  const refreshUser = useCallback(async () => {
    skipNextAutoProvisionRef.current = false;
    if (!auth.currentUser) {
      setUser(null);
      return null;
    }
    return syncUserFromBackend(auth.currentUser, true);
  }, [syncUserFromBackend]);

  const logout = async () => {
    skipNextAutoProvisionRef.current = false;
    syncPromiseRef.current = { key: null, promise: null };
    await signOut(auth);
    setUser(null);
  };

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!isMounted) return;
      if (currentUser) {
        const allowAutoCreate = !skipNextAutoProvisionRef.current;
        await syncUserFromBackend(currentUser, allowAutoCreate);
      } else {
        setUser(null);
      }
      if (isMounted) {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [syncUserFromBackend]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading />
      </div>
    );
  }

  const authInfo = {
    user,
    loading,
    createUser,
    signInUser,
    googleLogin,
    refreshUser,
    logout,
  };

  return (
    <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
